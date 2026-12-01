import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ImageIcon, Plus, Search } from "lucide-react";

import { formatDate, formatDateTime, looksLikeIsoDate } from "@/components/admin/format";
import { getAdmin } from "@/lib/admin/auth";
import { getCollection } from "@/lib/admin/collections";
import { listEntries } from "@/lib/admin/queries";

interface Props {
    params: Promise<{ collection: string }>;
    searchParams: Promise<{ q?: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    if (!(await getAdmin())) return { title: "İdarəetmə paneli" };
    const { collection } = await params;
    return { title: getCollection(collection)?.label ?? "Tapılmadı" };
}

export default async function CollectionListPage({ params, searchParams }: Props) {
    if (!(await getAdmin())) return null;
    const [{ collection: key }, { q }] = await Promise.all([params, searchParams]);
    const collection = getCollection(key);
    if (!collection) notFound();

    const query = q?.trim().slice(0, 100) || undefined;
    const rows = await listEntries(collection, query);

    return (
        <div className="admin-container py-8 lg:py-12">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500">{collection.group}</p>
                    <h1 className="mt-1 text-2xl font-bold text-slate-900 md:text-3xl">{collection.label}</h1>
                </div>
                <Link
                    href={`/admin/${collection.key}/new`}
                    className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-4 font-semibold text-slate-900 shadow-xs hover:brightness-95"
                >
                    <Plus className="size-4" aria-hidden />
                    Yeni {collection.singular}
                </Link>
            </div>

            <form role="search" className="mt-6 flex max-w-xl gap-2">
                <label htmlFor="admin-search" className="sr-only">
                    {collection.label} üzrə axtarış
                </label>
                <div className="relative flex-1">
                    <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" aria-hidden />
                    <input
                        id="admin-search"
                        name="q"
                        type="search"
                        defaultValue={query}
                        placeholder="Başlığa görə axtarın…"
                        className="min-h-11 w-full rounded-lg border border-slate-300 bg-white pr-3 pl-9 text-base text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-primary/60"
                    />
                </div>
                <button type="submit" className="min-h-11 rounded-lg border border-slate-300 bg-white px-4 font-medium text-slate-700 hover:bg-slate-50">
                    Axtar
                </button>
            </form>

            <p className="mt-4 text-sm text-slate-500" aria-live="polite">
                {query ? `“${query}” üzrə ${rows.length} nəticə` : `${rows.length} ${collection.singular}`}
                {query && (
                    <>
                        {" · "}
                        <Link href={`/admin/${collection.key}`} className="inline-flex min-h-11 items-center font-medium text-slate-900 underline underline-offset-2">
                            Axtarışı təmizlə
                        </Link>
                    </>
                )}
            </p>

            {rows.length === 0 ? (
                <div className="mt-4 rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
                    <p className="font-medium text-slate-900">{query ? "Axtarışa uyğun nəticə tapılmadı." : `Hələ heç bir ${collection.singular} yoxdur.`}</p>
                    {!query && (
                        <Link href={`/admin/${collection.key}/new`} className="mt-3 inline-flex min-h-11 items-center font-semibold text-slate-900 underline underline-offset-2">
                            İlk qeydi yaradın
                        </Link>
                    )}
                </div>
            ) : (
                <ul className="mt-4 divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
                    {rows.map((row) => (
                        <li key={row.id}>
                            <Link href={`/admin/${collection.key}/${row.id}`} className="flex min-h-16 items-center gap-4 px-4 py-3 hover:bg-slate-50 sm:px-5">
                                {collection.imageField && (
                                    <div className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                                        {row.image?.url ? (
                                            <Image src={row.image.url} alt="" fill sizes="48px" className="object-cover" />
                                        ) : (
                                            <ImageIcon className="absolute inset-0 m-auto size-5 text-slate-300" aria-hidden />
                                        )}
                                    </div>
                                )}
                                <div className="min-w-0 flex-1">
                                    <p className="truncate font-semibold text-slate-900">{row.title}</p>
                                    {row.subtitle && (
                                        <p className="truncate text-sm text-slate-500">
                                            {looksLikeIsoDate(row.subtitle) ? formatDate(row.subtitle) : row.subtitle}
                                        </p>
                                    )}
                                </div>
                                {row.isActive === false && (
                                    <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">Gizli</span>
                                )}
                                <time dateTime={row.updatedAt} className="hidden shrink-0 text-sm text-slate-500 md:block" title="Son redaktə tarixi">
                                    {formatDateTime(row.updatedAt)}
                                </time>
                            </Link>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
