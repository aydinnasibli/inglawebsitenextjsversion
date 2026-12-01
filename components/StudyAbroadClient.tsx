import Image from "next/image";
import Link from "next/link";
import { Globe, GraduationCap, ArrowRight, Calendar, MapPin } from 'lucide-react';
import type { Country, FairListItem } from "@/types/content";
import type { FAQItem } from "@/types/faq-testimonials";
import { formatDate } from "@/lib/format-date";
import PageHeader from "@/components/PageHeader";
import FaqList from "@/components/FaqList";
import CountryComparison from "@/components/studyabroad/CountryComparison";
import CountryCard, { toCountryCard, type CountryCardData } from "@/components/studyabroad/CountryCard";

interface StudyAbroadClientProps {
    initialCountriesData: Country[];
    initialFairsData: FairListItem[];
    /** Active study-abroad FAQs, already filtered by the page. The block is hidden when empty. */
    faqs?: FAQItem[];
}


const FALLBACK_COUNTRIES: CountryCardData[] = [
    { id: "f1", name: "Böyük Britaniya", nameAz: "Böyük Britaniya", slug: "", shortDescription: "Oxford, Cambridge və daha onlarca nüfuzlu universitet.", image: "/assets/bg.webp", universitiesCount: 12 },
    { id: "f2", name: "Amerika Birləşmiş Ştatları", nameAz: "ABŞ", slug: "", shortDescription: "Harvard, MIT, Stanford — dünya sıralamasının liderleri.", image: "/assets/bg.webp", universitiesCount: 15 },
    { id: "f3", name: "Kanada", nameAz: "Kanada", slug: "", shortDescription: "Göçmen dostu mühit, beynəlxalq anlaşılan diplomlar.", image: "/assets/bg.webp", universitiesCount: 8 },
    { id: "f4", name: "Almaniya", nameAz: "Almaniya", slug: "", shortDescription: "Texniki universitetlər, aşağı qiymətlər, yüksək keyfiyyət.", image: "/assets/bg.webp", universitiesCount: 20 },
    { id: "f5", name: "Hollandiya", nameAz: "Hollandiya", slug: "", shortDescription: "İngilis dilindəki proqramlar, Avropanın mərkəzində.", image: "/assets/bg.webp", universitiesCount: 7 },
    { id: "f6", name: "Avstriya", nameAz: "Avstriya", slug: "", shortDescription: "Avropa mədəniyyətinin mərkəzi, keyfiyyətli ali təhsil.", image: "/assets/bg.webp", universitiesCount: 6 },
];

