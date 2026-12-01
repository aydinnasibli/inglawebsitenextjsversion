import type { Metadata } from "next";
import { getPreschoolServices } from "@/lib/content";
import type { PreschoolService } from "@/types/content";
import { getSectionFaqs } from "@/components/program/faqs";
import PreschoolClient from "./PreschoolClient";

export const metadata: Metadata = {
    title: "Preschool",
    description: "Ingla Preschool — 2–6 yaş uşaqlar üçün oyun əsaslı öyrənmə, ingilis dili və yaradıcı inkişaf proqramları. Bakıda ən yaxşı preschool.",
    keywords: "preschool baku, uşaq bağçası, erkən inkişaf, ingilis dili uşaqlar, 2-6 yaş, ingla preschool",
    alternates: { canonical: '/preschool' },
};

export const revalidate = 600;

async function getPrograms(): Promise<PreschoolService[]> {
    try {
        return await getPreschoolServices();
    } catch (error) {
        // Falls back to the built-in programme list rather than failing the build.
        console.error("Error fetching preschool services:", error);
        return [];
    }
}

export default async function PreschoolPage() {
    const [data, faqs] = await Promise.all([getPrograms(), getSectionFaqs(["preschool"])]);
    return <PreschoolClient initialData={data} faqs={faqs} />;
}
