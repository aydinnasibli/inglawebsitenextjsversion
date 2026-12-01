// app/blog/page.tsx
import { Metadata } from 'next'
import { getBlogCategories, getPosts } from '@/lib/content'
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

async function getBlogData() {
    try {
        const [posts, categories] = await Promise.all([getPosts(), getBlogCategories()])
        return { posts, categories }
    } catch (e) {
        console.error('Failed to fetch blog data:', e)
        return { posts: [], categories: [] }
    }
}

export default async function BlogPage() {
    const { posts, categories } = await getBlogData()

    return <BlogClient posts={posts} categories={categories} />
}
