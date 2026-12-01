import 'server-only'

import { asc, desc, eq, getTableColumns, ilike, sql, type SQL } from 'drizzle-orm'
import type { AnyPgColumn } from 'drizzle-orm/pg-core'

import { db } from '@/lib/db'
import type { ImageAsset } from '@/lib/db/schema'

import { getAdmin } from './auth'
import { collections, getCollection, type Collection } from './collections'
import type { Field, Option } from './fields'
import { getTable, tables, type AnyAdminTable, type CollectionKey } from './tables'

/**
 * Every exported query checks admin access itself. The panel layout's check is
 * not enough: Next renders a page (and serializes its props) even when the
 * layout above it doesn't render {children}, and client navigations skip the
 * layout entirely.
 */
async function assertAdmin() {
    if (!(await getAdmin())) throw new Error('Not authorized')
}

function column(table: AnyAdminTable, name: string): AnyPgColumn {
    const col = (getTableColumns(table) as Record<string, AnyPgColumn>)[name]
    if (!col) throw new Error(`Unknown column "${name}" on admin table`)
    return col
}

function orderBy(collection: Collection, table: AnyAdminTable): SQL[] {
    return collection.sort.map(({ field, dir }) =>
        dir === 'asc' ? sql`${column(table, field)} asc nulls last` : sql`${column(table, field)} desc nulls last`,
    )
}

export interface ListRow {
    id: string
    title: string
    subtitle: string | null
    image: ImageAsset | null
    isActive: boolean | null
    slug: string | null
    updatedAt: string
}

export async function listEntries(collection: Collection, query?: string): Promise<ListRow[]> {
    await assertAdmin()
    const table = getTable(collection.key)!
    const columns = getTableColumns(table) as Record<string, AnyPgColumn>
    const titleCol = column(table, collection.titleField)

    const rows = await db
        .select({
            id: table.id,
            title: titleCol,
            subtitle: collection.subtitleField ? column(table, collection.subtitleField) : sql<null>`null`,
            image: collection.imageField ? column(table, collection.imageField) : sql<null>`null`,
            isActive: collection.hasActive ? column(table, 'isActive') : sql<null>`null`,
            slug: columns.slug ?? sql<null>`null`,
            updatedAt: table.updatedAt,
        })
        .from(table)
        .where(query ? ilike(titleCol, `%${query.replace(/[\\%_]/g, '\\$&')}%`) : undefined)
        .orderBy(...orderBy(collection, table))
        .limit(500)

    return rows.map((r) => {
        const subtitle = r.subtitle as unknown
        return {
        id: r.id as string,
        title: (r.title as string) || 'Untitled',
        subtitle: subtitle instanceof Date ? subtitle.toISOString() : subtitle == null ? null : String(subtitle),
        image: (r.image as ImageAsset | null) ?? null,
        isActive: (r.isActive as boolean | null) ?? null,
        slug: (r.slug as string | null) ?? null,
        updatedAt: (r.updatedAt as Date).toISOString(),
        }
    })
}

export async function getEntry(collection: Collection, id: string): Promise<Record<string, unknown> | null> {
    await assertAdmin()
    const table = getTable(collection.key)!
    const [row] = await db.select().from(table).where(eq(table.id, id)).limit(1)
    return (row as Record<string, unknown> | undefined) ?? null
}

/** Options for every reference / references field in a form, keyed by field name. */
export async function referenceOptions(fields: Field[]): Promise<Record<string, Option[]>> {
    await assertAdmin()
    const refFields = fields.filter(
        (f): f is Extract<Field, { type: 'reference' | 'references' }> => f.type === 'reference' || f.type === 'references',
    )
    const entries = await Promise.all(
        refFields.map(async (field) => {
            const target = getCollection(field.collection)!
            const table = getTable(target.key)!
            const title = column(table, target.titleField)
            const rows = await db.select({ id: table.id, title }).from(table).orderBy(asc(title))
            return [field.name, rows.map((r) => ({ value: r.id as string, label: String(r.title) }))] as const
        }),
    )
    return Object.fromEntries(entries)
}

export async function countAll(): Promise<Record<string, { total: number; hidden: number }>> {
    await assertAdmin()
    const entries = await Promise.all(
        collections.map(async (c) => {
            const table = tables[c.key as CollectionKey] as unknown as AnyAdminTable
            const [total, hidden] = await Promise.all([
                db.$count(table),
                c.hasActive ? db.$count(table, eq(column(table, 'isActive'), false)) : Promise.resolve(0),
            ])
            return [c.key, { total, hidden }] as const
        }),
    )
    return Object.fromEntries(entries)
}

/** Most recently edited entries across all collections, for the dashboard. */
export async function recentlyUpdated(limit = 8) {
    await assertAdmin()
    const perCollection = await Promise.all(
        collections.map(async (c) => {
            const table = getTable(c.key)!
            const rows = await db
                .select({ id: table.id, title: column(table, c.titleField), updatedAt: table.updatedAt })
                .from(table)
                .orderBy(desc(table.updatedAt))
                .limit(limit)
            return rows.map((r) => ({
                collection: c,
                id: r.id as string,
                title: String(r.title || 'Untitled'),
                updatedAt: r.updatedAt as Date,
            }))
        }),
    )
    return perCollection
        .flat()
        .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime())
        .slice(0, limit)
        .map((r) => ({ ...r, updatedAt: r.updatedAt.toISOString() }))
}
