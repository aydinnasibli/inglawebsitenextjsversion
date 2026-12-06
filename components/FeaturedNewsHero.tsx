import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Calendar, ImageIcon } from "lucide-react";
import type { HomepageNews, NewsListItem } from "@/types/content";
import { formatDate } from "@/lib/format-date";

function CategoryBadge({ title }: { title: string }) {
    return (
        <span className="inline-block px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-widest bg-primary/15 text-slate-900">
            {title}
        </span>
    );
}

/** Outer size of the hero manşet card; the carousel's frame (HeroNewsCarousel) uses it too. */
/** 3:2 from lg, so the news column (big card + list) stays close to the hero text in height. */
export const HERO_CARD_FRAME = "w-full min-h-[320px] lg:min-h-0 lg:aspect-[3/2]";

/**
 * The headline story card. "section" fills the news section's left column;
 * "hero" is the manşet in the homepage hero, the size of the hero photo it replaces;
 * "slide" is the hero card as one slide of the carousel, filling its frame.
 */
export function BigNewsCard({ post, variant = "section", basePath = "/news", preload }: {
    post: NewsListItem;
    variant?: "section" | "hero" | "slide";
    basePath?: HeadlineBase;
    /** Preload the image (the hero's LCP). Defaults to true for "hero". */
    preload?: boolean;
}) {
    const hero = variant !== "section";
    const frame = variant === "slide" ? "h-full w-full" : variant === "hero" ? HERO_CARD_FRAME : "h-full min-h-[420px]";
    return (
        <Link
            href={`${basePath}/${post.slug}`}
            draggable={false}
            className={`group relative overflow-hidden rounded-2xl bg-slate-900 flex flex-col shadow-xl hover:shadow-2xl transition-all duration-300 ease-out ${frame}`}
        >
            {post.mainImage && (
                <Image
                    src={post.mainImage.url}
                    alt={post.title}
                    fill
                    sizes={hero ? HERO_CARD_SIZES : BIG_CARD_SIZES}
                    // In the hero it is the largest image on the first screen.
                    preload={preload ?? variant === "hero"}
                    draggable={false}
                    className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                />
            )}
            <div className="absolute inset-0 bg-linear-to-t from-black/85 via-black/30 to-transparent" />

            {/* Top badges */}
            <div className="absolute top-4 left-4 flex flex-wrap gap-1.5">
                {post.categories?.map((cat) => (
                    <CategoryBadge key={cat.id} title={cat.title} />
                ))}
            </div>

            {/* Bottom content */}
            <div className={`relative mt-auto flex flex-col ${hero ? "p-5 xl:p-6 gap-2.5" : "p-6 gap-3"}`}>
                <h3 className={`font-black text-white leading-snug group-hover:text-primary transition-colors ${hero ? "text-xl xl:text-2xl line-clamp-3 lg:line-clamp-2" : "text-xl md:text-2xl line-clamp-3"}`}>
                    {post.title}
                </h3>
                {post.excerpt && (
                    <p className={`text-sm text-slate-300 leading-relaxed ${hero ? "line-clamp-2 lg:line-clamp-1" : "line-clamp-2"}`}>
                        {post.excerpt}
                    </p>
                )}
                <div className="flex items-center justify-between pt-1">
                    <div className="flex items-center gap-1.5 text-slate-400 text-xs">
                        <Calendar className="w-3.5 h-3.5" />
                        <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
                    </div>
                    <span className="flex items-center gap-1 text-primary text-xs font-bold group-hover:gap-2 transition-all">
                        Ətraflı <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                </div>
            </div>
        </Link>
    );
}

