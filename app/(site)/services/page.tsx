import type { Metadata } from "next";
import { getServices } from "@/lib/content";
import type { ServiceListItem } from "@/types/content";
import { getSectionFaqs } from "@/components/program/faqs";
import ServicesPage from "./ServicesClient";
import { openGraph } from '@/lib/seo'

const TITLE = "Tədris İstiqamətləri";
const DESCRIPTION =
    "Ingla School-da mövcud bütün tədris istiqamətləri: dil kursları, IELTS, SAT, preschool, korporativ həllər və daha çox.";

export const metadata: Metadata = {
    title: TITLE,
    description: DESCRIPTION,
    keywords: "dil kursu, IELTS hazırlıq, SAT, preschool, korporativ təlim, tədris proqramları",
    alternates: { canonical: '/services' },
    openGraph: openGraph({ path: '/services', title: `${TITLE} | Ingla School`, description: DESCRIPTION }),
};

export const revalidate = 600;

async function getServiceList(): Promise<ServiceListItem[]> {
    try {
        return await getServices();
    } catch (error) {
        console.error("Error fetching services:", error);
        // Rethrow: on a failed revalidation Next keeps serving the last good
        // page; with no data yet the built-in list still shows (empty CMS).
        throw error;
    }
}

export default async function ServicesPageRoute() {
    const [services, faqs] = await Promise.all([
        getServiceList(),
        getSectionFaqs(["programs", "admissions"]),
    ]);
    return <ServicesPage initialServicesData={services} faqs={faqs} />;
}
