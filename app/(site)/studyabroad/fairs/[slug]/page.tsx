import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import FairClient from '@/components/FairClient';
import { getFairBySlug, getFairSlugs } from '@/lib/content';
import type { Fair } from '@/types/content';
import { JsonLd, breadcrumbSchema } from '@/lib/structured-data';
import { metaDescription } from '@/lib/plain-text'
import { openGraph, searchTitle } from '@/lib/seo'

export const revalidate = 600;

interface FairPageProps {
    params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
    try {
        const slugs = await getFairSlugs();
        return slugs.map((slug) => ({ slug }));
    } catch (error) {
        console.error('Error generating fair static params:', error);
        return [];
    }
}

export async function generateMetadata({ params }: FairPageProps): Promise<Metadata> {
    try {
        const { slug } = await params;
        const fair = await getFairBySlug(slug);
        if (!fair) {
            return { title: 'Sərgi tapılmadı' };
        }
        const description = fair.seoDescription || metaDescription(fair.shortDescription, fair.fullDescription);
        return {
            title: fair.seoTitle || searchTitle(fair.name),
            description,
            alternates: { canonical: `/studyabroad/fairs/${slug}` },
            openGraph: openGraph({
                path: `/studyabroad/fairs/${slug}`,
                title: `${fair.name} | Ingla School`,
                description,
            }),
        };
    } catch {
        return { title: 'Sərgilər' };
    }
}

export default async function FairPage({ params }: FairPageProps) {
    const { slug } = await params;

    let fair: Fair | null = null;
    try {
        fair = await getFairBySlug(slug);
    } catch (error) {
        console.error('Error fetching fair:', error);
        throw error;
    }

    if (!fair) notFound();

    return (
        <>
            <JsonLd
                data={breadcrumbSchema([
                    { name: 'Ana Səhifə', path: '/' },
                    { name: 'Xaricdə Təhsil', path: '/studyabroad' },
                    { name: 'Sərgilər', path: '/studyabroad/fairs' },
                    { name: fair.name },
                ])}
            />
            <FairClient fair={fair} />
        </>
    );
}
