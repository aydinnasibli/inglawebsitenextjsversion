/**
 * One-off migration: Sanity → Neon (Postgres) + Vercel Blob.
 *
 *   npx tsx scripts/migrate-from-sanity.ts --dry-run   # fetch + transform only
 *   npx tsx scripts/migrate-from-sanity.ts             # upload images, write rows
 *
 * Prerequisites
 *   1. The tables exist: run `npm run db:migrate` against the target database first.
 *   2. Env vars, read from .env.local / .env like `next dev`:
 *        SANITY_PROJECT_ID      required
 *        SANITY_DATASET         optional, defaults to "production"
 *        SANITY_TOKEN           optional, only needed if the dataset is private
 *        DATABASE_URL           required unless --dry-run
 *        BLOB_READ_WRITE_TOKEN  required unless --dry-run
 *
 * What it does
 *   - Reads every published document (drafts are ignored) of the 14 content
 *     types through Sanity's HTTP query API.
 *   - Copies each referenced image from cdn.sanity.io into Blob at
 *     `sanity/<hash>-<w>x<h>.<ext>`, reusing a blob that's already there.
 *   - Converts Portable Text to sanitized HTML (lib/rich-text.ts).
 *   - Upserts rows keyed by a UUID v5 derived from the Sanity `_id`.
 *
 * Re-running is safe: ids, image paths and slug suffixes are deterministic, so
 * a second run updates the same rows and reuses the same blobs. It overwrites
 * migrated rows with Sanity's current content, so don't re-run after editors
 * have started changing content in /admin unless you mean to discard those edits.
 *
 * Crops: an image with a Sanity `crop` is copied already cropped (via the CDN's
 * ?rect= parameter) to `sanity/<hash>-<w>x<h>-crop-<l>-<t>-<w>-<h>.<ext>`.
 *
 * Not carried over: Sanity hotspot data, draft documents, and any field the new
 * schema doesn't have.
 */
import { loadEnvConfig } from '@next/env'
import { neon } from '@neondatabase/serverless'
import { BlobNotFoundError, head, put } from '@vercel/blob'
import type { InferInsertModel } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/neon-http'
import type { PgTable, PgColumn } from 'drizzle-orm/pg-core'

import { SLUG_PATTERN, slugify } from '../lib/admin/fields'
import * as schema from '../lib/db/schema'
import type { ImageAsset } from '../lib/db/schema'
import {
    SlugRegistry,
    arr,
    blobFilename,
    bool,
    cdnUrl,
    compact,
    cropRect,
    date,
    errorMessage,
    imageKey,
    imageRef,
    int,
    mimeFromExt,
    num,
    obj,
    parseAssetRef,
    richTextFrom,
    rowId,
    str,
    strList,
    type Json,
    type ResolvedImage,
} from './sanity-migration-helpers'

// ─── Setup ───────────────────────────────────────────────────────────────────

const DRY_RUN = process.argv.includes('--dry-run')

loadEnvConfig(process.cwd())

const env = {
    projectId: process.env.SANITY_PROJECT_ID?.trim() ?? '',
    dataset: process.env.SANITY_DATASET?.trim() || 'production',
    token: process.env.SANITY_TOKEN?.trim() || undefined,
    databaseUrl: process.env.DATABASE_URL?.trim() ?? '',
    blobToken: process.env.BLOB_READ_WRITE_TOKEN?.trim() ?? '',
}

const missing = [
    !env.projectId && 'SANITY_PROJECT_ID',
    !DRY_RUN && !env.databaseUrl && 'DATABASE_URL',
    !DRY_RUN && !env.blobToken && 'BLOB_READ_WRITE_TOKEN',
].filter(Boolean)

if (missing.length > 0) {
    console.error(`Missing environment variable(s): ${missing.join(', ')}`)
    console.error('Set them in .env.local (or the shell) and run again. Use --dry-run to skip the database and Blob.')
    process.exit(1)
}

const db = DRY_RUN ? null : drizzle({ client: neon(env.databaseUrl), schema, casing: 'snake_case' })

// ─── Bookkeeping ─────────────────────────────────────────────────────────────

interface TableStats {
    migrated: number
    skipped: number
    warnings: number
    errors: number
}

