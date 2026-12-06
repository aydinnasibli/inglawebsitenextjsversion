"use client";

import { useState } from "react";
import Link from "next/link";
import { Award, BookOpen, ArrowRight, Headphones, User, Clock, BarChart2, Tag, CalendarDays, CalendarX } from 'lucide-react';
import { RichText } from "@/components/rich-text";
import type { Training } from "@/types/content";
import { trainingLevelLabel } from "@/lib/training";
import RegistrationModal from "@/components/RegistrationModal";
import { formatDate } from "@/lib/format-date";
import ProgramHero, { HeroBadge, HeroBreadcrumbs } from "@/components/program/ProgramHero";
import ProgramLayout from "@/components/program/ProgramLayout";
import { ProgramDetailsCard, RegisterButton, type ProgramFact } from "@/components/program/ProgramFacts";

interface TrainingDetailClientProps {
    training: Training;
}

export default function TrainingDetailClient({ training }: TrainingDetailClientProps) {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const openRegistration = () => setIsModalOpen(true);

    const facts: ProgramFact[] = [
        ...(training.instructor ? [{ Icon: User,         label: "İnstruktor",     value: training.instructor }] : []),
        ...(training.duration   ? [{ Icon: Clock,        label: "Müddət",         value: training.duration }] : []),
        ...(training.level      ? [{ Icon: BarChart2,    label: "Səviyyə",        value: trainingLevelLabel(training.level) ?? training.level }] : []),
        ...(training.category   ? [{ Icon: Tag,          label: "Kateqoriya",     value: training.category }] : []),
        ...(training.startDate  ? [{ Icon: CalendarDays, label: "Başlama Tarixi", value: formatDate(training.startDate) }] : []),
        ...(training.endDate    ? [{ Icon: CalendarX,    label: "Bitmə Tarixi",   value: formatDate(training.endDate) }] : []),
    ];

    return (
        <div className="flex-1 bg-background-light text-slate-900">
            <ProgramHero
                variant="banner"
                title={training.title}
                image={training.featuredImage?.url}
                imageClassName="opacity-20"
                nav={
                    <HeroBreadcrumbs
                        items={[
                            { label: "Ana Səhifə", href: "/" },
                            { label: "Təlim Mərkəzi", href: "/training-center" },
                            { label: training.title },
                        ]}
                    />
                }
                badges={
                    <>
                        <HeroBadge tone="outline" icon={Award}>Təlim Mərkəzi</HeroBadge>
                        {training.category && <HeroBadge tone="glass">{training.category}</HeroBadge>}
                        {training.level && <HeroBadge tone="glass">{trainingLevelLabel(training.level)}</HeroBadge>}
                    </>
                }
                description={training.description ? <p>{training.description}</p> : undefined}
                aside={training.price ? (
                    <div className="shrink-0 bg-primary/10 border border-primary/20 rounded-2xl px-6 py-4 text-center">
                        <p className="text-xs text-slate-500 uppercase tracking-widest mb-1">Qiymət</p>
                        <p className="text-3xl font-black text-primary leading-none">{training.price} ₼</p>
                    </div>
                ) : undefined}
            />

            <ProgramLayout
                className="py-16 md:py-20"
                main={
                    training.content ? (
                        <section aria-labelledby="training-content" className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 sm:p-8">
                            <div className="flex items-center gap-3 mb-6">
                                <div className="size-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                                    <BookOpen aria-hidden="true" className="w-5 h-5 text-primary" />
                                </div>
                                <h2 id="training-content" className="font-black text-slate-900 text-xl">Təlim Məzmunu</h2>
                            </div>
                            <div className="prose prose-slate max-w-measure text-slate-700 leading-relaxed">
                                <RichText html={training.content} className="not-prose" />
                            </div>
                        </section>
                    ) : (
                        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-12 text-center">
                            <BookOpen aria-hidden="true" className="w-12 h-12 text-slate-300 mb-4 mx-auto" />
                            <h2 className="font-bold text-slate-600 mb-2">Məzmun tezliklə əlavə ediləcək</h2>
                            <p className="text-sm text-slate-500">Bu təlim haqqında ətraflı məlumat üçün bizimlə əlaqə saxlayın.</p>
                        </div>
                    )
                }
                sidebar={
                    <>
                        <ProgramDetailsCard variant="compact" kicker="Məlumatlar" title="Təlim Detalları" facts={facts} />

                        <RegisterButton onClick={openRegistration} label="İndi Qeydiyyatdan Keç" size="md" />

                        {/* Contact fallback */}
                        <Link
                            href="/contact"
                            className="w-full min-h-12 py-3.5 border border-slate-200 text-slate-700 rounded-xl font-bold text-sm hover:border-slate-900 hover:text-slate-900 transition-colors flex items-center justify-center gap-2"
                        >
                            <Headphones aria-hidden="true" className="w-4 h-4" />
                            Sual vermək istəyirəm
                        </Link>
                    </>
                }
            />

            {/* ── CTA BANNER ── */}
            <section className="py-16">
                <div className="container-page">
                    <div className="relative bg-primary rounded-3xl px-6 sm:px-8 md:px-16 py-12 md:py-14 overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8">
                        <div className="absolute inset-0 bg-[linear-gradient(135deg,#ffffff20_0%,transparent_60%)] pointer-events-none" />
                        <div className="relative z-10">
                            <h2 className="text-section-title font-black text-slate-900 mb-2 text-balance">Bu təlimə qeydiyyatdan keçin</h2>
                            <p className="text-slate-800 max-w-md">Suallarınız varsa pulsuz məsləhət üçün bizimlə əlaqə saxlayın.</p>
                        </div>
                        <div className="relative z-10 flex gap-3 shrink-0">
                            <button
                                type="button"
                                onClick={openRegistration}
                                aria-haspopup="dialog"
                                className="min-h-12 px-7 py-3.5 bg-slate-900 text-white rounded-xl font-bold text-sm hover:bg-slate-800 transition-colors flex items-center gap-2"
                            >
                                Qeydiyyat <ArrowRight aria-hidden="true" className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                </div>
            </section>

            <RegistrationModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                serviceTitle={training.title}
            />
        </div>
    );
}
