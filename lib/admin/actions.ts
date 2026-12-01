'use server'

import { and, eq, sql } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'

import { db } from '@/lib/db'
import { news, posts } from '@/lib/db/schema'

import { getAdmin } from './auth'
import { getCollection } from './collections'
import { slugify } from './fields'
import { getTable } from './tables'
import { buildSchema, fieldErrors } from './validation'

export type SaveResult =
    | { ok: true; id: string }
    | { ok: false; error: string; fieldErrors?: Record<string, string> }

export type DeleteResult = { ok: true } | { ok: false; error: string }

const NOT_ALLOWED = 'Sessiyanın vaxtı bitib və ya idarəetmə panelinə girişiniz artıq yoxdur. Yenidən daxil olun.'
const NEEDS_ATTENTION = 'Bəzi sahələri düzəltmək lazımdır.'
const UNKNOWN_ENTRY = 'Qeyd tapılmadı.'
const SLUG_REQUIRED = 'URL ünvanını (slug) daxil edin.'

/** Postgres error code from a Drizzle/Neon error, if there is one. */
function pgError(error: unknown): { code?: string; constraint?: string } {
    const candidates = [error, (error as { cause?: unknown })?.cause]
    for (const c of candidates) {
        if (c && typeof c === 'object' && 'code' in c && typeof c.code === 'string') {
            const constraint = 'constraint' in c && typeof c.constraint === 'string' ? c.constraint : undefined
            return { code: c.code, constraint }
        }
    }
    return {}
}

/** Every public page reads CMS data, so a save refreshes the whole site cache. */
function refreshSite() {
    revalidatePath('/', 'layout')
}

/**
 * `expectedUpdatedAt` is the entry's updatedAt when the form was opened. If the
 * row changed since (another tab or editor saved it), the save is refused
 * instead of silently overwriting their work.
 */
export async function saveEntry(
    collectionKey: string,
    id: string | null,
    values: unknown,
    expectedUpdatedAt?: string | null,
): Promise<SaveResult> {
    if (!(await getAdmin())) return { ok: false, error: NOT_ALLOWED }

    const collection = getCollection(collectionKey)
    const table = getTable(collectionKey)
    if (!collection || !table) return { ok: false, error: 'Məzmun növü tapılmadı.' }
    if (id !== null && !z.uuid().safeParse(id).success) return { ok: false, error: UNKNOWN_ENTRY }

    const parsed = buildSchema(collection.fields).safeParse(values)
    if (!parsed.success) {
        return { ok: false, error: NEEDS_ATTENTION, fieldErrors: fieldErrors(parsed.error) }
    }

    const data: Record<string, unknown> = { ...parsed.data }
    for (const f of collection.fields) {
        if (f.type !== 'datetime' || !f.notBefore) continue
        const value = data[f.name]
        const limit = data[f.notBefore]
        if (value instanceof Date && limit instanceof Date && value < limit) {
            const other = collection.fields.find((g) => g.name === f.notBefore)?.label ?? f.notBefore
            return { ok: false, error: NEEDS_ATTENTION, fieldErrors: { [f.name]: `${other} tarixindən əvvəl ola bilməz.` } }
        }
    }
    for (const f of collection.fields) {
        if (f.fallbackFrom && (data[f.name] === null || data[f.name] === '' || data[f.name] === undefined)) {
            data[f.name] = data[f.fallbackFrom]
        }
    }
    const slugField = collection.fields.find((f) => f.type === 'slug')
    // Only new entries get a slug made up for them. Silently regenerating an
    // existing entry's slug would change its public URL and break old links.
    if (slugField?.type === 'slug' && !data[slugField.name] && id !== null) {
        return { ok: false, error: NEEDS_ATTENTION, fieldErrors: { [slugField.name]: SLUG_REQUIRED } }
    }
    if (slugField?.type === 'slug' && !data[slugField.name]) {
        const generated = slugify(String(data[slugField.source] ?? ''))
        if (!generated) {
            return { ok: false, error: NEEDS_ATTENTION, fieldErrors: { [slugField.name]: SLUG_REQUIRED } }
        }
        data[slugField.name] = generated
    }

    try {
        let savedId = id
        if (id === null) {
            const [row] = await db.insert(table).values(data as typeof table.$inferInsert).returning({ id: table.id })
            savedId = row.id
        } else {
            const expected = z.iso.datetime({ offset: true }).safeParse(expectedUpdatedAt)
            const updated = await db
                .update(table)
                .set(data as Partial<typeof table.$inferInsert>)
                .where(
                    and(
                        eq(table.id, id),
                        // JS dates carry milliseconds; Postgres keeps microseconds.
                        expected.success
                            ? sql`date_trunc('milliseconds', ${table.updatedAt}) = ${expected.data}::timestamptz`
                            : undefined,
                    ),
                )
                .returning({ id: table.id })
            if (updated.length === 0) {
                const [exists] = await db.select({ id: table.id }).from(table).where(eq(table.id, id)).limit(1)
                return exists
                    ? { ok: false, error: 'Siz bu qeydi açandan sonra başqa biri onu yadda saxlayıb. Dəyişikliklərinizi kopyalayın, səhifəni yeniləyin və onları yenidən daxil edin.' }
                    : { ok: false, error: 'Bu qeyd artıq mövcud deyil.' }
            }
        }
        refreshSite()
        return { ok: true, id: savedId! }
    } catch (error) {
        const { code, constraint } = pgError(error)
        if (code === '23505' && constraint?.endsWith('slug_unique') && slugField) {
            return {
                ok: false,
                error: NEEDS_ATTENTION,
                fieldErrors: { [slugField.name]: 'Bu URL ünvanı artıq başqa qeyddə istifadə olunur.' },
            }
        }
        if (code === '23503' || code === '23001') {
            return { ok: false, error: 'Bağlı qeydlərdən biri (müəllif, ölkə və s.) artıq mövcud deyil. Başqasını seçin.' }
        }
        console.error('Admin save failed:', collectionKey, error)
        return { ok: false, error: 'Yadda saxlamaq alınmadı. Bir az sonra yenidən cəhd edin.' }
    }
}

