import Image from "next/image";
import Link from "next/link";
import { ArrowRight, GraduationCap } from "lucide-react";
import type { Country } from "@/types/content";

/** What a country card renders: a Country plus a ready-to-use card image URL. */
export type CountryCardData = Pick<Country, "id" | "name" | "nameAz" | "slug" | "shortDescription"> & {
    universitiesCount: number;
    image: string;
};

export function toCountryCard(c: Country): CountryCardData {
    return {
        id: c.id,
        name: c.name,
        slug: c.slug,
        shortDescription: c.shortDescription || "",
        nameAz: c.nameAz || "",
        image: c.coverImage?.url || "/assets/bg.webp",
        universitiesCount: c.universitiesCount ?? 5,
    };
}

/**
 * The country card used on /studyabroad and the homepage.
 *
 * `compactOnPhone`: below sm the card drops its description and footer and
 * gets a shorter photo, so /studyabroad can show two countries a row on
 * phones (ten full-width cards were about 4,000px of scrolling before the
 * fairs panel).
 */
export default function CountryCard({
    country,
    sizes,
    priority = false,
    className = "",
    compactOnPhone = false,
}: {
    country: CountryCardData;
    sizes: string;
    priority?: boolean;
    className?: string;
    compactOnPhone?: boolean;
}) {
    const phoneHidden = compactOnPhone ? "max-sm:hidden" : "";
    return (
        <Link
            href={country.slug ? `/studyabroad/${country.slug}` : "/contact"}
            className={`group flex flex-col bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-sm hover:shadow-md hover:border-slate-200 transition-all duration-300 ${className}`}
        >
            <div className={`relative overflow-hidden bg-slate-100 ${compactOnPhone ? "h-28 sm:h-48" : "h-48"}`}>
                <Image
                    src={country.image}
                    alt={country.name || "Country"}
                    fill
                    sizes={sizes}
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                    priority={priority}
                />
                <div className="absolute inset-0 bg-linear-to-t from-black/50 to-transparent" />
                {(country.universitiesCount ?? 0) > 0 && (
                    <span className={`absolute left-3 top-3 bg-primary ${compactOnPhone ? "max-sm:left-2 max-sm:top-2 max-sm:px-2 max-sm:py-0.5 max-sm:tracking-wide px-2.5 py-1" : "px-2.5 py-1"} text-slate-900 text-xs font-bold uppercase tracking-wider rounded-full`}>
                        {country.universitiesCount}+ Universitet
                    </span>
                )}
            </div>
            <div className={`flex flex-col gap-2 grow ${compactOnPhone ? "p-3 sm:p-5" : "p-5"}`}>
                <h3 className="text-base font-black text-slate-900 title-accent leading-snug">
                    {country.nameAz || country.name}
                </h3>
                {country.shortDescription && (
                    <p className={`text-sm text-slate-600 line-clamp-2 leading-relaxed ${phoneHidden}`}>
                        {country.shortDescription}
                    </p>
                )}
                <div className={`mt-auto pt-3 border-t border-slate-100 flex items-center justify-between ${phoneHidden}`}>
                    <span className="flex items-center gap-1 text-xs text-slate-500">
                        <GraduationCap aria-hidden="true" className="w-3.5 h-3.5 text-primary" />
                        {country.universitiesCount}+ tərəfdaş
                    </span>
                    <span className="flex items-center gap-1 text-xs font-bold text-slate-900 title-accent group-hover:gap-2 transition-all">
                        Universitetlər <ArrowRight aria-hidden="true" className="w-3.5 h-3.5" />
                    </span>
                </div>
            </div>
        </Link>
    );
}
