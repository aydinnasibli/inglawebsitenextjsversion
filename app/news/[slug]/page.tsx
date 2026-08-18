import { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Calendar, ArrowLeft } from 'lucide-react'
import { PortableText } from '@portabletext/react'
import { portableTextComponents } from '@/components/portable-text'
import { client } from '@/sanity/lib/client'
import { newsBySlugQuery, newsSlugsQuery } from '@/sanity/lib/queries'
import { NewsPost } from '@/types/news'
import { urlFor } from '@/sanity/lib/image'
import { JsonLd, articleSchema, breadcrumbSchema } from '@/lib/structured-data'

export const revalidate = 600

interface Props {
    params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
    try {
        const slugs = await client.fetch<string[]>(newsSlugsQuery)
        return (slugs || []).map((slug) => ({ slug }))
    } catch (e) {
        console.error('Failed to generate static params for news', e)
        return []
    }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { slug } = await params
    const post = await client.fetch<NewsPost>(newsBySlugQuery, { slug })
    if (!post) return { title: 'Xəbər tapılmadı' }
    const ogImage = post.mainImage
        ? urlFor(post.mainImage).width(1200).height(630).url()
        : undefined
    const title = post.seo?.title || post.title
    const description = post.seo?.description || post.excerpt

    return {
        title,
        description,
        alternates: { canonical: `/news/${slug}` },
        openGraph: {
            type: 'article',
            title,
            description,
            url: `/news/${slug}`,
            publishedTime: post.publishedAt,
            modifiedTime: post._updatedAt ?? post.publishedAt,
            images: ogImage ? [{ url: ogImage, width: 1200, height: 630, alt: post.title }] : [],
        },
        twitter: {
            card: 'summary_large_image',
            title,
            description,
            images: ogImage ? [ogImage] : [],
        },
    }
}

export default async function NewsPostPage({ params }: Props) {
    const { slug } = await params
    const post = await client.fetch<NewsPost>(newsBySlugQuery, { slug })

    if (!post) notFound()

    return (
        <>
            <JsonLd
                data={[
                    articleSchema({
                        type: 'NewsArticle',
                        headline: post.title,
                        description: post.excerpt,
                        path: `/news/${slug}`,
                        imageUrl: post.mainImage ? urlFor(post.mainImage).width(1200).height(630).url() : undefined,
                        publishedAt: post.publishedAt,
                        updatedAt: post._updatedAt,
                    }),
                    breadcrumbSchema([
                        { name: 'Ana Səhifə', path: '/' },
                        { name: 'Xəbərlər', path: '/news' },
                        { name: post.title },
                    ]),
                ]}
            />
        <article className="flex-1 bg-background-light min-h-screen py-16 px-6 lg:px-40">
            <div className="max-w-[800px] mx-auto">
                <Link
                    href="/news"
                    className="inline-flex items-center text-sm font-medium text-slate-500 hover:text-primary transition-colors mb-10 group"
                >
                    <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
                    Xəbərlərə Qayıt
                </Link>

                <header className="mb-12 text-center">
                    <div className="flex flex-wrap justify-center gap-2 mb-6">
                        {post.categories?.map((cat) => (
                            <span key={cat._id} className="px-4 py-1.5 rounded-full text-sm font-bold bg-primary/10 text-primary uppercase tracking-wider">
                                {cat.title}
                            </span>
                        ))}
                    </div>

                    <h1 className="text-3xl md:text-4xl lg:text-5xl font-black mb-8 leading-tight tracking-tight text-slate-900">
                        {post.title}
                    </h1>

                    <div className="flex items-center justify-center gap-2 text-slate-500">
                        <Calendar className="w-4 h-4" />
                        <time dateTime={post.publishedAt} className="font-medium text-sm">
                            {new Date(post.publishedAt).toLocaleDateString('az-AZ', {
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric',
                            })}
                        </time>
                    </div>
                </header>

                {post.mainImage && (
                    <div className="relative w-full aspect-video mb-16 rounded-3xl overflow-hidden shadow-2xl border border-slate-200">
                        <Image
                            src={urlFor(post.mainImage).width(1200).height(675).url()}
                            alt={post.title}
                            fill
                            sizes="100vw"
                            priority
                            className="object-cover"
                        />
                        <div className="absolute inset-0 bg-linear-to-t from-black/20 to-transparent" />
                    </div>
                )}

                {post.body && (
                    <div className="prose prose-lg prose-slate max-w-none prose-headings:font-bold prose-a:text-primary hover:prose-a:text-yellow-600 prose-img:rounded-xl">
                        <PortableText value={post.body} components={portableTextComponents} />
                    </div>
                )}

                <div className="mt-16 pt-8 border-t border-slate-200">
                    <Link
                        href="/news"
                        className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-slate-900 rounded-xl font-bold text-sm hover:brightness-105 transition-all"
                    >
                        <ArrowLeft className="w-4 h-4" /> Bütün Xəbərlər
                    </Link>
                </div>
            </div>
        </article>
        </>
    )
}
