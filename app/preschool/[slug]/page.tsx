import { Metadata } from "next";
import { notFound } from "next/navigation";
import { client } from "@/sanity/lib/client";
import { PRESCHOOL_SERVICE_BY_SLUG_QUERY, PRESCHOOL_SLUGS_QUERY } from "@/sanity/lib/queries";
import { SanityPreschoolServiceItem } from "@/types/preschool";
import PreschoolDetailClient from "./PreschoolDetailClient";
import { JsonLd, breadcrumbSchema } from '@/lib/structured-data';

export const revalidate = 600;

interface PageProps {
    params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
    try {
        const slugs = await client.fetch<Array<{ slug: string | null }>>(PRESCHOOL_SLUGS_QUERY);
        return slugs
            .filter((item): item is { slug: string } => Boolean(item.slug))
            .map(({ slug }) => ({ slug }));
    } catch (error) {
        console.error("Error generating preschool static params:", error);
        return [];
    }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    try {
        const { slug } = await params;
        const service = await client.fetch<SanityPreschoolServiceItem>(PRESCHOOL_SERVICE_BY_SLUG_QUERY, { slug });
        if (!service) return { title: "Preschool" };
        return {
            title: service.seoTitle || service.title,
            description: service.seoDescription || service.shortDescription,
            alternates: { canonical: `/preschool/${slug}` },
            openGraph: {
                title: service.seoTitle || service.title,
                description: service.seoDescription || service.shortDescription,
                type: "website",
            },
        };
    } catch {
        return { title: "Preschool" };
    }
}

export default async function PreschoolServicePage({ params }: PageProps) {
    const { slug } = await params;

    let service: SanityPreschoolServiceItem | null = null;
    try {
        service = await client.fetch<SanityPreschoolServiceItem>(
            PRESCHOOL_SERVICE_BY_SLUG_QUERY,
            { slug },
            { cache: "force-cache", next: { revalidate: 600 } }
        );
    } catch (error) {
        console.error("Error fetching preschool service:", error);
    }

    if (!service) notFound();

    return (
        <>
            <JsonLd
                data={breadcrumbSchema([
                    { name: 'Ana Səhifə', path: '/' },
                    { name: 'Preschool', path: '/preschool' },
                    { name: service.title },
                ])}
            />
            <PreschoolDetailClient initialData={service} />
        </>
    );
}
