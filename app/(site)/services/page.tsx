import type { Metadata } from "next";
import { getServices } from "@/lib/content";
import type { ServiceListItem } from "@/types/content";
import ServicesPage from "./ServicesClient";

export const metadata: Metadata = {
    title: "Tədris İstiqamətləri",
    description: "Ingla School-da mövcud bütün tədris istiqamətləri: dil kursları, IELTS, SAT, preschool, korporativ həllər və daha çox.",
    keywords: "dil kursu, IELTS hazırlıq, SAT, preschool, korporativ təlim, tədris proqramları",
    alternates: { canonical: '/services' },
};

export const revalidate = 600;

export default async function ServicesPageRoute() {
    let services: ServiceListItem[] = [];
    try {
        services = await getServices();
    } catch (error) {
        // The page renders a static fallback list when the CMS is unreachable,
        // so a transient CMS outage must not take down the whole build/page.
        console.error("Error fetching services:", error);
    }
    return <ServicesPage initialServicesData={services} />;
}
