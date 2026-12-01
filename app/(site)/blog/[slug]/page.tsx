// app/blog/[slug]/page.tsx
import { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, CalendarDays, User } from 'lucide-react'
import { RichText } from '@/components/rich-text'
import { getPostBySlug, getPostSlugs } from '@/lib/content'
import { JsonLd, articleSchema, breadcrumbSchema } from '@/lib/structured-data'
import { socialImage } from '@/lib/social-image'

export const revalidate = 600

interface Props {
    params: Promise<{ slug: string }>
}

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
    const title = post.seo?.title || post.title
    const description = post.seo?.description || post.excerpt || undefined

    return {
        title,
        description,
        alternates: { canonical: `/blog/${slug}` },
        openGraph: {
            type: 'article',
            title,
            description,
            url: `/blog/${slug}`,
            publishedTime: post.publishedAt,
            modifiedTime: post.updatedAt ?? post.publishedAt,
            authors: post.author?.name ? [post.author.name] : undefined,
            images: ogImage ? [ogImage] : [],
        },
        twitter: {
            card: 'summary_large_image',
            title,
            description,
            images: ogImage ? [ogImage] : [],
        },
    }
}

export default async function BlogPostPage({ params }: Props) {
    const { slug } = await params
    const post = await getPostBySlug(slug)

    if (!post) {
        notFound()
    }

    return (
        <>
            <JsonLd
                data={[
                    articleSchema({
                        type: 'BlogPosting',
                        headline: post.title,
                        description: post.excerpt ?? undefined,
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
        <article className="flex-1 bg-background-light min-h-screen py-16 px-6 lg:px-40">
            <div className="max-w-[800px] mx-auto">
                <Link
                    href="/blog"
                    className="inline-flex items-center text-sm font-medium text-slate-500 hover:text-primary transition-colors mb-10 group"
                >
                    <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" aria-hidden="true" />
                    Bloqa Qayıt
                </Link>

                <header className="mb-12 text-center">
                    <div className="flex flex-wrap justify-center gap-2 mb-6">
                        {post.categories.map((category) => (
                            <span
                                key={category.id}
                                className="px-4 py-1.5 rounded-full text-sm font-bold bg-primary/10 text-primary uppercase tracking-wider"
                            >
                                {category.title}
                            </span>
                        ))}
                    </div>

                    <h1 className="text-4xl md:text-5xl lg:text-6xl font-black mb-8 leading-tight tracking-tight text-slate-900">
                        {post.title}
                    </h1>

                    <div className="flex items-center justify-center gap-6 text-slate-500">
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
                                {new Date(post.publishedAt).toLocaleDateString('az-AZ', {
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric'
                                })}
                            </time>
                        </div>
                    </div>
                </header>

                {post.mainImage && (
                    <div className="relative w-full aspect-video mb-16 rounded-3xl overflow-hidden shadow-2xl border border-slate-200">
                        <Image
                            src={post.mainImage.url}
                            alt={post.mainImage.alt || post.title}
                            fill
                            sizes="100vw"
                            priority
                            className="object-cover"
                        />
                        <div className="absolute inset-0 bg-linear-to-t from-black/20 to-transparent"></div>
                    </div>
                )}

                <div className="prose prose-lg prose-slate max-w-none prose-headings:font-bold prose-a:text-primary hover:prose-a:text-yellow-600 prose-img:rounded-xl">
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
                                <h3 className="text-xl font-bold mb-2 text-slate-900">
                                    {post.author.name}
                                </h3>
                                <RichText
                                    html={post.author.bio}
                                    className="text-slate-600 text-sm leading-relaxed [&_p]:mb-0"
                                />
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </article>
        </>
    )
}
