import type { Metadata } from "next";
import LegalPage from "../LegalPage";
import { openGraph } from '@/lib/seo'

const TITLE = "İstifadə Şərtləri";
const DESCRIPTION =
    "Ingla School veb saytından istifadə şərtləri — məzmun, qeydiyyat müraciətləri və məsuliyyət qaydaları.";

export const metadata: Metadata = {
    title: TITLE,
    description: DESCRIPTION,
    alternates: { canonical: "/terms" },
    openGraph: openGraph({ path: "/terms", title: `${TITLE} | Ingla School`, description: DESCRIPTION }),
};

export default function TermsPage() {
    return (
        <LegalPage
            title="İstifadə Şərtləri"
            lastUpdated="2026-08-18"
            intro="Bu saytdan istifadə etməklə aşağıdakı şərtləri qəbul etmiş olursunuz."
            sections={[
                {
                    heading: "1. Ümumi müddəalar",
                    paragraphs: [
                        "inglaschool.az saytı Ingla School tərəfindən idarə olunur. Saytdan istifadə etməklə bu şərtlərlə razılaşdığınızı təsdiq edirsiniz. Şərtlərlə razı deyilsinizsə, saytdan istifadə etməyin.",
                    ],
                },
                {
                    heading: "2. Məzmunun istifadəsi",
                    paragraphs: [
                        "Saytdakı bütün mətnlər, şəkillər, loqolar və dizayn elementləri Ingla School-a məxsusdur və müəllif hüquqları ilə qorunur.",
                        "Məzmunu şəxsi və qeyri-kommersiya məqsədilə oxuya və paylaşa bilərsiniz. Yazılı icazə olmadan məzmunun kommersiya məqsədilə çoxaldılmasına, dəyişdirilməsinə və ya yenidən dərcinə icazə verilmir.",
                    ],
                },
                {
                    heading: "3. Qeydiyyat və müraciətlər",
                    paragraphs: [
                        "Sayt vasitəsilə göndərilən qeydiyyat və əlaqə formaları ilkin müraciət xarakteri daşıyır və avtomatik qəbul demək deyil.",
                        "Qeydiyyatınız yalnız əməkdaşlarımızla əlaqə qurulduqdan, uyğun proqram müəyyən edildikdən və müvafiq razılaşma bağlandıqdan sonra qüvvəyə minir.",
                        "Formada düzgün və aktual məlumat göstərməyiniz sizin məsuliyyətinizdədir.",
                    ],
                },
                {
                    heading: "4. Proqram məlumatlarının dəqiqliyi",
                    paragraphs: [
                        "Proqramlar, müddətlər, qiymət aralıqları və cədvəllər barədə saytda göstərilən məlumatlar məlumatlandırma məqsədi daşıyır və əvvəlcədən xəbərdarlıq olmadan dəyişdirilə bilər.",
                        "Aktual şərtlər üçün bizimlə birbaşa əlaqə saxlamağınızı tövsiyə edirik.",
                    ],
                },
                {
                    heading: "5. Xarici keçidlər",
                    paragraphs: [
                        "Saytda üçüncü tərəf saytlarına (məsələn, universitet və ya sərgi qeydiyyat səhifələrinə) keçidlər ola bilər. Həmin saytların məzmununa və məxfilik təcrübələrinə görə məsuliyyət daşımırıq.",
                    ],
                },
                {
                    heading: "6. Məsuliyyətin məhdudlaşdırılması",
                    paragraphs: [
                        "Sayt “olduğu kimi” təqdim olunur. Saytın fasiləsiz və səhvsiz işləyəcəyinə zəmanət vermirik.",
                        "Saytdakı məlumatlara əsaslanaraq qəbul etdiyiniz qərarlardan yaranan dolayı zərərlərə görə məsuliyyət daşımırıq.",
                    ],
                },
                {
                    heading: "7. Şərtlərdə dəyişiklik",
                    paragraphs: [
                        "Bu şərtləri istənilən vaxt yeniləyə bilərik. Dəyişikliklər bu səhifədə dərc olunduğu andan qüvvəyə minir.",
                    ],
                },
            ]}
        />
    );
}
