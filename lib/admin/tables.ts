import 'server-only'

import * as s from '@/lib/db/schema'

/** Pairs each admin collection key (lib/admin/collections.ts) with its table. */
export const tables = {
    'homepage-bento': s.homepageBento,
    services: s.services,
    preschool: s.preschoolServices,
    trainings: s.trainings,
    countries: s.countries,
    universities: s.universities,
    fairs: s.fairs,
    posts: s.posts,
    authors: s.authors,
    'blog-categories': s.blogCategories,
    news: s.news,
    'news-categories': s.newsCategories,
    faqs: s.faqs,
    testimonials: s.testimonials,
} as const

export type CollectionKey = keyof typeof tables

/**
 * Every admin table has `id` and `updatedAt`; the rest of the columns differ,
 * which Drizzle can't express for a table chosen at runtime. Callers treat the
 * table as this shape for query building, and the values they write have
 * already been validated against the collection's field config.
 */
export type AnyAdminTable = typeof s.faqs

export function getTable(key: string): AnyAdminTable | null {
    return key in tables ? (tables[key as CollectionKey] as unknown as AnyAdminTable) : null
}
