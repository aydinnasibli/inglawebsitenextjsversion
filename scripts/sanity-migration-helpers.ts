/**
 * Pure helpers for scripts/migrate-from-sanity.ts, kept separate so they can be
 * exercised without credentials: no network, database or Blob access in here.
 */
import { createHash } from 'node:crypto'

import { escapeHTML, toHTML, uriLooksSafe } from '@portabletext/to-html'
import type { PortableTextComponents } from '@portabletext/to-html'

import { sanitizeRichText } from '../lib/rich-text'

// ─── Loose value access ──────────────────────────────────────────────────────
// Sanity documents are untyped JSON; these keep the transforms free of `any`.

export type Json = Record<string, unknown>

export function obj(value: unknown): Json | null {
    return value !== null && typeof value === 'object' && !Array.isArray(value) ? (value as Json) : null
}

export function arr(value: unknown): unknown[] {
    return Array.isArray(value) ? value : []
}

/** Non-empty string (ends trimmed), or null. Numbers are accepted and stringified. */
export function str(value: unknown): string | null {
    if (typeof value === 'number' && Number.isFinite(value)) return String(value)
    if (typeof value !== 'string') return null
    const trimmed = value.trim()
    return trimmed.length > 0 ? trimmed : null
}

export function num(value: unknown): number | null {
    if (typeof value === 'number' && Number.isFinite(value)) return value
    if (typeof value === 'string' && value.trim() !== '' && Number.isFinite(Number(value))) return Number(value)
    return null
}

export function int(value: unknown): number | null {
    const n = num(value)
    return n === null ? null : Math.round(n)
}

export function bool(value: unknown, fallback: boolean): boolean {
    return typeof value === 'boolean' ? value : fallback
}

export function date(value: unknown): Date | null {
    if (typeof value !== 'string' || !value) return null
    const d = new Date(value)
    return Number.isNaN(d.getTime()) ? null : d
}

export function strList(value: unknown): string[] {
    return arr(value)
        .map(str)
        .filter((s): s is string => s !== null)
}

/**
 * Drops null, undefined, '' and [] values. Returns null when nothing is left,
 * so an all-empty Sanity object becomes a NULL jsonb column instead of {}.
 */
export type Compacted<T> = { [K in keyof T]?: Exclude<T[K], null | undefined> }

export function compact<T extends Json>(value: T): Compacted<T> | null {
    const out: Json = {}
    for (const [key, v] of Object.entries(value)) {
        if (v === null || v === undefined || v === '') continue
        if (Array.isArray(v) && v.length === 0) continue
        out[key] = v
    }
    return Object.keys(out).length > 0 ? (out as Compacted<T>) : null
}

// ─── Deterministic ids ───────────────────────────────────────────────────────

/** Fixed namespace for this migration. Changing it would orphan every migrated row. */
export const SANITY_ID_NAMESPACE = '4d1f8a0e-3c2b-5e6f-9a7b-1c2d3e4f5a6b'

/** RFC 4122 version 5 (SHA-1, name-based) UUID. */
export function uuidV5(name: string, namespace: string = SANITY_ID_NAMESPACE): string {
    const ns = Buffer.from(namespace.replace(/-/g, ''), 'hex')
    if (ns.length !== 16) throw new Error(`Invalid UUID namespace: ${namespace}`)
    const hash = createHash('sha1').update(ns).update(name, 'utf8').digest()
    const bytes = Buffer.from(hash.subarray(0, 16))
    bytes[6] = (bytes[6] & 0x0f) | 0x50
    bytes[8] = (bytes[8] & 0x3f) | 0x80
    const hex = bytes.toString('hex')
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
}

/** Row id for a Sanity document id. References use the same function on `_ref`. */
export function rowId(sanityId: string): string {
    return uuidV5(sanityId)
}

// ─── Images ──────────────────────────────────────────────────────────────────

export interface ParsedAsset {
    ref: string
    width: number
    height: number
    ext: string
    /** `<hash>-<w>x<h>.<ext>`: the file name on cdn.sanity.io and in Blob. */
    filename: string
}

const ASSET_REF = /^image-([a-zA-Z0-9]+)-(\d+)x(\d+)-([a-z0-9]+)$/

export function parseAssetRef(ref: string): ParsedAsset | null {
    const match = ASSET_REF.exec(ref)
    if (!match) return null
    const [, hash, w, h, ext] = match
    return { ref, width: Number(w), height: Number(h), ext, filename: `${hash}-${w}x${h}.${ext}` }
}

