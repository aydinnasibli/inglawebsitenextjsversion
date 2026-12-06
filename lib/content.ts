import 'server-only'

import { cache } from 'react'
import { and, asc, desc, eq, getTableColumns, isNotNull, sql } from 'drizzle-orm'

import { db } from '@/lib/db'
import {
    authors,
    blogCategories,
    countries,
    fairs,
    faqs,
    homepageBento,
    news,
    newsCategories,
    posts,
    preschoolServices,
    services,
    testimonials,
    trainings,
    universities,
} from '@/lib/db/schema'
import type {
    BentoRow,
    BlogCategory,
    Country,
    Fair,
    FairListItem,
    Faq,
    HomepageNews,
    ImageAsset,
    NewsCategory,
    NewsListItem,
    NewsPost,
    Post,
    PostListItem,
    PreschoolService,
    PublicAuthor,
    Serialized,
    Service,
    ServiceListItem,
    SitemapEntry,
    Testimonial,
    Training,
    TrainingListItem,
    University,
    UniversityWithCountry,
} from '@/types/content'

// Public, read-only queries for the site. Every function returns only rows the
// admin has left active, already serialized for client components. Each one is
// wrapped in React's cache() so generateMetadata and the page share one query
// per request.

function serialize<T extends Record<string, unknown>>(row: T): Serialized<T> {
    const out: Record<string, unknown> = {}
    for (const [key, value] of Object.entries(row)) {
        out[key] = value instanceof Date ? value.toISOString() : value
    }
    return out as Serialized<T>
}

function without<T extends Record<string, unknown>, K extends keyof T>(columns: T, ...keys: K[]): Omit<T, K> {
    const copy = { ...columns }
    for (const key of keys) delete copy[key]
    return copy
}

// Only what the public blog shows. Email and social links never leave the server.
const publicAuthorColumns = {
    id: authors.id,
    slug: authors.slug,
    name: authors.name,
    image: authors.image,
    bio: authors.bio,
}

function byIds<T extends { id: string }>(rows: T[]) {
    const map = new Map(rows.map((row) => [row.id, row]))
    return (ids: string[]) => ids.map((id) => map.get(id)).filter((row): row is T => Boolean(row))
}

// ─── Homepage ────────────────────────────────────────────────────────────────

export const getHomepageBento = cache(async (): Promise<BentoRow[]> => {
    const rows = await db
        .select()
        .from(homepageBento)
        .where(eq(homepageBento.isActive, true))
        .orderBy(asc(homepageBento.order))
    return rows.map(serialize)
})

/** One cover image per site section, for the bento fallback when no cards exist. */
export const getBentoCategoryImages = cache(async () => {
    const [service, country, preschool, training] = await Promise.all([
        db
            .select({ img: services.featuredImage })
            .from(services)
            .where(and(eq(services.isActive, true), isNotNull(services.featuredImage)))
            .orderBy(desc(services.isFeatured), asc(services.order))
            .limit(1),
        db
            .select({ img: countries.coverImage })
            .from(countries)
            .where(and(eq(countries.isActive, true), isNotNull(countries.coverImage)))
            .orderBy(desc(countries.isFeatured), asc(countries.order))
            .limit(1),
        db
            .select({ img: preschoolServices.featuredImage })
            .from(preschoolServices)
            .where(and(eq(preschoolServices.isActive, true), isNotNull(preschoolServices.featuredImage)))
            .orderBy(asc(preschoolServices.order))
            .limit(1),
        db
            .select({ img: trainings.featuredImage })
            .from(trainings)
            .where(and(eq(trainings.isActive, true), isNotNull(trainings.featuredImage)))
            .orderBy(sql`${trainings.startDate} desc nulls last`)
            .limit(1),
    ])
    const pick = (rows: { img: ImageAsset | null }[]) => rows[0]?.img ?? null
    return {
        services: pick(service),
        studyabroad: pick(country),
        preschool: pick(preschool),
        training: pick(training),
    }
})

export const getFaqs = cache(async (): Promise<Faq[]> => {
    const rows = await db.select().from(faqs).where(eq(faqs.isActive, true)).orderBy(asc(faqs.order))
    return rows.map(serialize)
})

export const getTestimonials = cache(async (): Promise<Testimonial[]> => {
    const rows = await db
        .select()
        .from(testimonials)
        .where(eq(testimonials.isActive, true))
        .orderBy(desc(testimonials.featured), asc(testimonials.order))
    return rows.map(serialize)
})

// ─── Services ────────────────────────────────────────────────────────────────

