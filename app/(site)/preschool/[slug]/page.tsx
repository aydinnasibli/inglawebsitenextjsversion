import { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPreschoolServiceBySlug, getPreschoolSlugs } from "@/lib/content";
import type { PreschoolService } from "@/types/content";
import PreschoolDetailClient from "./PreschoolDetailClient";
import { JsonLd, breadcrumbSchema } from '@/lib/structured-data';
import { metaDescription } from '@/lib/plain-text'
import { openGraph } from '@/lib/seo'

export const revalidate = 600;

interface PageProps {
    params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
    try {
        const slugs = await getPreschoolSlugs();
        return slugs.map((slug) => ({ slug }));
    } catch (error) {
        console.error("Error generating preschool static params:", error);
        return [];
    }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    try {
        const { slug } = await params;
        const service = await getPreschoolServiceBySlug(slug);
        if (!service) return { title: "Preschool" };
        const description = service.seoDescription || metaDescription(service.shortDescription, service.fullDescription);
        return {
            title: service.seoTitle || service.title,
            description,
            alternates: { canonical: `/preschool/${slug}` },
            openGraph: openGraph({
                path: `/preschool/${slug}`,
                title: `${service.seoTitle || service.title} | Ingla School`,
                description,
            }),
        };
    } catch {
        return { title: "Preschool" };
    }
}

export default async function PreschoolServicePage({ params }: PageProps) {
    const { slug } = await params;

    let service: PreschoolService | null = null;
    try {
        service = await getPreschoolServiceBySlug(slug);
    } catch (error) {
        console.error("Error fetching preschool service:", error);
        throw error;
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
