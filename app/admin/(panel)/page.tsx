import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";

import { getAdmin } from "@/lib/admin/auth";
import { collectionsByGroup } from "@/lib/admin/collections";
import { countAll, recentlyUpdated } from "@/lib/admin/queries";
import { formatDateTime } from "@/components/admin/format";

export const metadata: Metadata = { title: "Ümumi baxış" };

/** Singulars are stored lowercase; this is for where one starts a line. */
function capitalize(text: string) {
    return text.slice(0, 1).toLocaleUpperCase("az") + text.slice(1);
}

export default async function AdminDashboard() {
    if (!(await getAdmin())) return null;
    const [counts, recent] = await Promise.all([countAll(), recentlyUpdated()]);

    return (
        <div className="admin-container py-8 lg:py-12">
            <h1 className="text-2xl font-bold text-slate-900 md:text-3xl">Ümumi baxış</h1>
            <p className="mt-1 text-slate-600">Dəyişikliklər yadda saxladığınız anda saytda görünür.</p>

            <div className="mt-8 grid grid-cols-1 gap-8 xl:grid-cols-[minmax(0,1fr)_22rem]">
                <div className="flex flex-col gap-8">
                    {collectionsByGroup().map(({ group, items }) => (
                        <section key={group} aria-labelledby={`group-${group}`}>
                            <h2 id={`group-${group}`} className="text-xs font-bold uppercase tracking-wider text-slate-500">
                                {group}
                            </h2>
                            <ul className="mt-3 grid gap-3 sm:grid-cols-2 2xl:grid-cols-3">
                                {items.map((c) => {
                                    const count = counts[c.key];
                                    return (
                                        <li key={c.key} className="relative flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs transition-colors hover:border-slate-300">
                                            <div className="min-w-0 flex-1">
                                                <Link href={`/admin/${c.key}`} className="font-semibold text-slate-900 after:absolute after:inset-0">
                                                    {c.label}
                                                </Link>
                                                <p className="mt-0.5 text-sm text-slate-500">
                                                    {count.total} {c.singular}
                                                    {count.hidden > 0 && ` · ${count.hidden} gizli`}
                                                </p>
                                            </div>
                                            <Link
                                                href={`/admin/${c.key}/new`}
                                                className="relative z-10 grid size-11 shrink-0 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                                                aria-label={`Yeni ${c.singular}`}
                                                title={`Yeni ${c.singular}`}
                                            >
                                                <Plus className="size-5" aria-hidden />
                                            </Link>
                                        </li>
                                    );
                                })}
                            </ul>
                        </section>
                    ))}
                </div>

                <section aria-labelledby="recent" className="self-start rounded-xl border border-slate-200 bg-white shadow-xs">
                    <h2 id="recent" className="border-b border-slate-200 px-5 py-4 font-semibold text-slate-900">
                        Son dəyişikliklər
                    </h2>
                    {recent.length === 0 ? (
                        <p className="px-5 py-6 text-sm text-slate-500">Hələ heç nə yoxdur.</p>
                    ) : (
                        <ul className="divide-y divide-slate-100">
                            {recent.map((r) => (
                                <li key={`${r.collection.key}-${r.id}`}>
                                    <Link
                                        href={`/admin/${r.collection.key}/${r.id}`}
                                        className="flex min-h-11 flex-col justify-center px-5 py-3 hover:bg-slate-50"
                                    >
                                        <span className="truncate font-medium text-slate-900">{r.title}</span>
                                        <span className="text-xs text-slate-500">
                                            {capitalize(r.collection.singular)} · {formatDateTime(r.updatedAt)}
                                        </span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>
            </div>
        </div>
    );
}
