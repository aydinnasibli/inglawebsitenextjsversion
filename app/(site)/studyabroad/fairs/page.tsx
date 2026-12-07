import { Metadata } from 'next';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { getFairs } from '@/lib/content';
import type { FairListItem } from '@/types/content';
import FairsSection from '@/components/FairsSection';
import PageHeader from '@/components/PageHeader';
import { openGraph } from '@/lib/seo'

export const revalidate = 600;

export const metadata: Metadata = {
    title: 'Universitetlər Sərgiləri',
    alternates: { canonical: '/studyabroad/fairs' },
    description: 'Xarici universitetlərin nümayəndələri ilə birbaşa görüşün. Sərgi təqvimini izləyin.',
    openGraph: openGraph({
        path: '/studyabroad/fairs',
        title: 'Universitetlər Sərgiləri | Ingla School',
        description: 'Xarici universitetlərin nümayəndələri ilə birbaşa görüşün.',
    }),
};

export default async function FairsPage() {
    let fairs: FairListItem[] = [];
    try {
        fairs = await getFairs();
    } catch (error) {
        console.error('Error fetching fairs:', error);
        throw error;
    }

    return (
        <div className="flex-1 bg-background-light">
            <PageHeader
                breadcrumbs={[
                    { label: 'Ana Səhifə', href: '/' },
                    { label: 'Xaricdə Təhsil', href: '/studyabroad' },
                    { label: 'Sərgilər' },
                ]}
                title="Universitetlər Sərgiləri"
                description="Xarici universitetlərin nümayəndələri ilə birbaşa görüşün, suallarınıza cavab alın və proqramlar haqqında ətraflı məlumat əldə edin."
            />

            {/* All fairs. The page header already titles them, so the section's own heading is off. */}
            {fairs.length > 0 ? (
                <FairsSection fairs={fairs} showHeader={false} />
            ) : (
                <div className="container-page py-24 text-center">
                    <p className="text-slate-400 text-lg">Hal-hazırda planlaşdırılmış sərgi yoxdur.</p>
                    <Link
                        href="/studyabroad"
                        className="mt-6 inline-flex items-center gap-2 min-h-11 text-sm font-bold link-accent hover:gap-3"
                    >
                        Xaricdə Təhsilə qayıt <ChevronRight className="w-4 h-4" />
                    </Link>
                </div>
            )}
        </div>
    );
}
