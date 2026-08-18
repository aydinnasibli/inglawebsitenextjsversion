import { MetadataRoute } from 'next'
import { client } from '@/sanity/lib/client'
import { SITEMAP_QUERY } from '@/sanity/lib/queries'

const BASE_URL = 'https://inglaschool.az'

export const revalidate = 3600

interface SitemapEntry {
    slug: string
    _updatedAt: string
}

type SitemapData = Record<
    'posts' | 'news' | 'services' | 'countries' | 'preschool' | 'trainings' | 'fairs',
    SitemapEntry[] | null
>

const EMPTY: SitemapData = {
    posts: [], news: [], services: [], countries: [],
    preschool: [], trainings: [], fairs: [],
}

function toEntries(
    items: SitemapEntry[] | null | undefined,
    path: string,
    priority: number,
    changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'],
): MetadataRoute.Sitemap {
    return (items ?? []).map(({ slug, _updatedAt }) => ({
        url: `${BASE_URL}/${path}/${slug}`,
        lastModified: _updatedAt ? new Date(_updatedAt) : new Date(),
        changeFrequency,
        priority,
    }))
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const now = new Date()

    const staticPages: MetadataRoute.Sitemap = [
        { url: BASE_URL,                        lastModified: now, changeFrequency: 'weekly',  priority: 1.0 },
        { url: `${BASE_URL}/services`,          lastModified: now, changeFrequency: 'weekly',  priority: 0.9 },
        { url: `${BASE_URL}/studyabroad`,       lastModified: now, changeFrequency: 'weekly',  priority: 0.9 },
        { url: `${BASE_URL}/preschool`,         lastModified: now, changeFrequency: 'weekly',  priority: 0.8 },
        { url: `${BASE_URL}/training-center`,   lastModified: now, changeFrequency: 'weekly',  priority: 0.8 },
        { url: `${BASE_URL}/blog`,              lastModified: now, changeFrequency: 'daily',   priority: 0.8 },
        { url: `${BASE_URL}/news`,              lastModified: now, changeFrequency: 'daily',   priority: 0.8 },
        { url: `${BASE_URL}/studyabroad/fairs`, lastModified: now, changeFrequency: 'weekly',  priority: 0.7 },
        { url: `${BASE_URL}/about`,             lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
        { url: `${BASE_URL}/contact`,           lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
        { url: `${BASE_URL}/privacy`,           lastModified: now, changeFrequency: 'yearly',  priority: 0.3 },
        { url: `${BASE_URL}/terms`,             lastModified: now, changeFrequency: 'yearly',  priority: 0.3 },
        { url: `${BASE_URL}/cookies`,           lastModified: now, changeFrequency: 'yearly',  priority: 0.3 },
    ]

    let data: SitemapData = EMPTY
    try {
        data = (await client.fetch<SitemapData>(SITEMAP_QUERY)) ?? EMPTY
    } catch (error) {
        // A CMS outage should still leave a valid sitemap of the static routes.
        console.error('Error building sitemap from CMS:', error)
    }

    return [
        ...staticPages,
        ...toEntries(data.posts, 'blog', 0.6, 'monthly'),
        ...toEntries(data.news, 'news', 0.6, 'monthly'),
        ...toEntries(data.services, 'services', 0.7, 'monthly'),
        ...toEntries(data.countries, 'studyabroad', 0.7, 'monthly'),
        ...toEntries(data.preschool, 'preschool', 0.6, 'monthly'),
        ...toEntries(data.trainings, 'training-center', 0.6, 'monthly'),
        ...toEntries(data.fairs, 'studyabroad/fairs', 0.6, 'weekly'),
    ]
}
