import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getServiceBySlug, getServiceSlugs } from "@/lib/content";
import type { Service } from "@/types/content";
import ServiceDetailClient from './ServiceDetailClient';
import { JsonLd, breadcrumbSchema } from '@/lib/structured-data';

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
        return null;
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