const MIME_BY_EXT: Record<string, string> = {
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    png: 'image/png',
    webp: 'image/webp',
    gif: 'image/gif',
    svg: 'image/svg+xml',
    avif: 'image/avif',
    tiff: 'image/tiff',
}

export function mimeFromExt(ext: string): string {
    return MIME_BY_EXT[ext.toLowerCase()] ?? 'application/octet-stream'
}

/** A pixel rectangle inside the original asset. */
export interface CropRect {
    left: number
    top: number
    width: number
    height: number
}

/**
 * Sanity stores a crop as fractions trimmed off each edge. Converts it to the
 * pixel rect for cdn.sanity.io's `?rect=` parameter, using the asset's own
 * dimensions from its ref. Returns null when there is no crop, or it trims
 * nothing (Sanity writes all-zero crops when an editor opens and resets one).
 * Hotspot is deliberately ignored.
 */
export function cropRect(asset: Pick<ParsedAsset, 'width' | 'height'>, crop: unknown): CropRect | null {
    const c = obj(crop)
    if (!c) return null
    const fraction = (v: unknown) => {
        const n = num(v)
        return n === null ? 0 : Math.min(1, Math.max(0, n))
    }
    const [top, bottom, left, right] = [fraction(c.top), fraction(c.bottom), fraction(c.left), fraction(c.right)]
    const w = asset.width
    const h = asset.height
    const rect = {
        left: Math.round(w * left),
        top: Math.round(h * top),
        width: Math.round(w * (1 - left - right)),
        height: Math.round(h * (1 - top - bottom)),
    }
    // Keep the rect inside the image and at least one pixel in each direction.
    rect.left = Math.min(rect.left, w - 1)
    rect.top = Math.min(rect.top, h - 1)
    rect.width = Math.max(1, Math.min(rect.width, w - rect.left))
    rect.height = Math.max(1, Math.min(rect.height, h - rect.top))
    if (rect.left === 0 && rect.top === 0 && rect.width === w && rect.height === h) return null
    return rect
}

/** `<hash>-<w>x<h>.<ext>`, or `<hash>-<w>x<h>-crop-<l>-<t>-<w>-<h>.<ext>` for a crop. */
export function blobFilename(asset: ParsedAsset, rect: CropRect | null): string {
    if (!rect) return asset.filename
    const base = asset.filename.slice(0, -(asset.ext.length + 1))
    return `${base}-crop-${rect.left}-${rect.top}-${rect.width}-${rect.height}.${asset.ext}`
}

export function cdnUrl(projectId: string, dataset: string, asset: ParsedAsset, rect: CropRect | null): string {
    const base = `https://cdn.sanity.io/images/${projectId}/${dataset}/${asset.filename}`
    return rect ? `${base}?rect=${rect.left},${rect.top},${rect.width},${rect.height}` : base
}

export interface FoundImage {
    ref: string
    alt: string | null
    caption: string | null
    /** Raw Sanity crop object, if the image value has one. */
    crop: unknown
}

/**
 * Finds the asset ref in a Sanity image value. Handles both the standard shape
 * `{ asset: { _ref }, crop }` and university galleries, whose items are objects
 * with an image in their `asset` field: `{ asset: { asset: { _ref }, crop }, alt, caption }`.
 * Alt and caption are read from the outer object first.
 */
export function imageRef(value: unknown): FoundImage | null {
    const outer = obj(value)
    if (!outer) return null
    const asset = obj(outer.asset)
    const direct = str(asset?._ref)
    if (direct) return { ref: direct, alt: str(outer.alt), caption: str(outer.caption), crop: outer.crop }
    const nested = obj(asset?.asset)
    const nestedRef = str(nested?._ref)
    if (nestedRef) {
        return {
            ref: nestedRef,
            alt: str(outer.alt) ?? str(asset?.alt),
            caption: str(outer.caption) ?? str(asset?.caption),
            crop: asset?.crop ?? outer.crop,
        }
    }
    return null
}

export interface ResolvedImage {
    url: string
    width?: number
    height?: number
}

/** Copies one asset (optionally cropped) to Blob. `crop` is the raw Sanity value. */
export type ImageResolver = (ref: string, crop: unknown) => Promise<ResolvedImage | null>

/** Memo key for one asset + crop combination. */
export function imageKey(ref: string, crop: unknown): string {
    const asset = parseAssetRef(ref)
    const rect = asset ? cropRect(asset, crop) : null
    return rect ? `${ref}|${rect.left},${rect.top},${rect.width},${rect.height}` : ref
}