export const getServices = cache(async (): Promise<ServiceListItem[]> => {
    const rows = await db
        .select(without(getTableColumns(services), 'fullDescription'))
        .from(services)
        .where(eq(services.isActive, true))
        .orderBy(desc(services.isFeatured), asc(services.order))
    return rows.map(serialize)
})

export const getServiceBySlug = cache(async (slug: string): Promise<Service | null> => {
    const [row] = await db
        .select()
        .from(services)
        .where(and(eq(services.slug, slug), eq(services.isActive, true)))
        .limit(1)
    return row ? serialize(row) : null
})

export const getServiceSlugs = cache(async (): Promise<string[]> => {
    const rows = await db.select({ slug: services.slug }).from(services).where(eq(services.isActive, true))
    return rows.map((r) => r.slug)
})

// ─── Preschool ───────────────────────────────────────────────────────────────

export const getPreschoolServices = cache(async (): Promise<PreschoolService[]> => {
    const rows = await db
        .select()
        .from(preschoolServices)
        .where(eq(preschoolServices.isActive, true))
        .orderBy(asc(preschoolServices.order))
    return rows.map(serialize)
})

export const getPreschoolServiceBySlug = cache(async (slug: string): Promise<PreschoolService | null> => {
    const [row] = await db
        .select()
        .from(preschoolServices)
        .where(and(eq(preschoolServices.slug, slug), eq(preschoolServices.isActive, true)))
        .limit(1)
    return row ? serialize(row) : null
})

export const getPreschoolSlugs = cache(async (): Promise<string[]> => {
    const rows = await db
        .select({ slug: preschoolServices.slug })
        .from(preschoolServices)
        .where(eq(preschoolServices.isActive, true))
    return rows.map((r) => r.slug)
})

// ─── Training ────────────────────────────────────────────────────────────────

export const getTrainings = cache(async (): Promise<TrainingListItem[]> => {
    const rows = await db
        .select(without(getTableColumns(trainings), 'content'))
        .from(trainings)
        .where(eq(trainings.isActive, true))
        .orderBy(sql`${trainings.startDate} desc nulls last`)
    return rows.map(serialize)
})

export const getTrainingBySlug = cache(async (slug: string): Promise<Training | null> => {
    const [row] = await db
        .select()
        .from(trainings)
        .where(and(eq(trainings.slug, slug), eq(trainings.isActive, true)))
        .limit(1)
    return row ? serialize(row) : null
})

export const getTrainingSlugs = cache(async (): Promise<string[]> => {
    const rows = await db.select({ slug: trainings.slug }).from(trainings).where(eq(trainings.isActive, true))
    return rows.map((r) => r.slug)
})

// ─── Study abroad ────────────────────────────────────────────────────────────

/** Active universities per country, for countries that leave the count empty. */
async function universityCounts(): Promise<Map<string, number>> {
    const rows = await db
        .select({ countryId: universities.countryId, n: sql<number>`count(*)::int` })
        .from(universities)
        .where(eq(universities.isActive, true))
        .groupBy(universities.countryId)
    return new Map(rows.map((r) => [r.countryId, r.n]))
}

export const getCountries = cache(async (): Promise<Country[]> => {
    const [rows, counts] = await Promise.all([
        db
            .select()
            .from(countries)
            .where(eq(countries.isActive, true))
            .orderBy(desc(countries.isFeatured), asc(countries.order)),
        universityCounts(),
    ])
    return rows.map((row) => ({
        ...serialize(row),
        universitiesCount: row.universitiesCount ?? counts.get(row.id) ?? null,
    }))
})

export const getCountryBySlug = cache(async (slug: string): Promise<Country | null> => {
    const [row] = await db
        .select()
        .from(countries)
        .where(and(eq(countries.slug, slug), eq(countries.isActive, true)))
        .limit(1)
    return row ? serialize(row) : null
})

export const getCountrySlugs = cache(async (): Promise<string[]> => {
    const rows = await db.select({ slug: countries.slug }).from(countries).where(eq(countries.isActive, true))
    return rows.map((r) => r.slug)
})

export const getUniversitiesByCountry = cache(async (countryId: string): Promise<University[]> => {
    const rows = await db
        .select()
        .from(universities)
        .where(and(eq(universities.countryId, countryId), eq(universities.isActive, true)))
        .orderBy(desc(universities.isFeatured), asc(universities.order))
    return rows.map(serialize)
})

/**
 * One university and its country, for /studyabroad/[country]/[university].
 * Both must be active, and the university must belong to that country, so a
 * university slug under the wrong country is a 404 rather than a duplicate page.
 */