const stats = new Map<string, TableStats>()
const imageStats = { uploaded: 0, reused: 0, failed: 0, cropped: 0 }

/** Row ids written per Sanity type, so references can be checked before insert. */
const migratedIds = new Map<string, Set<string>>()

function statsFor(table: string): TableStats {
    let s = stats.get(table)
    if (!s) {
        s = { migrated: 0, skipped: 0, warnings: 0, errors: 0 }
        stats.set(table, s)
    }
    return s
}

interface DocContext {
    doc: Json
    warn: (message: string) => void
}

function describe(doc: Json): string {
    const label = str(doc.title) ?? str(doc.name) ?? str(doc.question) ?? str(obj(doc.slug)?.current)
    return label ? `${String(doc._type)} ${String(doc._id)} ("${label}")` : `${String(doc._type)} ${String(doc._id)}`
}

// ─── Sanity ──────────────────────────────────────────────────────────────────

async function groq<T>(query: string): Promise<T> {
    const url = `https://${env.projectId}.api.sanity.io/v2025-05-22/data/query/${encodeURIComponent(env.dataset)}?query=${encodeURIComponent(query)}`
    const res = await fetch(url, {
        headers: env.token ? { Authorization: `Bearer ${env.token}` } : undefined,
    })
    if (!res.ok) {
        const body = await res.text().catch(() => '')
        throw new Error(`Sanity query failed (${res.status}): ${body.slice(0, 300)}`)
    }
    const json = (await res.json()) as { result: T }
    return json.result
}

/** Published documents of one type, oldest first so slug suffixes are stable across runs. */
async function fetchType(type: string): Promise<Json[]> {
    const result = await groq<unknown>(
        `*[_type == ${JSON.stringify(type)} && !(_id in path("drafts.**"))] | order(_createdAt asc, _id asc)`,
    )
    return arr(result).filter((d): d is Json => obj(d) !== null && typeof (d as Json)._id === 'string')
}

// ─── Images ──────────────────────────────────────────────────────────────────

const imageCache = new Map<string, Promise<ResolvedImage | null>>()

/** Memoized per asset + crop: each distinct (cropped) image is copied once per run. */
function resolveImage(ref: string, crop: unknown): Promise<ResolvedImage | null> {
    const key = imageKey(ref, crop)
    let pending = imageCache.get(key)
    if (!pending) {
        pending = copyImage(ref, crop).catch((error: unknown) => {
            imageStats.failed++
            throw error
        })
        imageCache.set(key, pending)
    }
    return pending
}

async function copyImage(ref: string, crop: unknown): Promise<ResolvedImage | null> {
    const asset = parseAssetRef(ref)
    if (!asset) throw new Error(`unrecognised asset ref "${ref}"`)

    // Sanity crops are applied at copy time through the CDN's ?rect= parameter,
    // so the stored blob is exactly what the site used to show.
    const rect = cropRect(asset, crop)
    if (rect) imageStats.cropped++
    const pathname = `sanity/${blobFilename(asset, rect)}`
    const size = rect ? { width: rect.width, height: rect.height } : { width: asset.width, height: asset.height }

    if (DRY_RUN) {
        // Counted as "would upload"; the fake host keeps the sanitizer's Blob-only
        // <img> rule from stripping rich text images, so output matches a real run.
        imageStats.uploaded++
        return { url: `https://dry-run.public.blob.vercel-storage.com/${pathname}`, ...size }
    }

    try {
        const existing = await head(pathname, { token: env.blobToken })
        imageStats.reused++
        return { url: existing.url, ...size }
    } catch (error) {
        if (!(error instanceof BlobNotFoundError)) throw error
    }

    const source = cdnUrl(env.projectId, env.dataset, asset, rect)
    const res = await fetch(source)
    if (!res.ok) throw new Error(`download failed (${res.status}) for ${source}`)
    const bytes = Buffer.from(await res.arrayBuffer())
    const contentType = res.headers.get('content-type') ?? mimeFromExt(asset.ext)

    const blob = await put(pathname, bytes, {
        access: 'public',
        addRandomSuffix: false,
        allowOverwrite: true,
        contentType,
        token: env.blobToken,
    })
    imageStats.uploaded++
    return { url: blob.url, ...size }
}

