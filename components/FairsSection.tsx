import Image from "next/image";
import Link from "next/link";
import { Calendar, MapPin, ArrowRight, GraduationCap } from "lucide-react";
import type { FairListItem } from "@/types/content";
import { formatDateRange } from "@/lib/format-date";

interface FairsSectionProps {
    fairs: FairListItem[];
    /**
     * The section's own heading and "Hamısına bax" link. Off on /studyabroad/fairs,
     * where the page title already says the same and the link pointed at the page itself.
     */
    showHeader?: boolean;
    /** Section background; white unless the page around it is white too. */
    className?: string;
}

const STATUS_CONFIG = {
    upcoming: { label: "Tezliklə", classes: "bg-primary/10 text-primary border-primary/20" },
    ongoing:  { label: "Davam edir", classes: "bg-emerald-50 text-emerald-700 border-emerald-200" },
    completed:{ label: "Tamamlandı", classes: "bg-slate-100 text-slate-500 border-slate-200" },
};


export default function FairsSection({ fairs, showHeader = true, className = "bg-white" }: FairsSectionProps) {
    if (!fairs.length) return null;

    // Without the section heading, the card titles sit directly under the page's h1.
    const CardTitle = showHeader ? "h3" : "h2";

    return (
        <section className={`py-16 md:py-20 ${className}`}>
            <div className="container-page">

                {/* Header */}
                {showHeader && (
                    <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-12">
                        <div>
                            <p className="text-primary font-bold text-sm uppercase tracking-widest mb-2">Tədbirlər</p>
                            <h2 className="text-section-title font-black text-slate-900">
                                Universitetlər Sərgiləri
                            </h2>
                            <p className="text-slate-500 text-sm mt-2 max-w-lg">
                                Xarici universitetlərin nümayəndələri ilə birbaşa görüşün, suallarınıza cavab alın.
                            </p>
                        </div>
                        <Link
                            href="/studyabroad/fairs"
                            className="shrink-0 flex items-center gap-1.5 min-h-11 text-sm font-bold text-primary hover:gap-3 transition-all"
                        >
                            Hamısına bax <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>
                )}

                {/* Cards grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {fairs.map((fair) => {
                        const status = STATUS_CONFIG[fair.status as keyof typeof STATUS_CONFIG] ?? STATUS_CONFIG.upcoming;
                        const imageUrl = fair.coverImage
                            ? fair.coverImage.url
                            : "/assets/bg.webp";
                        const uniCount = fair.participatingUniversities?.length ?? 0;

                        return (
                            <Link
                                key={fair.id}
                                href={`/studyabroad/fairs/${fair.slug}`}
                                className="group flex flex-col bg-background-light rounded-2xl overflow-hidden border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
                            >
                                {/* Cover image */}
                                <div className="relative h-48 overflow-hidden bg-slate-100">
                                    <Image
                                        src={imageUrl}
                                        alt={fair.name}
                                        fill
                                        sizes="(min-width: 1920px) 500px, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                                    />
                                    <div className="absolute inset-0 bg-linear-to-t from-black/50 to-transparent" />

                                    {/* Status badge */}
                                    <span className={`absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-xs font-bold uppercase tracking-wider ${status.classes}`}>
                                        {status.label}
                                    </span>

                                    {/* Uni count badge */}
                                    {uniCount > 0 && (
                                        <span className="absolute top-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 bg-black/60 backdrop-blur-sm text-white text-xs font-semibold rounded-full">
                                            <GraduationCap className="w-3 h-3" />
                                            {uniCount} Universitet
                                        </span>
                                    )}
                                </div>

                                {/* Body */}
                                <div className="flex flex-col gap-3 p-5 grow">
                                    {/* Date pill */}
                                    <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-primary/10 border border-primary/20 rounded-full w-fit">
                                        <Calendar className="w-3.5 h-3.5 text-primary shrink-0" />
                                        <span className="text-xs font-bold text-primary leading-none">
                                            {formatDateRange(fair.startDate, fair.endDate)}
                                        </span>
                                    </div>

                                    <CardTitle className="text-base font-black text-slate-900 group-hover:text-primary transition-colors leading-snug">
                                        {fair.name}
                                    </CardTitle>

                                    {/* Location */}
                                    <div className="flex items-center gap-1.5 text-xs text-slate-500">
                                        <MapPin className="w-3.5 h-3.5 text-primary shrink-0" />
                                        {fair.location}
                                    </div>

                                    {fair.shortDescription && (
                                        <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                                            {fair.shortDescription}
                                        </p>
                                    )}

                                    {/* University logo strip */}
                                    {fair.participatingUniversities && fair.participatingUniversities.length > 0 && (
                                        <div className="flex items-center gap-2 flex-wrap mt-auto pt-3 border-t border-slate-100">
                                            {fair.participatingUniversities.slice(0, 4).map((uni, i) =>
                                                uni.logo ? (
                                                    <div key={i} className="w-8 h-8 rounded-lg overflow-hidden bg-white border border-slate-100 shrink-0">
                                                        <Image
                                                            src={uni.logo.url}
                                                            alt={uni.universityName}
                                                            width={32}
                                                            height={32}
                                                            className="object-contain w-full h-full p-0.5"
                                                        />
                                                    </div>
                                                ) : (
                                                    <div key={i} className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
                                                        <GraduationCap className="w-4 h-4 text-primary" />
                                                    </div>
                                                )
                                            )}
                                            {fair.participatingUniversities.length > 4 && (
                                                <span className="text-xs text-slate-400 font-medium">
                                                    +{fair.participatingUniversities.length - 4}
                                                </span>
                                            )}
                                            <span className="ml-auto flex items-center gap-1 text-xs font-bold text-primary group-hover:gap-2 transition-all">
                                                Ətraflı <ArrowRight className="w-3.5 h-3.5" />
                                            </span>
                                        </div>
                                    )}

                                    {!fair.participatingUniversities?.length && (
                                        <div className="mt-auto pt-3 border-t border-slate-100 flex justify-end">
                                            <span className="flex items-center gap-1 text-xs font-bold text-primary group-hover:gap-2 transition-all">
                                                Ətraflı <ArrowRight className="w-3.5 h-3.5" />
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </Link>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
