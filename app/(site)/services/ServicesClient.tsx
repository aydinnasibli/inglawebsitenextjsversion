import Image from "next/image";
import Link from "next/link";
import { GraduationCap, Star, Clock, CreditCard, ArrowRight } from 'lucide-react';
import type { ServiceListItem } from "@/types/content";
import type { FAQItem } from "@/types/faq-testimonials";
import PageHeader from "@/components/PageHeader";
import ProgramFaq from "@/components/program/ProgramFaq";
import { PROGRAM_CARD_IMAGE_SIZES } from "@/components/program/card-image";

interface ServicesPageProps {
    initialServicesData: ServiceListItem[];
    /** Active FAQs about programmes and admissions; the block hides when empty. */
    faqs?: FAQItem[];
}

/** What a card needs; CMS rows and the built-in fallback list both map to it. */
interface ServiceCard {
    id: string;
    title: string;
    slug: string;
    shortDescription: string;
    featuredImage: string;
    category?: string | null;
    duration?: string | null;
    priceRange?: string | null;
    isFeatured: boolean;
}

const toCards = (items: ServiceListItem[]): ServiceCard[] =>
    items.map((item) => ({
        id: item.id,
        title: item.title,
        slug: item.slug,
        shortDescription: item.shortDescription,
        featuredImage: item.featuredImage?.url || '/assets/bg.webp',
        category: item.category,
        duration: item.duration,
        priceRange: item.priceRange,
        isFeatured: item.isFeatured,
    }));

// Fallback slugs point at existing routes, so they are used verbatim; CMS slugs
// are relative to /services.
function serviceHref(slug: string): string {
    if (!slug) return "/contact";
    return slug.startsWith("/") ? slug : `/services/${slug}`;
}

const FALLBACK_SERVICES: ServiceCard[] = [
    { id: "f1", title: "İngilis Dili Kursları", slug: "", shortDescription: "Başlanğıc səviyyədən C1-ə qədər bütün səviyyələr üçün intensiv dil proqramları.", featuredImage: "/assets/bg.webp", isFeatured: true, category: "Dil Kursları", duration: "3–12 ay" },
    { id: "f2", title: "IELTS & SAT Hazırlığı", slug: "", shortDescription: "Beynəlxalq imtahanlara hədəfli hazırlıq — yüksək bal, qısa müddət.", featuredImage: "/assets/bg.webp", isFeatured: false, category: "İmtahan Hazırlığı", duration: "2–4 ay" },
    { id: "f3", title: "Xaricdə Təhsil", slug: "/studyabroad", shortDescription: "Dünyanın 50+ aparıcı universitetinə qəbul, viza dəstəyi və tam müşayiət.", featuredImage: "/assets/bg.webp", isFeatured: false, category: "Xaricdə Təhsil", duration: "Fərdi" },
    { id: "f4", title: "Preschool", slug: "/preschool", shortDescription: "2–6 yaş uşaqlar üçün erkən inkişaf, ingilis dili və yaradıcı fəaliyyət proqramları.", featuredImage: "/assets/bg.webp", isFeatured: false, category: "Preschool", duration: "İllik" },
    { id: "f5", title: "Təlim Mərkəzi", slug: "/training-center", shortDescription: "Korporativ müştərilər və peşəkarlar üçün ixtisaslaşmış sertifikat proqramları.", featuredImage: "/assets/bg.webp", isFeatured: false, category: "Biznes Təlimi", duration: "1–3 ay" },
    { id: "f6", title: "Korporativ Həllər", slug: "/training-center", shortDescription: "Şirkətinizin ehtiyaclarına uyğun qrup təlimlər — ofisdə və ya online format.", featuredImage: "/assets/bg.webp", isFeatured: false, category: "Korporativ", duration: "Fərdi" },
];

