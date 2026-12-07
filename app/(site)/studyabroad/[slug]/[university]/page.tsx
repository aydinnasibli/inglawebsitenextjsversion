import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import UniversityDetail from '@/components/studyabroad/UniversityDetail';
import {
    getUniversitiesByCountry,
    getUniversityBySlug,
    getUniversityParams,
    universityHasDetails,
} from '@/lib/content';
import { JsonLd, breadcrumbSchema } from '@/lib/structured-data';
import { metaDescription } from '@/lib/plain-text'
import { openGraph } from '@/lib/seo'

export const revalidate = 600;

interface UniversityPageProps {
    params: Promise<{
        slug: string;
        university: string;
    }>;
}

export async function generateStaticParams() {
    try {
        return await getUniversityParams();
    } catch (error) {
        console.error('Error generating university static params:', error);
        return [];
    }
}

export async function generateMetadata({ params }: UniversityPageProps): Promise<Metadata> {
    try {
        const { slug, university: universitySlug } = await params;
        const data = await getUniversityBySlug(slug, universitySlug);

        if (!data) {
            return { title: 'Universitet tapılmadı' };
        }

        const { university, country } = data;
        const countryName = country.nameAz || country.name;
        // Most universities have no text of their own yet: fall back to the
        // country's, so the snippet still describes the page.
        const description = university.seoDescription || metaDescription(
            university.name, university.shortDescription, university.fullDescription,
            country.shortDescription, country.fullDescription,
        );

        return {
            title: university.seoTitle || `${university.name} | ${countryName}`,
            description,
            keywords: `${university.name}, ${countryName}, xaricdə təhsil, universitet`,
            alternates: { canonical: `/studyabroad/${slug}/${universitySlug}` },
            // A page with only a name and a logo stays out of search (and out of the sitemap).
            ...(universityHasDetails(university) ? {} : { robots: { index: false, follow: true } }),
            openGraph: openGraph({
                path: `/studyabroad/${slug}/${universitySlug}`,
                title: `${university.name} | Ingla School`,
                description,
            }),
        };
    } catch (error) {
        console.error('Error generating university metadata:', error);
        return { title: 'Xaricdə Təhsil' };
    }
}

async function getUniversityData(slug: string, universitySlug: string) {
    try {
        const data = await getUniversityBySlug(slug, universitySlug);
        if (!data) return null;
        const all = await getUniversitiesByCountry(data.country.id);
        return { ...data, others: all.filter((u) => u.id !== data.university.id) };
    } catch (error) {
        console.error('Error fetching university data:', error);
        throw error;
    }
}

export default async function UniversityPage({ params }: UniversityPageProps) {
    const { slug, university: universitySlug } = await params;
    const data = await getUniversityData(slug, universitySlug);

    if (!data) {
        notFound();
    }

    const countryName = data.country.nameAz || data.country.name;

    return (
        <>
            <JsonLd
                data={breadcrumbSchema([
                    { name: 'Ana Səhifə', path: '/' },
                    { name: 'Xaricdə Təhsil', path: '/studyabroad' },
                    { name: countryName, path: `/studyabroad/${data.country.slug}` },
                    { name: data.university.name },
                ])}
            />
            <UniversityDetail university={data.university} country={data.country} others={data.others} />
        </>
    );
}
