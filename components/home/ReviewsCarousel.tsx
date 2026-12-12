"use client";

import { useEffect, useRef, useState, type FocusEvent, type PointerEvent } from "react";
import Image from "next/image";
import { BadgeCheck, ChevronLeft, ChevronRight, Star, User } from "lucide-react";
import { usePageHidden, usePrefersReducedMotion } from "@/lib/use-page-state";
import type { TestimonialItem } from "@/types/faq-testimonials";

/** How long each step stays before the row moves on by one review. */
const STEP_MS = 5000;

/**
 * Every active review from the admin's "Rəylər" collection in one row: 1 card
 * on phones, 2 on tablets, 3 from lg. It moves on by one card every 5s and
 * wraps to the start after the last one. Visitors can swipe or use the arrows;
 * any of that restarts the timer. Pauses on mouse hover, keyboard focus and a
 * hidden tab; stays still for visitors who ask for reduced motion.
 */
export default function ReviewsCarousel({ reviews }: { reviews: TestimonialItem[] }) {
    const trackRef = useRef<HTMLUListElement>(null);
    const [hovered, setHovered] = useState(false);
    const [focused, setFocused] = useState(false);
    // Bumped on every manual move, so the timer starts over from it.
    const [nudge, setNudge] = useState(0);
    const reduce = usePrefersReducedMotion();
    const pageHidden = usePageHidden();

    const autoplay = reviews.length > 1 && !reduce;
    const paused = hovered || focused || pageHidden;

    const step = (dir: 1 | -1) => {
        const track = trackRef.current;
        const card = track?.firstElementChild as HTMLElement | null;
        if (!track || !card) return;
        const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
        const max = track.scrollWidth - track.clientWidth;
        const behavior: ScrollBehavior = reduce ? "auto" : "smooth";
        if (dir > 0 && track.scrollLeft >= max - 4) track.scrollTo({ left: 0, behavior });
        else if (dir < 0 && track.scrollLeft <= 4) track.scrollTo({ left: max, behavior });
        else track.scrollBy({ left: dir * (card.offsetWidth + gap), behavior });
    };

    const move = (dir: 1 | -1) => {
        step(dir);
        setNudge((n) => n + 1);
    };

    useEffect(() => {
        if (!autoplay || paused) return;
        const id = window.setInterval(() => step(1), STEP_MS);
        return () => window.clearInterval(id);
        // step only reads the track and `reduce`, which `autoplay` already covers.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [autoplay, paused, nudge]);

    // Touch taps fire pointerenter with no pointerleave, so only a mouse pauses on hover.
    const onPointerEnter = (e: PointerEvent) => e.pointerType === "mouse" && setHovered(true);
    const onPointerLeave = (e: PointerEvent) => e.pointerType === "mouse" && setHovered(false);
    // Keyboard focus only: a mouse click would otherwise leave it paused for good.
    const onFocus = (e: FocusEvent) => setFocused((e.target as HTMLElement).matches(":focus-visible"));
    const onBlur = (e: FocusEvent) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false);
    };

    return (
        <div
            role="region"
            aria-roledescription="carousel"
            aria-label="Tələbə rəyləri"
            onPointerEnter={onPointerEnter}
            onPointerLeave={onPointerLeave}
            onFocus={onFocus}
            onBlur={onBlur}
        >
            <ul
                ref={trackRef}
                onTouchStart={() => setNudge((n) => n + 1)}
                onWheel={(e) => Math.abs(e.deltaX) > Math.abs(e.deltaY) && setNudge((n) => n + 1)}
                className="-mx-gutter flex snap-x snap-mandatory scroll-px-gutter gap-4 overflow-x-auto px-gutter pb-2 [scrollbar-width:none] md:gap-6 [&::-webkit-scrollbar]:hidden"
            >
                {reviews.map((t, i) => (
                    <li
                        key={t.id}
                        aria-roledescription="slide"
                        aria-label={`${i + 1} / ${reviews.length}`}
                        className="flex w-[85%] shrink-0 snap-start flex-col gap-5 rounded-2xl border border-slate-100 bg-background-light p-6 sm:w-[calc((100%-1rem)/2)] md:w-[calc((100%-1.5rem)/2)] md:p-8 lg:w-[calc((100%-3rem)/3)]"
                    >
                        <div className="flex gap-0.5" role="img" aria-label={`5 ulduzdan ${t.rating}`}>
                            {Array.from({ length: 5 }, (_, s) => (
                                <Star key={s} aria-hidden="true" className={`w-4 h-4 ${s < t.rating ? "fill-primary text-primary" : "text-slate-300"}`} />
                            ))}
                        </div>
                        <blockquote className="flex-1 text-sm italic leading-relaxed text-slate-700">
                            &ldquo;{t.testimonial}&rdquo;
                        </blockquote>
                        <div className="flex items-center gap-3 border-t border-slate-100 pt-4">
                            <div className="size-10 shrink-0 overflow-hidden rounded-full bg-slate-200">
                                {t.image ? (
                                    <Image src={t.image} alt="" width={40} height={40} className="h-full w-full object-cover" />
                                ) : (
                                    <div className="flex h-full w-full items-center justify-center">
                                        <User aria-hidden="true" className="w-4 h-4 text-slate-400" />
                                    </div>
                                )}
                            </div>
                            <div className="min-w-0">
                                <p className="flex items-center gap-1 text-sm font-bold text-slate-900">
                                    {t.name}
                                    {t.featured && <BadgeCheck aria-hidden="true" className="w-3.5 h-3.5 text-primary" />}
                                </p>
                                {(t.position || t.company) && (
                                    <p className="text-xs text-slate-500">{[t.position, t.company].filter(Boolean).join(" · ")}</p>
                                )}
                            </div>
                        </div>
                    </li>
                ))}
            </ul>

            {reviews.length > 1 && (
                <div className="mt-6 flex justify-center gap-3">
                    <button
                        type="button"
                        onClick={() => move(-1)}
                        aria-label="Əvvəlki rəy"
                        className="grid size-11 place-items-center rounded-full border border-slate-200 bg-white text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50"
                    >
                        <ChevronLeft aria-hidden="true" className="w-5 h-5" />
                    </button>
                    <button
                        type="button"
                        onClick={() => move(1)}
                        aria-label="Növbəti rəy"
                        className="grid size-11 place-items-center rounded-full border border-slate-200 bg-white text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50"
                    >
                        <ChevronRight aria-hidden="true" className="w-5 h-5" />
                    </button>
                </div>
            )}
        </div>
    );
}
