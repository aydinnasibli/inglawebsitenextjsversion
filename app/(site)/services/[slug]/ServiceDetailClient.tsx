"use client";

import { useState } from "react";
import { Star, Clock, CreditCard, Calendar } from 'lucide-react';
import { RichText } from '@/components/rich-text';
import type { Service } from "@/types/content";
import RegistrationModal from "@/components/RegistrationModal";
import ProgramHero, { HeroBreadcrumbs, HeroBadge } from "@/components/program/ProgramHero";
import ProgramLayout from "@/components/program/ProgramLayout";
import { ProgramIntro, ProgramFeatures } from "@/components/program/ProgramIntro";
import { ProgramDetailsCard, RegisterButton } from "@/components/program/ProgramFacts";
import ProgramGallery from "@/components/program/ProgramGallery";
import ContactCard from "@/components/program/ContactCard";

interface ServiceDetailClientProps {
    // The route already calls notFound() when the service is missing, so this is
    // always present by the time the component renders.
    initialServiceData: Service;
}

// Fills in display defaults for the optional detail fields.
const withDefaults = (item: Service) => ({
    ...item,
    featuredImage: item.featuredImage?.url || '/assets/bg.webp',
    duration: item.duration || 'Göstərilməyib',
    priceRange: item.priceRange || 'Müraciət edin',
    scheduleInfo: item.scheduleInfo || 'Müraciət edin',
});

export default function ServiceDetailClient({ initialServiceData }: ServiceDetailClientProps) {
    const service = withDefaults(initialServiceData);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const openRegistration = () => setIsModalOpen(true);

    return (
        <div className="flex-1 bg-background-light text-slate-900 min-h-screen pb-20">
            {/* Banner, not the full photo: the cover images are posters with
                their own lettering, which collided with the page title. */}
            <ProgramHero
                title={service.title}
                image={service.featuredImage}
                imageClassName="opacity-20"
                nav={
                    <HeroBreadcrumbs
                        items={[
                            { label: "Ana Səhifə", href: "/" },
                            { label: "Tədris İstiqamətləri", href: "/services" },
                            { label: service.title },
                        ]}
                    />
                }
                badges={service.isFeatured ? (
                    <HeroBadge tone="glass" icon={Star} iconClassName="fill-white">Populyar</HeroBadge>
                ) : undefined}
            />

            <ProgramLayout
                lead={
                    <ProgramIntro
                        lead={service.shortDescription}
                        audience={service.targetAudience}
                        requirements={service.requirements}
                    />
                }
                main={
                    <>
                        <ProgramFeatures items={service.keyFeatures} />

                        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 md:p-10 shadow-sm">
                            <div className="prose prose-lg prose-slate max-w-measure prose-headings:font-bold prose-a:text-slate-900 prose-a:decoration-primary prose-a:decoration-2 prose-a:underline-offset-4 hover:prose-a:decoration-slate-900 prose-img:rounded-xl">
                                {service.fullDescription ? (
                                    <RichText html={service.fullDescription} className="not-prose" />
                                ) : (
                                    <p>Bu xidmət barədə ətraflı məlumat tezliklə əlavə olunacaq.</p>
                                )}
                            </div>
                        </div>

                        <ProgramGallery images={service.gallery} title={service.title} />
                    </>
                }
                sidebar={
                    <ProgramDetailsCard
                        title="Xidmət Detalları"
                        facts={[
                            { Icon: Clock, label: "Müddət", value: service.duration },
                            { Icon: CreditCard, label: "Qiymət", value: service.priceRange },
                            { Icon: Calendar, label: "Qrafik", value: service.scheduleInfo },
                        ]}
                    >
                        <RegisterButton onClick={openRegistration} textClassName="text-background-dark" />
                    </ProgramDetailsCard>
                }
                after={
                    <ContactCard
                        description="Proqramlarımızla bağlı hər hansı sualınız varsa, mütəxəssislərimiz sizə kömək etməyə hazırdır."
                        phoneLabel="+994 10 310 71 17"
                    />
                }
            />

            <RegistrationModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                serviceTitle={service.title}
            />
        </div>
    );
}
