import type { Metadata } from "next";
import { getPreschoolServices } from "@/lib/content";
import type { PreschoolService } from "@/types/content";
import { getSectionFaqs } from "@/components/program/faqs";
import PreschoolClient from "./PreschoolClient";
import { openGraph } from '@/lib/seo'

const TITLE = "Preschool";
const DESCRIPTION =
    "Ingla Preschool — 2–6 yaş uşaqlar üçün oyun əsaslı öyrənmə, ingilis dili və yaradıcı inkişaf proqramları. Bakıda ən yaxşı preschool.";

export const metadata: Metadata = {
    title: TITLE,
    description: DESCRIPTION,
    keywords: "preschool baku, uşaq bağçası, erkən inkişaf, ingilis dili uşaqlar, 2-6 yaş, ingla preschool",
    alternates: { canonical: '/preschool' },
    openGraph: openGraph({ path: '/preschool', title: `${TITLE} | Ingla School`, description: DESCRIPTION }),
};

export const revalidate = 600;

async function getPrograms(): Promise<PreschoolService[]> {
    try {
        return await getPreschoolServices();
    } catch (error) {
        console.error("Error fetching preschool services:", error);
        // Rethrow: on a failed revalidation Next keeps serving the last good
        // page; with no data yet the built-in list still shows (empty CMS).
        throw error;
    }
}

export default async function PreschoolPage() {
    const [data, faqs] = await Promise.all([getPrograms(), getSectionFaqs(["preschool"])]);
    return <PreschoolClient initialData={data} faqs={faqs} />;
}
