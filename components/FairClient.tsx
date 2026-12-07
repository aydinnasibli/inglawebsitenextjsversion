import Image from "next/image";
import Link from "next/link";
import { Calendar, MapPin, ArrowRight, GraduationCap, ChevronRight, ExternalLink } from "lucide-react";
import { RichText } from "@/components/rich-text";
import CoverPageHeader from "@/components/studyabroad/CoverPageHeader";
import type { Fair } from "@/types/content";
import { formatDateRange } from "@/lib/format-date";

interface FairClientProps {
    fair: Fair;
}

const STATUS_CONFIG = {
    upcoming:  { label: "Tezliklə",   classes: "bg-primary/15 text-slate-900 border-primary/30" },
    ongoing:   { label: "Davam edir", classes: "bg-emerald-50 text-emerald-700 border-emerald-200" },
    completed: { label: "Tamamlandı", classes: "bg-slate-100 text-slate-500 border-slate-200" },
};


export default function FairClient({ fair }: FairClientProps) {
    const status = STATUS_CONFIG[fair.status as keyof typeof STATUS_CONFIG] ?? STATUS_CONFIG.upcoming;
    const coverUrl = fair.coverImage?.url || "/assets/bg.webp";
    const isCompleted = fair.status === "completed";

    return (
        <div className="flex-1 bg-background-light text-slate-900">

            {/* ── HERO ── */}
            <CoverPageHeader
                cover={coverUrl}
                coverClassName="opacity-30"
                overlayClassName="bg-linear-to-t from-slate-900 via-slate-900/70 to-slate-900/40"
                breadcrumbs={[
                    { label: "Ana Səhifə", href: "/" },
                    { label: "Xaricdə Təhsil", href: "/studyabroad" },
                    { label: "Sərgilər", href: "/studyabroad/fairs" },
                    { label: fair.name },
                ]}
                title={fair.name}
                description={
                    <div className="flex flex-col gap-4">
                        {/* PageHeader's badge is always yellow; the status keeps its own colours here, under the title. */}
                        <span className={`inline-flex items-center gap-1.5 w-fit px-3 py-1.5 rounded-full border text-xs font-bold uppercase tracking-wider ${status.classes}`}>
                            {status.label}
                        </span>
                        <div className="flex flex-col sm:flex-row sm:flex-wrap gap-x-4 gap-y-2">
                            <div className="flex items-center gap-2 text-slate-300 text-sm">
                                <Calendar aria-hidden="true" className="w-4 h-4 text-primary shrink-0" />
                                {formatDateRange(fair.startDate, fair.endDate)}
                            </div>
                            <div className="flex items-center gap-2 text-slate-300 text-sm">
                                <MapPin aria-hidden="true" className="w-4 h-4 text-primary shrink-0" />
                                {fair.location}
                            </div>
                            {(fair.participatingUniversities?.length ?? 0) > 0 && (
                                <div className="flex items-center gap-2 text-slate-300 text-sm">
                                    <GraduationCap aria-hidden="true" className="w-4 h-4 text-primary shrink-0" />
                                    {fair.participatingUniversities.length} Universitet
                                </div>
                            )}
                        </div>
                    </div>
                }
                aside={
                    /* Action card */
                    <div className="w-full md:w-72 lg:w-[340px] shrink-0 bg-slate-800 border border-slate-700 rounded-2xl p-6 flex flex-col gap-4">
                        <p className="text-slate-300 text-sm leading-relaxed">{fair.shortDescription}</p>
                        {fair.registrationLink && !isCompleted && (
                            <a
                                href={fair.registrationLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center justify-center gap-2 px-6 py-3 bg-primary text-slate-900 rounded-xl font-bold text-sm hover:bg-primary/90 transition-colors"
                            >
                                Qeydiyyatdan Keç <ExternalLink className="w-4 h-4" />
                            </a>
                        )}
                        {/* A finished fair has nothing left to book. */}
                        {!isCompleted && (
                            <Link
                                href="/contact"
                                className="flex items-center justify-center gap-2 px-6 py-3 bg-white/10 text-white rounded-xl font-bold text-sm hover:bg-white/20 transition-colors"
                            >
                                Məsləhət Al <ArrowRight className="w-4 h-4" />
                            </Link>
                        )}
                    </div>
                }
            />

            {/* ── MAIN CONTENT ── */}
            <div className="container-page py-14 md:py-20 grid lg:grid-cols-[1fr_320px] gap-14">

                {/* Left: description + universities */}
                <div>
                    {fair.fullDescription && (
                        <div className="mb-12">
                            <h2 className="text-xl font-black text-slate-900 mb-6">Sərgi Haqqında</h2>
                            <RichText html={fair.fullDescription} className="max-w-measure" />
                        </div>
                    )}

                    {fair.participatingUniversities && fair.participatingUniversities.length > 0 && (
                        <div>
                            <h2 className="text-xl font-black text-slate-900 mb-6">
                                İştirak Edən Universitetlər
                                <span className="ml-2 text-sm font-normal text-slate-400">
                                    ({fair.participatingUniversities.length})
                                </span>
                            </h2>
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                                {fair.participatingUniversities.map((uni, i) => (
                                    <div
                                        key={i}
                                        className="flex flex-col items-center gap-3 p-4 bg-white rounded-2xl border border-slate-100 text-center"
                                    >
                                        {uni.logo ? (
                                            <div className="w-14 h-14 rounded-xl overflow-hidden bg-slate-50 border border-slate-100 flex items-center justify-center">
                                                <Image
                                                    src={uni.logo.url}
                                                    alt={uni.universityName}
                                                    width={56}
                                                    height={56}
                                                    className="object-contain p-1"
                                                />
                                            </div>
                                        ) : (
                                            <div className="w-14 h-14 rounded-xl bg-white border border-slate-200 flex items-center justify-center">
                                                <GraduationCap aria-hidden="true" className="w-7 h-7 text-slate-400" />
                                            </div>
                                        )}
                                        <div>
                                            <p className="text-sm font-bold text-slate-900 leading-snug">
                                                {uni.universityName}
                                            </p>
                                            {uni.country && (
                                                <p className="text-xs text-slate-400 mt-0.5">{uni.country}</p>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Sidebar */}
                {/* Follows the reader down long fair write-ups (some run 4,000px), on
                    windows tall enough to show all of it. */}
                <aside className="flex flex-col gap-6 lg:top-28 lg:self-start lg:[@media(min-height:45rem)]:sticky">
                    <div className="bg-white rounded-2xl border border-slate-100 p-6 flex flex-col gap-4">
                        <h3 className="font-black text-slate-900 text-base">Sərgi Məlumatları</h3>
                        <div className="flex flex-col gap-4">
                            <div className="flex items-start gap-3">
                                <Calendar className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                                <div>
                                    <p className="text-xs text-slate-400 uppercase tracking-wide font-semibold mb-0.5">Tarix</p>
                                    <p className="text-sm font-semibold text-slate-700">
                                        {formatDateRange(fair.startDate, fair.endDate)}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-start gap-3">
                                <MapPin className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                                <div>
                                    <p className="text-xs text-slate-400 uppercase tracking-wide font-semibold mb-0.5">Məkan</p>
                                    <p className="text-sm font-semibold text-slate-700">{fair.location}</p>
                                </div>
                            </div>
                            {(fair.participatingUniversities?.length ?? 0) > 0 && (
                                <div className="flex items-start gap-3">
                                    <GraduationCap className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                                    <div>
                                        <p className="text-xs text-slate-400 uppercase tracking-wide font-semibold mb-0.5">Universitetlər</p>
                                        <p className="text-sm font-semibold text-slate-700">
                                            {fair.participatingUniversities.length} iştirakçı
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>
                        {fair.registrationLink && !isCompleted && (
                            <a
                                href={fair.registrationLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-2 flex items-center justify-center gap-2 px-5 py-3 bg-primary text-slate-900 rounded-xl font-bold text-sm hover:bg-primary/90 transition-colors"
                            >
                                Qeydiyyatdan Keç <ExternalLink className="w-4 h-4" />
                            </a>
                        )}
                    </div>

                    <div className="bg-slate-900 rounded-2xl p-6 flex flex-col gap-3">
                        <p className="text-white font-black text-base leading-snug">Sualınız var?</p>
                        <p className="text-slate-400 text-sm leading-relaxed">
                            Mütəxəssislərimiz sizi xaricdə təhsil prosesinin hər addımında müşayiət edir.
                        </p>
                        <Link
                            href="/contact"
                            className="mt-1 flex items-center justify-center gap-2 px-5 py-3 bg-primary text-slate-900 rounded-xl font-bold text-sm hover:bg-primary/90 transition-colors"
                        >
                            Pulsuz Məsləhət <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>

                    <Link
                        href="/studyabroad"
                        className="flex items-center gap-2 min-h-11 w-fit text-sm text-slate-400 hover:text-slate-900 transition-colors"
                    >
                        <ChevronRight aria-hidden="true" className="w-4 h-4 rotate-180" />
                        Xaricdə Təhsilə qayıt
                    </Link>
                </aside>
            </div>
        </div>
    );
}