export default function StudyAbroadClient({ initialCountriesData, initialFairsData, faqs = [] }: StudyAbroadClientProps) {
    const countries: CountryCardData[] = initialCountriesData.map(toCountryCard);

    const display = countries.length > 0 ? countries : FALLBACK_COUNTRIES;

    return (
        <div className="flex-1 bg-background-light text-slate-900">

            {/* ── PAGE HEADER ── */}
            <PageHeader
                breadcrumbs={[
                    { label: "Ana Səhifə", href: "/" },
                    { label: "Xaricdə Təhsil" },
                ]}
                badge={{ icon: Globe, label: "Beynəlxalq Təhsil" }}
                title="Xaricdə Təhsil"
                description="Dünyanın qabaqcıl universitetlərindən qəbul alın. Sənəd hazırlığından vizaya, yola düşməkdən adaptasiyaya qədər tam müşayiət."
                stats={[
                    { value: "50+", label: "Tərəfdaş Uni." },
                    { value: "98%", label: "Viza Uğuru" },
                    { value: "10+", label: "Ölkə" },
                ]}
            />

            {/* ── COUNTRIES + FAIRS PANEL ── */}
            <section className="py-16 md:py-20">
                <div className="container-page">
                    <div className="grid lg:grid-cols-[1fr_300px] gap-8 items-start">

                        {/* Left: Countries */}
                        <div>
                            <div className="mb-8">
                                <p className="text-primary font-bold text-sm uppercase tracking-widest mb-2">Ölkələr</p>
                                <h2 className="text-section-title font-black text-slate-900">Populyar Təhsil Mərkəzləri</h2>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 min-[120rem]:grid-cols-3 gap-5">
                                {display.map((country, idx) => (
                                    <CountryCard
                                        key={country.id}
                                        country={country}
                                        sizes="(min-width: 1024px) 440px, (min-width: 640px) 50vw, 100vw"
                                        priority={idx === 0}
                                    />
                                ))}
                            </div>
                        </div>

                        {/* Right: Sticky Fairs Panel */}
                        <aside className="lg:sticky lg:top-24">
                            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                                {/* Panel header */}
                                <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
                                    <div>
                                        <p className="text-primary font-bold text-xs uppercase tracking-widest mb-0.5">Tədbirlər</p>
                                        <h3 className="font-black text-slate-900 text-base leading-none">Sərgilər</h3>
                                    </div>
                                    <Link
                                        href="/studyabroad/fairs"
                                        className="flex items-center gap-1 min-h-11 -my-2 text-xs font-bold text-primary hover:gap-2 transition-all shrink-0"
                                    >
                                        Hamısı <ArrowRight className="w-3.5 h-3.5" />
                                    </Link>
                                </div>

                                {/* Fair cards */}
                                <div className="max-h-[520px] overflow-y-auto divide-y divide-slate-100">
                                    {initialFairsData.length === 0 ? (
                                        <div className="px-5 py-10 text-center">
                                            <p className="text-sm text-slate-400">Tezliklə yeni sərgilər elan olunacaq.</p>
                                        </div>
                                    ) : (
                                        initialFairsData.map((fair) => {
                                            const statusStyles = ({
                                                upcoming:  "bg-primary/10 text-primary border-primary/20",
                                                ongoing:   "bg-emerald-50 text-emerald-700 border-emerald-200",
                                                completed: "bg-slate-100 text-slate-400 border-slate-200",
                                            } as Record<string, string>)[fair.status] ?? "bg-primary/10 text-primary border-primary/20";

                                            const statusLabel = ({
                                                upcoming:  "Tezliklə",
                                                ongoing:   "Davam edir",
                                                completed: "Tamamlandı",
                                            } as Record<string, string>)[fair.status] ?? "Tezliklə";

                                            const dateStr = formatDate(fair.startDate);

                                            const uniCount = fair.participatingUniversities?.length ?? 0;
                                            const thumbUrl = fair.coverImage?.url ?? null;

                                            return (
                                                <Link
                                                    key={fair.id}
                                                    href={`/studyabroad/fairs/${fair.slug}`}
                                                    className="flex flex-col group hover:bg-slate-50 transition-colors"
                                                >
                                                    {/* Thumbnail */}
                                                    <div className="relative h-28 overflow-hidden bg-slate-100">
                                                        {thumbUrl ? (
                                                            <Image
                                                                src={thumbUrl}
                                                                alt={fair.name}
                                                                fill
                                                                sizes="(min-width: 1024px) 300px, 100vw"
                                                                className="object-cover group-hover:scale-105 transition-transform duration-500"
                                                            />
                                                        ) : (
                                                            <div className="w-full h-full bg-primary/5 flex items-center justify-center">
                                                                <GraduationCap className="w-8 h-8 text-primary/30" />
                                                            </div>
                                                        )}
                                                        <div className="absolute inset-0 bg-linear-to-t from-black/50 to-transparent" />
                                                        <span className={`absolute top-2.5 left-2.5 inline-flex items-center px-2 py-0.5 rounded-full border text-xs font-bold uppercase tracking-wide ${statusStyles}`}>
                                                            {statusLabel}
                                                        </span>
                                                        <ArrowRight className="absolute top-2.5 right-2.5 w-3.5 h-3.5 text-white/60 group-hover:text-primary transition-colors" />
                                                    </div>

                                                    {/* Card body */}
                                                    <div className="flex flex-col gap-2 px-4 py-3">
                                                        <p className="text-sm font-black text-slate-900 group-hover:text-primary transition-colors leading-snug line-clamp-2">
                                                            {fair.name}
                                                        </p>

                                                        {fair.shortDescription && (
                                                            <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">
                                                                {fair.shortDescription}
                                                            </p>
                                                        )}

                                                        <div className="flex flex-col gap-1 mt-0.5">
                                                            <span className="flex items-center gap-1.5 text-xs text-slate-400">
                                                                <Calendar className="w-3 h-3 text-primary shrink-0" />
                                                                {dateStr}
                                                            </span>
                                                            <span className="flex items-center gap-1.5 text-xs text-slate-400">
                                                                <MapPin className="w-3 h-3 text-primary shrink-0" />
                                                                {fair.location}
                                                            </span>
                                                            {uniCount > 0 && (
                                                                <span className="flex items-center gap-1.5 text-xs text-slate-400">
                                                                    <GraduationCap className="w-3 h-3 text-primary shrink-0" />
                                                                    {uniCount} iştirakçı universitet
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                </Link>
                                            );
                                        })
                                    )}
                                </div>

                                {/* Panel footer */}
                                <div className="px-5 py-4 border-t border-slate-100">
                                    <Link
                                        href="/contact"
                                        className="flex items-center justify-center gap-2 w-full min-h-11 py-2.5 bg-primary text-slate-900 rounded-xl font-bold text-xs hover:bg-primary/90 transition-colors"
                                    >
                                        Pulsuz Məsləhət <ArrowRight className="w-3.5 h-3.5" />
                                    </Link>
                                </div>
                            </div>
                        </aside>

                    </div>
                </div>
            </section>

            {/* ── COUNTRY COMPARISON ── */}
            <CountryComparison countries={initialCountriesData} />

            {/* ── APPLICATION PROCESS ── */}
            <section className="bg-white py-16 md:py-20">
                <div className="container-page">
                    <div className="grid lg:grid-cols-2 gap-16 items-center">
                        <div>
                            <p className="text-primary font-bold text-sm uppercase tracking-widest mb-2">Necə İşləyir</p>
                            <h2 className="text-section-title font-black text-slate-900 mb-8">Müraciət Prosesi</h2>
                            <div className="flex flex-col gap-6">
                                {[
                                    { n: "1", title: "Proqramı Seçin", desc: "Maraqlarınıza və məqsədlərinizə uyğun olaraq müxtəlif ölkələrdən proqram seçin." },
                                    { n: "2", title: "Pulsuz Məsləhət", desc: "Uyğunluq, xərclər və təqaüd imkanlarını müzakirə etmək üçün məsləhətçimizlə görüşün." },
                                    { n: "3", title: "Sənəd Hazırlığı", desc: "Komandamız sənədlərin hazırlanmasında və universitetlərə müraciətdə köməklik edir." },
                                    { n: "4", title: "Viza & Yola Hazırlıq", desc: "Viza prosesindən adaptasiyaya qədər tam dəstək alın." },
                                ].map(({ n, title, desc }) => (
                                    <div key={n} className="flex gap-4">
                                        <div className="size-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0 font-black text-primary text-sm">{n}</div>
                                        <div>
                                            <h3 className="font-bold text-slate-900 mb-1">{title}</h3>
                                            <p className="text-sm text-slate-500 leading-relaxed">{desc}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="relative">
                            <div className="relative rounded-2xl overflow-hidden aspect-4/3 shadow-xl">
                                <Image src="/assets/bg.webp" alt="Student" fill sizes="(min-width: 1536px) 750px, (min-width: 1024px) 45vw, 100vw" className="object-cover" />
                                <div className="absolute inset-0 bg-linear-to-t from-black/40 to-transparent" />
                            </div>
                            <div className="absolute -bottom-4 -left-4 bg-primary rounded-2xl p-5 shadow-xl">
                                <p className="text-slate-900 font-black text-2xl leading-none">98%</p>
                                <p className="text-slate-800 text-xs font-semibold mt-0.5 uppercase tracking-wide">Viza Uğuru</p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ── FAQ ── */}
            {faqs.length > 0 && (
                <section aria-labelledby="studyabroad-faq-title" className="bg-white py-16 md:py-20">
                    <div className="container-page grid lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-8 lg:gap-16 items-start">
                        <div>
                            <p className="text-primary font-bold text-sm uppercase tracking-widest mb-2">Suallar</p>
                            <h2 id="studyabroad-faq-title" className="text-section-title font-black text-slate-900">Tez-tez Verilən Suallar</h2>
                        </div>
                        <FaqList items={faqs} idPrefix="studyabroad-faq" />
                    </div>
                </section>
            )}

            {/* ── CTA ── */}
            <section className="py-16">
                <div className="container-page">
                    <div className="relative bg-primary rounded-3xl px-8 md:px-16 py-14 overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8">
                        <div className="absolute inset-0 bg-[linear-gradient(135deg,#ffffff20_0%,transparent_60%)] pointer-events-none" />
                        <div className="relative z-10">
                            <h2 className="text-section-title font-black text-slate-900 mb-2">Xəyalınızdakı Universiteti Tapaq</h2>
                            <p className="text-slate-800 max-w-md">Pulsuz ilkin məsləhət üçün bu gün bizimlə əlaqə saxlayın.</p>
                        </div>
                        <div className="relative z-10 flex gap-3 shrink-0">
                            <Link
                                href="/contact"
                                className="px-7 py-3.5 bg-slate-900 text-white rounded-xl font-bold text-sm hover:bg-slate-800 transition-colors flex items-center gap-2"
                            >
                                Pulsuz Məsləhət <ArrowRight className="w-4 h-4" />
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

        </div>
    );
}
