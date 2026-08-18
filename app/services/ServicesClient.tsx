import Image from "next/image";
import Link from "next/link";
import { ChevronRight, GraduationCap, Star, Clock, CreditCard, ArrowRight } from 'lucide-react';
import { urlFor } from "@/sanity/lib/image";
import { SanityServiceItem, ServiceItem } from "@/types/services";

interface ServicesPageProps {
    initialServicesData: SanityServiceItem[];
}

const transformSanityData = (sanityItems: SanityServiceItem[]): ServiceItem[] =>
    sanityItems
        .filter(item => item && item._id && item.title)
        .map((item) => ({
            id: item._id,
            title: item.title,
            slug: item.slug?.current || '',
            shortDescription: item.shortDescription,
            fullDescription: item.fullDescription,
            featuredImage: item.featuredImage ? urlFor(item.featuredImage).width(600).height(400).quality(85).url() : '/assets/bg.webp',
            gallery: item.gallery?.map(img => ({
                url: urlFor(img.asset).width(800).height(600).quality(85).url(),
                alt: img.alt,
                caption: img.caption,
            })),
            keyFeatures: item.keyFeatures,
            targetAudience: item.targetAudience,
            category: item.category,
            duration: item.duration,
            priceRange: item.priceRange,
            order: item.order || 0,
            isFeatured: item.isFeatured || false,
        }));

// Fallback slugs point at existing routes, so they are used verbatim; CMS slugs
// are relative to /services.
function serviceHref(slug: string): string {
    if (!slug) return "/contact";
    return slug.startsWith("/") ? slug : `/services/${slug}`;
}

const FALLBACK_SERVICES: ServiceItem[] = [
    { id: "f1", title: "İngilis Dili Kursları", slug: "", shortDescription: "Başlanğıc səviyyədən C1-ə qədər bütün səviyyələr üçün intensiv dil proqramları.", featuredImage: "/assets/bg.webp", order: 1, isFeatured: true, category: "Dil Kursları", duration: "3–12 ay" },
    { id: "f2", title: "IELTS & SAT Hazırlığı", slug: "", shortDescription: "Beynəlxalq imtahanlara hədəfli hazırlıq — yüksək bal, qısa müddət.", featuredImage: "/assets/bg.webp", order: 2, isFeatured: false, category: "İmtahan Hazırlığı", duration: "2–4 ay" },
    { id: "f3", title: "Xaricdə Təhsil", slug: "/studyabroad", shortDescription: "Dünyanın 50+ aparıcı universitetinə qəbul, viza dəstəyi və tam müşayiət.", featuredImage: "/assets/bg.webp", order: 3, isFeatured: false, category: "Xaricdə Təhsil", duration: "Fərdi" },
    { id: "f4", title: "Preschool", slug: "/preschool", shortDescription: "2–6 yaş uşaqlar üçün erkən inkişaf, ingilis dili və yaradıcı fəaliyyət proqramları.", featuredImage: "/assets/bg.webp", order: 4, isFeatured: false, category: "Preschool", duration: "İllik" },
    { id: "f5", title: "Təlim Mərkəzi", slug: "/training-center", shortDescription: "Korporativ müştərilər və peşəkarlar üçün ixtisaslaşmış sertifikat proqramları.", featuredImage: "/assets/bg.webp", order: 5, isFeatured: false, category: "Biznes Təlimi", duration: "1–3 ay" },
    { id: "f6", title: "Korporativ Həllər", slug: "/training-center", shortDescription: "Şirkətinizin ehtiyaclarına uyğun qrup təlimlər — ofisdə və ya online format.", featuredImage: "/assets/bg.webp", order: 6, isFeatured: false, category: "Korporativ", duration: "Fərdi" },
];

