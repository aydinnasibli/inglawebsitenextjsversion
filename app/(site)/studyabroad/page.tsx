import { Metadata } from 'next';
import StudyAbroadClient from '@/components/StudyAbroadClient';
import { getCountries, getFairs } from '@/lib/content';

export const revalidate = 600;

export const metadata: Metadata = {
    title: 'Xaricdə Təhsil',
    alternates: { canonical: '/studyabroad' },
    description: 'Dünyanın ən yaxşı universitetlərində təhsil imkanları. Xaricdə təhsil üçün peşəkar məsləhət və tam dəstək.',
    keywords: 'xaricdə təhsil, universitet, beynəlxalq təhsil, təhsil qrantları, study abroad',
    openGraph: {
        title: 'Xaricdə Təhsil | Ingla School',
        description: 'Dünyanın ən yaxşı universitetlərində təhsil imkanları',
        type: 'website',
        locale: 'az_AZ',
    },
};

async function getStudyAbroadData() {
    try {
        const [countries, fairs] = await Promise.all([getCountries(), getFairs()]);
        return { countries, fairs };
    } catch (error) {
        console.error('Error fetching study abroad data:', error);
        return { countries: [], fairs: [] };
    }
}

export default async function StudyAbroadPage() {
    const { countries, fairs } = await getStudyAbroadData();

    return (
        <StudyAbroadClient
            initialCountriesData={countries}
            initialFairsData={fairs}
        />
    );
}