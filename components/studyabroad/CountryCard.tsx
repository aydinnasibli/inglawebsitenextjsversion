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

/** The country card used on /studyabroad and the homepage. */
export default function CountryCard({
    country,
    sizes,
    priority = false,
    className = "",
}: {
    country: CountryCardData;
    sizes: string;
    priority?: boolean;
    className?: string;
}) {
    return (
        <Link
            href={country.slug ? `/studyabroad/${country.slug}` : "/contact"}
            className={`group flex flex-col bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 ${className}`}
        >
            <div className="relative h-48 overflow-hidden bg-slate-100">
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
                    <span className="absolute top-3 left-3 px-2.5 py-1 bg-primary text-slate-900 text-xs font-bold uppercase tracking-wider rounded-full">
                        {country.universitiesCount}+ Universitet
                    </span>
                )}
            </div>
            <div className="flex flex-col gap-2 p-5 grow">
                <h3 className="text-base font-black text-slate-900 group-hover:text-primary transition-colors leading-snug">
                    {country.nameAz || country.name}
                </h3>
                {country.shortDescription && (
                    <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed">
                        {country.shortDescription}
                    </p>
                )}
                <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between">
                    <span className="flex items-center gap-1 text-xs text-slate-500">
                        <GraduationCap aria-hidden="true" className="w-3.5 h-3.5 text-primary" />
                        {country.universitiesCount}+ tərəfdaş
                    </span>
                    <span className="flex items-center gap-1 text-xs font-bold text-primary group-hover:gap-2 transition-all">
                        Universitetlər <ArrowRight aria-hidden="true" className="w-3.5 h-3.5" />
                    </span>
                </div>
            </div>
        </Link>
    );
}
