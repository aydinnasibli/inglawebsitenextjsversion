import Link from "next/link";
import { ChevronRight, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

/**
 * The dark page header shared by the inner pages (services, study abroad,
 * preschool, training center, fairs, contact, legal pages). Before this, each
 * page carried its own copy of the same markup.
 */

export interface Crumb {
    label: string;
    /** Omit for the current page (the last crumb). */
    href?: string;
}

export interface HeaderStat {
    value: string;
    label: string;
}

interface PageHeaderProps {
    breadcrumbs: Crumb[];
    badge?: { icon?: LucideIcon; label: string };
    title: ReactNode;
    description?: ReactNode;
    /** The small numbers on the right of the header. */
    stats?: HeaderStat[];
    /** Anything else for the right-hand side (used instead of stats). */
    aside?: ReactNode;
    /** Extra content under the title row, inside the header. */
    children?: ReactNode;
    className?: string;
}

/**
 * "dark" sits on the dark page header (current page in yellow); "light" sits
 * on the light page background, where yellow text is too faint, so the
 * current page is dark and cut to one line (article titles run long).
 */
export function Breadcrumbs({ items, tone = "dark", className = "mb-6" }: { items: Crumb[]; tone?: "dark" | "light"; className?: string }) {
    const light = tone === "light";
    return (
        <nav aria-label="Breadcrumb" className={className}>
            <ol className="flex flex-wrap items-center gap-x-2 text-slate-500 text-xs font-medium">
                {items.map((item, i) => {
                    const last = i === items.length - 1;
                    return (
                        <li key={`${item.label}-${i}`} className={`flex items-center gap-2 ${last ? "min-w-0" : ""}`}>
                            {item.href && !last ? (
                                // Padding grows the tap area to 44px without moving the text.
                                <Link href={item.href} className={`-my-3.5 py-3.5 -mx-1.5 px-1.5 transition-colors ${light ? "hover:text-slate-900" : "hover:text-primary"}`}>
                                    {item.label}
                                </Link>
                            ) : (
                                <span
                                    className={light ? "text-slate-900 line-clamp-1 max-w-[40ch]" : "text-primary"}
                                    aria-current={last ? "page" : undefined}
                                >
                                    {item.label}
                                </span>
                            )}
                            {!last && <ChevronRight aria-hidden="true" className="w-3 h-3" />}
                        </li>
                    );
                })}
            </ol>
        </nav>
    );
}

export default function PageHeader({
    breadcrumbs,
    badge,
    title,
    description,
    stats,
    aside,
    children,
    className = "",
}: PageHeaderProps) {
    const BadgeIcon = badge?.icon;
    const right = aside ?? (stats && stats.length > 0 ? (
        <dl className="flex gap-6 md:gap-8 shrink-0">
            {stats.map(({ value, label }) => (
                <div key={label} className="text-center flex flex-col-reverse">
                    <dt className="text-xs text-slate-500 mt-1 uppercase tracking-wide">{label}</dt>
                    <dd className="text-2xl font-black text-primary leading-none">{value}</dd>
                </div>
            ))}
        </dl>
    ) : null);

    return (
        <div className={`relative overflow-hidden bg-slate-900 ${className}`}>
            {/* Subtle grid pattern */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffd90008_1px,transparent_1px),linear-gradient(to_bottom,#ffd90008_1px,transparent_1px)] bg-size-[40px_40px] pointer-events-none" />
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-primary/5 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 container-page py-14 md:py-20">
                <Breadcrumbs items={breadcrumbs} />

                <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-8">
                    <div className="flex flex-col gap-4 max-w-2xl 2xl:max-w-3xl">
                        {badge && (
                            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold uppercase tracking-widest w-fit">
                                {BadgeIcon && <BadgeIcon aria-hidden="true" className="w-3.5 h-3.5" />}
                                {badge.label}
                            </span>
                        )}
                        <h1 className="text-white text-page-title font-black tracking-tight text-balance">
                            {title}
                        </h1>
                        {description && (
                            <div className="text-slate-400 text-base md:text-lg leading-relaxed max-w-measure">
                                {description}
                            </div>
                        )}
                    </div>
                    {right}
                </div>

                {children}
            </div>
        </div>
    );
}
