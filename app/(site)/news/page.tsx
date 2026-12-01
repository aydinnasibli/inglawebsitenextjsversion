import { Metadata } from 'next'
import { getNews, getNewsCategories } from '@/lib/content'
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

async function getNewsData() {
    try {
        const [posts, categories] = await Promise.all([getNews(), getNewsCategories()])
        return { posts, categories }
    } catch (e) {
        console.error('Failed to fetch news data:', e)
        return { posts: [], categories: [] }
    }
}

export default async function NewsPage() {
    const { posts, categories } = await getNewsData()
    return <NewsClient posts={posts} categories={categories} />
}
