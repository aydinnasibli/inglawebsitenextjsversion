// app/blog/page.tsx
import { Metadata } from 'next'
import { getBlogCategories, getPostBySlug, getPosts } from '@/lib/content'
import { excerptFrom } from '@/lib/plain-text'
import type { PostListItem } from '@/types/content'
import BlogClient from './BlogClient'

export const revalidate = 600

export const metadata: Metadata = {
    title: 'Blog',
    alternates: { canonical: '/blog' },
    description: 'Ingla School-un blogu: təhsil, dil öyrənmə, xaricdə təhsil və karyera inkişafı haqqında ən son məqalələr.',
    openGraph: {
        title: 'Blog | Ingla School',
        description: 'Ingla School-un blogu: təhsil, dil öyrənmə, xaricdə təhsil və karyera inkişafı haqqında ən son məqalələr.',
        type: 'website',
    },
}

/** Card excerpts: about three lines of text, plenty for the card's line clamp. */
const CARD_EXCERPT_CHARS = 280

/**
 * Card excerpts as plain text. Some migrated excerpts are raw markdown, and a
 * post without an excerpt takes the start of its body instead, so no card
 * (above all the featured one) is left with an empty text block.
 */
async function withCardExcerpts(posts: PostListItem[]): Promise<PostListItem[]> {
    return Promise.all(
        posts.map(async (post) => {
            let excerpt = excerptFrom(post.excerpt, CARD_EXCERPT_CHARS)
            if (!excerpt) {
                const full = await getPostBySlug(post.slug).catch(() => null)
                excerpt = excerptFrom(full?.body, CARD_EXCERPT_CHARS)
            }
            return { ...post, excerpt: excerpt || null }
        }),
    )
}

async function getBlogData() {
    try {
        const [posts, categories] = await Promise.all([getPosts(), getBlogCategories()])
        return { posts: await withCardExcerpts(posts), categories }
    } catch (e) {
        console.error('Failed to fetch blog data:', e)
        return { posts: [], categories: [] }
    }
}

export default async function BlogPage() {
    const { posts, categories } = await getBlogData()

    return <BlogClient posts={posts} categories={categories} />
}
