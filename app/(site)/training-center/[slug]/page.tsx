// app/training-center/[slug]/page.tsx
import { getTrainingBySlug, getTrainingSlugs } from '@/lib/content';
import type { Training } from '@/types/content';
import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import TrainingDetailClient from './TrainingDetailClient';
import { JsonLd, breadcrumbSchema } from '@/lib/structured-data';
import { socialImage } from '@/lib/social-image'
import { metaDescription } from '@/lib/plain-text'
import { openGraph } from '@/lib/seo'

export const revalidate = 600;

interface PageProps {
    params: Promise<{ slug: string }>
}

async function getTraining(slug: string): Promise<Training | null> {
    try {
        return await getTrainingBySlug(slug)
    } catch (error) {
        console.error('Error fetching training:', error)
        throw error
    }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const { slug } = await params
    const training = await getTraining(slug)

    if (!training) {
        return {
            title: 'Təlim tapılmadı',
        }
    }

    const description = metaDescription(training.description, training.content) || `${training.title} təlim proqramı haqqında ətraflı məlumat.`

    return {
        title: training.title,
        description,
        alternates: { canonical: `/training-center/${slug}` },
        openGraph: openGraph({
            path: `/training-center/${slug}`,
            title: `${training.title} | Ingla School`,
            description,
            images: training.featuredImage ? [socialImage(training.featuredImage, training.title)!] : [],
        }),
    }
}

export async function generateStaticParams() {
    try {
        const slugs = await getTrainingSlugs()
        return slugs.map((slug) => ({ slug }))
    } catch (error) {
        console.error('Error generating static params:', error)
        return []
    }
}

export default async function TrainingDetailPage({ params }: PageProps) {
    const { slug } = await params
    const training = await getTraining(slug)

    if (!training) {
        notFound()
    }

    return (
        <>
            <JsonLd
                data={breadcrumbSchema([
                    { name: 'Ana Səhifə', path: '/' },
                    { name: 'Təlim Mərkəzi', path: '/training-center' },
                    { name: training.title },
                ])}
            />
            <TrainingDetailClient training={training} />
        </>
    )
}