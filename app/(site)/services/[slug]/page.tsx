import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getServiceBySlug, getServiceSlugs } from "@/lib/content";
import type { Service } from "@/types/content";
import ServiceDetailClient from './ServiceDetailClient';
import { JsonLd, breadcrumbSchema } from '@/lib/structured-data';
import { metaDescription } from '@/lib/plain-text'
import { openGraph } from '@/lib/seo'

interface ServicePageProps {
    params: Promise<{
        slug: string;
    }>;
}

export const revalidate = 600;

async function getService(slug: string): Promise<Service | null> {
    try {
        return await getServiceBySlug(slug);
    } catch (error) {
        console.error('Error fetching service:', error);
        throw error;
    }
}

export async function generateStaticParams() {
    try {
        const slugs = await getServiceSlugs();
        return slugs.map((slug) => ({ slug }));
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

    const description = service.seoDescription || metaDescription(service.shortDescription, service.fullDescription);

    return {
        title: service.seoTitle || service.title,
        description,
        alternates: { canonical: `/services/${slug}` },
        openGraph: openGraph({
            path: `/services/${slug}`,
            title: `${service.seoTitle || service.title} | Ingla School`,
            description,
        }),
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
