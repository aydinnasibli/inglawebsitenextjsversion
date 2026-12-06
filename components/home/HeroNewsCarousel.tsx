"use client";

import { useRef, useState, useSyncExternalStore, type FocusEvent, type PointerEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, type PanInfo, type Variants } from "framer-motion";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import {
    BigNewsCard, HERO_CARD_FRAME, HERO_CARD_SIZES, NewsLabel, SmallNewsCard, type HeadlineBase,
} from "@/components/FeaturedNewsHero";
import type { NewsListItem } from "@/types/content";

/** How long each story stays up before the next one slides in. */
const SLIDE_MS = 6000;
/** ease-out-quint: fast start, long soft landing. */
const EASE = [0.22, 1, 0.36, 1] as const;
/** How far a swipe must travel (px) to change the story. */
const SWIPE_PX = 50;

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void) {
    const query = window.matchMedia(REDUCED_MOTION);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
}

function subscribeVisibility(onChange: () => void) {
    document.addEventListener("visibilitychange", onChange);
    return () => document.removeEventListener("visibilitychange", onChange);
}

/**
 * The server assumes reduced motion, so nothing moves before hydration and
 * the global reduced-motion CSS (which shortens every animation to 0.01ms)
 * can never fire the slide timer in a loop.
 */
function usePrefersReducedMotion() {
    return useSyncExternalStore(subscribeReducedMotion, () => window.matchMedia(REDUCED_MOTION).matches, () => true);
}

function usePageHidden() {
    return useSyncExternalStore(subscribeVisibility, () => document.hidden, () => false);
}

/** The incoming story pushes in from the side; the outgoing one drifts back and fades under it. */
const slideVariants: Variants = {
    enter: ({ dir, reduce }: { dir: number; reduce: boolean }) =>
        reduce ? { opacity: 0, zIndex: 1 } : { x: `${dir * 100}%`, opacity: 1, zIndex: 1 },
    center: { x: 0, opacity: 1, zIndex: 1 },
    exit: ({ dir, reduce }: { dir: number; reduce: boolean }) =>
        reduce ? { opacity: 0, zIndex: 0 } : { x: `${dir * -30}%`, opacity: 0.3, zIndex: 0 },
};

/** The next-up cards: the top one leaves the queue, the rest move up, a new one joins at the bottom. */
const queueVariants: Variants = {
    enter: ({ dir, reduce }: { dir: number; reduce: boolean }) => ({ opacity: 0, y: reduce ? 0 : dir * 24 }),
    center: { opacity: 1, y: 0 },
    exit: ({ dir, reduce }: { dir: number; reduce: boolean }) => ({ opacity: 0, y: reduce ? 0 : dir * -24 }),
};

/**
 * The hero manşet as a carousel: the newest stories (by Dərc tarixi) take
 * turns in the big card, and the two small cards below show what comes next.
 * Advances every 6s; pauses on mouse hover, keyboard focus, and a hidden tab;
 * never moves on its own for visitors who ask for reduced motion.
 */