export const getUniversityBySlug = cache(
    async (countrySlug: string, universitySlug: string): Promise<UniversityWithCountry | null> => {
        const [row] = await db
            .select({ university: universities, country: countries })
            .from(universities)
            .innerJoin(countries, eq(universities.countryId, countries.id))
            .where(
                and(
                    eq(universities.slug, universitySlug),
                    eq(universities.isActive, true),
                    eq(countries.slug, countrySlug),
                    eq(countries.isActive, true),
                ),
            )
            .limit(1)
        return row ? { university: serialize(row.university), country: serialize(row.country) } : null
    },
)

/**
 * Whether a university page has anything to read beyond its name and logo.
 * Most universities only have those two (the admin edits nothing else), so
 * their pages exist for the logo links but stay out of search: the page sets
 * noindex and the sitemap leaves them out.
 */
export function universityHasDetails(
    u: Pick<
        University,
        | 'shortDescription' | 'fullDescription' | 'ranking' | 'established' | 'studentCount'
        | 'location' | 'programs' | 'facilities' | 'admissionInfo' | 'scholarships'
    >,
): boolean {
    return Boolean(
        u.shortDescription || u.fullDescription || u.ranking || u.established || u.studentCount
        || u.location || u.programs?.length || u.facilities?.length || u.admissionInfo || u.scholarships,
    )
}

/** Every active university's route params, for generateStaticParams. */
export const getUniversityParams = cache(async (): Promise<{ slug: string; university: string }[]> => {
    return db
        .select({ slug: countries.slug, university: universities.slug })
        .from(universities)
        .innerJoin(countries, eq(universities.countryId, countries.id))
        .where(and(eq(universities.isActive, true), eq(countries.isActive, true)))
})

// ─── Fairs ───────────────────────────────────────────────────────────────────

const BAKU_OFFSET_MS = 4 * 60 * 60 * 1000

/** End of the given moment's calendar day in Baku (UTC+4). */
function endOfBakuDay(date: Date): number {
    const local = new Date(date.getTime() + BAKU_OFFSET_MS)
    local.setUTCHours(23, 59, 59, 999)
    return local.getTime() - BAKU_OFFSET_MS
}

/**
 * "upcoming" before the start, "ongoing" until the end date's day is over (or
 * the start day's, for one-day fairs), "completed" after. Pages refresh at
 * least every 10 minutes, so the label follows the calendar by itself.
 */
function fairStatus(start: Date, end: Date | null): 'upcoming' | 'ongoing' | 'completed' {
    const now = Date.now()
    if (now < start.getTime()) return 'upcoming'
    return now <= endOfBakuDay(end ?? start) ? 'ongoing' : 'completed'
}

export const getFairs = cache(async (): Promise<FairListItem[]> => {
    const rows = await db
        .select(without(getTableColumns(fairs), 'fullDescription'))
        .from(fairs)
        .where(eq(fairs.isActive, true))
        .orderBy(desc(fairs.startDate))
    return rows.map((row) => ({ ...serialize(row), status: fairStatus(row.startDate, row.endDate) }))
})

export const getFairBySlug = cache(async (slug: string): Promise<Fair | null> => {
    const [row] = await db
        .select()
        .from(fairs)
        .where(and(eq(fairs.slug, slug), eq(fairs.isActive, true)))
        .limit(1)
    return row ? { ...serialize(row), status: fairStatus(row.startDate, row.endDate) } : null
})

export const getFairSlugs = cache(async (): Promise<string[]> => {
    const rows = await db.select({ slug: fairs.slug }).from(fairs).where(eq(fairs.isActive, true))
    return rows.map((r) => r.slug)
})

// ─── Blog ────────────────────────────────────────────────────────────────────

export const getBlogCategories = cache(async (): Promise<BlogCategory[]> => {
    const rows = await db.select().from(blogCategories).orderBy(asc(blogCategories.title))
    return rows.map(serialize)
})

export const getPosts = cache(async (): Promise<PostListItem[]> => {
    const [rows, categories] = await Promise.all([
        db
            .select({ post: without(getTableColumns(posts), 'body'), author: publicAuthorColumns })
            .from(posts)
            .innerJoin(authors, eq(posts.authorId, authors.id))
            .where(eq(posts.isActive, true))
            .orderBy(desc(posts.publishedAt)),
        getBlogCategories(),
    ])
    const resolve = byIds(categories)
    return rows.map(({ post, author }) => ({
        ...serialize(post),
        author: author as PublicAuthor,
        categories: resolve(post.categoryIds),
    }))
})

