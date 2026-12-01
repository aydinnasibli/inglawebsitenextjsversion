import sanitizeHtml from 'sanitize-html'

/**
 * The single gate for rich text entering the database. The admin editor and the
 * Sanity migration both pass HTML through here; the public site then renders it
 * as-is with <RichText>, so anything this allows ends up on the live site.
 *
 * It keeps only what the editor can produce: paragraphs, h2–h5, bold, italic,
 * links, lists, quotes and images hosted on our own Vercel Blob store.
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

const OPTIONS: sanitizeHtml.IOptions = {
    allowedTags: ['p', 'br', 'h2', 'h3', 'h4', 'h5', 'strong', 'em', 'a', 'ul', 'ol', 'li', 'blockquote', 'img'],
    allowedAttributes: {
        a: ['href', 'rel'],
        img: ['src', 'alt', 'width', 'height'],
    },
    allowedSchemes: ['http', 'https', 'mailto', 'tel'],
    allowedSchemesAppliedToAttributes: ['href', 'src'],
    allowProtocolRelative: false,
    transformTags: {
        h1: 'h2',
        h6: 'h5',
        b: 'strong',
        i: 'em',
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

/** Returns sanitized HTML, or null when nothing meaningful is left. */
export function sanitizeRichText(html: string | null | undefined): string | null {
    if (!html) return null
    const clean = sanitizeHtml(html, OPTIONS).trim()
    return clean.length > 0 ? clean : null
}
