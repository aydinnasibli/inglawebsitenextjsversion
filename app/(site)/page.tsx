import type { Metadata } from "next";
import { HomeView, loadHomeData } from "@/components/home/home-page";

export const revalidate = 600;

export const metadata: Metadata = {
    title: { absolute: 'Ingla School - Dünya Səviyyəsində Təhsil' },
    description: 'Beynəlxalq standartlara uyğun dil kursları, preschool, xaricdə təhsil proqramları və peşəkar təlim mərkəzi. Bakıda keyfiyyətli təhsil.',
    alternates: { canonical: '/' },
    openGraph: {
        title: 'Ingla School - Dünya Səviyyəsində Təhsil',
        description: 'Beynəlxalq standartlara uyğun dil kursları, preschool, xaricdə təhsil proqramları.',
        type: 'website',
    },
};

export default async function Home() {
    return <HomeView {...await loadHomeData()} />;
}
