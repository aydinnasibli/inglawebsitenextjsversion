import type { Metadata } from 'next'

/**
 * The one public address of the site. Vercel redirects inglaschool.az to the
 * www host, so canonicals, the sitemap, robots.txt and structured data all use
 * www; pointing them at an address that redirects sends Google mixed signals.
 */
export const SITE_URL = 'https://www.inglaschool.az'
export const SITE_NAME = 'Ingla School'

/** The branded card from app/opengraph-image.tsx, for pages without a photo of their own. */
export const DEFAULT_SOCIAL_IMAGE = {
    url: '/opengraph-image',
    width: 1200,
    height: 630,
    alt: 'Ingla School — Bakıda beynəlxalq standartlarda təhsil',
}

type OpenGraph = NonNullable<Metadata['openGraph']>

/**
 * A page's Open Graph tags with the site-wide defaults filled in.
 *
 * Next.js replaces a parent's `openGraph` object wholesale when a page sets
 * its own, so without this a page loses the default share image, site name
 * and locale, and WhatsApp/Facebook previews show no picture. Next.js copies
 * these into the twitter: tags (the root layout sets only the card type), so
 * one call covers X as well.
 */
export function openGraph({ path, ...og }: OpenGraph & { path: string }): OpenGraph {
    const images = og.images && (!Array.isArray(og.images) || og.images.length > 0) ? og.images : [DEFAULT_SOCIAL_IMAGE]
    return { siteName: SITE_NAME, locale: 'az_AZ', type: 'website', ...og, url: path, images } as OpenGraph
}

/**
 * Cuts a CMS headline to fit search results on a word boundary, dropping the
 * emoji flags and symbols headlines carry. 55 characters plus the layout's
 * " | Ingla School" suffix stays near the ~60–70 Google shows. Editors' SEO
 * titles are used as typed and never pass through this.
 */
export function searchTitle(text: string, max = 55): string {
    const clean = text
        .replace(/[\p{Extended_Pictographic}\p{Regional_Indicator}\u{FE0F}\u{200D}]/gu, '')
        .replace(/\s+/g, ' ')
        .trim()
    if (clean.length <= max) return clean
    const cut = clean.slice(0, max + 1)
    const space = cut.lastIndexOf(' ')
    return (space > max * 0.6 ? cut.slice(0, space) : clean.slice(0, max)).replace(/[\s,;:–—-]+$/, '') + '…'
}
