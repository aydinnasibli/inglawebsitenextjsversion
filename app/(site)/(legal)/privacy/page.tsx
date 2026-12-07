import type { Metadata } from "next";
import LegalPage from "../LegalPage";
import { openGraph } from '@/lib/seo'

const TITLE = "Məxfilik Siyasəti";
const DESCRIPTION =
    "Ingla School şəxsi məlumatlarınızı necə toplayır, istifadə edir və qoruyur — məxfilik siyasətimiz.";

export const metadata: Metadata = {
    title: TITLE,
    description: DESCRIPTION,
    alternates: { canonical: "/privacy" },
    openGraph: openGraph({ path: "/privacy", title: `${TITLE} | Ingla School`, description: DESCRIPTION }),
};

export default function PrivacyPage() {
    return (
        <LegalPage
            title="Məxfilik Siyasəti"
            lastUpdated="2026-12-01"
            intro="Bu siyasət Ingla School-un sizin şəxsi məlumatlarınızı necə topladığını, istifadə etdiyini və qoruduğunu izah edir."
            sections={[
                {
                    heading: "1. Hansı məlumatları toplayırıq",
                    paragraphs: [
                        "Saytımızdakı əlaqə və qeydiyyat formalarını doldurduqda yalnız sizin könüllü şəkildə təqdim etdiyiniz məlumatları toplayırıq:",
                    ],
                    bullets: [
                        "Ad və soyad",
                        "Telefon nömrəsi",
                        "E-poçt ünvanı",
                        "Mesajınızın mətni və maraqlandığınız proqramın adı",
                    ],
                },
                {
                    heading: "2. Məlumatlardan necə istifadə edirik",
                    paragraphs: [
                        "Topladığımız məlumatlar yalnız sizin müraciətinizə cavab vermək, uyğun təhsil proqramı barədə məlumat vermək və qeydiyyat prosesini tamamlamaq üçün istifadə olunur.",
                        "Məlumatlarınızı reklam məqsədilə üçüncü tərəflərə satmırıq, icarəyə vermirik və ötürmürük.",
                    ],
                },
                {
                    heading: "3. Məlumatların saxlanması və təhlükəsizliyi",
                    paragraphs: [
                        "Form vasitəsilə göndərilən məlumatlar bizim korporativ e-poçt ünvanımıza göndərilir və yalnız səlahiyyətli əməkdaşlarımız tərəfindən görülür.",
                        "Sayt HTTPS protokolu ilə şifrələnmiş bağlantı üzərindən işləyir. Bununla belə, internet üzərindən ötürülən heç bir məlumatın 100% təhlükəsizliyinə zəmanət verilə bilməz.",
                        "Məlumatlarınızı yalnız müraciətinizin emalı üçün zəruri olan müddət ərzində saxlayırıq.",
                    ],
                },
                {
                    heading: "4. Üçüncü tərəf xidmətləri",
                    paragraphs: [
                        "Saytımızda reklam və ya izləmə (tracking) məqsədli üçüncü tərəf xidmətlərindən istifadə etmirik. Davranışınızı izləyən analitika alətləri quraşdırılmayıb.",
                        "Saytın məzmunu yalnız əməkdaşlarımızın istifadə etdiyi daxili idarəetmə paneli vasitəsilə idarə olunur; bu sistem sizin şəxsi məlumatlarınızı toplamır.",
                        "Formalar vasitəsilə göndərilən mesajlar e-poçt xidməti (Gmail) üzərindən bizə çatdırılır.",
                    ],
                },
                {
                    heading: "5. Sizin hüquqlarınız",
                    paragraphs: [
                        "Bizə təqdim etdiyiniz şəxsi məlumatlarla bağlı aşağıdakı hüquqlara maliksiniz:",
                    ],
                    bullets: [
                        "Haqqınızda saxladığımız məlumatları öyrənmək",
                        "Yanlış və ya natamam məlumatların düzəldilməsini tələb etmək",
                        "Məlumatlarınızın silinməsini tələb etmək",
                        "Məlumatlarınızın emalına etirazınızı bildirmək",
                    ],
                },
                {
                    heading: "6. Uşaqların məlumatları",
                    paragraphs: [
                        "Preschool və uşaq proqramları ilə bağlı müraciətlər həmişə valideyn və ya qanuni nümayəndə tərəfindən edilməlidir. Uşaqlar barədə məlumatları birbaşa uşaqlardan toplamırıq.",
                    ],
                },
                {
                    heading: "7. Dəyişikliklər",
                    paragraphs: [
                        "Bu siyasətə vaxtaşırı dəyişiklik edə bilərik. Yenilənmiş versiya bu səhifədə dərc olunur və yuxarıdakı “Son yenilənmə” tarixi müvafiq olaraq dəyişdirilir.",
                    ],
                },
            ]}
        />
    );
}
