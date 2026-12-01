import Image from "next/image";
import Link from "next/link";
import { Globe, Star, CheckCircle2, Dot, ArrowRight, GraduationCap } from 'lucide-react';
import { RichText } from "@/components/rich-text";
import CoverPageHeader from "@/components/studyabroad/CoverPageHeader";
import UniversityGrid from "@/components/studyabroad/UniversityGrid";
import { STUDY_INFO_FIELDS } from "@/components/studyabroad/study-info";
import type { Country, University } from "@/types/content";

interface CountryClientProps {
    initialCountryData: Country;
    initialUniversitiesData: University[];
}

export default function CountryClient({ initialCountryData, initialUniversitiesData }: CountryClientProps) {
    const country = {
        ...initialCountryData,
        flagImage: initialCountryData.flagImage?.url ?? "",
        coverImage: initialCountryData.coverImage?.url ?? "",
    };
    const universities = initialUniversitiesData;

    return (
        <div className="flex-1 bg-background-light text-slate-900">

            {/* ── PAGE HEADER ── */}
            <CoverPageHeader
                cover={country.coverImage}
                coverClassName="opacity-40"
                overlayClassName="bg-linear-to-r from-slate-900 via-slate-900/90 to-slate-900/70"
                glow
                breadcrumbs={[
                    { label: "Ana Səhifə", href: "/" },
                    { label: "Xaricdə Təhsil", href: "/studyabroad" },
                    { label: country.nameAz },
                ]}
                badge={{ icon: Globe, label: "Xaricdə Təhsil" }}
                title={
                    <span className="flex items-center gap-4">
                        {country.flagImage && (
                            <span className="w-14 h-10 rounded-lg overflow-hidden border-2 border-white/20 shrink-0 shadow-lg">
                                {/* The heading text names the country; the flag adds nothing for screen readers. */}
                                <Image src={country.flagImage} alt="" width={56} height={40} className="object-cover w-full h-full" />
                            </span>
                        )}
                        <span>{country.nameAz}də Təhsil</span>
                    </span>
                }
                description={
                    (country.isFeatured || country.shortDescription) && (
                        <>
                            {/* PageHeader takes one badge; the second one sits just under the title. */}
                            {country.isFeatured && (
                                <span className="flex items-center gap-1 px-3 py-1.5 mb-4 rounded-full bg-primary text-slate-900 text-xs font-bold uppercase tracking-widest w-fit">
                                    <Star aria-hidden="true" className="w-3.5 h-3.5 fill-slate-900" />
                                    Tövsiyə Olunur
                                </span>
                            )}
                            {country.shortDescription && <p>{country.shortDescription}</p>}
                        </>
                    )
                }
                stats={[
                    { value: `${universities.length || "10"}+`, label: "Tərəfdaş Uni." },
                    { value: "98%", label: "Viza Uğuru" },
                    { value: "Tam", label: "Müşayiət" },
                ]}
            />

            {/* ── MAIN CONTENT ── */}
            <div className="container-page py-16 md:py-20">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 items-start">

                    {/* Left: description + highlights */}
                    <div className="lg:col-span-2 flex flex-col gap-12">

                        {country.fullDescription && (
                            <div className="prose prose-slate max-w-measure text-slate-700 leading-relaxed">
                                <RichText html={country.fullDescription} className="not-prose" />
                            </div>
                        )}

                        {country.highlights && country.highlights.length > 0 && (
                            <section>
                                <p className="text-primary font-bold text-sm uppercase tracking-widest mb-2">Niyə {country.nameAz}?</p>
                                <h2 className="text-2xl font-black text-slate-900 mb-6">Üstünlüklər</h2>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    {country.highlights.map((h, i) => (
                                        <div key={i} className="flex gap-4 bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
                                            <div className="size-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                                                <CheckCircle2 className="w-5 h-5 text-primary" />
                                            </div>
                                            <div>
                                                <h3 className="font-bold text-slate-900 mb-1 text-sm">{h.title}</h3>
                                                {h.description && (
                                                    <p className="text-xs text-slate-500 leading-relaxed">{h.description}</p>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}

                        {/* Popular Programs */}
                        {country.popularPrograms && country.popularPrograms.length > 0 && (
                            <section>
                                <p className="text-primary font-bold text-sm uppercase tracking-widest mb-2">Proqramlar</p>
                                <h2 className="text-2xl font-black text-slate-900 mb-4">Populyar İxtisaslar</h2>
                                <div className="flex flex-wrap gap-2">
                                    {country.popularPrograms.map((prog, i) => (
                                        <span key={i} className="px-3 py-1.5 bg-primary/10 border border-primary/20 text-primary text-xs font-bold rounded-full">
                                            {prog}
                                        </span>
                                    ))}
                                </div>
                            </section>
                        )}
                    </div>

                    {/* Right: study info sidebar */}
                    <div className="flex flex-col gap-6">
                        {country.studyInfo && (
                            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                                <div className="px-6 py-4 border-b border-slate-100">
                                    <p className="text-primary font-bold text-xs uppercase tracking-widest">Məlumatlar</p>
                                    <h2 className="font-black text-slate-900">Təhsil Məlumatları</h2>
                                </div>
                                <div className="px-6 py-5 flex flex-col gap-4">
                                    {STUDY_INFO_FIELDS.map(({ key, Icon, label }) => ({ Icon, label, value: country.studyInfo?.[key] }))
                                        .filter(r => r.value).map(({ Icon, label, value }) => (
                                        <div key={label} className="flex gap-3">
                                            <Icon aria-hidden="true" className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                                            <div>
                                                <p className="text-xs font-bold text-slate-500 uppercase tracking-wide">{label}</p>
                                                <p className="text-sm font-semibold text-slate-800">{value}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {country.studyInfo.visaRequirements && country.studyInfo.visaRequirements.length > 0 && (
                                    <div className="px-6 py-5 border-t border-slate-100">
                                        <p className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-3">Viza Tələbləri</p>
                                        <ul className="flex flex-col gap-2">
                                            {country.studyInfo.visaRequirements.map((req, i) => (
                                                <li key={i} className="flex gap-2 text-sm text-slate-600">
                                                    <Dot className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                                                    {req}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* CTA card */}
                        <div className="bg-primary rounded-2xl p-6">
                            <h2 className="font-black text-slate-900 text-base mb-1">Pulsuz Məsləhət</h2>
                            <p className="text-slate-800 text-sm mb-4 leading-relaxed">{country.nameAz}də təhsil üçün bizimlə əlaqə saxlayın.</p>
                            <Link
                                href="/contact"
                                className="flex items-center justify-center gap-2 w-full py-3 bg-slate-900 text-white rounded-xl font-bold text-sm hover:bg-slate-800 transition-colors"
                            >
                                Əlaqə saxla <ArrowRight className="w-4 h-4" />
                            </Link>
                        </div>
                    </div>
                </div>

                {/* ── UNIVERSITIES GRID ── */}
                <section className="mt-20">
                    <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-10">
                        <div>
                            <p className="text-primary font-bold text-sm uppercase tracking-widest mb-2">Tərəfdaşlar</p>
                            <h2 className="text-section-title font-black text-slate-900">Tərəfdaş Universitetlər</h2>
                        </div>
                    </div>

                    {universities.length === 0 ? (
                        <div className="bg-white rounded-2xl border border-slate-100 p-12 text-center">
                            <GraduationCap className="w-12 h-12 text-slate-300 mb-4 mx-auto" />
                            <h3 className="font-bold text-slate-600 mb-2">Hal-hazırda məlumat yoxdur</h3>
                            <p className="text-sm text-slate-500">Bu ölkədəki universitet imkanları haqqında bizimlə əlaqə saxlayın.</p>
                            <Link href="/contact" className="inline-flex items-center gap-2 mt-5 px-6 py-3 bg-primary text-slate-900 rounded-xl font-bold text-sm hover:brightness-105 transition-all">
                                Əlaqə saxla <ArrowRight className="w-4 h-4" />
                            </Link>
                        </div>
                    ) : (
                        <UniversityGrid countrySlug={country.slug} universities={universities} />
                    )}
                </section>
            </div>

            {/* ── CTA BANNER ── */}
            <section className="py-16">
                <div className="container-page">
                    <div className="relative bg-primary rounded-3xl px-8 md:px-16 py-14 overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8">
                        <div className="absolute inset-0 bg-[linear-gradient(135deg,#ffffff20_0%,transparent_60%)] pointer-events-none" />
                        <div className="relative z-10">
                            <h2 className="text-section-title font-black text-slate-900 mb-2">{country.nameAz}də Oxumaq İstəyirsiniz?</h2>
                            <p className="text-slate-800 max-w-md">Pulsuz məsləhət üçün bu gün bizimlə əlaqə saxlayın.</p>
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
