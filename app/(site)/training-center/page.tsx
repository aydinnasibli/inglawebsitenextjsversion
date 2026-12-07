// app/training-center/page.tsx
import { getTrainings as fetchTrainings } from '@/lib/content';
import type { TrainingListItem } from '@/types/content';
import { Metadata } from 'next';
import TrainingClient from './TrainingClient';
import { openGraph } from '@/lib/seo'

export const revalidate = 600;

export const metadata: Metadata = {
    title: 'Təlim Mərkəzi',
    description: 'Korporativ müştərilər və peşəkarlar üçün ixtisaslaşmış sertifikat proqramları. Bakıda peşəkar inkişaf təlimləri.',
    keywords: 'təlim mərkəzi, korporativ təlim, sertifikat proqramı, peşəkar inkişaf, Bakı',
    alternates: { canonical: '/training-center' },
    openGraph: openGraph({
        path: '/training-center',
        title: 'Təlim Mərkəzi | Ingla School',
        description: 'Korporativ müştərilər və peşəkarlar üçün ixtisaslaşmış sertifikat proqramları.',
    }),
}

async function getTrainings(): Promise<TrainingListItem[]> {
    try {
        return await fetchTrainings()
    } catch (error) {
        console.error('Error fetching trainings:', error)
        throw error
    }
}

export default async function TrainingCenterPage() {
    const trainings = await getTrainings()

    return <TrainingClient initialTrainings={trainings} />
}