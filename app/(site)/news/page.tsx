import { Metadata } from 'next'
import { getNews, getNewsBySlug, getNewsCategories } from '@/lib/content'
import { excerptFrom } from '@/lib/plain-text'
import type { NewsListItem } from '@/types/content'
import NewsClient from './NewsClient'

export const revalidate = 600

export const metadata: Metadata = {
    title: 'Xəbərlər',
    alternates: { canonical: '/news' },
    description: 'Ingla School-un son xəbərləri, tədbirlər, nailiyyətlər və elanlar.',
    openGraph: {
        title: 'Xəbərlər | Ingla School',
        description: 'Ingla School-un son xəbərləri, tədbirlər, nailiyyətlər və elanlar.',
        type: 'website',
    },
}

/** Card excerpts: about three lines of text, plenty for the card's line clamp. */
const CARD_EXCERPT_CHARS = 280

/**
 * Card excerpts as plain text (stored excerpts can hold markdown or HTML). An
 * item without an excerpt takes the start of its body, so no card is left with
 * an empty text block.
 */
async function withCardExcerpts(posts: NewsListItem[]): Promise<NewsListItem[]> {
    return Promise.all(
        posts.map(async (post) => {
            let excerpt = excerptFrom(post.excerpt, CARD_EXCERPT_CHARS)
            if (!excerpt) {
                const full = await getNewsBySlug(post.slug).catch(() => null)
                excerpt = excerptFrom(full?.body, CARD_EXCERPT_CHARS)
            }
            return { ...post, excerpt: excerpt || null }
        }),
    )
}

async function getNewsData() {
    try {
        const [posts, categories] = await Promise.all([getNews(), getNewsCategories()])
        return { posts: await withCardExcerpts(posts), categories }
    } catch (e) {
        console.error('Failed to fetch news data:', e)
        return { posts: [], categories: [] }
    }
}

export default async function NewsPage() {
    const { posts, categories } = await getNewsData()
    return <NewsClient posts={posts} categories={categories} />
}
