// app/blog/[slug]/page.tsx
import { Metadata } from 'next'
import Image from 'next/image'
import { CmsImage } from '@/components/CmsImage'
import { notFound } from 'next/navigation'
import { CalendarDays, User } from 'lucide-react'
import { RichText } from '@/components/rich-text'
import { getPostBySlug, getPostSlugs, getPosts } from '@/lib/content'
import { Breadcrumbs } from '@/components/PageHeader'
import MoreArticles from '@/components/MoreArticles'
import ContactCta from '@/components/ContactCta'
import { JsonLd, articleSchema, breadcrumbSchema } from '@/lib/structured-data'
import { socialImage } from '@/lib/social-image'
import { formatDate } from '@/lib/format-date'
import { excerptFrom, toPlainText, toTextBlocks } from '@/lib/plain-text'
import type { Post } from '@/types/content'
import { openGraph, searchTitle } from '@/lib/seo'

export const revalidate = 600

interface Props {
    params: Promise<{ slug: string }>
}

/** Plain-text summary for meta tags and JSON-LD; migrated excerpts can hold markdown. */
function summary(post: Post): string | undefined {
    return excerptFrom(post.excerpt) || excerptFrom(post.body) || undefined
}

// The hero spans max-w-5xl (64rem) of container-page, the full width below that.
const HERO_IMAGE_SIZES = '(min-width: 1112px) 1024px, 92vw'

export async function generateStaticParams() {
    try {
        const slugs = await getPostSlugs()
        return slugs.map((slug) => ({
            slug,
        }))
    } catch (e) {
        console.error("Failed to generate static params for blog", e);
        return [];
    }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { slug } = await params
    const post = await getPostBySlug(slug)

    if (!post) {
        return {
            title: 'Post Not Found',
        }
    }

    const ogImage = socialImage(post.mainImage, post.title)
    // Editors' SEO title as typed; otherwise the headline, shortened for
    // search results. Share previews keep the full headline.
    const title = post.seo?.title || searchTitle(post.title)
    const shareTitle = post.seo?.title || post.title
    const description = toPlainText(post.seo?.description) || summary(post)

    return {
        title,
        description,
        alternates: { canonical: `/blog/${slug}` },
        openGraph: openGraph({
            path: `/blog/${slug}`,
            type: 'article',
            title: shareTitle,
            description,
            publishedTime: post.publishedAt,
            modifiedTime: post.updatedAt ?? post.publishedAt,
            authors: post.author?.name ? [post.author.name] : undefined,
            images: ogImage ? [ogImage] : [],
        }),
    }
}

