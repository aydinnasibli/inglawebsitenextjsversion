import sanitizeHtml from 'sanitize-html'

/**
 * The single gate for rich text entering the database. The admin editor and the
 * Sanity migration both pass HTML through here; the public site then renders it
 * as-is with <RichText>, so anything this allows ends up on the live site.
 *
 * It keeps only what the editor can produce: paragraphs and h2–h5 (with
 * left/centre/right alignment), bold, italic, underline, strikethrough, links,
 * lists, quotes, dividers, and images hosted on our own Vercel Blob store,
 * alone or in figures and galleries (components/admin/rich-text-media.tsx):
 *
 *   <figure data-size="medium"><img …><figcaption>…</figcaption></figure>
 *   <figure data-gallery data-columns="3"><img …><img …><figcaption>…</figcaption></figure>
 */

import { BLOB_HOST_SUFFIX, ownBlobHost } from './blob-host'

/** A path on this site. Browsers treat "\\" like "/", so "/\\evil.com" is off-site. */
export function isSitePath(value: string): boolean {
    return value.startsWith('/') && !value.startsWith('//') && !value.includes('\\')
}

/** Images must live on our own Vercel Blob store (or be a site-relative path). */
export function isAllowedImageSrc(src: string | undefined): boolean {
    if (!src) return false
    if (isSitePath(src)) return true
    if (src.includes('\\')) return false
    try {
        const url = new URL(src)
        if (url.protocol !== 'https:' || url.username || url.password) return false
        const own = ownBlobHost()
        return own ? url.hostname === own : url.hostname.endsWith(BLOB_HOST_SUFFIX)
    } catch {
        return false
    }
}

const ALIGNED = ['p', 'h2', 'h3', 'h4', 'h5'] as const

const OPTIONS: sanitizeHtml.IOptions = {
    allowedTags: [
        'p', 'br', 'h2', 'h3', 'h4', 'h5', 'strong', 'em', 'u', 's', 'a', 'ul', 'ol', 'li', 'blockquote', 'hr',
        'img', 'figure', 'figcaption',
    ],
    allowedAttributes: {
        a: ['href', 'rel'],
        img: ['src', 'alt', 'width', 'height'],
        figure: ['data-size', 'data-gallery', 'data-columns'],
        ...Object.fromEntries(ALIGNED.map((tag) => [tag, ['style']])),
    },
    // The editor writes alignment as style="text-align: …"; nothing else survives.
    allowedStyles: Object.fromEntries(ALIGNED.map((tag) => [tag, { 'text-align': [/^(left|center|right)$/] }])),
    allowedSchemes: ['http', 'https', 'mailto', 'tel'],
    allowedSchemesAppliedToAttributes: ['href', 'src'],
    allowProtocolRelative: false,
    transformTags: {
        h1: 'h2',
        h6: 'h5',
        b: 'strong',
        i: 'em',
        del: 's',
        strike: 's',
        // Only the values the editor writes: a gallery with 2 or 3 columns, or
        // a single image at medium or small size (full width has no attribute).
        figure: (tagName, attribs): sanitizeHtml.Tag => {
            if ('data-gallery' in attribs) {
                return { tagName, attribs: { 'data-gallery': '', 'data-columns': attribs['data-columns'] === '2' ? '2' : '3' } }
            }
            const size = attribs['data-size']
            return { tagName, attribs: size === 'medium' || size === 'small' ? { 'data-size': size } : {} }
        },
        // Internal links stay as they are; anything else gets rel so the target
        // page can't reach back through window.opener.
        a: (tagName, attribs) => {
            const href = attribs.href ?? ''
            const internal = isSitePath(href)
            const out: Record<string, string> = internal ? { href } : { href, rel: 'noopener noreferrer' }
            return { tagName, attribs: out }
        },
    },
    exclusiveFilter: (frame) =>
        (frame.tag === 'img' && !isAllowedImageSrc(frame.attribs.src)) ||
        // Drop the empty paragraphs editors leave behind, but keep image-only ones.
        (frame.tag === 'p' && !frame.text.trim() && !frame.mediaChildren.length),
}

/** A figure whose images were all dropped (not from our Blob store) would be an empty box or a lone caption. */
const FIGURE_WITHOUT_IMAGE = /<figure\b[^>]*>(?:(?!<img\b|<\/figure>)[\s\S])*<\/figure>/g

/** Returns sanitized HTML, or null when nothing meaningful is left. */
export function sanitizeRichText(html: string | null | undefined): string | null {
    if (!html) return null
    const clean = sanitizeHtml(html, OPTIONS).replace(FIGURE_WITHOUT_IMAGE, '').trim()
    return clean.length > 0 ? clean : null
}