export default function HeroNewsCarousel({ items, basePath, className = "" }: {
    items: NewsListItem[];
    basePath: HeadlineBase;
    className?: string;
}) {
    const count = items.length;
    const [{ index, dir }, setSlide] = useState({ index: 0, dir: 1 });
    const [hovered, setHovered] = useState(false);
    const [focused, setFocused] = useState(false);
    const reduce = usePrefersReducedMotion();
    const pageHidden = usePageHidden();
    /** Set when a swipe moved far enough that the click after it must not open the story. */
    const swiped = useRef(false);

    const go = (to: number, direction: number) => setSlide({ index: (to + count) % count, dir: direction });
    const next = () => go(index + 1, 1);
    const prev = () => go(index - 1, -1);

    const multiple = count > 1;
    const autoplay = multiple && !reduce;
    const paused = hovered || focused || pageHidden;
    const current = items[index];
    const upNext = [1, 2].slice(0, Math.min(2, count - 1)).map((offset) => items[(index + offset) % count]);

    // Touch taps fire pointerenter with no pointerleave, so only a mouse pauses on hover.
    const onPointerEnter = (e: PointerEvent) => e.pointerType === "mouse" && setHovered(true);
    const onPointerLeave = (e: PointerEvent) => e.pointerType === "mouse" && setHovered(false);
    // Pause for keyboard focus only: a mouse click on a dot would otherwise stop it for good.
    const onFocus = (e: FocusEvent) => setFocused((e.target as HTMLElement).matches(":focus-visible"));
    const onBlur = (e: FocusEvent) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false);
    };

    const onPan = (_: unknown, info: PanInfo) => {
        if (Math.abs(info.offset.x) > 10) swiped.current = true;
    };
    const onPanEnd = (_: unknown, info: PanInfo) => {
        const { offset, velocity } = info;
        if (Math.abs(offset.x) < Math.abs(offset.y)) return;
        if (offset.x < -SWIPE_PX || velocity.x < -400) next();
        else if (offset.x > SWIPE_PX || velocity.x > 400) prev();
    };

    if (!current) return null;

    return (
        <div
            role="region"
            aria-roledescription="carousel"
            aria-label="Son xəbərlər"
            className={`flex flex-col gap-3 ${className}`}
            onPointerEnter={onPointerEnter}
            onPointerLeave={onPointerLeave}
            onFocus={onFocus}
            onBlur={onBlur}
        >
            <div className="flex items-center justify-between gap-4">
                <NewsLabel />
                <Link href={basePath} className="inline-flex items-center gap-1.5 min-h-11 text-sm font-bold text-primary hover:underline">
                    Bütün xəbərlər <ArrowRight aria-hidden="true" className="w-4 h-4" />
                </Link>
            </div>

            {/* The big card's frame: slides stack inside it, so its size never jumps */}
            <motion.div
                className={`relative overflow-hidden rounded-2xl bg-slate-900 shadow-xl ${HERO_CARD_FRAME}`}
                style={{ touchAction: "pan-y" }}
                aria-live={autoplay && !paused ? "off" : "polite"}
                onPointerDown={() => { swiped.current = false; }}
                onPan={multiple ? onPan : undefined}
                onPanEnd={multiple ? onPanEnd : undefined}
                onClickCapture={(e) => {
                    if (!swiped.current) return;
                    e.preventDefault();
                    e.stopPropagation();
                    swiped.current = false;
                }}
            >
                <AnimatePresence initial={false} custom={{ dir, reduce }}>
                    <motion.div
                        key={current.id}
                        role="group"
                        aria-roledescription="slide"
                        aria-label={`${index + 1} / ${count}`}
                        className="absolute inset-0"
                        custom={{ dir, reduce }}
                        variants={slideVariants}
                        initial="enter"
                        animate="center"
                        exit="exit"
                        transition={{ duration: reduce ? 0.3 : 0.75, ease: EASE }}
                    >
                        {/* The first story is the hero's LCP image */}
                        <BigNewsCard post={current} variant="slide" basePath={basePath} preload={index === 0} />
                    </motion.div>
                </AnimatePresence>

                {/* Loads the other stories' images (lazily, after the first one) so a slide never comes in blank */}
                {multiple && (
                    <div aria-hidden="true" className="invisible absolute inset-0 -z-10">
                        {items.slice(1).map((post) =>
                            post.mainImage ? (
                                <Image key={post.id} src={post.mainImage.url} alt="" fill sizes={HERO_CARD_SIZES} />
                            ) : null,
                        )}
                    </div>
                )}
            </motion.div>

            {multiple && (
                <div className="flex items-center gap-2">
                    <div className="flex flex-1 items-center gap-1.5">
                        {items.map((post, i) => (
                            <button
                                key={post.id}
                                type="button"
                                onClick={() => i !== index && go(i, i > index ? 1 : -1)}
                                aria-label={`Xəbər ${i + 1} / ${count}`}
                                aria-current={i === index ? "true" : undefined}
                                className="group flex h-11 flex-1 items-center"
                            >
                                <span className="relative h-1 w-full overflow-hidden rounded-full bg-slate-200 transition-colors group-hover:bg-slate-300">
                                    {i === index && (
                                        <span
                                            // Restart the bar for every new slide; it is also the slide timer.
                                            key={`${index}-${autoplay}`}
                                            className="absolute inset-0 origin-left rounded-full bg-primary"
                                            style={
                                                autoplay
                                                    ? {
                                                        animation: `news-progress ${SLIDE_MS}ms linear forwards`,
                                                        animationPlayState: paused ? "paused" : "running",
                                                    }
                                                    : undefined
                                            }
                                            onAnimationEnd={autoplay ? (e) => e.target === e.currentTarget && next() : undefined}
                                        />
                                    )}
                                </span>
                            </button>
                        ))}
                    </div>
                    <button
                        type="button"
                        onClick={prev}
                        aria-label="Əvvəlki xəbər"
                        className="flex size-11 shrink-0 items-center justify-center rounded-full border border-slate-200 text-slate-700 transition-colors hover:border-primary hover:text-primary"
                    >
                        <ChevronLeft aria-hidden="true" className="w-5 h-5" />
                    </button>
                    <button
                        type="button"
                        onClick={next}
                        aria-label="Növbəti xəbər"
                        className="flex size-11 shrink-0 items-center justify-center rounded-full border border-slate-200 text-slate-700 transition-colors hover:border-primary hover:text-primary"
                    >
                        <ChevronRight aria-hidden="true" className="w-5 h-5" />
                    </button>
                </div>
            )}

            {/* What comes next: as the carousel moves on, the top card leaves and the queue moves up */}
            {upNext.length > 0 && (
                <div className="relative flex flex-col gap-3">
                    <AnimatePresence initial={false} mode="popLayout" custom={{ dir, reduce }}>
                        {upNext.map((post) => (
                            <motion.div
                                key={post.id}
                                layout={!reduce}
                                custom={{ dir, reduce }}
                                variants={queueVariants}
                                initial="enter"
                                animate="center"
                                exit="exit"
                                transition={{ duration: reduce ? 0.2 : 0.6, ease: EASE }}
                            >
                                <SmallNewsCard post={post} basePath={basePath} />
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>
            )}
        </div>
    );
}