export default async function BlogPostPage({ params }: Props) {
    const { slug } = await params
    const post = await getPostBySlug(slug)

    if (!post) {
        notFound()
    }

    // Some migrated posts keep all their text in the excerpt and have no body
    // text (or only an image). Show that excerpt as the article's text instead
    // of leaving a blank area under the picture.
    const leadBlocks = toPlainText(post.body) ? [] : toTextBlocks(post.excerpt)

    const morePosts = (await getPosts())
        .filter((p) => p.id !== post.id)
        .slice(0, 3)

    return (
        <>
            <JsonLd
                data={[
                    articleSchema({
                        type: 'BlogPosting',
                        headline: post.title,
                        description: summary(post),
                        path: `/blog/${slug}`,
                        imageUrl: post.mainImage?.url,
                        publishedAt: post.publishedAt,
                        updatedAt: post.updatedAt,
                        authorName: post.author?.name,
                    }),
                    breadcrumbSchema([
                        { name: 'Ana Səhifə', path: '/' },
                        { name: 'Blog', path: '/blog' },
                        { name: post.title },
                    ]),
                ]}
            />
            <article className="flex-1 bg-background-light py-12 md:py-16">
                <div className="container-page">
                    <div className="max-w-5xl mx-auto">
                        <Breadcrumbs
                            tone="light"
                            className="mb-8"
                            items={[
                                { label: 'Ana Səhifə', href: '/' },
                                { label: 'Blog', href: '/blog' },
                                { label: post.title },
                            ]}
                        />

                        <header className="mb-12 text-center max-w-4xl mx-auto">
                            {post.categories.length > 0 && (
                                <div className="flex flex-wrap justify-center gap-2 mb-6">
                                    {post.categories.map((category) => (
                                        <span
                                            key={category.id}
                                            className="px-4 py-1.5 rounded-full text-sm font-bold bg-primary/15 text-slate-900 uppercase tracking-wider"
                                        >
                                            {category.title}
                                        </span>
                                    ))}
                                </div>
                            )}

                            <h1 className="text-page-title font-black mb-8 tracking-tight text-balance text-slate-900">
                                {post.title}
                            </h1>

                            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-slate-500">
                                {post.author && (
                                    <div className="flex items-center gap-3">
                                        {post.author.image ? (
                                            <Image
                                                src={post.author.image.url}
                                                alt={post.author.name}
                                                width={40}
                                                height={40}
                                                className="size-10 object-cover rounded-full ring-2 ring-primary/20"
                                            />
                                        ) : (
                                            <div className="size-10 rounded-full bg-slate-200 flex items-center justify-center text-slate-400">
                                                <User className="w-5 h-5" aria-hidden="true" />
                                            </div>
                                        )}
                                        <span className="font-medium text-slate-700">{post.author.name}</span>
                                    </div>
                                )}
                                <span className="hidden md:inline text-slate-300">•</span>
                                <div className="flex items-center gap-2">
                                    <CalendarDays className="w-5 h-5" aria-hidden="true" />
                                    <time dateTime={post.publishedAt} className="font-medium">
                                        {formatDate(post.publishedAt)}
                                    </time>
                                </div>
                            </div>
                        </header>

                        {post.mainImage && (
                            <div className="relative w-full aspect-video mb-12 md:mb-16 rounded-3xl overflow-hidden shadow-2xl border border-slate-200">
                                <CmsImage
                                    image={post.mainImage}
                                    alt={post.mainImage.alt || post.title}
                                    sizes={HERO_IMAGE_SIZES}
                                    loading="eager"
                                    fetchPriority="high"
                                    className="object-cover"
                                />
                                <div className="absolute inset-0 bg-linear-to-t from-black/20 to-transparent"></div>
                            </div>
                        )}
                    </div>

                    {/* The reading column: about 70 characters a line. */}
                    <div className="max-w-measure mx-auto">
                        <div className="prose prose-lg prose-slate max-w-none prose-headings:font-bold prose-a:text-slate-900 prose-a:decoration-primary prose-a:decoration-2 prose-a:underline-offset-4 hover:prose-a:decoration-slate-900 prose-img:rounded-xl">
                            {leadBlocks.length > 0 && (
                                <div className="rich-text not-prose">
                                    {leadBlocks.map((block, i) =>
                                        block.kind === 'heading'
                                            ? <h2 key={i}>{block.text}</h2>
                                            : <p key={i}>{block.text}</p>
                                    )}
                                </div>
                            )}
                            <RichText html={post.body} className="not-prose" />
                        </div>

                        {post.author?.bio && (
                            <div className="mt-20 pt-10 border-t border-slate-200">
                                <div className="flex flex-col md:flex-row items-center md:items-start gap-6 bg-slate-50 p-8 rounded-2xl">
                                    {post.author.image ? (
                                        <Image
                                            src={post.author.image.url}
                                            alt={post.author.name}
                                            width={100}
                                            height={100}
                                            className="size-[100px] object-cover rounded-full ring-4 ring-primary/20"
                                        />
                                    ) : (
                                        <div className="size-24 rounded-full bg-slate-200 flex items-center justify-center text-slate-400">
                                            <User className="w-10 h-10" aria-hidden="true" />
                                        </div>
                                    )}
                                    <div className="text-center md:text-left">
                                        <h2 className="text-xl font-bold mb-2 text-slate-900">
                                            {post.author.name}
                                        </h2>
                                        <RichText
                                            html={post.author.bio}
                                            className="text-slate-600 text-sm leading-relaxed [&_p]:mb-0"
                                        />
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    <MoreArticles heading="Son Məqalələr" basePath="/blog" items={morePosts} />
                    <ContactCta className="mt-16" />
                </div>
            </article>
        </>
    )
}
