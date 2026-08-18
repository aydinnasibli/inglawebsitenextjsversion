import type { PortableTextBlock } from '@portabletext/types'
import type { SanityImageSource } from '@sanity/image-url'

// Sanity types from CMS
export interface SanityCountry {
    _id: string;
    name: string;
    nameAz: string;
    slug: {
        current: string;
    };
    shortDescription: string;
    fullDescription?: PortableTextBlock[];
    flagImage: SanityImageSource;
    coverImage: SanityImageSource;
    gallery?: SanityImageSource[];
    highlights?: Array<{
        title: string;
        description?: string;
        icon?: string;
    }>;
    studyInfo?: {
        language?: string;
        currency?: string;
        averageCost?: string;
        livingCost?: string;
        applicationDeadline?: string;
        visaRequirements?: string[];
    };
    popularPrograms?: string[];
    universitiesCount?: number;
    order: number;
    isActive: boolean;
    isFeatured?: boolean;
    seoTitle?: string;
    seoDescription?: string;
}

export interface SanityUniversity {
    _id: string;
    name: string;
    slug: {
        current: string;
    };
    country: {
        _id: string;
        name: string;
        nameAz: string;
        slug: {
            current: string;
        };
    };
    logo: SanityImageSource;
    order: number;
    isActive: boolean;
}

// Frontend display types
export interface Country {
    id: string;
    name: string;
    nameAz: string;
    slug: string;
    shortDescription: string;
    fullDescription?: PortableTextBlock[];
    flagImage: string;
    coverImage: string;
    gallery?: string[];
    highlights?: Array<{
        title: string;
        description?: string;
        icon?: string;
    }>;
    studyInfo?: {
        language?: string;
        currency?: string;
        averageCost?: string;
        livingCost?: string;
        applicationDeadline?: string;
        visaRequirements?: string[];
    };
    popularPrograms?: string[];
    universitiesCount?: number;
    isFeatured?: boolean;
}

export interface University {
    id: string;
    name: string;
    slug: string;
    country: {
        id: string;
        name: string;
        nameAz: string;
        slug: string;
    };
    logo: string;
}

export interface SanityFair {
    _id: string;
    name: string;
    slug: { current: string };
    startDate: string;
    endDate?: string;
    location: string;
    shortDescription: string;
    fullDescription?: PortableTextBlock[];
    coverImage: SanityImageSource;
    status: 'upcoming' | 'ongoing' | 'completed';
    registrationLink?: string;
    order: number;
    participatingUniversities?: Array<{
        universityName: string;
        country?: string;
        logo?: SanityImageSource;
    }>;
    seoTitle?: string;
    seoDescription?: string;
}