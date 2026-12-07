"use client";

import { useState, useSyncExternalStore, type FocusEvent, type PointerEvent } from "react";
import Image from "next/image";
import { CmsImage } from "@/components/CmsImage";
import Link from "next/link";
import { AnimatePresence, motion, type Variants } from "framer-motion";
import { ArrowRight, Calendar, ImageIcon } from "lucide-react";
import {
    BigNewsCard, HERO_CARD_FRAME, HERO_CARD_SIZES, NewsLabel, type HeadlineBase,
} from "@/components/FeaturedNewsHero";
import { formatDate } from "@/lib/format-date";
import type { NewsListItem } from "@/types/content";

/** How long each story stays big before the next one takes its place. */
const SLIDE_MS = 6000;
/** ease-out-quint: fast start, long soft landing. */
const EASE = [0.22, 1, 0.36, 1] as const;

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
 * can never fire the timer in a loop.
 */
function usePrefersReducedMotion() {
    return useSyncExternalStore(subscribeReducedMotion, () => window.matchMedia(REDUCED_MOTION).matches, () => true);
}

function usePageHidden() {
    return useSyncExternalStore(subscribeVisibility, () => document.hidden, () => false);
}

function subscribeLoad(onChange: () => void) {
    window.addEventListener("load", onChange);
    return () => window.removeEventListener("load", onChange);
}

/** True once the window's load event has fired: every eager resource, the LCP image included, is in. */
function usePageLoaded() {
    return useSyncExternalStore(subscribeLoad, () => document.readyState === "complete", () => false);
}

/** The story coming up from the list grows into the big card; the old one fades out under it. */
const bigVariants: Variants = {
    enter: (reduce: boolean) => (reduce ? { opacity: 0, zIndex: 1 } : { opacity: 0, y: 48, scale: 0.94, zIndex: 1 }),
    center: { opacity: 1, y: 0, scale: 1, zIndex: 1 },
    exit: (reduce: boolean) => (reduce ? { opacity: 0, zIndex: 0 } : { opacity: 0, scale: 1.03, zIndex: 0 }),
};

/** The list: the top card rises out (into the big card), the rest move up, the old big story joins at the bottom. */
const listVariants: Variants = {
    enter: (reduce: boolean) => ({ opacity: 0, y: reduce ? 0 : 24 }),
    center: { opacity: 1, y: 0 },
    exit: (reduce: boolean) => ({ opacity: 0, y: reduce ? 0 : -24, scale: reduce ? 1 : 0.96 }),
};

/**
 * The hero manşet: the five newest stories (by Dərc tarixi), one big and the
 * other four listed under it. Every 6s the first story in the list moves up
 * into the big card and the big one goes to the end of the list. Pauses on
 * mouse hover, keyboard focus and a hidden tab; stays still for visitors who
 * ask for reduced motion.
 */
