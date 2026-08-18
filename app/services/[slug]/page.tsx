import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { client } from "@/sanity/lib/client";
import { SERVICE_BY_SLUG_QUERY, SERVICE_SLUGS_QUERY } from "@/sanity/lib/queries";
import { SanityServiceItem } from "@/types/services";
import ServiceDetailClient from './ServiceDetailClient';
import { JsonLd, breadcrumbSchema } from '@/lib/structured-data';

interface ServicePageProps {
    params: Promise<{
        slug: string;
    }>;
}

export const revalidate = 600;

async function getService(slug: string): Promise<SanityServiceItem | null> {
    try {
        return await client.fetch<SanityServiceItem | null>(SERVICE_BY_SLUG_QUERY, { slug });
    } catch (error) {
        console.error('Error fetching service:', error);
        return null;
    }
}

export async function generateStaticParams() {
    try {
        const slugs = await client.fetch<Array<{ slug: string | null }>>(SERVICE_SLUGS_QUERY);
        return slugs
            .filter((item): item is { slug: string } => Boolean(item.slug))
            .map(({ slug }) => ({ slug }));
    } catch (error) {
        console.error('Error generating service static params:', error);
        return [];
    }
}

export async function generateMetadata({ params }: ServicePageProps): Promise<Metadata> {
    const { slug } = await params;
    const service = await getService(slug);

    if (!service) {
        return {
            title: 'Service Not Found',
            description: 'The requested service could not be found.',
        };
    }

    return {
        title: service.seoTitle || service.title,
        description: service.seoDescription || service.shortDescription,
        alternates: { canonical: `/services/${slug}` },
        openGraph: {
            title: service.seoTitle || service.title,
            description: service.seoDescription || service.shortDescription,
            type: 'website',
        },
    };
}

export default async function ServicePage({ params }: ServicePageProps) {
    const { slug } = await params;
    const service = await getService(slug);

    if (!service) {
        notFound();
    }

    return (
        <>
            <JsonLd
                data={breadcrumbSchema([
                    { name: 'Ana Səhifə', path: '/' },
                    { name: 'Tədris İstiqamətləri', path: '/services' },
                    { name: service.title },
                ])}
            />
            <ServiceDetailClient initialServiceData={service} />
        </>
    );
}
