// app/training-center/page.tsx
import { client } from '@/sanity/lib/client';
import { trainingQueries } from '@/sanity/lib/queries';
import { Training } from '@/types/training';
import { Metadata } from 'next';
import TrainingClient from './TrainingClient';

export const revalidate = 600;

export const metadata: Metadata = {
    title: 'Təlim Mərkəzi',
    description: 'Korporativ müştərilər və peşəkarlar üçün ixtisaslaşmış sertifikat proqramları. Bakıda peşəkar inkişaf təlimləri.',
    keywords: 'təlim mərkəzi, korporativ təlim, sertifikat proqramı, peşəkar inkişaf, Bakı',
    alternates: { canonical: '/training-center' },
    openGraph: {
        title: 'Təlim Mərkəzi | Ingla School',
        description: 'Korporativ müştərilər və peşəkarlar üçün ixtisaslaşmış sertifikat proqramları.',
        type: 'website',
        locale: 'az_AZ',
    },
}

async function getTrainings(): Promise<Training[]> {
    try {
        const trainings = await client.fetch(trainingQueries.all)
        return trainings || []
    } catch (error) {
        console.error('Error fetching trainings:', error)
        return []
    }
}

export default async function TrainingCenterPage() {
    const trainings = await getTrainings()

    return <TrainingClient initialTrainings={trainings} />
}