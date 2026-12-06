/**
 * Shapes the public site receives from lib/content.ts.
 *
 * They are the database rows with every Date turned into an ISO string, so they
 * cross the server → client component boundary unchanged. Images are
 * `ImageAsset` objects ({ url, alt, caption }) holding Vercel Blob URLs, and rich
 * text fields are sanitized HTML strings rendered with <RichText>.
 */
import type { InferSelectModel, Table } from 'drizzle-orm'

import type * as s from '@/lib/db/schema'

export type { ImageAsset, ContactInfo, Seo, StudyInfo } from '@/lib/db/schema'

export type Serialized<T> = {
    [K in keyof T]: T[K] extends Date ? string : T[K] extends Date | null ? string | null : T[K]
}

type Row<T extends Table> = Serialized<InferSelectModel<T>>

export type BentoRow = Row<typeof s.homepageBento>
export type Faq = Row<typeof s.faqs>
export type Testimonial = Row<typeof s.testimonials>

export type Service = Row<typeof s.services>
export type ServiceListItem = Omit<Service, 'fullDescription'>

export type PreschoolService = Row<typeof s.preschoolServices>

export type Training = Row<typeof s.trainings>
export type TrainingListItem = Omit<Training, 'content'>

export type Country = Row<typeof s.countries>
export type University = Row<typeof s.universities>
/** A university page's data: the university and the country it belongs to. */
export interface UniversityWithCountry {
    university: University
    country: Country
}

export type Fair = Row<typeof s.fairs>
export type FairListItem = Omit<Fair, 'fullDescription'>

export type Author = Row<typeof s.authors>
/** What the public blog needs about an author; email and social links stay private. */
export type PublicAuthor = Pick<Author, 'id' | 'slug' | 'name' | 'image' | 'bio'>
export type BlogCategory = Row<typeof s.blogCategories>
export type Post = Row<typeof s.posts> & { author: PublicAuthor; categories: BlogCategory[] }
export type PostListItem = Omit<Post, 'body'>

export type NewsCategory = Row<typeof s.newsCategories>
export type NewsPost = Row<typeof s.news> & { categories: NewsCategory[] }
export type NewsListItem = Omit<NewsPost, 'body'>

export interface HomepageNews {
    /** Newest first, by publishedAt (Dərc tarixi). */
    latest: NewsListItem[]
}

export interface SitemapEntry {
    slug: string
    updatedAt: string
}