// ─── Rich text ───────────────────────────────────────────────────────────────

const HEADING_SHIFT: Record<string, string> = { h1: 'h2', h2: 'h3', h3: 'h4', h4: 'h5', h5: 'h5', h6: 'h5' }

/**
 * Portable Text → sanitized HTML.
 *
 * Headings move down one level (h1→h2 … h4→h5) because the page title is the
 * only <h1>; this is the same shift the old Portable Text renderer applied at
 * render time. Image blocks are uploaded first (toHTML is synchronous), then
 * rendered as <img> pointing at Blob. Everything goes through sanitizeRichText,
 * which also drops anything the new editor can't represent.
 */
export async function portableTextToHtml(
    blocks: unknown,
    resolveImage: ImageResolver,
    warn: (message: string) => void,
): Promise<string | null> {
    const list = arr(blocks).filter((b) => obj(b) !== null) as Json[]
    if (list.length === 0) return null

    const images = new Map<string, ResolvedImage>()
    for (const block of list) {
        if (block._type !== 'image') continue
        const found = imageRef(block)
        if (!found) {
            warn('rich text image block without an asset was dropped')
            continue
        }
        const key = imageKey(found.ref, found.crop)
        if (images.has(key)) continue
        try {
            const resolved = await resolveImage(found.ref, found.crop)
            if (resolved) images.set(key, resolved)
            else warn(`rich text image ${found.ref} could not be resolved and was dropped`)
        } catch (error) {
            warn(`rich text image ${found.ref} failed: ${errorMessage(error)}`)
        }
    }

    const headingComponents = Object.fromEntries(
        Object.entries(HEADING_SHIFT).map(([style, tag]) => [
            style,
            ({ children }: { children?: string }) => `<${tag}>${children ?? ''}</${tag}>`,
        ]),
    )

    const components: PortableTextComponents = {
        block: {
            normal: ({ children }) => `<p>${children ?? ''}</p>`,
            blockquote: ({ children }) => `<blockquote><p>${children ?? ''}</p></blockquote>`,
            ...headingComponents,
        },
        unknownBlockStyle: ({ children }) => `<p>${children ?? ''}</p>`,
        marks: {
            link: ({ children, value }) => {
                const href = str(obj(value)?.href)
                if (!href || !uriLooksSafe(href)) return children
                return `<a href="${escapeHTML(href)}">${children}</a>`
            },
        },
        types: {
            image: ({ value }) => {
                const found = imageRef(value)
                const resolved = found ? images.get(imageKey(found.ref, found.crop)) : undefined
                if (!found || !resolved) return ''
                const size =
                    resolved.width && resolved.height ? ` width="${resolved.width}" height="${resolved.height}"` : ''
                return `<img src="${escapeHTML(resolved.url)}" alt="${escapeHTML(found.alt ?? '')}"${size}>`
            },
        },
        // onMissingComponent below already reports it; just render nothing.
        unknownType: () => '',
    }

    const html = toHTML(list as unknown as Parameters<typeof toHTML>[0], {
        components,
        onMissingComponent: (message) => warn(`rich text: ${message}`),
    })
    return sanitizeRichText(html)
}

/** Plain text (e.g. a Sanity `text` field) → <p> per blank-line-separated paragraph. */
export function plainTextToHtml(text: string): string | null {
    const paragraphs = text
        .split(/\r?\n\s*\r?\n/)
        .map((p) => p.trim())
        .filter(Boolean)
        .map((p) => `<p>${escapeHTML(p).replace(/\r?\n/g, '<br>')}</p>`)
    return sanitizeRichText(paragraphs.join(''))
}

/** Rich text from either Portable Text blocks or a plain string. */
export async function richTextFrom(
    value: unknown,
    resolveImage: ImageResolver,
    warn: (message: string) => void,
): Promise<string | null> {
    if (typeof value === 'string') return plainTextToHtml(value)
    if (Array.isArray(value)) return portableTextToHtml(value, resolveImage, warn)
    return null
}

// ─── Slugs ───────────────────────────────────────────────────────────────────

/** Hands out unique slugs per table, suffixing repeats with -2, -3, … */
export class SlugRegistry {
    private taken = new Set<string>()

    claim(slug: string): string {
        let candidate = slug
        for (let n = 2; this.taken.has(candidate); n++) candidate = `${slug}-${n}`
        this.taken.add(candidate)
        return candidate
    }
}

export function errorMessage(error: unknown): string {
    return error instanceof Error ? error.message : String(error)
}
