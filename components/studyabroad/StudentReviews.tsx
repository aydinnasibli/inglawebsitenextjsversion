import Image from "next/image";
import { Star, User } from "lucide-react";
import type { TestimonialItem } from "@/types/faq-testimonials";

/**
 * Study-abroad student reviews. Fed by the admin's "Rəylər" collection, filtered
 * to Proqram = "Xaricdə təhsil". The page hides the section when there are none.
 * "Vəzifə və ya status" shows as the student's status (e.g. "Tələbə, Almaniya"),
 * "Şirkət və ya təhsil müəssisəsi" as the university.
 */
export default function StudentReviews({ reviews }: { reviews: TestimonialItem[] }) {
    return (
        <section aria-labelledby="studyabroad-reviews-title" className="bg-white py-16 md:py-20">
            <div className="container-page">
                <div className="mb-10">
                    <p className="eyebrow mb-2">Tələbə Rəyləri</p>
                    <h2 id="studyabroad-reviews-title" className="text-section-title font-black text-slate-900">Uğur Hekayələri</h2>
                </div>

                {/* Phone and tablet: swipeable row. lg+: grid. */}
                <ul className="-mx-gutter px-gutter scroll-px-gutter flex gap-4 overflow-x-auto snap-x snap-mandatory pb-2 lg:mx-0 lg:px-0 lg:grid lg:grid-cols-3 lg:gap-6 lg:overflow-visible lg:pb-0">
                    {reviews.map((r) => (
                        <li
                            key={r.id}
                            className="snap-start shrink-0 w-[85%] sm:w-[48%] lg:w-auto bg-background-light rounded-2xl border border-slate-100 p-6 md:p-8 flex flex-col gap-5"
                        >
                            <div className="flex gap-0.5" role="img" aria-label={`5 ulduzdan ${r.rating}`}>
                                {Array.from({ length: 5 }, (_, i) => (
                                    <Star key={i} aria-hidden="true" className={`w-4 h-4 ${i < r.rating ? "fill-primary text-primary" : "text-slate-300"}`} />
                                ))}
                            </div>

                            <blockquote className="flex-1 text-slate-700 leading-relaxed">
                                &ldquo;{r.testimonial}&rdquo;
                            </blockquote>

                            <div className="flex items-center gap-3 pt-5 border-t border-slate-100">
                                <div className="size-12 rounded-full overflow-hidden bg-slate-100 shrink-0">
                                    {r.image ? (
                                        <Image src={r.image} alt="" width={48} height={48} className="object-cover w-full h-full" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center">
                                            <User aria-hidden="true" className="w-5 h-5 text-slate-400" />
                                        </div>
                                    )}
                                </div>
                                <div className="min-w-0">
                                    <p className="font-bold text-slate-900">{r.name}</p>
                                    {(r.position || r.company) && (
                                        <p className="text-sm text-slate-500">
                                            {[r.position, r.company].filter(Boolean).join(" · ")}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    );
}
