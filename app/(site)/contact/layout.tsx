import type { Metadata } from 'next';
import { openGraph } from '@/lib/seo'

export const metadata: Metadata = {
    title: 'Əlaqə',
    description: 'Ingla School ilə əlaqə saxlayın. Bakı, Tbilisi prospekti Grand Hayat Residence və Zahid Xəlilov . Tel: 010 310 71 17.',
    alternates: { canonical: '/contact' },
    openGraph: openGraph({
        path: '/contact',
        title: 'Əlaqə | Ingla School',
        description: 'Ingla School ilə əlaqə saxlayın. Telefon, e-poçt və ya müraciət formu vasitəsilə.',
    }),
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
    return <>{children}</>;
}
