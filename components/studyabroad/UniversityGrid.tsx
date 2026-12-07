import Image from "next/image";
import Link from "next/link";
import { GraduationCap } from "lucide-react";
import type { University } from "@/types/content";

interface UniversityGridProps {
    countrySlug: string;
    universities: Pick<University, "id" | "slug" | "name" | "logo">[];
}

/**
 * Partner university logos, each linking to the university's page. Two per
 * row on phones (one per row made the Germany page 7,500px tall), up to five
 * on wide screens. A flex row rather than a grid, so a last row that is not
 * full is centred instead of leaving one logo alone on the left.
 */
export default function UniversityGrid({ countrySlug, universities }: UniversityGridProps) {
    return (
        <ul className="flex flex-wrap justify-center gap-3 sm:gap-6">
            {universities.map((uni) => (
                <li
                    key={uni.id}
                    className="basis-[calc((100%-0.75rem)/2)] sm:basis-[calc((100%-3rem)/3)] lg:basis-[calc((100%-4.5rem)/4)] 2xl:basis-[calc((100%-6rem)/5)] min-w-0"
                >
                    <Link
                        href={`/studyabroad/${countrySlug}/${uni.slug}`}
                        className="group flex flex-col h-full bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-sm hover:shadow-md hover:border-slate-200 transition-all duration-300"
                    >
                        {/* Logo area. The name below is the link's text, so the logo is decorative. */}
                        <div className="relative h-24 sm:h-36 lg:h-40 bg-slate-50 flex items-center justify-center overflow-hidden">
                            {uni.logo?.url ? (
                                <Image
                                    src={uni.logo.url}
                                    alt=""
                                    fill
                                    sizes="(min-width: 1024px) 280px, (min-width: 640px) 30vw, 45vw"
                                    className="object-contain p-4 sm:p-8"
                                />
                            ) : (
                                <GraduationCap aria-hidden="true" className="w-10 h-10 sm:w-16 sm:h-16 text-slate-300" />
                            )}
                        </div>

                        <div className="grow p-3 sm:p-5 border-t border-slate-100">
                            <h3 className="font-black text-slate-900 text-sm leading-snug line-clamp-2">
                                {uni.name}
                            </h3>
                        </div>
                    </Link>
                </li>
            ))}
        </ul>
    );
}