/** Sanity image value → ImageAsset, or null (with a warning if an upload failed). */
async function image(value: unknown, ctx: DocContext, field: string): Promise<ImageAsset | null> {
    const found = imageRef(value)
    if (!found) return null
    try {
        const resolved = await resolveImage(found.ref, found.crop)
        if (!resolved) return null
        return {
            url: resolved.url,
            ...(found.alt ? { alt: found.alt } : {}),
            ...(found.caption ? { caption: found.caption } : {}),
            ...(resolved.width ? { width: resolved.width, height: resolved.height } : {}),
        }
    } catch (error) {
        ctx.warn(`${field}: image ${found.ref} dropped (${errorMessage(error)})`)
        return null
    }
}

async function gallery(value: unknown, ctx: DocContext, field: string): Promise<ImageAsset[]> {
    const out: ImageAsset[] = []
    for (const item of arr(value)) {
        const img = await image(item, ctx, field)
        if (img) out.push(img)
    }
    return out
}

function richText(value: unknown, ctx: DocContext, field: string): Promise<string | null> {
    return richTextFrom(value, resolveImage, (message) => ctx.warn(`${field}: ${message}`))
}

// ─── Field helpers ───────────────────────────────────────────────────────────

/** For NOT NULL text columns: the value, or '' with a warning. */
function required(value: unknown, ctx: DocContext, field: string): string {
    const s = str(value)
    if (s === null) ctx.warn(`missing required field "${field}", stored as empty string`)
    return s ?? ''
}

function timestamps(doc: Json) {
    const createdAt = date(doc._createdAt) ?? new Date()
    return { createdAt, updatedAt: date(doc._updatedAt) ?? createdAt }
}

function seo(value: unknown) {
    const o = obj(value)
    if (!o) return null
    return compact({ title: str(o.title), description: str(o.description), keywords: strList(o.keywords) })
}

function contactInfo(value: unknown) {
    const o = obj(value)
    if (!o) return null
    return compact({ phone: str(o.phone), email: str(o.email), whatsapp: str(o.whatsapp) })
}

function objectList<K extends string>(value: unknown, keys: readonly K[], requiredKey: K) {
    return arr(value)
        .map(obj)
        .filter((o): o is Json => o !== null && str(o[requiredKey]) !== null)
        .map((o) => {
            const entry: Json = {}
            for (const key of keys) {
                const v = str(o[key])
                if (v !== null) entry[key] = v
            }
            // Only requiredKey is guaranteed; the target columns type the rest as optional.
            return entry as Record<K, string>
        })
}

/** Reference ids that point at already-migrated rows of `type`; the rest are warned about. */
function refs(value: unknown, type: string, ctx: DocContext, field: string): string[] {
    const known = migratedIds.get(type) ?? new Set<string>()
    const ids: string[] = []
    for (const item of arr(value)) {
        const ref = str(obj(item)?._ref)
        if (!ref) continue
        const id = rowId(ref)
        if (known.has(id)) ids.push(id)
        else ctx.warn(`${field}: reference ${ref} points at a missing ${type}, dropped`)
    }
    return ids
}

// ─── Generic runner ──────────────────────────────────────────────────────────

type MigratableTable = PgTable & { id: PgColumn }

interface MigrateOptions<T extends MigratableTable> {
    sanityType: string
    tableName: string
    table: T
    slugged: boolean
    /** Returns the row (without id/slug, which the runner adds), or null to skip after ctx.warn() with the reason. */
    transform: (
        doc: Json,
        ctx: DocContext,
    ) => Promise<Omit<InferInsertModel<T>, 'id' | 'slug'> | null>
}

