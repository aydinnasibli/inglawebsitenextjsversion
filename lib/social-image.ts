import type { ImageAsset } from '@/lib/db/schema'

const WIDTH = 1200

/**
 * Open Graph / Twitter image for a CMS image: a 1200px-wide copy re-encoded by
 * the Next.js image optimizer, instead of the full-size upload (which can be
 * several MB, more than some platforms accept). Relative URLs resolve against
 * metadataBase. The optimizer never upscales, so narrower images keep their size.
 */
export function socialImage(image: ImageAsset | null | undefined, fallbackAlt: string) {
    if (!image?.url) return undefined
    const width = image.width ? Math.min(WIDTH, image.width) : WIDTH
    const height = image.width && image.height ? Math.round((image.height * width) / image.width) : undefined
    return {
        url: `/_next/image?url=${encodeURIComponent(image.url)}&w=${WIDTH}&q=75`,
        width,
        height,
        alt: image.alt || fallbackAlt,
    }
}
