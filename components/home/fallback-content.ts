import type { BentoItem } from "@/components/BentoBox";
import type { FAQItem } from "@/types/faq-testimonials";

/** Homepage cards shown when the CMS returns none (or the database is unreachable). */
export const FALLBACK_BENTO: BentoItem[] = [
    { id: "b1", title: "Dil Kursları & IELTS", description: "Başlanğıcdan C1-ə qədər intensiv dil proqramları və sınaq hazırlığı.", icon: "language", link: "/services", linkLabel: "Proqramlara bax", size: "large", variant: "dark", order: 1 },
    { id: "b2", title: "Xaricdə Təhsil", description: "50+ aparıcı universitetə qəbul, viza dəstəyi və tam müşayiət.", icon: "public", link: "/studyabroad", linkLabel: "Ölkələrə bax", size: "tall", variant: "dark", order: 2 },
    { id: "b3", title: "Preschool", description: "2–6 yaş uşaqlar üçün oyun əsaslı erkən inkişaf proqramları.", icon: "child_care", link: "/preschool", linkLabel: "Ətraflı", size: "small", variant: "primary", order: 3 },
    { id: "b4", title: "Təlim Mərkəzi", description: "Peşəkar sertifikat proqramları.", icon: "workspace_premium", link: "/training-center", linkLabel: "Bax", size: "small", variant: "dark", order: 4 },
];

/** Homepage FAQ shown when the CMS returns none. */
export const FALLBACK_FAQ: FAQItem[] = [
    { id: "s1", question: "Ingla School-da hansı yaş qrupları üçün proqramlar var?", answer: "3 yaşdan yetkinlərə qədər hər kəs üçün proqramımız mövcuddur. Preschool (2–6 yaş), uşaq dil kursları (7–14 yaş), yeniyetmə qrupları (15–17 yaş) və yetkin tələbələr üçün ayrıca proqramlar keçirilir.", category: "general" },
    { id: "s2", question: "IELTS hazırlıq kursunun müddəti nə qədərdir?", answer: "Başlanğıc səviyyənizə görə dəyişir — adətən 2 aydan 4 aya qədər sürür. İntensiv proqramla daha qısa müddətdə hədəf bala çatmaq mümkündür. Pulsuz ilkin qiymətləndirmə üçün bizimlə əlaqə saxlayın.", category: "ielts" },
    { id: "s3", question: "Dərslər qrup şəklindədir, yoxsa fərdi?", answer: "Hər iki formatı təklif edirik. Qrup dərsləri (8–12 nəfər) daha əlverişli qiymətə daha çox sosial öyrənmə mühiti yaradır. Fərdi dərslər isə şəxsi cədvəlinizə və sürətinizə tam uyğunlaşır.", category: "general" },
    { id: "s4", question: "Xaricdə təhsil üçün nə vaxt müraciət etmək lazımdır?", answer: "Əksər universitetlər üçün qəbul müddəti sona 12–18 ay qalmış başlamaq tövsiyə olunur. Sənəd hazırlığı, dil imtahanları və viza prosesi nəzərə alınmaqla erkən müraciət üstünlük verir.", category: "studyabroad" },
    { id: "s5", question: "Sertifikatlar beynəlxalq səviyyədə tanınırmı?", answer: "IELTS, SAT və digər beynəlxalq imtahanlara hazırlıq proqramlarımız dünya standartlarına uyğundur. Buraxılış sertifikatlarımız isə Azərbaycanda tanınan bir sıra tərəfdaş qurumlar tərəfindən qəbul edilir.", category: "general" },
    { id: "s6", question: "Qeydiyyat üçün nə etmək lazımdır?", answer: "Bizimlə telefon, WhatsApp və ya e-poçt vasitəsilə əlaqə saxlaya bilərsiniz. Pulsuz ilkin məsləhət və yerləşdirmə testi keçirdikdən sonra sizə ən uyğun proqram tövsiyə ediləcək.", category: "general" },
];
