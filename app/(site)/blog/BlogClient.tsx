"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ImageIcon, Mail, Search, SearchX, Sparkles, User, X } from 'lucide-react';
import type { BlogCategory, PostListItem } from "@/types/content";
import { formatDate } from "@/lib/format-date";

interface BlogClientProps {
    posts: PostListItem[];
    categories: BlogCategory[];
}

// Rendered image widths, following container-page (80rem, 92rem from 1920px,
// 104rem from 2560px, minus the gutter) so the browser picks the right file.
const FEATURED_IMAGE_SIZES =
    "(min-width: 2560px) 776px, (min-width: 1920px) 680px, (min-width: 1400px) 584px, (min-width: 1024px) 46vw, 92vw";
const CARD_IMAGE_SIZES =
    "(min-width: 2560px) 504px, (min-width: 1920px) 440px, (min-width: 1400px) 376px, (min-width: 1024px) 30vw, (min-width: 768px) 45vw, 92vw";

// Grows a small icon button's tap area to 44px without moving anything.
const TAP_AREA = "relative after:absolute after:-inset-3.5 after:content-['']";

export default function BlogClient({ posts, categories }: BlogClientProps) {
    const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState("");

    const filteredPosts = useMemo(() => {
        let result = posts;

        if (selectedCategory) {
            result = result.filter((post) =>
                post.categories?.some((cat) => cat.id === selectedCategory)
            );
        }

        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase();
            result = result.filter(
                (post) =>
                    post.title.toLowerCase().includes(q) ||
                    post.excerpt?.toLowerCase().includes(q)
            );
        }

        return result;
    }, [posts, selectedCategory, searchQuery]);

    const activeCategory = categories.find((c) => c.id === selectedCategory);

    // A filter only helps when posts are spread over at least two categories.
    const usedCategoryCount = categories.filter((cat) =>
        posts.some((p) => p.categories?.some((c) => c.id === cat.id))
    ).length;
    const showCategoryFilter = usedCategoryCount >= 2;

    // Only use featured-card treatment on the "All posts" view
    const showFeatured = !selectedCategory && !searchQuery.trim();
    const featuredPost = showFeatured
        ? (posts.find((p) => p.featured) ?? posts[0] ?? null)
        : null;
    const gridPosts = showFeatured && featuredPost
        ? filteredPosts.filter((p) => p.id !== featuredPost.id)
        : filteredPosts;

    return (
        <div className="flex-1 bg-background-light text-slate-900 py-10">
            <div className="container-page flex flex-col">

                {/* Page Header */}
                <div className="flex flex-col gap-4 mb-8">
                    <div className="flex items-center gap-3">
                        <div className="flex items-center justify-center shrink-0 rounded-full size-12 ring-2 ring-primary ring-offset-2 border border-slate-200">
                            <Image
                                src="/assets/logoingla.png"
                                alt=""
                                width={40}
                                height={40}
                                className="size-10 object-contain"
                            />
                        </div>
                        <div className="flex flex-col">
                            <h1 className="text-xl font-bold">Ingla School Blog</h1>
                            <p className="text-slate-500 text-sm">
                                Təhsil və texnologiya sahəsində ən son yeniliklərlə tanış olun
                            </p>
                        </div>
                    </div>
                </div>

                {/* Sticky search + category bar */}
                <div className="flex flex-col md:flex-row gap-4 mb-8 sticky top-[81px] bg-background-light/90 backdrop-blur-sm py-4 z-40 border-b border-slate-100">
                    {/* Search */}
                    <div className="flex-1 min-w-0">
                        <div className="relative flex w-full items-stretch rounded-xl h-12 shadow-sm">
                            <div className="flex items-center justify-center pl-4 rounded-l-xl bg-white border-y border-l border-slate-200">
                                <Search className="w-5 h-5 text-slate-400" aria-hidden="true" />
                            </div>
                            <input
                                type="search"
                                aria-label="Məqalə axtar"
                                className="flex w-full min-w-0 flex-1 rounded-r-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary border-y border-r border-l-0 border-slate-200 bg-white h-full placeholder:text-slate-400 pl-4 pr-10 text-sm outline-none"
                                placeholder="Məqalə axtar..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                            {searchQuery && (
                                <button
                                    type="button"
                                    onClick={() => setSearchQuery("")}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 after:absolute after:-inset-3.5 after:content-['']"
                                    aria-label="Axtarışı sil"
                                >
                                    <X className="w-4 h-4" aria-hidden="true" />
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Category pills */}
                    {showCategoryFilter && (
                        <div className="flex gap-2 overflow-x-auto pb-1 md:pb-0 items-center scrollbar-hide">
                            {/* "All" pill */}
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

                {/* Active filter breadcrumb */}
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
                        <SearchX className="w-16 h-16 text-slate-300" aria-hidden="true" />
                        <p className="text-slate-500 text-lg font-medium">Məqalə tapılmadı</p>
                        <p className="text-slate-400 text-sm">Fərqli axtarış sözü və ya kateqoriya sınayın</p>
                        <button
                            onClick={() => { setSelectedCategory(null); setSearchQuery(""); }}
                            type="button"
                            className="mt-2 min-h-11 px-5 py-2 bg-primary text-slate-900 rounded-full text-sm font-bold hover:brightness-105 transition-all"
                        >
                            Bütün məqalələr
                        </button>
                    </div>
                )}

                {filteredPosts.length > 0 && (
                    <>
                        {/* ── ALL-POSTS VIEW: Featured hero card + grid ── */}
                        {showFeatured && featuredPost && (
                            <section className="mb-12">
                                <h2 className="text-2xl font-bold tracking-tight mb-6 flex items-center gap-2">
                                    <Sparkles className="w-6 h-6 text-primary" aria-hidden="true" />
                                    Seçilmiş Məqalə
                                </h2>
                                <Link
                                    href={`/blog/${featuredPost.slug}`}
                                    className="group relative overflow-hidden rounded-2xl bg-white shadow-xl lg:flex h-auto lg:min-h-96 hover:shadow-2xl transition-all duration-300 block"
                                >
                                    <div className="lg:w-1/2 overflow-hidden h-64 lg:h-auto relative">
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
                                                <ImageIcon className="w-14 h-14 text-slate-400" aria-hidden="true" />
                                            </div>
                                        )}
                                    </div>
                                    <div className="lg:w-1/2 p-8 flex flex-col justify-center">
                                        <div className="flex items-center gap-2 mb-4 flex-wrap">
                                            {featuredPost.categories?.map((cat) => (
                                                <span
                                                    key={cat.id}
                                                    className="px-3 py-1 bg-primary/20 text-slate-900 text-xs font-bold rounded-full uppercase tracking-wider"
                                                >
                                                    {cat.title}
                                                </span>
                                            ))}
                                            <span className="text-slate-400 text-xs">
                                                {formatDate(featuredPost.publishedAt)}
                                            </span>
                                        </div>
                                        <h3 className="text-2xl md:text-3xl font-bold mb-4 leading-tight group-hover:text-primary transition-colors">
                                            {featuredPost.title}
                                        </h3>
                                        {featuredPost.excerpt && (
                                            <p className="text-slate-600 mb-6 line-clamp-3 text-sm">
                                                {featuredPost.excerpt}
                                            </p>
                                        )}
                                        <div className="flex items-center gap-3">
                                            {featuredPost.author?.image ? (
                                                <div className="size-8 rounded-full overflow-hidden relative shrink-0">
                                                    <Image
                                                        src={featuredPost.author.image.url}
                                                        alt={featuredPost.author.name}
                                                        fill sizes="32px" className="object-cover"
                                                    />
                                                </div>
                                            ) : (
                                                <div className="size-8 rounded-full bg-slate-200 flex items-center justify-center shrink-0">
                                                    <User className="w-4 h-4" aria-hidden="true" />
                                                </div>
                                            )}
                                            <span className="text-sm font-medium text-slate-700">
                                                {featuredPost.author?.name || "Admin"}
                                            </span>
                                            <span className="ml-auto bg-primary text-slate-900 px-4 py-1.5 rounded-lg font-bold text-sm flex items-center gap-1 group-hover:gap-2 transition-all">
                                                Oxu <ArrowRight className="w-4 h-4" aria-hidden="true" />
                                            </span>
                                        </div>
                                    </div>
                                </Link>
                            </section>
                        )}

                        {/* ── Grid section ── */}
                        {gridPosts.length > 0 && (
                            <section>
                                <h2 className="text-xl font-bold tracking-tight mb-6 text-slate-900">
                                    {activeCategory
                                        ? `${activeCategory.title} (${gridPosts.length})`
                                        : searchQuery
                                        ? `Axtarış nəticələri (${gridPosts.length})`
                                        : "Son Məqalələr"}
                                </h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {gridPosts.map((post) => (
                                        <Link
                                            href={`/blog/${post.slug}`}
                                            key={post.id}
                                            className="flex flex-col bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all border border-slate-100 group"
                                        >
                                            {/* Thumbnail */}
                                            <div className="aspect-video overflow-hidden relative shrink-0">
                                                {post.mainImage ? (
                                                    <Image
                                                        src={post.mainImage.url}
                                                        alt={post.title}
                                                        fill
                                                        sizes={CARD_IMAGE_SIZES}
                                                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                                                    />
                                                ) : (
                                                    <div className="w-full h-full bg-slate-100 flex items-center justify-center">
                                                        <ImageIcon className="w-9 h-9 text-slate-300" aria-hidden="true" />
                                                    </div>
                                                )}
                                            </div>

                                            {/* Body */}
                                            <div className="p-5 flex flex-col grow">
                                                {/* Category + date row */}
                                                <div className="flex items-center justify-between mb-3 gap-2">
                                                    <div className="flex gap-1 flex-wrap">
                                                        {post.categories && post.categories.length > 0 ? (
                                                            post.categories.map((cat) => (
                                                                <span
                                                                    key={cat.id}
                                                                    className="text-xs font-bold text-primary uppercase tracking-widest bg-primary/10 px-2 py-0.5 rounded-full"
                                                                >
                                                                    {cat.title}
                                                                </span>
                                                            ))
                                                        ) : (
                                                            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                                                                Ümumi
                                                            </span>
                                                        )}
                                                    </div>
                                                    <span className="text-xs text-slate-400 shrink-0">
                                                        {formatDate(post.publishedAt)}
                                                    </span>
                                                </div>

                                                {/* Title */}
                                                <h3 className="text-base font-bold mb-2 group-hover:text-primary transition-colors line-clamp-2 leading-snug">
                                                    {post.title}
                                                </h3>

                                                {/* Excerpt */}
                                                {post.excerpt && (
                                                    <p className="text-sm text-slate-500 line-clamp-2 mb-3">
                                                        {post.excerpt}
                                                    </p>
                                                )}

                                                {/* Author row */}
                                                <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-3">
                                                    <div className="flex items-center gap-2">
                                                        {post.author?.image ? (
                                                            <div className="size-6 rounded-full overflow-hidden relative">
                                                                <Image
                                                                    src={post.author.image.url}
                                                                    alt={post.author.name}
                                                                    fill sizes="24px" className="object-cover"
                                                                />
                                                            </div>
                                                        ) : (
                                                            <div className="size-6 rounded-full bg-slate-100 flex items-center justify-center">
                                                                <User className="w-3 h-3 text-slate-400" aria-hidden="true" />
                                                            </div>
                                                        )}
                                                        <span className="text-xs font-medium text-slate-600">
                                                            {post.author?.name || "Admin"}
                                                        </span>
                                                    </div>
                                                    <ArrowRight className="w-5 h-5 text-primary group-hover:translate-x-1 transition-transform" aria-hidden="true" />
                                                </div>
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            </section>
                        )}

                        {/* Edge case: category selected, exactly 1 post, and it's in the grid */}
                        {gridPosts.length === 0 && !showFeatured && filteredPosts.length === 1 && (
                            <section>
                                <h2 className="text-xl font-bold tracking-tight mb-6">
                                    {activeCategory ? `${activeCategory.title} (1)` : "Nəticə"}
                                </h2>
                                <Link
                                    href={`/blog/${filteredPosts[0].slug}`}
                                    className="flex flex-col bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all border border-slate-100 group max-w-sm"
                                >
                                    <div className="aspect-video overflow-hidden relative">
                                        {filteredPosts[0].mainImage ? (
                                            <Image
                                                src={filteredPosts[0].mainImage.url}
                                                alt={filteredPosts[0].title}
                                                fill sizes="(min-width: 640px) 384px, 92vw" className="object-cover group-hover:scale-105 transition-transform duration-300"
                                            />
                                        ) : (
                                            <div className="w-full h-full bg-slate-100 flex items-center justify-center">
                                                <ImageIcon className="w-9 h-9 text-slate-300" aria-hidden="true" />
                                            </div>
                                        )}
                                    </div>
                                    <div className="p-5">
                                        <h3 className="text-base font-bold mb-2 group-hover:text-primary transition-colors">
                                            {filteredPosts[0].title}
                                        </h3>
                                        {filteredPosts[0].excerpt && (
                                            <p className="text-sm text-slate-500 line-clamp-2">{filteredPosts[0].excerpt}</p>
                                        )}
                                    </div>
                                </Link>
                            </section>
                        )}
                    </>
                )}

                {/* Contact CTA */}
                <div className="mt-16 mb-10 bg-background-dark text-white rounded-2xl p-8 flex flex-col items-center text-center shadow-lg">
                    <Mail className="w-12 h-12 text-primary mb-4" aria-hidden="true" />
                    <h2 className="text-xl font-bold mb-2">Sualınız var?</h2>
                    <p className="text-sm text-slate-400 mb-6 max-w-sm">
                        Təhsil proqramlarımız barədə ətraflı məlumat üçün bizimlə əlaqə saxlayın —
                        ilkin məsləhət pulsuzdur.
                    </p>
                    <Link
                        href="/contact"
                        className="inline-flex items-center gap-2 bg-primary text-slate-900 font-bold px-8 py-3 rounded-lg text-sm hover:brightness-110 transition-all"
                    >
                        Bizimlə Əlaqə <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                </div>

            </div>
        </div>
    );
}
