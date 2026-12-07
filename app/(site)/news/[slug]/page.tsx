import { Metadata } from 'next'
import { CmsImage } from '@/components/CmsImage'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Calendar, ArrowLeft } from 'lucide-react'
import { RichText } from '@/components/rich-text'
import { getNews, getNewsBySlug, getNewsSlugs } from '@/lib/content'
import { Breadcrumbs } from '@/components/PageHeader'
import MoreArticles from '@/components/MoreArticles'
import ContactCta from '@/components/ContactCta'
import { JsonLd, articleSchema, breadcrumbSchema } from '@/lib/structured-data'
import { socialImage } from '@/lib/social-image'
import { formatDate } from '@/lib/format-date'
import { excerptFrom, toPlainText, toTextBlocks } from '@/lib/plain-text'
import type { NewsPost } from '@/types/content'
import { openGraph, searchTitle } from '@/lib/seo'

export const revalidate = 600

interface Props {
    params: Promise<{ slug: string }>
}

/** Plain-text summary for meta tags and JSON-LD; stored excerpts can hold markdown. */
function summary(post: NewsPost): string | undefined {
    return excerptFrom(post.excerpt) || excerptFrom(post.body) || undefined
}

// The hero spans max-w-5xl (64rem) of container-page, the full width below that.
const HERO_IMAGE_SIZES = '(min-width: 1112px) 1024px, 92vw'

export async function generateStaticParams() {
    try {
        const slugs = await getNewsSlugs()
        return slugs.map((slug) => ({ slug }))
    } catch (e) {
        console.error('Failed to generate static params for news', e)
        return []
    }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { slug } = await params
    const post = await getNewsBySlug(slug)
    if (!post) return { title: 'Xəbər tapılmadı' }
    const ogImage = socialImage(post.mainImage, post.title)
    // Editors' SEO title as typed; otherwise the headline, shortened for
    // search results. Share previews keep the full headline.
    const title = post.seo?.title || searchTitle(post.title)
    const shareTitle = post.seo?.title || post.title
    const description = toPlainText(post.seo?.description) || summary(post)

    return {
        title,
        description,
        alternates: { canonical: `/news/${slug}` },
        openGraph: openGraph({
            path: `/news/${slug}`,
            type: 'article',
            title: shareTitle,
            description,
            publishedTime: post.publishedAt,
            modifiedTime: post.updatedAt ?? post.publishedAt,
            images: ogImage ? [ogImage] : [],
        }),
    }
}

export default async function NewsPostPage({ params }: Props) {
    const { slug } = await params
    const post = await getNewsBySlug(slug)

    if (!post) notFound()

    // An item without body text shows its excerpt as the article's text
    // instead of leaving a blank area under the picture.
    const leadBlocks = toPlainText(post.body) ? [] : toTextBlocks(post.excerpt)

    const moreNews = (await getNews())
        .filter((n) => n.id !== post.id)
        .slice(0, 3)

    return (
        <>
            <JsonLd
                data={[
                    articleSchema({
                        type: 'NewsArticle',
                        headline: post.title,
                        description: summary(post),
                        path: `/news/${slug}`,
                        imageUrl: post.mainImage?.url,
                        publishedAt: post.publishedAt,
                        updatedAt: post.updatedAt,
                    }),
                    breadcrumbSchema([
                        { name: 'Ana Səhifə', path: '/' },
                        { name: 'Xəbərlər', path: '/news' },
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
                                { label: 'Xəbərlər', href: '/news' },
                                { label: post.title },
                            ]}
                        />

                        <header className="mb-12 text-center max-w-4xl mx-auto">
                            {post.categories.length > 0 && (
                                <div className="flex flex-wrap justify-center gap-2 mb-6">
                                    {post.categories.map((cat) => (
                                        <span key={cat.id} className="px-4 py-1.5 rounded-full text-sm font-bold bg-primary/15 text-slate-900 uppercase tracking-wider">
                                            {cat.title}
                                        </span>
                                    ))}
                                </div>
                            )}

                            <h1 className="text-page-title font-black mb-8 tracking-tight text-balance text-slate-900">
                                {post.title}
                            </h1>

                            <div className="flex items-center justify-center gap-2 text-slate-500">
                                <Calendar className="w-4 h-4" aria-hidden="true" />
                                <time dateTime={post.publishedAt} className="font-medium text-sm">
                                    {formatDate(post.publishedAt)}
                                </time>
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
                                <div className="absolute inset-0 bg-linear-to-t from-black/20 to-transparent" />
                            </div>
                        )}
                    </div>

                    {/* The reading column: about 70 characters a line. */}
                    <div className="max-w-measure mx-auto">
                        {(leadBlocks.length > 0 || post.body) && (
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
                        )}

                        <div className="mt-16 pt-8 border-t border-slate-200">
                            <Link
                                href="/news"
                                className="inline-flex items-center gap-2 min-h-11 px-6 py-3 bg-primary text-slate-900 rounded-xl font-bold text-sm hover:brightness-105 transition-all"
                            >
                                <ArrowLeft className="w-4 h-4" aria-hidden="true" /> Bütün Xəbərlər
                            </Link>
                        </div>
                    </div>

                    <MoreArticles heading="Son Xəbərlər" basePath="/news" items={moreNews} />
                    <ContactCta className="mt-16" />
                </div>
            </article>
        </>
    )
}
