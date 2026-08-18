import type { Metadata } from "next";
import { client } from "@/sanity/lib/client";
import { SERVICES_QUERY } from "@/sanity/lib/queries";
import { SanityServiceItem } from "@/types/services";
import ServicesPage from "./ServicesClient";

export const metadata: Metadata = {
    title: "Tədris İstiqamətləri",
    description: "Ingla School-da mövcud bütün tədris istiqamətləri: dil kursları, IELTS, SAT, preschool, korporativ həllər və daha çox.",
    keywords: "dil kursu, IELTS hazırlıq, SAT, preschool, korporativ təlim, tədris proqramları",
    alternates: { canonical: '/services' },
};

export const revalidate = 600;

export default async function ServicesPageRoute() {
    let services: SanityServiceItem[] = [];
    try {
        services = (await client.fetch<SanityServiceItem[]>(SERVICES_QUERY)) ?? [];
    } catch (error) {
        // The page renders a static fallback list when the CMS is unreachable,
        // so a transient CMS outage must not take down the whole build/page.
        console.error("Error fetching services:", error);
    }
    return <ServicesPage initialServicesData={services} />;
}
