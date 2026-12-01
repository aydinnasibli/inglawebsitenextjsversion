import Image from "next/image";
import Link from "next/link";
import { Baby, Star, CheckCircle2, Clock, ArrowRight } from 'lucide-react';
import type { PreschoolService } from "@/types/content";
import type { FAQItem } from "@/types/faq-testimonials";
import PageHeader from "@/components/PageHeader";
import ProgramFaq from "@/components/program/ProgramFaq";
import { PROGRAM_CARD_IMAGE_SIZES } from "@/components/program/card-image";

/** What a card needs; CMS rows and the built-in fallback list both map to it. */
interface ProgramCard {
    id: string;
    title: string;
    slug: string;
    shortDescription: string;
    featuredImage: string;
    targetAgeGroup?: string | null;
    duration?: string | null;
    isFeatured: boolean;
    keyFeatures: { feature: string; description?: string }[];
}

const toCards = (items: PreschoolService[]): ProgramCard[] =>
    items.map((item) => ({
        id: item.id,
        title: item.title,
        slug: item.slug,
        shortDescription: item.shortDescription,
        featuredImage: item.featuredImage?.url || '/assets/bg.webp',
        targetAgeGroup: item.targetAgeGroup,
        duration: item.duration,
        isFeatured: item.isFeatured,
        keyFeatures: item.keyFeatures,
    }));

const FALLBACK_PROGRAMS: ProgramCard[] = [
    { id: "f1", title: "Erkən Kəşflər (3–4 yaş)", slug: "", shortDescription: "Mühiti kəşf etmə, ilkin dil bacarıqları və sosial davranışların formalaşdırılmasına fokuslanan xüsusi proqram.", featuredImage: "/assets/bg.webp", isFeatured: false, targetAgeGroup: "3–4 yaş", duration: "İllik", keyFeatures: [{ feature: "Motor bacarıqları" }, { feature: "Sensorial oyunlar" }, { feature: "Nağıl vaxtı" }] },
    { id: "f2", title: "Preschool Tədqiqatçıları (4–5 yaş)", slug: "", shortDescription: "Strukturlaşdırılmış oyunlar, komanda işləri və yaradıcı sənət vasitəsilə erkən savadlılığın əsaslarının qoyulması.", featuredImage: "/assets/bg.webp", isFeatured: true, targetAgeGroup: "4–5 yaş", duration: "İllik", keyFeatures: [{ feature: "Erkən savadlılıq" }, { feature: "İncəsənət və Musiqi" }, { feature: "Məntiq oyunları" }] },
    { id: "f3", title: "Məktəbəqədər Hazırlıq (5–6 yaş)", slug: "", shortDescription: "Uşaqları ilkin riyazi düşüncə, oxuma vərdişləri və problem həlletmə qabiliyyətləri ilə məktəbə hazırlamaq.", featuredImage: "/assets/bg.webp", isFeatured: false, targetAgeGroup: "5–6 yaş", duration: "İllik", keyFeatures: [{ feature: "STEM fəaliyyətləri" }, { feature: "Fonetika proqramı" }, { feature: "Sərbəst düşüncə" }] },
];

interface Props {
    initialData: PreschoolService[];
    /** Active preschool FAQs; the block hides when empty. */
    faqs?: FAQItem[];
}

