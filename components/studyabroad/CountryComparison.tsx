import Image from "next/image";
import Link from "next/link";
import type { Country } from "@/types/content";
import { STUDY_INFO_FIELDS } from "@/components/studyabroad/study-info";

/**
 * Every country's study info side by side, one row per country, each row
 * linking to the country page. Built only from the study-info fields the
 * editors fill in; a column no country has is left out.
 *
 * Phones and tablets get one card per country instead: in the table only the country and
 * language fitted on a 375px screen, and the fees, living costs and deadlines
 * sat off to the right with nothing to say the table scrolled. From lg the
 * table scrolls inside its own box with the country column pinned, so the
 * page itself never scrolls sideways.
 */
export default function CountryComparison({ countries }: { countries: Country[] }) {
    const columns = STUDY_INFO_FIELDS.filter(({ key }) => countries.some((c) => c.studyInfo?.[key]));
    const rows = countries.filter((c) => c.slug && columns.some(({ key }) => c.studyInfo?.[key]));

    if (columns.length === 0 || rows.length === 0) return null;

    return (
        // Not a labelled landmark itself: the table's scroll box below is the
        // region named by the heading (two landmarks with one name confused
        // screen-reader landmark lists).
        <section className="bg-white py-16 md:py-20">
            <div className="container-page">
                <div className="mb-8">
                    <p className="eyebrow mb-2">Müqayisə</p>
                    <h2 id="country-comparison-title" className="text-section-title font-black text-slate-900">
                        Təhsil Məlumatları
                    </h2>
                </div>

                <ul className="lg:hidden grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {rows.map((country) => (
                        <li key={country.id} className="bg-background-light rounded-2xl border border-slate-100 overflow-hidden">
                            <Link
                                href={`/studyabroad/${country.slug}`}
                                className="flex items-center gap-3 min-h-14 px-5 py-3 border-b border-slate-100 text-sm font-black text-slate-900 title-accent"
                            >
                                {country.flagImage?.url && (
                                    <Image
                                        src={country.flagImage.url}
                                        alt=""
                                        width={28}
                                        height={20}
                                        className="w-7 h-5 rounded object-cover shrink-0 border border-slate-100"
                                    />
                                )}
                                {country.nameAz || country.name}
                            </Link>
                            <dl className="px-5 py-2 divide-y divide-slate-100">
                                {columns.filter(({ key }) => country.studyInfo?.[key]).map(({ key, label }) => (
                                    <div key={key} className="flex items-baseline justify-between gap-4 py-2.5">
                                        <dt className="text-xs font-bold text-slate-500 uppercase tracking-wide shrink-0">{label}</dt>
                                        <dd className="text-sm font-semibold text-slate-800 text-right">{country.studyInfo?.[key]}</dd>
                                    </div>
                                ))}
                            </dl>
                        </li>
                    ))}
                </ul>

                <div
                    role="region"
                    aria-labelledby="country-comparison-title"
                    tabIndex={0}
                    className="hidden lg:block overflow-x-auto overscroll-x-contain bg-white rounded-2xl border border-slate-100 shadow-sm"
                >
                    {/* Separate borders: with collapsed ones the pinned column's edge lets scrolled text show through. */}
                    <table className="w-full border-separate border-spacing-0 text-left">
                        <thead>
                            <tr>
                                <th
                                    scope="col"
                                    className="sticky left-0 z-10 bg-white border-r border-slate-100 px-4 sm:px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wide"
                                >
                                    Ölkə
                                </th>
                                {columns.map(({ key, label }) => (
                                    <th
                                        key={key}
                                        scope="col"
                                        className="px-4 sm:px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wide whitespace-nowrap"
                                    >
                                        {label}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {rows.map((country) => (
                                <tr key={country.id}>
                                    <th
                                        scope="row"
                                        className="sticky left-0 z-10 bg-white border-t border-r border-slate-100 p-0"
                                    >
                                        <Link
                                            href={`/studyabroad/${country.slug}`}
                                            className="flex items-center gap-3 min-h-14 px-4 sm:px-6 py-3 text-sm font-black text-slate-900 whitespace-nowrap"
                                        >
                                            {country.flagImage?.url && (
                                                <Image
                                                    src={country.flagImage.url}
                                                    alt=""
                                                    width={28}
                                                    height={20}
                                                    className="w-7 h-5 rounded object-cover shrink-0 border border-slate-100"
                                                />
                                            )}
                                            {country.nameAz || country.name}
                                        </Link>
                                    </th>
                                    {columns.map(({ key }) => (
                                        <td
                                            key={key}
                                            className="min-w-40 border-t border-slate-100 px-4 sm:px-6 py-3 text-sm font-semibold text-slate-800"
                                        >
                                            {country.studyInfo?.[key] || <span aria-hidden="true" className="text-slate-500">—</span>}
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </section>
    );
}
