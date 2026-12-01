import Image from "next/image";
import Link from "next/link";
import {
    ArrowRight,
    Award,
    CalendarDays,
    CheckCircle2,
    ChevronRight,
    ExternalLink,
    Mail,
    MapPin,
    Phone,
    Users,
} from "lucide-react";
import { RichText } from "@/components/rich-text";
import CoverPageHeader from "@/components/studyabroad/CoverPageHeader";
import UniversityGrid from "@/components/studyabroad/UniversityGrid";
import type { Country, University } from "@/types/content";

interface UniversityDetailProps {
    university: University;
    country: Country;
    /** The country's other active universities, shown at the bottom. */
    others: University[];
}

/** An editor-typed website ("www.tum.de" or "https://…") as a safe link, or null. */
function websiteLink(raw?: string): { href: string; label: string } | null {
    if (!raw?.trim()) return null;
    try {
        const url = new URL(/^https?:\/\//i.test(raw.trim()) ? raw.trim() : `https://${raw.trim()}`);
        if (url.protocol !== "http:" && url.protocol !== "https:") return null;
        return { href: url.href, label: url.hostname.replace(/^www\./, "") };
    } catch {
        return null;
    }
}

/** Each block renders only when the university has that data. */
export default function UniversityDetail({ university: uni, country, others }: UniversityDetailProps) {
    const countryHref = `/studyabroad/${country.slug}`;
    const countryName = country.nameAz || country.name;

    const facts = [
        { Icon: Award,        label: "Dünya Reytinqi", value: uni.ranking },
        { Icon: CalendarDays, label: "Qurulma ili",    value: uni.established ? String(uni.established) : null },
        { Icon: Users,        label: "Tələbə sayı",    value: uni.studentCount },
        { Icon: MapPin,       label: "Məkan",          value: uni.location },
    ].filter((f): f is typeof f & { value: string } => Boolean(f.value));

    const website = websiteLink(uni.contactInfo?.website);
    const email = uni.contactInfo?.email?.trim();
    const phone = uni.contactInfo?.phone?.trim();
    const hasContact = Boolean(website || email || phone);

    const programs = (uni.programs ?? []).filter(Boolean);
    const facilities = (uni.facilities ?? []).filter(Boolean);
    const gallery = (uni.gallery ?? []).filter((img) => img?.url);

    const hasMain = Boolean(
        uni.fullDescription || programs.length || facilities.length || uni.admissionInfo || uni.scholarships || gallery.length,
    );

    const infoCard = (facts.length > 0 || hasContact) && (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100">
                <p className="text-primary font-bold text-xs uppercase tracking-widest">Məlumatlar</p>
                <h2 className="font-black text-slate-900">Universitet Məlumatları</h2>
            </div>
            {facts.length > 0 && (
                <dl className="px-6 py-5 flex flex-col gap-4">
                    {facts.map(({ Icon, label, value }) => (
                        <div key={label} className="flex gap-3">
                            <Icon aria-hidden="true" className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                            <div>
                                <dt className="text-xs font-bold text-slate-500 uppercase tracking-wide">{label}</dt>
                                <dd className="text-sm font-semibold text-slate-800">{value}</dd>
                            </div>
                        </div>
                    ))}
                </dl>
            )}
            {hasContact && (
                <div className={`px-6 py-5 ${facts.length > 0 ? "border-t border-slate-100" : ""}`}>
                    <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">Əlaqə</h3>
                    <ul className="flex flex-col">
                        {website && (
                            <li>
                                <a
                                    href={website.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center gap-2 min-h-11 text-sm font-semibold text-slate-800 hover:text-primary transition-colors break-all"
                                >
                                    <ExternalLink aria-hidden="true" className="w-4 h-4 text-primary shrink-0" />
                                    {website.label}
                                </a>
                            </li>
                        )}
                        {email && (
                            <li>
                                <a
                                    href={`mailto:${email}`}
                                    className="flex items-center gap-2 min-h-11 text-sm font-semibold text-slate-800 hover:text-primary transition-colors break-all"
                                >
                                    <Mail aria-hidden="true" className="w-4 h-4 text-primary shrink-0" />
                                    {email}
                                </a>
                            </li>
                        )}
                        {phone && (
                            <li>
                                <a
                                    href={`tel:${phone.replace(/[^\d+]/g, "")}`}
                                    className="flex items-center gap-2 min-h-11 text-sm font-semibold text-slate-800 hover:text-primary transition-colors"
                                >
                                    <Phone aria-hidden="true" className="w-4 h-4 text-primary shrink-0" />
                                    {phone}
                                </a>
                            </li>
                        )}
                    </ul>
                </div>
            )}
        </div>
    );

    // Same wording as the fair pages' help card. Sidebar card, or a full-width
    // band when it is the only thing on the page (the facts card is the other).
    const helpWide = !hasMain && !infoCard;
    const helpCard = (
        <div
            className={`bg-slate-900 rounded-2xl flex flex-col gap-3 ${
                helpWide ? "p-6 md:p-8 md:flex-row md:items-center md:justify-between md:gap-8" : "p-6"
            }`}
        >
            <div className="flex flex-col gap-3 max-w-measure">
                <h2 className="text-white font-black text-base leading-snug">Sualınız var?</h2>
                <p className="text-slate-400 text-sm leading-relaxed">
                    Mütəxəssislərimiz sizi xaricdə təhsil prosesinin hər addımında müşayiət edir.
                </p>
            </div>
            <Link
                href="/contact"
                className={`mt-1 flex items-center justify-center gap-2 px-5 py-3 bg-primary text-slate-900 rounded-xl font-bold text-sm hover:bg-primary/90 transition-colors ${
                    helpWide ? "md:mt-0 md:shrink-0 md:px-7" : ""
                }`}
            >
                Pulsuz Məsləhət <ArrowRight className="w-4 h-4" />
            </Link>
        </div>
    );

    const backLink = (
        <Link
            href={countryHref}
            className="flex items-center gap-2 min-h-11 min-w-11 w-fit text-sm text-slate-400 hover:text-primary transition-colors"
        >
            <ChevronRight aria-hidden="true" className="w-4 h-4 rotate-180" />
            {countryName}
        </Link>
    );

    return (
        <div className="flex-1 bg-background-light text-slate-900">

            {/* ── PAGE HEADER ── */}
            <CoverPageHeader
                cover={uni.coverImage?.url}
                coverClassName="opacity-40"
                overlayClassName="bg-linear-to-r from-slate-900 via-slate-900/90 to-slate-900/70"
                glow
                breadcrumbs={[
                    { label: "Ana Səhifə", href: "/" },
                    { label: "Xaricdə Təhsil", href: "/studyabroad" },
                    { label: countryName, href: countryHref },
                    { label: uni.name },
                ]}
                badge={{ icon: MapPin, label: countryName }}
                title={uni.name}
                description={uni.shortDescription || undefined}
                aside={
                    uni.logo?.url ? (
                        <div className="relative shrink-0 w-40 h-28 md:w-52 md:h-36 bg-white rounded-2xl">
                            {/* The title next to it already names the university. */}
                            <Image src={uni.logo.url} alt="" fill sizes="208px" className="object-contain p-4" />
                        </div>
                    ) : undefined
                }
            />

            {/* ── MAIN CONTENT ── */}
            <div className="container-page py-16 md:py-20">
                {hasMain ? (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 items-start">
                        <div className="lg:col-span-2 flex flex-col gap-12">
                            {uni.fullDescription && (
                                <div className="max-w-measure">
                                    <RichText html={uni.fullDescription} />
                                </div>
                            )}

                            {programs.length > 0 && (
                                <section>
                                    <h2 className="text-2xl font-black text-slate-900 mb-4">Proqramlar</h2>
                                    <ul className="flex flex-wrap gap-2">
                                        {programs.map((prog, i) => (
                                            <li key={i} className="px-3 py-1.5 bg-primary/10 border border-primary/20 text-primary text-xs font-bold rounded-full">
                                                {prog}
                                            </li>
                                        ))}
                                    </ul>
                                </section>
                            )}

                            {facilities.length > 0 && (
                                <section>
                                    <h2 className="text-2xl font-black text-slate-900 mb-4">Kampus İmkanları</h2>
                                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
                                        {facilities.map((item, i) => (
                                            <li key={i} className="flex gap-3 text-sm text-slate-700 leading-relaxed">
                                                <CheckCircle2 aria-hidden="true" className="w-5 h-5 text-primary shrink-0" />
                                                {item}
                                            </li>
                                        ))}
                                    </ul>
                                </section>
                            )}

                            {uni.admissionInfo && (
                                <section className="max-w-measure">
                                    <h2 className="text-2xl font-black text-slate-900 mb-4">Qəbul Məlumatları</h2>
                                    <p className="text-slate-600 leading-relaxed whitespace-pre-line">{uni.admissionInfo}</p>
                                </section>
                            )}

                            {uni.scholarships && (
                                <section className="max-w-measure">
                                    <h2 className="text-2xl font-black text-slate-900 mb-4">Təqaüd İmkanları</h2>
                                    <p className="text-slate-600 leading-relaxed whitespace-pre-line">{uni.scholarships}</p>
                                </section>
                            )}

                            {gallery.length > 0 && (
                                <section>
                                    <h2 className="text-2xl font-black text-slate-900 mb-4">Qalereya</h2>
                                    <ul className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                        {gallery.map((img, i) => (
                                            <li key={i} className="relative aspect-4/3 rounded-xl overflow-hidden bg-slate-100">
                                                <Image
                                                    src={img.url}
                                                    alt={img.alt || uni.name}
                                                    fill
                                                    sizes="(min-width: 1024px) 300px, (min-width: 768px) 33vw, 50vw"
                                                    className="object-cover"
                                                />
                                            </li>
                                        ))}
                                    </ul>
                                </section>
                            )}
                        </div>

                        <aside className="flex flex-col gap-6">
                            {infoCard}
                            {helpCard}
                            {backLink}
                        </aside>
                    </div>
                ) : (
                    // Nothing long to read: the facts and the help card share one row.
                    <div className="flex flex-col gap-6">
                        {infoCard ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-start">
                                {infoCard}
                                {helpCard}
                            </div>
                        ) : (
                            helpCard
                        )}
                        {backLink}
                    </div>
                )}

                {/* ── OTHER UNIVERSITIES IN THE COUNTRY ── */}
                {others.length > 0 && (
                    <section className="mt-20">
                        <div className="mb-10">
                            <p className="text-primary font-bold text-sm uppercase tracking-widest mb-2">Tərəfdaşlar</p>
                            <h2 className="text-section-title font-black text-slate-900">Tərəfdaş Universitetlər</h2>
                        </div>
                        <UniversityGrid countrySlug={country.slug} universities={others} />
                    </section>
                )}
            </div>
        </div>
    );
}
