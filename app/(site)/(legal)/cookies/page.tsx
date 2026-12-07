import type { Metadata } from "next";
import LegalPage from "../LegalPage";
import { openGraph } from '@/lib/seo'

const TITLE = "Cookie Siyasəti";
const DESCRIPTION =
    "Ingla School saytında hansı cookie-lərdən istifadə olunur və onları necə idarə edə bilərsiniz.";

export const metadata: Metadata = {
    title: TITLE,
    description: DESCRIPTION,
    alternates: { canonical: "/cookies" },
    openGraph: openGraph({ path: "/cookies", title: `${TITLE} | Ingla School`, description: DESCRIPTION }),
};

export default function CookiesPage() {
    return (
        <LegalPage
            title="Cookie Siyasəti"
            lastUpdated="2026-12-01"
            intro="Bu səhifə saytımızda hansı cookie-lərdən (kukilərdən) istifadə etdiyimizi və onları necə idarə edə biləcəyinizi izah edir."
            sections={[
                {
                    heading: "1. Cookie nədir?",
                    paragraphs: [
                        "Cookie — veb saytların brauzerinizdə saxladığı kiçik mətn fayllarıdır. Onlar saytın düzgün işləməsinə və istifadəçi davranışının anlaşılmasına kömək edir.",
                    ],
                },
                {
                    heading: "2. Hansı cookie-lərdən istifadə edirik",
                    paragraphs: [
                        "Saytımız yalnız zəruri cookie-lərdən istifadə edir — bunlar saytın əsas funksiyalarının (səhifə naviqasiyası, formaların göndərilməsi, təhlükəsizlik) işləməsi üçün lazımdır.",
                        "Reklam, profilləşdirmə və ya davranış izləmə məqsədli cookie-lərdən istifadə etmirik. Saytda üçüncü tərəf analitika xidməti (məsələn, Google Analytics) quraşdırılmayıb.",
                    ],
                },
                {
                    heading: "3. İdarəetmə paneli",
                    paragraphs: [
                        "Yalnız məzmun redaktorları üçün nəzərdə tutulmuş /admin bölməsi giriş sessiyasını saxlamaq üçün cookie istifadə edir. Bu cookie yalnız əməkdaş /admin bölməsinə daxil olduqda yerləşdirilir; adi ziyarətçilər üçün istifadə olunmur.",
                    ],
                },
                {
                    heading: "4. Cookie-ləri necə idarə etmək olar",
                    paragraphs: [
                        "Əksər brauzerlər cookie-ləri silməyə və ya bloklamağa imkan verir. Bu parametrlər adətən brauzerin “Parametrlər → Məxfilik və təhlükəsizlik” bölməsində yerləşir.",
                        "Nəzərə alın ki, zəruri cookie-ləri bloklasanız, saytın bəzi hissələri düzgün işləməyə bilər.",
                    ],
                },
                {
                    heading: "5. Dəyişikliklər",
                    paragraphs: [
                        "İstifadə etdiyimiz cookie-lər dəyişdikdə bu səhifəni yeniləyirik. Aktual siyahı üçün vaxtaşırı bu səhifəyə baxmağınızı tövsiyə edirik.",
                    ],
                },
            ]}
        />
    );
}
