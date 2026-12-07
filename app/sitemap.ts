import { MetadataRoute } from 'next'
import { getSitemapEntries } from '@/lib/content'
import { SITE_URL } from '@/lib/seo'
import type { SitemapEntry } from '@/types/content'

export const revalidate = 3600

type Collection = 'posts' | 'news' | 'services' | 'countries' | 'universities' | 'preschool' | 'trainings' | 'fairs'

/** The most recent change among entries, so a list page's lastmod moves when its content does. */
function newest(...groups: SitemapEntry[][]): Date | undefined {
    let latest = 0
    for (const group of groups) for (const { updatedAt } of group) latest = Math.max(latest, Date.parse(updatedAt))
    return latest ? new Date(latest) : undefined
}

function toEntries(items: SitemapEntry[], path: string): MetadataRoute.Sitemap {
    return items.map(({ slug, updatedAt }) => ({
        url: `${SITE_URL}/${path}/${slug}`,
        lastModified: new Date(updatedAt),
    }))
}

/**
 * lastmod is only given where it is true: content pages use their row's
 * updatedAt and list pages the newest item they show. Pages whose text lives
 * in code (about, legal) carry none, since stamping "now" on every request
 * teaches Google to ignore the field. changefreq and priority are omitted:
 * Google ignores both.
 *
 * A database error is rethrown, not answered with only the static pages: an
 * hour-long sitemap missing every article would look like mass removal. The
 * last good sitemap keeps being served instead.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const data: Record<Collection, SitemapEntry[]> = await getSitemapEntries()

    const page = (path: string, lastModified?: Date): MetadataRoute.Sitemap[number] =>
        lastModified ? { url: `${SITE_URL}${path}`, lastModified } : { url: `${SITE_URL}${path}` }

    const staticPages: MetadataRoute.Sitemap = [
        page('', newest(data.posts, data.news, data.services, data.countries, data.fairs)),
        page('/services', newest(data.services)),
        page('/studyabroad', newest(data.countries, data.fairs)),
        page('/preschool', newest(data.preschool)),
        page('/training-center', newest(data.trainings)),
        page('/blog', newest(data.posts)),
        page('/news', newest(data.news)),
        page('/studyabroad/fairs', newest(data.fairs)),
        page('/about'),
        page('/contact'),
        page('/faq'),
        page('/privacy'),
        page('/terms'),
        page('/cookies'),
    ]

    return [
        ...staticPages,
        ...toEntries(data.posts, 'blog'),
        ...toEntries(data.news, 'news'),
        ...toEntries(data.services, 'services'),
        ...toEntries(data.countries, 'studyabroad'),
        // Slugs are "country/university": /studyabroad/almaniya/heidelberg-university
        ...toEntries(data.universities, 'studyabroad'),
        ...toEntries(data.preschool, 'preschool'),
        ...toEntries(data.trainings, 'training-center'),
        ...toEntries(data.fairs, 'studyabroad/fairs'),
    ]
}
