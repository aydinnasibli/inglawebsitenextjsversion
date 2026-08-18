import type { PortableTextBlock } from '@portabletext/types'
import type { SanityImageSource } from '@sanity/image-url'

// Types
export interface Training {
    _id: string
    title: string
    slug: {
        current: string
    }
    description?: string
    content?: PortableTextBlock[]
    featuredImage?: SanityImageSource
    duration?: string
    level?: 'beginner' | 'intermediate' | 'advanced'
    price?: number
    category?: string
    instructor?: string
    startDate?: string
    endDate?: string
    isActive?: boolean
}