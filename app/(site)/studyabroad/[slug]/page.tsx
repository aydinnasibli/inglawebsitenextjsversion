import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import CountryClient from '@/components/CountryClient';
import { getCountryBySlug, getCountrySlugs, getUniversitiesByCountry } from '@/lib/content';
import { JsonLd, breadcrumbSchema } from '@/lib/structured-data';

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

        return {
            title: country.seoTitle || `${country.nameAz}də Təhsil`,
            description: country.seoDescription || country.shortDescription,
            keywords: `${country.nameAz}, xaricdə təhsil, universitet, beynəlxalq təhsil`,
            alternates: { canonical: `/studyabroad/${slug}` },
            openGraph: {
                title: `${country.nameAz}də Təhsil | Ingla School`,
                description: country.shortDescription,
                type: 'website',
                locale: 'az_AZ',
            },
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
        return null;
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