async function migrate<T extends MigratableTable>(options: MigrateOptions<T>): Promise<void> {
    const { sanityType, tableName, table, slugged, transform } = options
    const s = statsFor(tableName)
    const ids = new Set<string>()
    migratedIds.set(sanityType, ids)

    let docs: Json[]
    try {
        docs = await fetchType(sanityType)
    } catch (error) {
        s.errors++
        console.error(`✗ ${tableName}: could not fetch "${sanityType}" documents: ${errorMessage(error)}`)
        return
    }

    const slugs = new SlugRegistry()

    for (const doc of docs) {
        const label = describe(doc)
        const ctx: DocContext = {
            doc,
            warn: (message) => {
                s.warnings++
                console.warn(`  ! ${label}: ${message}`)
            },
        }

        try {
            let slugValue: string | undefined
            if (slugged) {
                let raw = str(obj(doc.slug)?.current)
                // The admin only accepts lowercase-hyphen slugs; normalise any
                // legacy one that doesn't fit so the row stays editable there.
                if (raw && !SLUG_PATTERN.test(raw)) {
                    const fixed = slugify(raw)
                    ctx.warn(
                        fixed
                            ? `slug "${raw}" is not URL-safe, stored as "${fixed}"`
                            : `slug "${raw}" is not URL-safe and has nothing to slugify`,
                    )
                    raw = fixed || null
                }
                if (!raw) {
                    s.skipped++
                    ctx.warn('skipped: it has no slug')
                    continue
                }
                slugValue = slugs.claim(raw)
                if (slugValue !== raw) ctx.warn(`duplicate slug "${raw}", stored as "${slugValue}"`)
            }

            const fields = await transform(doc, ctx)
            if (!fields) {
                s.skipped++
                continue
            }

            const id = rowId(String(doc._id))
            const update = { ...fields, ...(slugged ? { slug: slugValue } : {}) }

            if (db) {
                // Values are built per table by the transform's typed return;
                // the generic runner can't restate that type for Drizzle.
                await db
                    .insert(table)
                    .values({ id, ...update } as never)
                    .onConflictDoUpdate({ target: table.id, set: update as never })
            }

            ids.add(id)
            s.migrated++
        } catch (error) {
            s.errors++
            console.error(`  ✗ ${label}: ${errorMessage(error)}`)
        }
    }

    console.log(`✓ ${tableName}: ${s.migrated} migrated, ${s.skipped} skipped (${docs.length} in Sanity)`)
}

// ─── Per-type transforms ─────────────────────────────────────────────────────

