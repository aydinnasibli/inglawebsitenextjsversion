"use client";

import { useState } from "react";
import {
    Baby, Star, PlayCircle, Trophy, Check,
    Gamepad2, CreditCard, Calendar, Clock,
} from 'lucide-react';
import { RichText } from "@/components/rich-text";
import type { PreschoolService } from "@/types/content";
import RegistrationModal from "@/components/RegistrationModal";
import ProgramHero, { HeroBadge, HeroBreadcrumbs } from "@/components/program/ProgramHero";
import ProgramLayout from "@/components/program/ProgramLayout";
import { ProgramIntro, ProgramFeatures } from "@/components/program/ProgramIntro";
import { ProgramDetailsCard, RegisterButton, type ProgramFact } from "@/components/program/ProgramFacts";
import ProgramGallery from "@/components/program/ProgramGallery";
import ContactCard from "@/components/program/ContactCard";

interface Props {
    initialData: PreschoolService;
}

export default function PreschoolDetailClient({ initialData }: Props) {
    const service = { ...initialData, featuredImage: initialData.featuredImage?.url || "/assets/bg.webp" };
    const [isModalOpen, setIsModalOpen] = useState(false);
    const openRegistration = () => setIsModalOpen(true);

    const facts: ProgramFact[] = [
        ...(service.duration       ? [{ Icon: Clock,      label: "Müddət",    value: service.duration }] : []),
        ...(service.targetAgeGroup ? [{ Icon: Baby,       label: "Yaş Qrupu", value: service.targetAgeGroup }] : []),
        ...(service.priceRange     ? [{ Icon: CreditCard, label: "Qiymət",    value: service.priceRange }] : []),
        ...(service.scheduleInfo   ? [{ Icon: Calendar,   label: "Qrafik",    value: service.scheduleInfo }] : []),
    ];

    return (
        <div className="flex-1 bg-background-light text-slate-900 min-h-screen pb-20">
            <ProgramHero
                title={service.title}
                image={service.featuredImage}
                imageClassName="opacity-60"
                nav={
                    <HeroBreadcrumbs
                        className="text-slate-400 mb-5"
                        items={[
                            { label: "Ana Səhifə", href: "/" },
                            { label: "Preschool", href: "/preschool" },
                            { label: service.title },
                        ]}
                    />
                }
                badges={
                    <>
                        <HeroBadge tone="outline" icon={Baby}>Preschool</HeroBadge>
                        {service.targetAgeGroup && <HeroBadge tone="glass">{service.targetAgeGroup}</HeroBadge>}
                        {service.isFeatured && (
                            <HeroBadge tone="solid" icon={Star} iconClassName="fill-slate-900">Populyar</HeroBadge>
                        )}
                    </>
                }
            />

            <ProgramLayout
                main={
                    <>
                        <ProgramIntro lead={service.shortDescription} requirements={service.requirements} />

                        {/* On phones and tablets the sidebar comes after the whole page,
                            so the register button is repeated here, early. */}
                        <RegisterButton onClick={openRegistration} className="lg:hidden" />

                        <ProgramFeatures items={service.keyFeatures} />

                        {service.fullDescription && (
                            <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 md:p-10 shadow-sm">
                                <div className="prose prose-lg prose-slate max-w-measure prose-headings:font-bold prose-a:text-slate-900 prose-a:decoration-primary prose-a:decoration-2 prose-a:underline-offset-4">
                                    <RichText html={service.fullDescription} className="not-prose" />
                                </div>
                            </div>
                        )}

                        {/* Activities */}
                        {service.activities.length > 0 && (
                            <section aria-labelledby="preschool-activities" className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
                                <h2 id="preschool-activities" className="text-2xl font-bold mb-6 flex items-center gap-2">
                                    <Gamepad2 aria-hidden="true" className="w-6 h-6 text-primary shrink-0" />
                                    Fəaliyyətlər
                                </h2>
                                <ul className="flex flex-col gap-3">
                                    {service.activities.map((a, i) => (
                                        <li key={i} className="flex gap-4 p-5 rounded-xl bg-slate-50">
                                            <PlayCircle aria-hidden="true" className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                                            <div>
                                                <p className="font-bold text-slate-900 text-sm md:text-base">{a.activity}</p>
                                                {a.description && <p className="text-sm text-slate-500 mt-1 leading-relaxed">{a.description}</p>}
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            </section>
                        )}

                        {/* Learning Outcomes */}
                        {service.learningOutcomes.length > 0 && (
                            <section aria-labelledby="preschool-outcomes" className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
                                <h2 id="preschool-outcomes" className="text-2xl font-bold mb-6 flex items-center gap-2">
                                    <Trophy aria-hidden="true" className="w-6 h-6 text-primary shrink-0" />
                                    Öyrənmə Nəticələri
                                </h2>
                                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3">
                                    {service.learningOutcomes.map((o, i) => (
                                        <li key={i} className="flex items-start gap-3">
                                            <Check aria-hidden="true" className="w-4 h-4 text-primary shrink-0 mt-1" />
                                            <p className="text-sm md:text-base text-slate-700">{o}</p>
                                        </li>
                                    ))}
                                </ul>
                            </section>
                        )}

                        <ProgramGallery images={service.gallery} title={service.title} />
                    </>
                }
                sidebar={
                    <ProgramDetailsCard title="Xidmət Detalları" facts={facts}>
                        <RegisterButton onClick={openRegistration} />
                    </ProgramDetailsCard>
                }
                after={
                    <ContactCard
                        description="Proqramlarımızla bağlı hər hansı sualınız varsa, mütəxəssislərimiz hazırdır."
                        phoneLabel="+994 10 310 51 15"
                        showContactForm
                    />
                }
            />

            <RegistrationModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} serviceTitle={service.title} />
        </div>
    );
}
