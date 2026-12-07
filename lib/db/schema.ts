import { sql } from 'drizzle-orm'
import {
    boolean,
    index,
    integer,
    jsonb,
    numeric,
    pgTable,
    text,
    timestamp,
    uuid,
} from 'drizzle-orm/pg-core'

// ─── Shared value shapes stored in jsonb columns ─────────────────────────────

/** Every image is a Vercel Blob URL plus the text that travels with it. */
export interface ImageAsset {
    url: string
    alt?: string
    caption?: string
    width?: number
    height?: number
    /**
     * Point (0–100 % from the left / top) that stays in view when a frame
     * crops the image. Missing means the centre.
     */
    focus?: { x: number; y: number }
    /** 'contain' shows the whole image over a blurred copy of itself instead of cropping it to the frame. */
    fit?: 'contain'
    /**
     * Set when `url` is a crop made in the admin: the uploaded original and the
     * crop area within it (percentages), so the crop can be reopened and changed.
     */
    source?: { url: string; width?: number; height?: number }
    crop?: { x: number; y: number; width: number; height: number; aspect: string }
}

export interface ContactInfo {
    phone?: string
    email?: string
    whatsapp?: string
}

export interface Seo {
    title?: string
    description?: string
    keywords?: string[]
}

// ─── Column helpers ──────────────────────────────────────────────────────────

const id = () => uuid().primaryKey().defaultRandom()
const slug = () => text().notNull().unique()
const createdAt = () => timestamp({ withTimezone: true }).notNull().defaultNow()
const updatedAt = () =>
    timestamp({ withTimezone: true })
        .notNull()
        .defaultNow()
        .$onUpdate(() => new Date())
const image = () => jsonb().$type<ImageAsset>()
const list = <T>() => jsonb().$type<T[]>().notNull().default(sql`'[]'::jsonb`)
const order = () => integer().notNull().default(0)
const isActive = () => boolean().notNull().default(true)
/** Rich text is stored as HTML that went through lib/rich-text.ts on the way in. */
const richText = () => text()

// ─── Homepage ────────────────────────────────────────────────────────────────

