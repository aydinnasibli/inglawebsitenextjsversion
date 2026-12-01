import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Star, User } from "lucide-react";
import BentoBox, { type BentoItem } from "@/components/BentoBox";
import FaqList from "@/components/FaqList";
import CountryCard, { type CountryCardData } from "@/components/studyabroad/CountryCard";
import type { FAQItem, TestimonialItem } from "@/types/faq-testimonials";

export function ProgramsSection({ items }: { items: BentoItem[] }) {
    return (
        <section className="py-20 md:py-28">
            <div className="container-page">
                <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-10">
                    <div>
                        <p className="text-primary font-bold text-sm uppercase tracking-widest mb-2">Proqramlarımız</p>
                        <h2 className="text-section-title font-black text-slate-900">
                            Hər ehtiyac üçün <span className="text-primary">doğru proqram</span>
                        </h2>
                    </div>
                    <Link href="/services" className="self-start md:self-auto inline-flex items-center gap-2 min-h-11 text-sm font-bold text-primary hover:underline">
                        Bütün proqramlara bax <ArrowRight aria-hidden="true" className="w-4 h-4" />
                    </Link>
                </div>
                <BentoBox items={items} />
            </div>
        </section>
    );
}

/**
 * Study-abroad countries on the homepage: the same cards and heading as
 * /studyabroad, so visitors see where Ingla sends students without leaving.
 */
export function DestinationsSection({ countries }: { countries: CountryCardData[] }) {
    if (countries.length === 0) return null;
    return (
        <section className="py-16 md:py-20">
            <div className="container-page">
                <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-10">
                    <div>
                        <p className="text-primary font-bold text-sm uppercase tracking-widest mb-2">Ölkələr</p>
                        <h2 className="text-section-title font-black text-slate-900">Populyar Təhsil Mərkəzləri</h2>
                    </div>
                    <Link href="/studyabroad" className="self-start md:self-auto inline-flex items-center gap-2 min-h-11 text-sm font-bold text-primary hover:underline">
                        Hamısına bax <ArrowRight aria-hidden="true" className="w-4 h-4" />
                    </Link>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    {countries.map((country, idx) => (
                        <CountryCard
                            key={country.id}
                            country={country}
                            // Phones show two countries; the link above leads to the rest.
                            className={idx >= 2 ? "max-sm:hidden" : ""}
                            sizes="(min-width: 2560px) 400px, (min-width: 1920px) 350px, (min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                        />
                    ))}
                </div>
            </div>
        </section>
    );
}

export function TestimonialsSection({ testimonials }: { testimonials: TestimonialItem[] }) {
    return (
        <section className="py-20 bg-white">
            <div className="container-page">
                <div className="text-center mb-14">
                    <p className="text-primary font-bold text-sm uppercase tracking-widest mb-2">Tələbə Rəyləri</p>
                    <h2 className="text-3xl md:text-4xl font-black text-slate-900">Uğur Hekayələri</h2>
                    <p className="text-slate-500 mt-3 max-w-xl mx-auto">Ingla School məzunları öz təcrübələrini paylaşır.</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {testimonials.slice(0, 3).map((t) => (
                        <div key={t.id} className="bg-background-light p-8 rounded-2xl border border-slate-100 flex flex-col gap-5">
                            <div className="flex gap-0.5">
                                {[...Array(5)].map((_, i) => (
                                    <Star key={i} className={`w-4 h-4 ${i < t.rating ? "fill-primary text-primary" : "text-slate-300"}`} />
                                ))}
                            </div>
                            <p className="text-slate-700 italic text-sm leading-relaxed line-clamp-4 flex-1">
                                &ldquo;{t.testimonial}&rdquo;
                            </p>
                            <div className="flex items-center gap-3 pt-4 border-t border-slate-100">
                                <div className="size-10 rounded-full overflow-hidden bg-slate-200 shrink-0">
                                    {t.image ? (
                                        <Image src={t.image} alt={t.name} width={40} height={40} className="object-cover w-full h-full" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center">
                                            <User className="w-4 h-4 text-slate-400" />
                                        </div>
                                    )}
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-slate-900 flex items-center gap-1">
                                        {t.name}
                                        {t.featured && <BadgeCheck className="w-3.5 h-3.5 text-primary" />}
                                    </p>
                                    <p className="text-xs text-slate-500">{t.position}{t.company && ` · ${t.company}`}</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}

export function FaqSection({ items }: { items: FAQItem[] }) {
    return (
        <section className="py-20 bg-white">
            <div className="container-page">
                <div className="max-w-measure mx-auto">
                    <div className="text-center mb-12">
                        <p className="text-primary font-bold text-sm uppercase tracking-widest mb-2">Suallar</p>
                        <h2 className="text-section-title font-black text-slate-900">Tez-tez Verilən Suallar</h2>
                        <p className="text-slate-500 mt-3 text-base">Ən çox soruşulan suallara burada cavab tapacaqsınız.</p>
                    </div>
                    <FaqList items={items} />
                </div>
            </div>
        </section>
    );
}

export function CtaBand() {
    return (
        <section className="py-16">
            <div className="container-page">
                <div className="relative bg-primary rounded-3xl px-8 md:px-16 py-14 overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8">
                    <div className="absolute inset-0 bg-linear-135/srgb from-primary/25 from-0% to-transparent to-60% pointer-events-none" />
                    <div className="relative z-10">
                        <h2 className="text-section-title font-black text-slate-900 mb-2">Bu gün başlayın</h2>
                        <p className="text-slate-800 max-w-md">Peşəkar müəllimlər, beynəlxalq proqramlar və sizin uğurunuza həsr olunmuş bir komanda sizi gözləyir.</p>
                    </div>
                    <div className="relative z-10 flex gap-3 shrink-0">
                        <Link
                            href="/services"
                            className="px-7 py-3.5 bg-slate-900 text-white rounded-xl font-bold text-sm hover:bg-slate-800 transition-colors ease-out flex items-center gap-2"
                        >
                            Proqramlara Bax <ArrowRight aria-hidden="true" className="w-4 h-4" />
                        </Link>
                    </div>
                </div>
            </div>
        </section>
    );
}