async function run(): Promise<void> {
    console.log(
        `${DRY_RUN ? 'DRY RUN — nothing will be uploaded or written.\n' : ''}` +
            `Sanity project ${env.projectId}, dataset ${env.dataset}${env.token ? ' (with token)' : ''}\n`,
    )

    // Referenced tables first, so their ids exist before anything points at them.

    await migrate({
        sanityType: 'author',
        tableName: 'authors',
        table: schema.authors,
        slugged: true,
        transform: async (doc, ctx) => {
            const social = obj(doc.socialLinks)
            return {
                name: required(doc.name, ctx, 'name'),
                image: await image(doc.image, ctx, 'image'),
                bio: await richText(doc.bio, ctx, 'bio'),
                email: str(doc.email),
                socialLinks: social
                    ? compact({ twitter: str(social.twitter), linkedin: str(social.linkedin), website: str(social.website) })
                    : null,
                ...timestamps(doc),
            }
        },
    })

    await migrate({
        sanityType: 'category',
        tableName: 'blog_categories',
        table: schema.blogCategories,
        slugged: true,
        transform: async (doc, ctx) => ({
            title: required(doc.title, ctx, 'title'),
            description: str(doc.description),
            color: str(doc.color),
            ...timestamps(doc),
        }),
    })

    await migrate({
        sanityType: 'newsCategory',
        tableName: 'news_categories',
        table: schema.newsCategories,
        slugged: true,
        transform: async (doc, ctx) => ({
            title: required(doc.title, ctx, 'title'),
            description: str(doc.description),
            color: str(doc.color),
            ...timestamps(doc),
        }),
    })

    await migrate({
        sanityType: 'country',
        tableName: 'countries',
        table: schema.countries,
        slugged: true,
        transform: async (doc, ctx) => {
            const study = obj(doc.studyInfo)
            return {
                name: required(doc.name, ctx, 'name'),
                nameAz: required(doc.nameAz, ctx, 'nameAz'),
                shortDescription: required(doc.shortDescription, ctx, 'shortDescription'),
                fullDescription: await richText(doc.fullDescription, ctx, 'fullDescription'),
                flagImage: await image(doc.flagImage, ctx, 'flagImage'),
                coverImage: await image(doc.coverImage, ctx, 'coverImage'),
                gallery: await gallery(doc.gallery, ctx, 'gallery'),
                highlights: objectList(doc.highlights, ['title', 'description', 'icon'] as const, 'title'),
                studyInfo: study
                    ? compact({
                          language: str(study.language),
                          currency: str(study.currency),
                          averageCost: str(study.averageCost),
                          livingCost: str(study.livingCost),
                          applicationDeadline: str(study.applicationDeadline),
                          visaRequirements: strList(study.visaRequirements),
                      })
                    : null,
                popularPrograms: strList(doc.popularPrograms),
                universitiesCount: int(doc.universitiesCount),
                order: int(doc.order) ?? 0,
                isActive: bool(doc.isActive, true),
                isFeatured: bool(doc.isFeatured, false),
                seoTitle: str(doc.seoTitle),
                seoDescription: str(doc.seoDescription),
                ...timestamps(doc),
            }
        },
    })

    // Tables with foreign keys.

    await migrate({
        sanityType: 'university',
        tableName: 'universities',
        table: schema.universities,
        slugged: true,
        transform: async (doc, ctx) => {
            const countryRef = str(obj(doc.country)?._ref)
            const countryId = countryRef ? rowId(countryRef) : null
            if (!countryId || !migratedIds.get('country')?.has(countryId)) {
                ctx.warn(`skipped: its country ${countryRef ?? '(none)'} was not migrated`)
                return null
            }
            const contact = obj(doc.contactInfo)
            return {
                name: required(doc.name, ctx, 'name'),
                countryId,
                logo: await image(doc.logo, ctx, 'logo'),
                coverImage: await image(doc.coverImage, ctx, 'coverImage'),
                gallery: await gallery(doc.gallery, ctx, 'gallery'),
                shortDescription: str(doc.shortDescription),
                fullDescription: await richText(doc.fullDescription, ctx, 'fullDescription'),
                ranking: str(doc.ranking),
                established: int(doc.established),
                studentCount: str(doc.studentCount),
                location: str(doc.location),
                programs: strList(doc.programs),
                facilities: strList(doc.facilities),
                admissionInfo: str(doc.admissionInfo),
                scholarships: str(doc.scholarships),
                contactInfo: contact
                    ? compact({ website: str(contact.website), email: str(contact.email), phone: str(contact.phone) })
                    : null,
                order: int(doc.order) ?? 0,
                isActive: bool(doc.isActive, true),
                isFeatured: bool(doc.isFeatured, false),
                seoTitle: str(doc.seoTitle),
                seoDescription: str(doc.seoDescription),
                ...timestamps(doc),
            }
        },
    })

    await migrate({
        sanityType: 'post',
        tableName: 'posts',
        table: schema.posts,
        slugged: true,
        transform: async (doc, ctx) => {
            const authorRef = str(obj(doc.author)?._ref)
            const authorId = authorRef ? rowId(authorRef) : null
            if (!authorId || !migratedIds.get('author')?.has(authorId)) {
                ctx.warn(`skipped: its author ${authorRef ?? '(none)'} was not migrated`)
                return null
            }
            const { createdAt, updatedAt } = timestamps(doc)
            let publishedAt = date(doc.publishedAt)
            if (!publishedAt) {
                ctx.warn('no publishedAt, using the document creation date')
                publishedAt = createdAt
            }
            return {
                title: required(doc.title, ctx, 'title'),
                authorId,
                mainImage: await image(doc.mainImage, ctx, 'mainImage'),
                categoryIds: refs(doc.categories, 'category', ctx, 'categories'),
                publishedAt,
                excerpt: str(doc.excerpt),
                body: await richText(doc.body, ctx, 'body'),
                featured: bool(doc.featured, false),
                seo: seo(doc.seo),
                isActive: true,
                createdAt,
                updatedAt,
            }
        },
    })

    await migrate({
        sanityType: 'news',
        tableName: 'news',
        table: schema.news,
        slugged: true,
        transform: async (doc, ctx) => {
            const { createdAt, updatedAt } = timestamps(doc)
            let publishedAt = date(doc.publishedAt)
            if (!publishedAt) {
                ctx.warn('no publishedAt, using the document creation date')
                publishedAt = createdAt
            }
            return {
                title: required(doc.title, ctx, 'title'),
                mainImage: await image(doc.mainImage, ctx, 'mainImage'),
                categoryIds: refs(doc.categories, 'newsCategory', ctx, 'categories'),
                publishedAt,
                excerpt: str(doc.excerpt),
                body: await richText(doc.body, ctx, 'body'),
                featured: bool(doc.featured, false),
                seo: seo(doc.seo),
                isActive: true,
                createdAt,
                updatedAt,
            }
        },
    })

    // Standalone tables.

    await migrate({
        sanityType: 'homepageBento',
        tableName: 'homepage_bento',
        table: schema.homepageBento,
        slugged: false,
        transform: async (doc, ctx) => ({
            title: required(doc.title, ctx, 'title'),
            description: str(doc.description),
            image: await image(doc.image, ctx, 'image'),
            icon: str(doc.icon),
            link: str(doc.link),
            linkLabel: str(doc.linkLabel),
            size: str(doc.size) ?? 'small',
            variant: str(doc.variant) ?? 'light',
            order: int(doc.order) ?? 0,
            isActive: bool(doc.isActive, true),
            ...timestamps(doc),
        }),
    })

    await migrate({
        sanityType: 'faq',
        tableName: 'faqs',
        table: schema.faqs,
        slugged: false,
        transform: async (doc, ctx) => ({
            question: required(doc.question, ctx, 'question'),
            answer: required(doc.answer, ctx, 'answer'),
            category: str(doc.category) ?? 'general',
            order: int(doc.order) ?? 0,
            isActive: bool(doc.isActive, true),
            ...timestamps(doc),
        }),
    })

    await migrate({
        sanityType: 'testimonials',
        tableName: 'testimonials',
        table: schema.testimonials,
        slugged: false,
        transform: async (doc, ctx) => {
            const rating = int(doc.rating)
            return {
                name: required(doc.name, ctx, 'name'),
                position: str(doc.position),
                company: str(doc.company),
                testimonial: required(doc.testimonial, ctx, 'testimonial'),
                image: await image(doc.image, ctx, 'image'),
                rating: rating === null ? 5 : Math.min(5, Math.max(1, rating)),
                program: str(doc.program) ?? 'general',
                order: int(doc.order) ?? 0,
                isActive: bool(doc.isActive, true),
                featured: bool(doc.featured, false),
                ...timestamps(doc),
            }
        },
    })

    await migrate({
        sanityType: 'services',
        tableName: 'services',
        table: schema.services,
        slugged: true,
        transform: async (doc, ctx) => ({
            title: required(doc.title, ctx, 'title'),
            shortDescription: required(doc.shortDescription, ctx, 'shortDescription'),
            fullDescription: await richText(doc.fullDescription, ctx, 'fullDescription'),
            featuredImage: await image(doc.featuredImage, ctx, 'featuredImage'),
            gallery: await gallery(doc.gallery, ctx, 'gallery'),
            keyFeatures: objectList(doc.keyFeatures, ['feature', 'description'] as const, 'feature'),
            targetAudience: strList(doc.targetAudience),
            category: str(doc.category),
            duration: str(doc.duration),
            priceRange: str(doc.priceRange),
            contactInfo: contactInfo(doc.contactInfo),
            scheduleInfo: str(doc.scheduleInfo),
            requirements: strList(doc.requirements),
            order: int(doc.order) ?? 0,
            isActive: bool(doc.isActive, true),
            isFeatured: bool(doc.isFeatured, false),
            seoTitle: str(doc.seoTitle),
            seoDescription: str(doc.seoDescription),
            ...timestamps(doc),
        }),
    })

    await migrate({
        sanityType: 'preschoolService',
        tableName: 'preschool_services',
        table: schema.preschoolServices,
        slugged: true,
        transform: async (doc, ctx) => ({
            title: required(doc.title, ctx, 'title'),
            shortDescription: required(doc.shortDescription, ctx, 'shortDescription'),
            // A plain `text` field in the Sanity schema; richTextFrom also accepts
            // Portable Text in case some documents hold that instead.
            fullDescription: await richText(doc.fullDescription, ctx, 'fullDescription'),
            featuredImage: await image(doc.featuredImage, ctx, 'featuredImage'),
            gallery: await gallery(doc.gallery, ctx, 'gallery'),
            keyFeatures: objectList(doc.keyFeatures, ['feature', 'description'] as const, 'feature'),
            targetAgeGroup: str(doc.targetAgeGroup),
            duration: str(doc.duration),
            priceRange: str(doc.priceRange),
            contactInfo: contactInfo(doc.contactInfo),
            scheduleInfo: str(doc.scheduleInfo),
            requirements: strList(doc.requirements),
            activities: objectList(doc.activities, ['activity', 'description'] as const, 'activity'),
            learningOutcomes: strList(doc.learningOutcomes),
            order: int(doc.order) ?? 0,
            isActive: true,
            isFeatured: bool(doc.isFeatured, false),
            seoTitle: str(doc.seoTitle),
            seoDescription: str(doc.seoDescription),
            ...timestamps(doc),
        }),
    })

    await migrate({
        sanityType: 'training',
        tableName: 'trainings',
        table: schema.trainings,
        slugged: true,
        transform: async (doc, ctx) => ({
            title: required(doc.title, ctx, 'title'),
            description: str(doc.description),
            content: await richText(doc.content, ctx, 'content'),
            featuredImage: await image(doc.featuredImage, ctx, 'featuredImage'),
            duration: str(doc.duration),
            level: str(doc.level),
            price: num(doc.price),
            category: str(doc.category),
            instructor: str(doc.instructor),
            startDate: date(doc.startDate),
            endDate: date(doc.endDate),
            isActive: bool(doc.isActive, true),
            ...timestamps(doc),
        }),
    })

    await migrate({
        sanityType: 'fair',
        tableName: 'fairs',
        table: schema.fairs,
        slugged: true,
        transform: async (doc, ctx) => {
            const startDate = date(doc.startDate)
            if (!startDate) {
                ctx.warn('skipped: it has no start date')
                return null
            }
            const universities: { universityName: string; country?: string; logo?: ImageAsset }[] = []
            for (const item of arr(doc.participatingUniversities)) {
                const o = obj(item)
                const universityName = str(o?.universityName)
                if (!o || !universityName) continue
                const country = str(o.country)
                const logo = await image(o.logo, ctx, 'participatingUniversities.logo')
                universities.push({
                    universityName,
                    ...(country ? { country } : {}),
                    ...(logo ? { logo } : {}),
                })
            }
            return {
                name: required(doc.name, ctx, 'name'),
                startDate,
                endDate: date(doc.endDate),
                location: required(doc.location, ctx, 'location'),
                shortDescription: required(doc.shortDescription, ctx, 'shortDescription'),
                fullDescription: await richText(doc.fullDescription, ctx, 'fullDescription'),
                coverImage: await image(doc.coverImage, ctx, 'coverImage'),
                participatingUniversities: universities,
                registrationLink: str(doc.registrationLink),
                status: str(doc.status) ?? 'upcoming',
                order: int(doc.order) ?? 0,
                isActive: bool(doc.isActive, true),
                seoTitle: str(doc.seoTitle),
                seoDescription: str(doc.seoDescription),
                ...timestamps(doc),
            }
        },
    })
}

function printSummary(): void {
    console.log(`\n${DRY_RUN ? 'Dry-run summary (nothing was written)' : 'Summary'}`)
    const rows = [...stats.entries()].map(([table, s]) => ({ table, ...s }))
    console.table(rows)
    console.log(
        DRY_RUN
            ? `Images: ${imageStats.uploaded} would be copied to Blob (${imageStats.cropped} cropped), ${imageStats.failed} failed`
            : `Images: ${imageStats.uploaded} uploaded, ${imageStats.reused} already in Blob, ${imageStats.cropped} cropped, ${imageStats.failed} failed`,
    )
}

run()
    .then(() => {
        printSummary()
        const errors = [...stats.values()].reduce((n, s) => n + s.errors, 0)
        process.exit(errors > 0 ? 1 : 0)
    })
    .catch((error) => {
        console.error(`Migration aborted: ${errorMessage(error)}`)
        printSummary()
        process.exit(1)
    })