export default function HeroNewsCarousel({ items, basePath, className = "" }: {
    items: NewsListItem[];
    basePath: HeadlineBase;
    className?: string;
}) {
    const count = items.length;
    const [index, setIndex] = useState(0);
    const [hovered, setHovered] = useState(false);
    const [focused, setFocused] = useState(false);
    const reduce = usePrefersReducedMotion();
    const pageHidden = usePageHidden();

    const multiple = count > 1;
    const pageLoaded = usePageLoaded();
    const autoplay = multiple && !reduce;
    const paused = hovered || focused || pageHidden;
    const current = items[index];
    const queue = Array.from({ length: count - 1 }, (_, i) => items[(index + 1 + i) % count]);
    const next = () => setIndex((i) => (i + 1) % count);

    // Touch taps fire pointerenter with no pointerleave, so only a mouse pauses on hover.
    const onPointerEnter = (e: PointerEvent) => e.pointerType === "mouse" && setHovered(true);
    const onPointerLeave = (e: PointerEvent) => e.pointerType === "mouse" && setHovered(false);
    // Keyboard focus only: a mouse click would otherwise leave it paused for good.
    const onFocus = (e: FocusEvent) => setFocused((e.target as HTMLElement).matches(":focus-visible"));
    const onBlur = (e: FocusEvent) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false);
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
                <Link href={basePath} className="inline-flex items-center gap-1.5 min-h-11 text-sm font-bold link-accent hover:gap-2.5">
                    Bütün xəbərlər <ArrowRight aria-hidden="true" className="w-4 h-4" />
                </Link>
            </div>

            {/* The big card's frame: stories stack inside it, so its size never jumps */}
            <div
                className={`relative overflow-hidden rounded-2xl bg-slate-900 shadow-xl ${HERO_CARD_FRAME}`}
                aria-live={autoplay && !paused ? "off" : "polite"}
            >
                <AnimatePresence initial={false} custom={reduce}>
                    <motion.div
                        key={current.id}
                        className="absolute inset-0 origin-bottom"
                        custom={reduce}
                        variants={bigVariants}
                        initial="enter"
                        animate="center"
                        exit="exit"
                        transition={{ duration: reduce ? 0.3 : 0.7, ease: EASE }}
                    >
                        {/* The first story is the hero's LCP image */}
                        <BigNewsCard post={current} variant="slide" basePath={basePath} preload={index === 0} />
                    </motion.div>
                </AnimatePresence>

                {/* A thin bar along the bottom edge shows when the next story comes up; it is also the timer */}
                {autoplay && (
                    <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-1 bg-white/15">
                        <span
                            key={index}
                            className="absolute inset-0 origin-left bg-primary"
                            style={{
                                animation: `news-progress ${SLIDE_MS}ms linear forwards`,
                                animationPlayState: paused ? "paused" : "running",
                            }}
                            onAnimationEnd={(e) => e.target === e.currentTarget && next()}
                        />
                    </span>
                )}

                {/* Loads the other stories' big images so none comes in blank. Only
                    after the page's load event: this box sits in the viewport, so
                    "lazy" alone fetched all four at once and they competed with the
                    first story's image, the page's LCP, for bandwidth. */}
                {multiple && pageLoaded && (
                    <div aria-hidden="true" className="invisible absolute inset-0 -z-10">
                        {items.slice(1).map((post) =>
                            post.mainImage ? (
                                <Image key={post.id} src={post.mainImage.url} alt="" fill sizes={HERO_CARD_SIZES} />
                            ) : null,
                        )}
                    </div>
                )}
            </div>

            {/* The other stories, in the order they will come up: compact rows in one
                panel, so four of them don't outweigh the hero text beside them */}
            {queue.length > 0 && (
                <div className="relative flex flex-col gap-1 rounded-2xl border border-slate-100 bg-white p-1.5">
                    <AnimatePresence initial={false} mode="popLayout" custom={reduce}>
                        {queue.map((post) => (
                            <motion.div
                                key={post.id}
                                layout={reduce ? false : "position"}
                                custom={reduce}
                                variants={listVariants}
                                initial="enter"
                                animate="center"
                                exit="exit"
                                transition={{ duration: reduce ? 0.2 : 0.6, ease: EASE }}
                            >
                                <NewsRow post={post} basePath={basePath} />
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>
            )}
        </div>
    );
}

/** One story in the list under the big card: thumbnail, title, date. Every row is the same height (a
 * two-line title fits), so the column never changes height as stories rotate. */
function NewsRow({ post, basePath }: { post: NewsListItem; basePath: HeadlineBase }) {
    return (
        <Link
            href={`${basePath}/${post.slug}`}
            draggable={false}
            className="group flex h-[4.5rem] items-center gap-3 rounded-xl px-2 transition-colors hover:bg-background-light"
        >
            <span className="relative h-12 w-16 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                {post.mainImage ? (
                    <CmsImage
                        image={post.mainImage}
                        alwaysCover
                        alt=""
                        sizes="64px"
                        draggable={false}
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                ) : (
                    <span className="flex h-full w-full items-center justify-center">
                        <ImageIcon className="h-5 w-5 text-slate-300" aria-hidden="true" />
                    </span>
                )}
            </span>
            <span className="min-w-0 flex-1">
                <span className="text-sm font-bold leading-snug text-slate-900 line-clamp-2 title-accent">
                    {post.title}
                </span>
                <span className="mt-1 flex items-center gap-1 text-xs text-slate-400">
                    <Calendar className="h-3 w-3" aria-hidden="true" />
                    <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
                </span>
            </span>
        </Link>
    );
}
