"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Calendar, Newspaper, Search, X } from "lucide-react";
import type { NewsCategory, NewsListItem } from "@/types/content";
import { formatDate } from "@/lib/format-date";

interface NewsClientProps {
    posts: NewsListItem[];
    categories: NewsCategory[];
}

// Rendered image widths, following container-page (80rem, 92rem from 1920px,
// 104rem from 2560px, minus the gutter) so the browser picks the right file.
const FEATURED_IMAGE_SIZES =
    "(min-width: 2560px) 624px, (min-width: 1920px) 544px, (min-width: 1400px) 468px, (min-width: 1024px) 37vw, 92vw";
const CARD_IMAGE_SIZES =
    "(min-width: 2560px) 504px, (min-width: 1920px) 440px, (min-width: 1400px) 376px, (min-width: 1024px) 30vw, (min-width: 768px) 45vw, 92vw";

// Grows a small icon button's tap area to 44px without moving anything.
const TAP_AREA = "relative after:absolute after:-inset-3.5 after:content-['']";

export default function NewsClient({ posts, categories }: NewsClientProps) {
    const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState("");

    const filteredPosts = useMemo(() => {
        let result = posts;
        if (selectedCategory) {
            result = result.filter((p) =>
                p.categories?.some((c) => c.id === selectedCategory)
            );
        }
        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase();
            result = result.filter(
                (p) =>
                    p.title.toLowerCase().includes(q) ||
                    p.excerpt?.toLowerCase().includes(q)
            );
        }
        return result;
    }, [posts, selectedCategory, searchQuery]);

    const showFeatured = !selectedCategory && !searchQuery.trim();
    const featuredPost = showFeatured
        ? (posts.find((p) => p.featured) ?? posts[0] ?? null)
        : null;
    const gridPosts = showFeatured && featuredPost
        ? filteredPosts.filter((p) => p.id !== featuredPost.id)
        : filteredPosts;

    const activeCategory = categories.find((c) => c.id === selectedCategory);

    // A filter only helps when news is spread over at least two categories.
    const usedCategoryCount = categories.filter((cat) =>
        posts.some((p) => p.categories?.some((c) => c.id === cat.id))
    ).length;
    const showCategoryFilter = usedCategoryCount >= 2;
    const hasNews = posts.length > 0;

    return (
        <div className="flex-1 bg-background-light text-slate-900">

            {/* Page header */}
            <div className="border-b border-slate-100 bg-white">
                <div className="container-page py-10">
                    <p className="text-primary font-bold text-sm uppercase tracking-widest mb-2">Ingla School</p>
                    <h1 className="text-3xl md:text-4xl font-black text-slate-900 mb-2">Xəbərlər</h1>
                    <p className="text-slate-500 text-sm max-w-xl">
                        Məktəbimizin son xəbərləri, tədbirlər, nailiyyətlər və elanlar.
                    </p>
                </div>
            </div>

            <div className="container-page py-8">

                {/* Search + category filter: nothing to search or filter without news */}
                {hasNews && (
                    <div className="flex flex-col md:flex-row gap-4 mb-8 sticky top-[81px] bg-background-light/90 backdrop-blur-sm py-4 z-40 border-b border-slate-100">
                        <div className="flex-1 min-w-0">
                            <div className="flex w-full items-stretch rounded-xl h-11 shadow-sm">
                                <div className="flex items-center justify-center pl-4 rounded-l-xl bg-white border-y border-l border-slate-200">
                                    <Search className="w-5 h-5 text-slate-400" aria-hidden="true" />
                                </div>
                                <input
                                    type="search"
                                    aria-label="Xəbər axtar"
                                    className="flex w-full min-w-0 flex-1 rounded-r-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary border-y border-r border-l-0 border-slate-200 bg-white h-full placeholder:text-slate-400 px-4 text-sm outline-none"
                                    placeholder="Xəbər axtar..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                            </div>
                        </div>

                        {showCategoryFilter && (
                            <div className="flex gap-2 overflow-x-auto pb-1 md:pb-0 items-center scrollbar-hide">
                                <button
                                    type="button"
                                    aria-pressed={selectedCategory === null}
                                    onClick={() => setSelectedCategory(null)}
                                    className={`flex h-11 shrink-0 items-center gap-1.5 rounded-full px-4 text-sm font-medium transition-all ${
                                        selectedCategory === null
                                            ? "bg-primary text-slate-900 font-bold shadow"
                                            : "bg-white border border-slate-200 text-slate-700 hover:border-primary"
                                    }`}
                                >
                                    Hamısı
                                    <span className={`text-xs rounded-full px-1.5 py-0.5 ${selectedCategory === null ? "bg-slate-900/10" : "bg-slate-100"}`}>
                                        {posts.length}
                                    </span>
                                </button>

                                {categories.map((cat) => {
                                    const count = posts.filter((p) =>
                                        p.categories?.some((c) => c.id === cat.id)
                                    ).length;
                                    const isActive = selectedCategory === cat.id;
                                    return (
                                        <button
                                            key={cat.id}
                                            type="button"
                                            aria-pressed={isActive}
                                            onClick={() => setSelectedCategory(isActive ? null : cat.id)}
                                            className={`flex h-11 shrink-0 items-center gap-1.5 rounded-full px-4 text-sm font-medium transition-all ${
                                                isActive
                                                    ? "bg-primary text-slate-900 font-bold shadow"
                                                    : "bg-white border border-slate-200 text-slate-700 hover:border-primary"
                                            }`}
                                        >
                                            {cat.title}
                                            <span className={`text-xs rounded-full px-1.5 py-0.5 ${isActive ? "bg-slate-900/10" : "bg-slate-100"}`}>
                                                {count}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                )}

                {/* Active filter */}
                {(activeCategory || searchQuery) && (
                    <div className="flex items-center gap-2 mb-6 flex-wrap">
                        <span className="text-sm text-slate-500">Filtr:</span>
                        {activeCategory && (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-primary/10 text-primary text-sm font-semibold rounded-full">
                                {activeCategory.title}
                                <button type="button" onClick={() => setSelectedCategory(null)} aria-label="Kateqoriya filtrini sil" className={TAP_AREA}>
                                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                                </button>
                            </span>
                        )}
                        {searchQuery && (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-100 text-slate-700 text-sm font-semibold rounded-full">
                                &ldquo;{searchQuery}&rdquo;
                                <button type="button" onClick={() => setSearchQuery("")} aria-label="Axtarışı sil" className={TAP_AREA}>
                                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                                </button>
                            </span>
                        )}
                        <span className="text-sm text-slate-400">{filteredPosts.length} nəticə</span>
                    </div>
                )}

                {/* Empty state */}
                {filteredPosts.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-24 gap-4">
                        <Newspaper className="w-16 h-16 text-slate-300" aria-hidden="true" />
                        <p className="text-slate-500 text-lg font-medium">Xəbər tapılmadı</p>
                        {/* Resetting only helps when a search or filter emptied the list. */}
                        {hasNews && (
                            <button
                                type="button"
                                onClick={() => { setSelectedCategory(null); setSearchQuery(""); }}
                                className="mt-2 min-h-11 px-5 py-2 bg-primary text-slate-900 rounded-full text-sm font-bold hover:brightness-105 transition-all"
                            >
                                Bütün xəbərlər
                            </button>
                        )}
                    </div>
                )}

                {filteredPosts.length > 0 && (
                    <>
                        {/* Featured big card */}
                        {showFeatured && featuredPost && (
                            <section className="mb-10">
                                <Link
                                    href={`/news/${featuredPost.slug}`}
                                    className="group relative overflow-hidden rounded-2xl bg-white shadow-xl lg:flex h-auto lg:min-h-80 hover:shadow-2xl transition-all duration-300 block border border-slate-100"
                                >
                                    <div className="lg:w-2/5 overflow-hidden h-56 lg:h-auto relative">
                                        {featuredPost.mainImage ? (
                                            <Image
                                                src={featuredPost.mainImage.url}
                                                alt={featuredPost.title}
                                                fill
                                                sizes={FEATURED_IMAGE_SIZES}
                                                loading="eager"
                                                fetchPriority="high"
                                                className="object-cover transition-transform duration-500 group-hover:scale-105"
                                            />
                                        ) : (
                                            <div className="w-full h-full bg-slate-200 flex items-center justify-center">
                                                <Newspaper className="w-14 h-14 text-slate-400" aria-hidden="true" />
                                            </div>
                                        )}
                                    </div>
                                    <div className="lg:w-3/5 p-7 flex flex-col justify-center">
                                        <div className="flex items-center gap-2 mb-3 flex-wrap">
                                            {featuredPost.categories?.map((cat) => (
                                                <span key={cat.id} className="px-2.5 py-1 bg-primary/15 text-slate-900 text-xs font-bold rounded-full uppercase tracking-wider">
                                                    {cat.title}
                                                </span>
                                            ))}
                                            <span className="flex items-center gap-1 text-slate-400 text-xs">
                                                <Calendar className="w-3 h-3" aria-hidden="true" />
                                                {formatDate(featuredPost.publishedAt)}
                                            </span>
                                        </div>
                                        <h2 className="text-xl md:text-2xl font-bold mb-3 leading-tight group-hover:text-primary transition-colors line-clamp-3">
                                            {featuredPost.title}
                                        </h2>
                                        {featuredPost.excerpt && (
                                            <p className="text-slate-500 text-sm line-clamp-2 mb-4">
                                                {featuredPost.excerpt}
                                            </p>
                                        )}
                                        <span className="inline-flex items-center gap-1.5 text-sm font-bold text-primary group-hover:gap-2.5 transition-all">
                                            Ətraflı oxu <ArrowRight className="w-4 h-4" aria-hidden="true" />
                                        </span>
                                    </div>
                                </Link>
                            </section>
                        )}

                        {/* Grid */}
                        {gridPosts.length > 0 && (
                            <section>
                                <h2 className="text-lg font-bold text-slate-900 mb-5">
                                    {activeCategory
                                        ? `${activeCategory.title} (${gridPosts.length})`
                                        : searchQuery
                                        ? `Axtarış nəticələri (${gridPosts.length})`
                                        : "Bütün Xəbərlər"}
                                </h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                                    {gridPosts.map((post) => (
                                        <Link
                                            href={`/news/${post.slug}`}
                                            key={post.id}
                                            className="flex flex-col bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all border border-slate-100 group"
                                        >
                                            <div className="aspect-video overflow-hidden relative shrink-0 bg-slate-100">
                                                {post.mainImage ? (
                                                    <Image
                                                        src={post.mainImage.url}
                                                        alt={post.title}
                                                        fill
                                                        sizes={CARD_IMAGE_SIZES}
                                                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                                                    />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center">
                                                        <Newspaper className="w-9 h-9 text-slate-300" aria-hidden="true" />
                                                    </div>
                                                )}
                                            </div>
                                            <div className="p-5 flex flex-col grow">
                                                <div className="flex items-center justify-between mb-2.5 gap-2">
                                                    <div className="flex gap-1 flex-wrap">
                                                        {post.categories && post.categories.length > 0 ? (
                                                            post.categories.map((cat) => (
                                                                <span key={cat.id} className="text-xs font-bold text-primary uppercase tracking-widest bg-primary/10 px-2 py-0.5 rounded-full">
                                                                    {cat.title}
                                                                </span>
                                                            ))
                                                        ) : (
                                                            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Xəbər</span>
                                                        )}
                                                    </div>
                                                    <span className="flex items-center gap-1 text-xs text-slate-400 shrink-0">
                                                        <Calendar className="w-3 h-3" aria-hidden="true" />
                                                        {formatDate(post.publishedAt)}
                                                    </span>
                                                </div>
                                                <h3 className="text-base font-bold mb-2 group-hover:text-primary transition-colors line-clamp-2 leading-snug">
                                                    {post.title}
                                                </h3>
                                                {post.excerpt && (
                                                    <p className="text-sm text-slate-500 line-clamp-2 mb-3">
                                                        {post.excerpt}
                                                    </p>
                                                )}
                                                <div className="mt-auto pt-3 border-t border-slate-100 flex justify-end">
                                                    <ArrowRight className="w-5 h-5 text-primary group-hover:translate-x-1 transition-transform" aria-hidden="true" />
                                                </div>
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            </section>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}
