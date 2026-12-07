import { CmsImage } from "@/components/CmsImage";
import type { ImageAsset } from "@/lib/db/schema";
import Link from "next/link";
import { ArrowRight, Calendar, ImageIcon } from "lucide-react";
import { formatDate } from "@/lib/format-date";
import { excerptFrom } from "@/lib/plain-text";

interface ArticleCard {
    id: string;
    slug: string;
    title: string;
    excerpt?: string | null;
    publishedAt: string;
    mainImage?: ImageAsset | null;
}

const CARD_IMAGE_SIZES =
    "(min-width: 2560px) 504px, (min-width: 1920px) 440px, (min-width: 1400px) 376px, (min-width: 1024px) 30vw, (min-width: 768px) 45vw, 92vw";

/**
 * Up to three other posts under an article, so the page does not end on the
 * footer. The current post is filtered out by the caller.
 */
export default function MoreArticles({
    heading,
    basePath,
    items,
}: {
    heading: string;
    basePath: "/blog" | "/news";
    items: ArticleCard[];
}) {
    if (items.length === 0) return null;

    return (
        <section aria-labelledby="more-articles" className="mt-20 md:mt-24">
            <h2 id="more-articles" className="text-section-title font-black text-slate-900 mb-8">
                {heading}
            </h2>
            <div className="card-grid gap-6">
                {items.map((item) => (
                    <Link
                        key={item.id}
                        href={`${basePath}/${item.slug}`}
                        className="group flex flex-col bg-white rounded-xl overflow-hidden border border-slate-100 shadow-sm hover:shadow-lg transition-all"
                    >
                        <div className="relative aspect-video overflow-hidden bg-slate-100 shrink-0">
                            {item.mainImage ? (
                                <CmsImage
                                    image={item.mainImage}
                                    alt=""
                                    sizes={CARD_IMAGE_SIZES}
                                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                                />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                    <ImageIcon className="w-9 h-9 text-slate-300" aria-hidden="true" />
                                </div>
                            )}
                        </div>
                        <div className="p-5 flex flex-col grow">
                            <span className="flex items-center gap-1 text-xs text-slate-400 mb-2.5">
                                <Calendar className="w-3 h-3" aria-hidden="true" />
                                <time dateTime={item.publishedAt}>{formatDate(item.publishedAt)}</time>
                            </span>
                            <h3 className="text-base font-bold mb-2 title-accent line-clamp-2 leading-snug text-slate-900">
                                {item.title}
                            </h3>
                            {/* Stored excerpts can hold markdown; the list pages strip it the same way. */}
                            {excerptFrom(item.excerpt) && (
                                <p className="text-sm text-slate-500 line-clamp-2 mb-3">{excerptFrom(item.excerpt)}</p>
                            )}
                            <div className="mt-auto pt-3 border-t border-slate-100 flex justify-end">
                                <ArrowRight className="w-5 h-5 text-primary group-hover:translate-x-1 transition-transform" aria-hidden="true" />
                            </div>
                        </div>
                    </Link>
                ))}
            </div>
        </section>
    );
}