export const homepageBento = pgTable('homepage_bento', {
    id: id(),
    title: text().notNull(),
    description: text(),
    image: image(),
    icon: text(),
    link: text(),
    linkLabel: text(),
    size: text().notNull().default('small'),
    variant: text().notNull().default('light'),
    order: order(),
    isActive: isActive(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
})

export const faqs = pgTable('faqs', {
    id: id(),
    question: text().notNull(),
    answer: text().notNull(),
    category: text().notNull().default('general'),
    order: order(),
    isActive: isActive(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
})

export const testimonials = pgTable('testimonials', {
    id: id(),
    name: text().notNull(),
    position: text(),
    company: text(),
    testimonial: text().notNull(),
    image: image(),
    rating: integer().notNull().default(5),
    program: text().notNull().default('general'),
    order: order(),
    isActive: isActive(),
    featured: boolean().notNull().default(false),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
})

// ─── Services, preschool, training ───────────────────────────────────────────

export const services = pgTable('services', {
    id: id(),
    slug: slug(),
    title: text().notNull(),
    shortDescription: text().notNull(),
    fullDescription: richText(),
    featuredImage: image(),
    gallery: list<ImageAsset>(),
    keyFeatures: list<{ feature: string; description?: string }>(),
    targetAudience: list<string>(),
    category: text(),
    duration: text(),
    priceRange: text(),
    contactInfo: jsonb().$type<ContactInfo>(),
    scheduleInfo: text(),
    requirements: list<string>(),
    order: order(),
    isActive: isActive(),
    isFeatured: boolean().notNull().default(false),
    seoTitle: text(),
    seoDescription: text(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
})

export const preschoolServices = pgTable('preschool_services', {
    id: id(),
    slug: slug(),
    title: text().notNull(),
    shortDescription: text().notNull(),
    fullDescription: richText(),
    featuredImage: image(),
    gallery: list<ImageAsset>(),
    keyFeatures: list<{ feature: string; description?: string }>(),
    targetAgeGroup: text(),
    duration: text(),
    priceRange: text(),
    contactInfo: jsonb().$type<ContactInfo>(),
    scheduleInfo: text(),
    requirements: list<string>(),
    activities: list<{ activity: string; description?: string }>(),
    learningOutcomes: list<string>(),
    order: order(),
    isActive: isActive(),
    isFeatured: boolean().notNull().default(false),
    seoTitle: text(),
    seoDescription: text(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
})

export const trainings = pgTable('trainings', {
    id: id(),
    slug: slug(),
    title: text().notNull(),
    description: text(),
    content: richText(),
    featuredImage: image(),
    duration: text(),
    level: text(),
    price: numeric({ mode: 'number' }),
    category: text(),
    instructor: text(),
    startDate: timestamp({ withTimezone: true }),
    endDate: timestamp({ withTimezone: true }),
    isActive: isActive(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
})

// ─── Study abroad ────────────────────────────────────────────────────────────

export interface StudyInfo {
    language?: string
    currency?: string
    averageCost?: string
    livingCost?: string
    applicationDeadline?: string
    visaRequirements?: string[]
}

export const countries = pgTable('countries', {
    id: id(),
    slug: slug(),
    name: text().notNull(),
    nameAz: text().notNull(),
    shortDescription: text().notNull(),
    fullDescription: richText(),
    flagImage: image(),
    coverImage: image(),
    gallery: list<ImageAsset>(),
    highlights: list<{ title: string; description?: string; icon?: string }>(),
    studyInfo: jsonb().$type<StudyInfo>(),
    popularPrograms: list<string>(),
    universitiesCount: integer(),
    order: order(),
    isActive: isActive(),
    isFeatured: boolean().notNull().default(false),
    seoTitle: text(),
    seoDescription: text(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
})

export const universities = pgTable('universities', {
    id: id(),
    slug: slug(),
    name: text().notNull(),
    // Restrict: a country with universities can't be deleted out from under them.
    countryId: uuid()
        .notNull()
        .references(() => countries.id, { onDelete: 'restrict' }),
    logo: image(),
    coverImage: image(),
    gallery: list<ImageAsset>(),
    shortDescription: text(),
    fullDescription: richText(),
    ranking: text(),
    established: integer(),
    studentCount: text(),
    location: text(),
    programs: list<string>(),
    facilities: list<string>(),
    admissionInfo: text(),
    scholarships: text(),
    contactInfo: jsonb().$type<{ website?: string; email?: string; phone?: string }>(),
    order: order(),
    isActive: isActive(),
    isFeatured: boolean().notNull().default(false),
    seoTitle: text(),
    seoDescription: text(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
})

export const fairs = pgTable('fairs', {
    id: id(),
    slug: slug(),
    name: text().notNull(),
    startDate: timestamp({ withTimezone: true }).notNull(),
    endDate: timestamp({ withTimezone: true }),
    location: text().notNull(),
    shortDescription: text().notNull(),
    fullDescription: richText(),
    coverImage: image(),
    participatingUniversities: list<{ universityName: string; country?: string; logo?: ImageAsset }>(),
    registrationLink: text(),
    status: text().notNull().default('upcoming'),
    order: order(),
    isActive: isActive(),
    seoTitle: text(),
    seoDescription: text(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
})

// ─── Blog ────────────────────────────────────────────────────────────────────

export const authors = pgTable('authors', {
    id: id(),
    slug: slug(),
    name: text().notNull(),
    image: image(),
    bio: richText(),
    email: text(),
    socialLinks: jsonb().$type<{ twitter?: string; linkedin?: string; website?: string }>(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
})

export const blogCategories = pgTable('blog_categories', {
    id: id(),
    slug: slug(),
    title: text().notNull(),
    description: text(),
    color: text(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
})

export const posts = pgTable('posts', {
    id: id(),
    slug: slug(),
    title: text().notNull(),
    authorId: uuid()
        .notNull()
        .references(() => authors.id, { onDelete: 'restrict' }),
    mainImage: image(),
    // Category ids, kept as an array rather than a join table: the admin edits a
    // post as one document, and deleting a category strips its id from here.
    categoryIds: uuid().array().notNull().default(sql`'{}'::uuid[]`),
    publishedAt: timestamp({ withTimezone: true }).notNull(),
    excerpt: text(),
    body: richText(),
    featured: boolean().notNull().default(false),
    seo: jsonb().$type<Seo>(),
    isActive: isActive(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
})

// ─── News ────────────────────────────────────────────────────────────────────

export const newsCategories = pgTable('news_categories', {
    id: id(),
    slug: slug(),
    title: text().notNull(),
    description: text(),
    color: text(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
})

export const news = pgTable('news', {
    id: id(),
    slug: slug(),
    title: text().notNull(),
    mainImage: image(),
    categoryIds: uuid().array().notNull().default(sql`'{}'::uuid[]`),
    publishedAt: timestamp({ withTimezone: true }).notNull(),
    excerpt: text(),
    body: richText(),
    featured: boolean().notNull().default(false),
    seo: jsonb().$type<Seo>(),
    isActive: isActive(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
})

// ─── Admin sign-in ───────────────────────────────────────────────────────────

/** Failed /admin/login attempts, for rate limiting (lib/admin/session-actions.ts). */
export const adminLoginAttempts = pgTable(
    'admin_login_attempts',
    {
        id: id(),
        ip: text().notNull(),
        createdAt: createdAt(),
    },
    (t) => [index('admin_login_attempts_created_at_idx').on(t.createdAt)],
)

/**
 * Single row (id = 1). Sessions issued before sessionsValidAfter are rejected,
 * which is how "sign out on all devices" works (lib/admin/auth.ts).
 */
/** One row per contact/registration email sent; read by the per-IP rate limit. */
export const formSubmissions = pgTable(
    'form_submissions',
    {
        id: id(),
        ip: text().notNull(),
        createdAt: createdAt(),
    },
    (t) => [index('form_submissions_created_at_idx').on(t.createdAt)],
)

export const adminSettings = pgTable('admin_settings', {
    id: integer().primaryKey().default(1),
    sessionsValidAfter: timestamp({ withTimezone: true }).notNull().defaultNow(),
})
