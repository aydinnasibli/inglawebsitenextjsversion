import { Building2, CalendarDays, CreditCard, GraduationCap, Languages, type LucideIcon } from "lucide-react";
import type { StudyInfo } from "@/types/content";

/**
 * The study-info facts a country page lists, with the labels shown there. The
 * country comparison on /studyabroad uses the same list, so a label changed
 * here changes in both places.
 */
export const STUDY_INFO_FIELDS: {
    key: Exclude<keyof StudyInfo, "visaRequirements">;
    label: string;
    Icon: LucideIcon;
}[] = [
    { key: "language",            label: "Dil",               Icon: Languages },
    { key: "currency",            label: "Valyuta",           Icon: CreditCard },
    { key: "averageCost",         label: "Orta Təhsil Haqqı", Icon: GraduationCap },
    { key: "livingCost",          label: "Yaşayış Xərci",     Icon: Building2 },
    { key: "applicationDeadline", label: "Müraciət Tarixi",   Icon: CalendarDays },
];
