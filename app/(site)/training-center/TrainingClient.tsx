import Image from "next/image";
import Link from "next/link";
import { Award, BarChart2, ArrowRight, UserCog, MonitorPlay, TrendingUp } from 'lucide-react';
import type { TrainingListItem } from "@/types/content";
import { trainingLevelLabel } from "@/lib/training";
import PageHeader from "@/components/PageHeader";
import { PROGRAM_CARD_IMAGE_SIZES } from "@/components/program/card-image";

interface TrainingClientProps {
    initialTrainings: TrainingListItem[];
}

type TrainingCard = Pick<TrainingListItem, "id" | "title" | "description" | "category"> & {
    slug?: string;
    featuredImage?: TrainingListItem["featuredImage"];
    level?: string | null;
};

const FALLBACK_TRAININGS: TrainingCard[] = [
    { id: "f1", title: "Ünsiyyət Bacarıqları", category: "Təməl",   level: "Başlanğıc", description: "İş mühitində effektiv kommunikasiya və təqdimat bacarıqlarının inkişaf etdirilməsi." },
    { id: "f2", title: "Layihə İdarəetməsi",   category: "Biznes",  level: "Orta",      description: "Agile və Scrum metodologiyaları ilə layihələrin effektiv idarə olunması." },
    { id: "f3", title: "Strateji Liderlik",    category: "Liderlik", level: "İrəli",    description: "Böyük komandaları idarə etmək və böhran vəziyyətlərində düzgün qərar vermək." },
];

export default function TrainingClient({ initialTrainings }: TrainingClientProps) {
    const trainings: TrainingCard[] = initialTrainings.length > 0 ? initialTrainings : FALLBACK_TRAININGS;

    return (
        <div className="flex-1 bg-background-light text-slate-900">

            <PageHeader
                breadcrumbs={[
                    { label: "Ana Səhifə", href: "/" },
                    { label: "Təlim Mərkəzi" },
                ]}
                badge={{ icon: Award, label: "Peşəkar Inkişaf" }}
                title="Təlim Mərkəzi"
                description={
                    <p>
                        Korporativ müştərilər, peşəkarlar və şirkətlər üçün ixtisaslaşmış sertifikat proqramları. Akademik mükəmməlliyi, yaradıcı düşüncəni və ömür boyu davam edən uğuru dəstəkləyirik.
                    </p>
                }
                stats={[
                    { value: "20+", label: "Proqram" },
                    { value: "500+", label: "Məzun" },
                    { value: "95%", label: "Məmnuniyyət" },
                ]}
            />

            <div className="container-page py-12 md:py-16">

            {/* Programs Section */}
            <section className="mb-16" id="programs" aria-labelledby="programs-heading">
                <div className="mb-10">
                    <p className="text-primary font-bold text-sm uppercase tracking-widest mb-2">Proqramlar</p>
                    <h2 id="programs-heading" className="text-section-title font-black text-slate-900">Təlim Proqramları</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {trainings.map((t, idx) => {
                        const hasSlug = !!t.slug;
                        const cardBody = (
                            <>
                                <div className="relative h-52 overflow-hidden bg-slate-100">
                                    <Image
                                        src={t.featuredImage?.url || '/assets/bg.webp'}
                                        alt=""
                                        fill
                                        sizes={PROGRAM_CARD_IMAGE_SIZES}
                                        loading={idx === 0 ? "eager" : undefined}
                                        fetchPriority={idx === 0 ? "high" : undefined}
                                        className={`object-cover transition-transform duration-500${hasSlug ? " group-hover:scale-105" : ""}`}
                                    />
                                    <div className="absolute inset-0 bg-linear-to-t from-black/50 to-transparent" />
                                    {t.category && (
                                        <span className="absolute top-3 left-3 px-2.5 py-1 bg-primary text-slate-900 text-xs font-bold uppercase tracking-wider rounded-full">
                                            {t.category}
                                        </span>
                                    )}
                                </div>
                                <div className="flex flex-col gap-3 p-6 grow">
                                    <h3 className={`text-lg font-black text-slate-900 leading-snug line-clamp-2${hasSlug ? " group-hover:text-primary transition-colors" : ""}`}>
                                        {t.title}
                                    </h3>
                                    <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed flex-1">
                                        {t.description || 'Proqram haqqında ətraflı məlumat.'}
                                    </p>
                                    <div className="flex items-center justify-between mt-auto pt-3 border-t border-slate-100">
                                        {t.level && (
                                            <span className="flex items-center gap-1 text-xs text-slate-500">
                                                <BarChart2 className="w-3.5 h-3.5 text-primary" />
                                                {trainingLevelLabel(t.level)}
                                            </span>
                                        )}
                                        {hasSlug && (
                                            <span className="ml-auto flex items-center gap-1 text-xs font-bold text-primary group-hover:gap-2 transition-all">
                                                Ətraflı <ArrowRight className="w-3.5 h-3.5" />
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </>
                        );
                        return hasSlug ? (
                            <Link key={t.id} href={`/training-center/${t.slug}`} className="group flex flex-col bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                                {cardBody}
                            </Link>
                        ) : (
                            <div key={t.id} className="flex flex-col bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-sm">
                                {cardBody}
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* Why us strip */}
            <section className="mb-16 bg-slate-50 rounded-2xl p-8 md:p-10">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {[
                        { Icon: UserCog,     title: "Sahə Ekspertləri",    desc: "Öz sahəsində magistr və ya daha yüksək dərəcəli peşəkar təlimçilər." },
                        { Icon: MonitorPlay, title: "Əyani & Online",      desc: "Mərkəzdə və ya onlayn — sizin üçün uyğun formatı seçin." },
                        { Icon: TrendingUp,  title: "İnkişafın İzlənməsi", desc: "Həftəlik hesabatlar və mütəmadi fərdi məsləhətləşmələr." },
                    ].map(({ Icon, title, desc }) => (
                        <div key={title} className="flex gap-4">
                            <div className="size-11 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                                <Icon aria-hidden="true" className="w-5 h-5 text-primary" />
                            </div>
                            <div>
                                <h3 className="font-bold text-slate-900 mb-1">{title}</h3>
                                <p className="text-sm text-slate-500 leading-relaxed">{desc}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* CTA */}
            <section className="mt-8 mb-8">
                <div className="relative bg-primary rounded-3xl px-6 sm:px-8 md:px-16 py-12 md:py-14 overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8">
                    <div className="absolute inset-0 bg-[linear-gradient(135deg,#ffffff20_0%,transparent_60%)] pointer-events-none" />
                    <div className="relative z-10">
                        <h2 className="text-section-title font-black text-slate-900 mb-2 text-balance">Şirkətiniz üçün xüsusi təlim hazırlayaq</h2>
                        <p className="text-slate-800 max-w-md">Korporativ ehtiyaclarınıza uyğun fərdi proqram üçün bizimlə əlaqə saxlayın.</p>
                    </div>
                    <div className="relative z-10 flex gap-3 shrink-0">
                        <Link
                            href="/contact"
                            className="min-h-12 px-7 py-3.5 bg-slate-900 text-white rounded-xl font-bold text-sm hover:bg-slate-800 transition-colors flex items-center gap-2"
                        >
                            Əlaqə saxla <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>
                </div>
            </section>

            </div>
        </div>
    );
}