export default function PreschoolClient({ initialData, faqs = [] }: Props) {
    const programs = toCards(initialData);
    const display = programs.length > 0 ? programs : FALLBACK_PROGRAMS;

    return (
        <div className="flex-1 bg-background-light text-slate-900">

            <PageHeader
                breadcrumbs={[
                    { label: "Ana Səhifə", href: "/" },
                    { label: "Preschool" },
                ]}
                badge={{ icon: Baby, label: "Erkən Uşaqlıq Təhsili" }}
                title="Preschool"
                description={
                    <p>
                        2–6 yaş uşaqlar üçün oyun əsaslı öyrənmə, ingilis dili və yaradıcı fəaliyyət proqramları. Uşağınızın inkişafının hər mərhələsinə uyğun xüsusi yanaşma.
                    </p>
                }
                stats={[
                    { value: "1:6", label: "Müəllim Nisbəti" },
                    { value: "2–6", label: "Yaş Qrupu" },
                    { value: "100%", label: "Təhlükəsiz Mühit" },
                ]}
            />

            {/* ── PROGRAMS GRID ── */}
            <section className="py-16 md:py-20">
                <div className="container-page">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {display.map((program, idx) => (
                            <Link
                                key={program.id}
                                href={program.slug ? `/preschool/${program.slug}` : "/contact"}
                                className="group flex flex-col bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
                            >
                                {/* Image */}
                                <div className="relative h-52 overflow-hidden bg-slate-100">
                                    <Image
                                        src={program.featuredImage || "/assets/bg.webp"}
                                        alt=""
                                        fill
                                        sizes={PROGRAM_CARD_IMAGE_SIZES}
                                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                                        loading={idx === 0 ? "eager" : undefined}
                                        fetchPriority={idx === 0 ? "high" : undefined}
                                    />
                                    <div className="absolute inset-0 bg-linear-to-t from-black/50 to-transparent" />
                                    {program.targetAgeGroup && (
                                        <span className="absolute top-3 left-3 px-2.5 py-1 bg-primary text-slate-900 text-xs font-bold uppercase tracking-wider rounded-full">
                                            {program.targetAgeGroup}
                                        </span>
                                    )}
                                    {program.isFeatured && (
                                        <span className="absolute top-3 right-3 px-2 py-1 bg-slate-900/80 text-primary text-xs font-bold uppercase tracking-wider rounded-full flex items-center gap-1">
                                            <Star className="w-3 h-3 fill-primary" />
                                            Seçilmiş
                                        </span>
                                    )}
                                </div>

                                {/* Body */}
                                <div className="flex flex-col gap-3 p-6 grow">
                                    <h2 className="text-lg font-black text-slate-900 group-hover:text-primary transition-colors leading-snug">
                                        {program.title}
                                    </h2>
                                    <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed">
                                        {program.shortDescription}
                                    </p>

                                    {program.keyFeatures && program.keyFeatures.length > 0 && (
                                        <ul className="flex flex-col gap-1.5 mt-1">
                                            {program.keyFeatures.slice(0, 3).map((f, i) => (
                                                <li key={i} className="flex items-center gap-2 text-xs text-slate-600">
                                                    <CheckCircle2 className="w-3.5 h-3.5 text-primary shrink-0" />
                                                    {f.feature}
                                                </li>
                                            ))}
                                        </ul>
                                    )}

                                    <div className="flex flex-wrap gap-3 mt-auto pt-3 border-t border-slate-100">
                                        {program.duration && (
                                            <span className="flex items-center gap-1 text-xs text-slate-500">
                                                <Clock className="w-3.5 h-3.5 text-primary" />
                                                {program.duration}
                                            </span>
                                        )}
                                        <span className="ml-auto flex items-center gap-1 text-xs font-bold text-primary group-hover:gap-2 transition-all">
                                            Ətraflı <ArrowRight className="w-3.5 h-3.5" />
                                        </span>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>

            <ProgramFaq items={faqs} idPrefix="preschool-faq" />

            {/* ── CTA ── */}
            <section className="py-16">
                <div className="container-page">
                    <div className="relative bg-primary rounded-3xl px-6 sm:px-8 md:px-16 py-12 md:py-14 overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8">
                        <div className="absolute inset-0 bg-[linear-gradient(135deg,#ffffff20_0%,transparent_60%)] pointer-events-none" />
                        <div className="relative z-10">
                            <h2 className="text-section-title font-black text-slate-900 mb-2 text-balance">Ailənizi Ingla Preschool-a Dəvət Edirik</h2>
                            <p className="text-slate-800 max-w-md">Növbəti tədris ili üçün qeydiyyatımız açıqdır. Övladınızın gələcəyinə bu gün başlayın.</p>
                        </div>
                        <div className="relative z-10 flex gap-3 shrink-0">
                            <Link
                                href="/contact"
                                className="min-h-12 px-7 py-3.5 bg-slate-900 text-white rounded-xl font-bold text-sm hover:bg-slate-800 transition-colors flex items-center gap-2"
                            >
                                Müraciət Et <ArrowRight className="w-4 h-4" />
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

        </div>
    );
}
