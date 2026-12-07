import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import CountryClient from '@/components/CountryClient';
import { getCountryBySlug, getCountrySlugs, getUniversitiesByCountry } from '@/lib/content';
import { JsonLd, breadcrumbSchema } from '@/lib/structured-data';
import { locative } from '@/lib/azerbaijani'
import { metaDescription } from '@/lib/plain-text'
import { openGraph } from '@/lib/seo'

export const revalidate = 600;

interface CountryPageProps {
    params: Promise<{
        slug: string;
    }>;
}

export async function generateStaticParams() {
    try {
        const slugs = await getCountrySlugs();
        return slugs.map((slug) => ({ slug }));
    } catch (error) {
        console.error('Error generating country static params:', error);
        return [];
    }
}

export async function generateMetadata({ params }: CountryPageProps): Promise<Metadata> {
    try {
        const { slug } = await params;
        const country = await getCountryBySlug(slug);

        if (!country) {
            return {
                title: 'Ölkə tapılmadı',
                description: 'Axtardığınız ölkə məlumatları tapılmadı.',
            };
        }

        const description = country.seoDescription || metaDescription(country.shortDescription, country.fullDescription);

        return {
            title: country.seoTitle || `${locative(country.nameAz)} Təhsil`,
            description,
            keywords: `${country.nameAz}, xaricdə təhsil, universitet, beynəlxalq təhsil`,
            alternates: { canonical: `/studyabroad/${slug}` },
            openGraph: openGraph({
                path: `/studyabroad/${slug}`,
                title: `${locative(country.nameAz)} Təhsil | Ingla School`,
                description,
            }),
        };
    } catch (error) {
        console.error('Error generating metadata:', error);
        return {
            title: 'Xaricdə Təhsil',
            description: 'Xaricdə təhsil imkanları haqqında ətraflı məlumat',
        };
    }
}

async function getCountryData(slug: string) {
    try {
        const country = await getCountryBySlug(slug);

        if (!country) {
            return null;
        }

        const universities = await getUniversitiesByCountry(country.id);

        return {
            country,
            universities,
        };
    } catch (error) {
        console.error('Error fetching country data:', error);
        throw error;
    }
}

export default async function CountryPage({ params }: CountryPageProps) {
    const { slug } = await params;
    const data = await getCountryData(slug);

    if (!data) {
        notFound();
    }

    return (
        <>
            <JsonLd
                data={breadcrumbSchema([
                    { name: 'Ana Səhifə', path: '/' },
                    { name: 'Xaricdə Təhsil', path: '/studyabroad' },
                    { name: data.country.nameAz || data.country.name },
                ])}
            />
            <CountryClient
                initialCountryData={data.country}
                initialUniversitiesData={data.universities}
            />
        </>
    );
}