export function SmallNewsCard({ post, basePath = "/news" }: { post: NewsListItem; basePath?: HeadlineBase }) {
    return (
        <Link
            href={`${basePath}/${post.slug}`}
            draggable={false}
            className="group flex gap-3 p-3 rounded-xl bg-white border border-slate-100 hover:border-primary hover:shadow-md transition-all"
        >
            {/* Thumbnail */}
            <div className="relative w-20 h-16 rounded-lg overflow-hidden shrink-0 bg-slate-100">
                {post.mainImage ? (
                    <Image
                        src={post.mainImage.url}
                        alt={post.title}
                        fill
                        sizes="80px"
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center">
                        <ImageIcon className="w-6 h-6 text-slate-300" aria-hidden="true" />
                    </div>
                )}
            </div>

            {/* Text */}
            <div className="flex flex-col justify-between min-w-0 flex-1">
                <div className="flex flex-wrap gap-1 mb-1">
                    {post.categories?.slice(0, 1).map((cat) => (
                        <span key={cat.id} className="text-xs font-bold uppercase tracking-widest text-primary">
                            {cat.title}
                        </span>
                    ))}
                </div>
                <p className="text-sm font-bold text-slate-900 line-clamp-2 leading-snug group-hover:text-primary transition-colors">
                    {post.title}
                </p>
                <div className="flex items-center gap-1 text-slate-400 text-xs mt-1">
                    <Calendar className="w-3 h-3" />
                    <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
                </div>
            </div>
        </Link>
    );
}

/** Where a headline links: news stories, or blog posts while there is no news yet. */
export type HeadlineBase = "/news" | "/blog";

/** The hero manşet card is as wide as the hero's side column (components/home/HomeHero.tsx). */
export const HERO_CARD_SIZES = "(min-width: 2560px) 560px, (min-width: 1920px) 480px, (min-width: 1024px) 420px, 92vw";

/** The "Son Xəbərlər" label: a pill with a dot that pings a few times on load. */
export function NewsLabel() {
    return (
        <h2 className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-xs font-bold uppercase tracking-widest text-slate-800">
            <span className="relative flex h-2 w-2" aria-hidden="true">
                {/* Pings a few times when the page loads, then rests as a dot */}
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" style={{ animationIterationCount: 3 }} />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary" />
            </span>
            Son Xəbərlər
        </h2>
    );
}

/** Side column: 360px from lg, wider once the page container widens (globals.css). */
const GRID_COLUMNS = "lg:grid-cols-[minmax(0,1fr)_360px] min-[120rem]:grid-cols-[minmax(0,1fr)_420px]";

/** The big card fills what the side column leaves of container-page. */
const BIG_CARD_SIZES =
    "(min-width: 2560px) 1116px, (min-width: 1920px) 924px, (min-width: 1280px) 802px, (min-width: 1024px) calc(92vw - 376px), 92vw";

interface FeaturedNewsHeroProps {
    data: HomepageNews;
}

/** Latest news as its own section: one big story plus up to three more. */
export default function FeaturedNewsHero({ data }: FeaturedNewsHeroProps) {
    const [heroPost, ...rest] = data.latest;
    if (!heroPost) return null;
    const sideItems = rest.slice(0, 3);

    return (
        <section className="relative bg-background-light overflow-hidden">
            {/* Subtle grid pattern */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffd90009_1px,transparent_1px),linear-gradient(to_bottom,#ffd90009_1px,transparent_1px)] bg-size-[44px_44px] pointer-events-none" />
            <div className="absolute -top-32 -left-32 w-[400px] h-[400px] bg-primary/5 rounded-full blur-3xl pointer-events-none" />

            <div className="container-page py-12 md:py-16 relative z-10">

                {/* Section label */}
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                        <NewsLabel />
                    </div>
                    <Link
                        href="/news"
                        className="inline-flex items-center gap-1.5 min-h-11 text-sm font-bold text-primary hover:underline"
                    >
                        Bütün xəbərlər <ArrowRight className="w-4 h-4" />
                    </Link>
                </div>

                {/* Grid */}
                <div className={`grid grid-cols-1 ${GRID_COLUMNS} gap-4`}>
                    {/* Left: big featured card */}
                    <BigNewsCard post={heroPost} />

                    {/* Right: stacked side items */}
                    {sideItems.length > 0 && (
                        <div className="flex flex-col gap-3">
                            {sideItems.map((post) => (
                                <SmallNewsCard key={post.id} post={post} />
                            ))}
                            {/* Fill remaining space with a CTA if fewer than 3 side items */}
                            {sideItems.length < 3 && (
                                <Link
                                    href="/news"
                                    className="flex-1 flex items-center justify-center rounded-xl border-2 border-dashed border-slate-200 hover:border-primary transition-colors text-sm font-semibold text-slate-400 hover:text-primary py-6"
                                >
                                    Bütün xəbərləri gör →
                                </Link>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
}