export default function ServicesPage({ initialServicesData, faqs = [] }: ServicesPageProps) {
    const services = toCards(initialServicesData);
    const displayServices = services.length > 0 ? services : FALLBACK_SERVICES;

    return (
        <div className="flex-1 bg-background-light text-slate-900">
            <PageHeader
                breadcrumbs={[
                    { label: "Ana Səhifə", href: "/" },
                    { label: "Tədris İstiqamətləri" },
                ]}
                badge={{ icon: GraduationCap, label: "Peşəkar Təhsil" }}
                title="Tədris İstiqamətləri"
                description={
                    <p>
                        Uşaqlardan yetkinlərə qədər hər kəs üçün — dil kurslarından beynəlxalq imtahan hazırlığına, preschooldan korporativ təlimlərə qədər geniş proqram seçimi.
                    </p>
                }
                stats={[
                    { value: "6+", label: "Proqram" },
                    { value: "750+", label: "Tələbə" },
                    { value: "98%", label: "Məmnuniyyət" },
                ]}
            />

            {/* Services Section */}
            <section className="py-16 md:py-20">
                <div className="container-page">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {displayServices.map((service, idx) => (
                            <Link
                                key={service.id}
                                href={serviceHref(service.slug)}
                                className="group flex flex-col bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
                            >
                                {/* Image */}
                                <div className="relative h-52 overflow-hidden bg-slate-100">
                                    <Image
                                        src={service.featuredImage || "/assets/bg.webp"}
                                        alt=""
                                        fill
                                        sizes={PROGRAM_CARD_IMAGE_SIZES}
                                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                                        loading={idx === 0 ? "eager" : undefined}
                                        fetchPriority={idx === 0 ? "high" : undefined}
                                    />
                                    <div className="absolute inset-0 bg-linear-to-t from-black/50 to-transparent" />
                                    {service.category && service.category.toLowerCase() !== 'general' && (
                                        <span className="absolute top-3 left-3 px-2.5 py-1 bg-primary text-slate-900 text-xs font-bold uppercase tracking-wider rounded-full">
                                            {service.category}
                                        </span>
                                    )}
                                    {service.isFeatured && (
                                        <span className="absolute top-3 right-3 px-2 py-1 bg-slate-900/80 text-primary text-xs font-bold uppercase tracking-wider rounded-full flex items-center gap-1">
                                            <Star className="w-3 h-3 fill-primary" />
                                            Seçilmiş
                                        </span>
                                    )}
                                </div>

                                {/* Body */}
                                <div className="flex flex-col gap-3 p-6 grow">
                                    <h2 className="text-lg font-black text-slate-900 group-hover:text-primary transition-colors leading-snug">
                                        {service.title}
                                    </h2>
                                    <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed">
                                        {service.shortDescription}
                                    </p>

                                    <div className="flex flex-wrap gap-3 mt-auto pt-3 border-t border-slate-100">
                                        {service.duration && (
                                            <span className="flex items-center gap-1 text-xs text-slate-500">
                                                <Clock className="w-3.5 h-3.5 text-primary" />
                                                {service.duration}
                                            </span>
                                        )}
                                        {service.priceRange && (
                                            <span className="flex items-center gap-1 text-xs text-slate-500">
                                                <CreditCard className="w-3.5 h-3.5 text-primary" />
                                                {service.priceRange}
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

            <ProgramFaq items={faqs} idPrefix="services-faq" />

            {/* Call to Action */}
            <section className="container-page py-20">
                <div className="bg-primary rounded-4xl p-8 md:p-16 text-slate-900 flex flex-col md:flex-row items-center justify-between gap-10">
                    <div className="max-w-xl">
                        <h2 className="text-section-title font-black mb-4 text-balance">Bu gün təhsil səyahətinizə başlayın</h2>
                        <p className="text-slate-800 font-medium">Sizə ən uyğun proqramı birlikdə seçək. Pulsuz ilkin məsləhət üçün bizimlə əlaqə saxlayın.</p>
                    </div>
                    <div className="shrink-0">
                        <Link
                            href="/contact"
                            className="inline-flex items-center gap-2 min-h-12 bg-slate-900 text-white font-bold px-8 py-4 rounded-xl hover:bg-slate-800 transition-colors"
                        >
                            Pulsuz Məsləhət <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>
                </div>
            </section>
        </div>
    );
}