export default function ServicesPage({ initialServicesData }: ServicesPageProps) {
    const services = transformSanityData(initialServicesData);
    const displayServices = services.length > 0 ? services : FALLBACK_SERVICES;

    return (
        <div className="flex-1 bg-background-light text-slate-900">
            {/* Page Header */}
            <div className="relative overflow-hidden bg-slate-900">
                {/* Subtle grid pattern */}
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffd90008_1px,transparent_1px),linear-gradient(to_bottom,#ffd90008_1px,transparent_1px)] bg-size-[40px_40px] pointer-events-none" />
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-primary/5 rounded-full blur-3xl pointer-events-none" />

                <div className="relative z-10 max-w-[1200px] mx-auto px-6 md:px-10 py-14 md:py-20">
                    {/* Breadcrumb */}
                    <div className="flex items-center gap-2 text-slate-500 text-xs font-medium mb-6">
                        <Link href="/" className="hover:text-primary transition-colors">Ana Səhifə</Link>
                        <ChevronRight className="w-3 h-3" />
                        <span className="text-primary">Tədris İstiqamətləri</span>
                    </div>

                    <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-8">
                        <div className="flex flex-col gap-4 max-w-2xl">
                            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold uppercase tracking-widest w-fit">
                                <GraduationCap className="w-3.5 h-3.5" />
                                Peşəkar Təhsil
                            </span>
                            <h1 className="text-white text-3xl md:text-5xl font-black leading-tight tracking-tight">
                                Tədris İstiqamətləri
                            </h1>
                            <p className="text-slate-400 text-base md:text-lg leading-relaxed">
                                Uşaqlardan yetkinlərə qədər hər kəs üçün — dil kurslarından beynəlxalq imtahan hazırlığına, preschooldan korporativ təlimlərə qədər geniş proqram seçimi.
                            </p>
                        </div>

                        {/* Quick stats */}
                        <div className="flex gap-6 md:gap-8 shrink-0">
                            {[
                                { value: "6+", label: "Proqram" },
                                { value: "750+", label: "Tələbə" },
                                { value: "98%", label: "Məmnuniyyət" },
                            ].map(({ value, label }) => (
                                <div key={label} className="text-center">
                                    <p className="text-2xl font-black text-primary leading-none">{value}</p>
                                    <p className="text-xs text-slate-500 mt-1 uppercase tracking-wide">{label}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Services Section */}
            <section className="py-16 md:py-20">
                <div className="max-w-[1200px] mx-auto px-6 md:px-10">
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
                                        alt={service.title}
                                        fill
                                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                                        priority={idx === 0}
                                    />
                                    <div className="absolute inset-0 bg-linear-to-t from-black/50 to-transparent" />
                                    {service.category && service.category.toLowerCase() !== 'general' && (
                                        <span className="absolute top-3 left-3 px-2.5 py-1 bg-primary text-slate-900 text-[10px] font-bold uppercase tracking-wider rounded-full">
                                            {service.category}
                                        </span>
                                    )}
                                    {service.isFeatured && (
                                        <span className="absolute top-3 right-3 px-2 py-1 bg-slate-900/80 text-primary text-[10px] font-bold uppercase tracking-wider rounded-full flex items-center gap-1">
                                            <Star className="w-3 h-3 fill-primary" />
                                            Seçilmiş
                                        </span>
                                    )}
                                </div>

                                {/* Body */}
                                <div className="flex flex-col gap-3 p-6 grow">
                                    <h3 className="text-lg font-black text-slate-900 group-hover:text-primary transition-colors leading-snug">
                                        {service.title}
                                    </h3>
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

            {/* Call to Action */}
            <section className="max-w-[1200px] mx-auto px-6 md:px-10 py-20">
                <div className="bg-primary rounded-4xl p-8 md:p-16 text-slate-900 flex flex-col md:flex-row items-center justify-between gap-10">
                    <div className="max-w-md">
                        <h2 className="text-3xl md:text-4xl font-black mb-4">Bu gün təhsil səyahətinizə başlayın</h2>
                        <p className="text-slate-800 font-medium">Sizə ən uyğun proqramı birlikdə seçək. Pulsuz ilkin məsləhət üçün bizimlə əlaqə saxlayın.</p>
                    </div>
                    <div className="shrink-0">
                        <Link
                            href="/contact"
                            className="inline-flex items-center gap-2 bg-slate-900 text-white font-bold px-8 py-4 rounded-xl hover:bg-slate-800 transition-colors"
                        >
                            Pulsuz Məsləhət <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>
                </div>
            </section>
        </div>
    );
}
