import type { Metadata } from "next";
import { getServices } from "@/lib/content";
import type { ServiceListItem } from "@/types/content";
import { getSectionFaqs } from "@/components/program/faqs";
import ServicesPage from "./ServicesClient";

export const metadata: Metadata = {
    title: "Tədris İstiqamətləri",
    description: "Ingla School-da mövcud bütün tədris istiqamətləri: dil kursları, IELTS, SAT, preschool, korporativ həllər və daha çox.",
    keywords: "dil kursu, IELTS hazırlıq, SAT, preschool, korporativ təlim, tədris proqramları",
    alternates: { canonical: '/services' },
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