export async function deleteEntry(collectionKey: string, id: string): Promise<DeleteResult> {
    if (!(await getAdmin())) return { ok: false, error: NOT_ALLOWED }

    const collection = getCollection(collectionKey)
    const table = getTable(collectionKey)
    if (!collection || !table || !z.uuid().safeParse(id).success) return { ok: false, error: UNKNOWN_ENTRY }

    try {
        if (collectionKey === 'blog-categories' || collectionKey === 'news-categories') {
            // Categories are referenced from an id array, not a foreign key, so
            // strip the id from posts first. batch() runs both in one transaction.
            const owner = collectionKey === 'blog-categories' ? posts : news
            await db.batch([
                db
                    .update(owner)
                    .set({ categoryIds: sql`array_remove(${owner.categoryIds}, ${id}::uuid)` })
                    .where(sql`${id}::uuid = any(${owner.categoryIds})`),
                db.delete(table).where(eq(table.id, id)),
            ])
        } else {
            await db.delete(table).where(eq(table.id, id))
        }
        refreshSite()
        return { ok: true }
    } catch (error) {
        // 23503 foreign_key_violation; newer Postgres reports RESTRICT as 23001.
        if (['23503', '23001'].includes(pgError(error).code ?? '')) {
            const hint =
                collectionKey === 'countries'
                    ? 'Bu ölkəyə hələ də universitetlər bağlıdır. Əvvəlcə onları başqa ölkəyə keçirin və ya silin.'
                    : collectionKey === 'authors'
                      ? 'Bu müəllifin hələ də bloq yazıları var. Əvvəlcə onları başqa müəllifə keçirin və ya silin.'
                      : 'Bu qeyd hələ də başqa qeydlərdə istifadə olunur.'
            return { ok: false, error: hint }
        }
        console.error('Admin delete failed:', collectionKey, error)
        return { ok: false, error: 'Silmək alınmadı. Bir az sonra yenidən cəhd edin.' }
    }
}
