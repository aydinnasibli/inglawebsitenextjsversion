import { createElement } from "react";
import Image from "next/image";
import Link from "next/link";
import {
    ArrowRight, Award, Baby, BadgeCheck, BookOpen, CalendarDays, Globe,
    GraduationCap, Headphones, Languages, Plane, Sparkles, Star, Users,
    type LucideIcon,
} from 'lucide-react';
import type { BentoIconName } from "@/lib/bento-icons";

// Keyed by the values in lib/bento-icons.ts, which the admin's icon dropdown offers.
const ICONS: Record<BentoIconName, LucideIcon> = {
    language: Languages,
    public: Globe,
    child_care: Baby,
    workspace_premium: Award,
    school: GraduationCap,
    groups: Users,
    star: Star,
    menu_book: BookOpen,
    flight_takeoff: Plane,
    verified: BadgeCheck,
    support_agent: Headphones,
    event: CalendarDays,
};

// Documents created before the icon dropdown existed may hold any Material Symbol
// name, so unknown values fall back rather than rendering nothing.
function renderIcon(name: string, className: string) {
    const icon: LucideIcon = ICONS[name as BentoIconName] ?? Sparkles;
    return createElement(icon, { className, "aria-hidden": true });
}

export interface BentoItem {
    id: string;
    title: string;
    description?: string;
    /** Fully resolved image URL. */
    image?: string;
    icon?: string;
    link?: string;
    linkLabel?: string;
    size: "large" | "wide" | "tall" | "small";
    variant?: "primary" | "dark" | "light" | "image";
    order: number;
}

interface BentoBoxProps {
    items: BentoItem[];
}

function sizeClass(size: BentoItem["size"]): string {
    switch (size) {
        case "large": return "col-span-2 row-span-2";
        case "wide":  return "col-span-2 row-span-1";
        case "tall":  return "col-span-1 row-span-2";
        default:      return "col-span-1 row-span-1";
    }
}

// Base background when no image (or image overlay colour)
function baseBg(variant: BentoItem["variant"], hasImage: boolean): string {
    if (hasImage) return "bg-slate-900"; // image cards always dark base
    switch (variant) {
        case "primary": return "bg-primary";
        case "dark":    return "bg-slate-900";
        default:        return "bg-white border border-slate-100";
    }
}

function textColor(variant: BentoItem["variant"], hasImage: boolean): string {
    if (hasImage) return "text-white";
    switch (variant) {
        case "primary": return "text-slate-900";
        case "dark":    return "text-white";
        default:        return "text-slate-900";
    }
}

function descColor(variant: BentoItem["variant"], hasImage: boolean): string {
    if (hasImage) return "text-slate-300";
    switch (variant) {
        case "primary": return "text-slate-800";
        case "dark":    return "text-slate-300";
        default:        return "text-slate-600";
    }
}

function iconColor(variant: BentoItem["variant"], hasImage: boolean): string {
    if (hasImage || variant === "dark") return "text-primary";
    if (variant === "primary") return "text-slate-900/60";
    return "text-primary";
}

function ctaColor(variant: BentoItem["variant"], hasImage: boolean): string {
    if (hasImage || variant === "dark") return "text-primary";
    if (variant === "primary") return "text-slate-900";
    return "text-primary";
}

interface CardProps {
    item: BentoItem;
}

function CardContent({ item }: CardProps) {
    const imageUrl = item.image;
    const hasImage = !!imageUrl;

    return (
        <div
            className={`relative w-full h-full rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 group p-6 flex flex-col justify-between ${baseBg(item.variant, hasImage)}`}
        >
            {/* Background image — shown for ALL cards that have an image */}
            {imageUrl && (
                <>
                    <Image
                        src={imageUrl}
                        alt={item.title}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        className="object-cover opacity-40 group-hover:opacity-50 group-hover:scale-105 transition-all duration-500"
                    />
                    {/* Overlay for readability. Several photos are promo posters with their own
                        printed text, so the top is darkened too and that text recedes behind
                        the card's icon and title instead of competing with them. */}
                    <div className="absolute inset-0 bg-linear-to-t from-slate-950/90 via-slate-950/55 to-slate-950/45" />
                </>
            )}

            <div className={`relative z-10 flex flex-col h-full ${textColor(item.variant, hasImage)}`}>
                {/* Icon at top */}
                {item.icon && (hasImage ? (
                    // On a photo the icon sits on a dark glass tile, so it reads over any image.
                    <span className="mb-auto inline-flex size-12 items-center justify-center self-start rounded-xl bg-slate-950/50 ring-1 ring-white/10 backdrop-blur-sm">
                        {renderIcon(item.icon, `w-6 h-6 ${iconColor(item.variant, hasImage)}`)}
                    </span>
                ) : renderIcon(item.icon, `w-9 h-9 mb-auto ${iconColor(item.variant, hasImage)}`))}

                {/* Content at bottom */}
                <div className="flex flex-col gap-2 mt-auto">
                    <h3
                        className={`font-bold leading-tight ${
                            item.size === "large" ? "text-2xl md:text-3xl"
                            : item.size === "wide" ? "text-xl md:text-2xl"
                            : "text-lg"
                        }`}
                    >
                        {item.title}
                    </h3>

                    {item.description && (
                        <p
                            className={`text-sm leading-relaxed ${
                                item.size === "small" ? "line-clamp-2" : "line-clamp-3"
                            } ${descColor(item.variant, hasImage)}`}
                        >
                            {item.description}
                        </p>
                    )}

                    {item.link && item.linkLabel && (
                        <span
                            className={`mt-1 inline-flex items-center gap-1 text-sm font-bold group-hover:gap-2 transition-all ${ctaColor(item.variant, hasImage)}`}
                        >
                            {item.linkLabel}
                            <ArrowRight className="w-4 h-4" />
                        </span>
                    )}
                </div>
            </div>
        </div>
    );
}

export default function BentoBox({ items }: BentoBoxProps) {
    if (!items || items.length === 0) return null;

    return (
        <div className="grid grid-cols-2 md:grid-cols-4 auto-rows-[260px] grid-flow-dense gap-4">
            {items.map((item) => {
                const cls = sizeClass(item.size);

                return item.link ? (
                    <Link key={item.id} href={item.link} className={`block ${cls}`}>
                        <CardContent item={item} />
                    </Link>
                ) : (
                    <div key={item.id} className={cls}>
                        <CardContent item={item} />
                    </div>
                );
            })}
        </div>
    );
}
