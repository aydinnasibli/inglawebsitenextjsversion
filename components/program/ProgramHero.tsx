import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ChevronRight, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

/**
 * The top of a programme detail page (services, preschool, training center).
 *
 * - "photo": a tall cover photo under a dark gradient (services, preschool).
 * - "banner": the dark grid header of the inner pages, with the cover photo
 *   faint behind it and room for a description and an aside (training center).
 *   `description` and `aside` are only used by this variant.
 */

interface ProgramHeroProps {
    variant?: "photo" | "banner";
    title: string;
    image?: string | null;
    /** Opacity of the cover photo; each page keeps its own. */
    imageClassName?: string;
    /** A back link or breadcrumbs. */
    nav: ReactNode;
    badges?: ReactNode;
    description?: ReactNode;
    aside?: ReactNode;
}

export default function ProgramHero({
    variant = "photo",
    title,
    image,
    imageClassName = "",
    nav,
    badges,
    description,
    aside,
}: ProgramHeroProps) {
    if (variant === "banner") {
        return (
            <div className="relative overflow-hidden bg-slate-900">
                {image && (
                    <>
                        <div className="absolute inset-0">
                            <Image src={image} alt="" fill sizes="100vw" preload className={`object-cover ${imageClassName}`} />
                        </div>
                        <div className="absolute inset-0 bg-linear-to-r from-slate-900 via-slate-900/90 to-slate-900/70" />
                    </>
                )}
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffd90008_1px,transparent_1px),linear-gradient(to_bottom,#ffd90008_1px,transparent_1px)] bg-size-[40px_40px] pointer-events-none" />
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-primary/5 rounded-full blur-3xl pointer-events-none" />

                <div className="relative z-10 container-page py-14 md:py-20">
                    {nav}
                    <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-8">
                        <div className="flex flex-col gap-4 max-w-2xl 2xl:max-w-3xl">
                            {badges && <div className="flex flex-wrap items-center gap-2">{badges}</div>}
                            <h1 className="text-white text-page-title font-black tracking-tight text-balance">{title}</h1>
                            {description && (
                                <div className="text-slate-400 text-base md:text-lg leading-relaxed max-w-measure">{description}</div>
                            )}
                        </div>
                        {aside}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="relative flex items-end min-h-[50svh] md:min-h-[60svh] bg-slate-900">
            {image && (
                <Image
                    src={image}
                    alt=""
                    fill
                    sizes="100vw"
                    preload
                    className={`object-cover mix-blend-overlay ${imageClassName}`}
                />
            )}
            <div className="absolute inset-0 bg-linear-to-t from-background-dark via-background-dark/50 to-transparent" />

            <div className="relative z-10 container-page pt-28 pb-12 md:pb-16">
                {nav}
                {badges && <div className="flex flex-wrap items-center gap-2 mb-4">{badges}</div>}
                <h1 className="text-page-title font-black text-white tracking-tight max-w-4xl text-balance">
                    {title}
                </h1>
            </div>
        </div>
    );
}

/** The "back to the list" link above the title. */
export function HeroBackLink({ href, label }: { href: string; label: string }) {
    return (
        // The vertical padding makes the tap area 44px without moving the text.
        <Link
            href={href}
            className="flex w-fit items-center -mt-3 py-3 mb-3 text-sm font-medium text-slate-300 hover:text-primary transition-colors group"
        >
            <ArrowLeft aria-hidden="true" className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
            {label}
        </Link>
    );
}

export interface HeroCrumb {
    label: string;
    href?: string;
}

/** Breadcrumbs on a hero; `className` keeps each page's own link colour. */
export function HeroBreadcrumbs({ items, className = "text-slate-500 mb-6" }: { items: HeroCrumb[]; className?: string }) {
    return (
        <nav aria-label="Breadcrumb" className={className}>
            <ol className="flex flex-wrap items-center gap-x-2 text-xs font-medium">
                {items.map((item, i) => {
                    const last = i === items.length - 1;
                    return (
                        <li key={`${item.label}-${i}`} className="flex items-center gap-2 min-w-0">
                            {item.href && !last ? (
                                <Link href={item.href} className="-my-3.5 py-3.5 hover:text-primary transition-colors">
                                    {item.label}
                                </Link>
                            ) : (
                                <span className="text-primary line-clamp-1" aria-current={last ? "page" : undefined}>
                                    {item.label}
                                </span>
                            )}
                            {!last && <ChevronRight aria-hidden="true" className="w-3 h-3 shrink-0" />}
                        </li>
                    );
                })}
            </ol>
        </nav>
    );
}

const BADGE_TONES = {
    /** Yellow outline pill: the section name. */
    outline: "gap-2 px-3 py-1.5 bg-primary/10 border border-primary/20 text-primary uppercase tracking-widest",
    /** Translucent white pill: a detail such as the age group. */
    glass: "gap-1 px-3 py-1.5 bg-white/10 text-white",
    /** Solid yellow pill. */
    solid: "gap-1 px-3 py-1.5 bg-primary text-slate-900 uppercase tracking-widest",
} as const;

export function HeroBadge({
    tone,
    icon: Icon,
    iconClassName = "",
    className = "",
    children,
}: {
    tone: keyof typeof BADGE_TONES;
    icon?: LucideIcon;
    iconClassName?: string;
    className?: string;
    children: ReactNode;
}) {
    return (
        <span className={`inline-flex items-center rounded-full text-xs font-bold w-fit ${BADGE_TONES[tone]} ${className}`}>
            {Icon && <Icon aria-hidden="true" className={`w-3.5 h-3.5 ${iconClassName}`} />}
            {children}
        </span>
    );
}
