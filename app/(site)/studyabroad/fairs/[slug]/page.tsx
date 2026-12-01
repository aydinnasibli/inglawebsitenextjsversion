import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import FairClient from '@/components/FairClient';
import { getFairBySlug, getFairSlugs } from '@/lib/content';
import type { Fair } from '@/types/content';
import { JsonLd, breadcrumbSchema } from '@/lib/structured-data';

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
        return {
            title: fair.seoTitle || fair.name,
            description: fair.seoDescription || fair.shortDescription,
            alternates: { canonical: `/studyabroad/fairs/${slug}` },
            openGraph: {
                title: `${fair.name} | Ingla School`,
                description: fair.shortDescription,
                type: 'website',
                locale: 'az_AZ',
            },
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