export const getPostBySlug = cache(async (slug: string): Promise<Post | null> => {
    const [[row], categories] = await Promise.all([
        db
            .select({ post: posts, author: publicAuthorColumns })
            .from(posts)
            .innerJoin(authors, eq(posts.authorId, authors.id))
            .where(and(eq(posts.slug, slug), eq(posts.isActive, true)))
            .limit(1),
        getBlogCategories(),
    ])
    if (!row) return null
    return {
        ...serialize(row.post),
        author: row.author as PublicAuthor,
        categories: byIds(categories)(row.post.categoryIds),
    }
})

export const getPostSlugs = cache(async (): Promise<string[]> => {
    const rows = await db.select({ slug: posts.slug }).from(posts).where(eq(posts.isActive, true))
    return rows.map((r) => r.slug)
})

// ─── News ────────────────────────────────────────────────────────────────────

/** How many stories the homepage news carousel cycles through. */
export const HOMEPAGE_NEWS_COUNT = 5

export const getNewsCategories = cache(async (): Promise<NewsCategory[]> => {
    const rows = await db.select().from(newsCategories).orderBy(asc(newsCategories.title))
    return rows.map(serialize)
})

export const getNews = cache(async (): Promise<NewsListItem[]> => {
    const [rows, categories] = await Promise.all([
        db
            .select(without(getTableColumns(news), 'body'))
            .from(news)
            .where(eq(news.isActive, true))
            .orderBy(desc(news.publishedAt)),
        getNewsCategories(),
    ])
    const resolve = byIds(categories)
    return rows.map((row) => ({ ...serialize(row), categories: resolve(row.categoryIds) }))
})

export const getNewsBySlug = cache(async (slug: string): Promise<NewsPost | null> => {
    const [[row], categories] = await Promise.all([
        db
            .select()
            .from(news)
            .where(and(eq(news.slug, slug), eq(news.isActive, true)))
            .limit(1),
        getNewsCategories(),
    ])
    if (!row) return null
    return { ...serialize(row), categories: byIds(categories)(row.categoryIds) }
})

export const getNewsSlugs = cache(async (): Promise<string[]> => {
    const rows = await db.select({ slug: news.slug }).from(news).where(eq(news.isActive, true))
    return rows.map((r) => r.slug)
})

/**
 * The five newest stories by Dərc tarixi (publishedAt), for the homepage
 * carousel. The "Seçilmiş" flag does not jump the queue here: it only picks
 * the big card on the /news page.
 */
export const getHomepageNews = cache(async (): Promise<HomepageNews> => {
    const all = await getNews()
    return { latest: all.slice(0, HOMEPAGE_NEWS_COUNT) }
})

// ─── Sitemap ─────────────────────────────────────────────────────────────────

/**
 * University pages worth indexing (see universityHasDetails). Their slug is
 * "country/university", so they sit under /studyabroad/ in the sitemap.
 */
async function universitySitemapEntries(): Promise<SitemapEntry[]> {
    const rows = await db
        .select({
            countrySlug: countries.slug,
            university: getTableColumns(universities),
        })
        .from(universities)
        .innerJoin(countries, eq(universities.countryId, countries.id))
        .where(and(eq(universities.isActive, true), eq(countries.isActive, true)))
    return rows
        .filter((r) => universityHasDetails(r.university))
        .map((r) => ({
            slug: `${r.countrySlug}/${r.university.slug}`,
            updatedAt: r.university.updatedAt.toISOString(),
        }))
}

export async function getSitemapEntries(): Promise<Record<
    'posts' | 'news' | 'services' | 'countries' | 'universities' | 'preschool' | 'trainings' | 'fairs',
    SitemapEntry[]
>> {
    const entries = (table: typeof posts | typeof news | typeof services | typeof countries
        | typeof preschoolServices | typeof trainings | typeof fairs) =>
        db
            .select({ slug: table.slug, updatedAt: table.updatedAt })
            .from(table)
            .where(eq(table.isActive, true))
            .then((rows) => rows.map((r) => ({ slug: r.slug, updatedAt: r.updatedAt.toISOString() })))

    const [p, n, sv, c, u, ps, t, f] = await Promise.all([
        entries(posts),
        entries(news),
        entries(services),
        entries(countries),
        universitySitemapEntries(),
        entries(preschoolServices),
        entries(trainings),
        entries(fairs),
    ])
    return { posts: p, news: n, services: sv, countries: c, universities: u, preschool: ps, trainings: t, fairs: f }
}
