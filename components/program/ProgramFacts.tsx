import { ArrowRight, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

export interface ProgramFact {
    Icon: LucideIcon;
    label: string;
    value: string;
}

/**
 * The details card at the top of a programme page's sidebar: the key facts
 * (duration, price, schedule, ...) and the register button. On large screens
 * the sidebar keeps it in view while the page scrolls (see ProgramLayout).
 *
 * - "default": services and preschool.
 * - "compact": training center, with a small kicker above the title.
 */
export function ProgramDetailsCard({
    title,
    kicker,
    facts,
    variant = "default",
    children,
}: {
    title: string;
    kicker?: string;
    facts: ProgramFact[];
    variant?: "default" | "compact";
    /** The actions under the facts (the register button). */
    children?: ReactNode;
}) {
    if (variant === "compact") {
        return (
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100">
                    {kicker && <p className="eyebrow">{kicker}</p>}
                    <h2 className="font-black text-slate-900">{title}</h2>
                </div>
                {facts.length > 0 && (
                    <dl className="px-6 py-5 flex flex-col gap-4">
                        {facts.map(({ Icon, label, value }) => (
                            // A <dl> group may hold only <dt> and <dd>, so the icon sits
                            // inside the <dt>, placed in the left gutter.
                            <div key={label} className="relative pl-7 min-w-0">
                                <dt className="text-xs font-bold text-slate-500 uppercase tracking-wide">
                                    <Icon aria-hidden="true" className="absolute left-0 top-0.5 w-4 h-4 text-primary" />
                                    {label}
                                </dt>
                                <dd className="text-sm font-semibold text-slate-800">{value}</dd>
                            </div>
                        ))}
                    </dl>
                )}
                {children && <div className="px-6 pb-6">{children}</div>}
            </div>
        );
    }

    return (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <h2 className="text-xl font-bold mb-6">{title}</h2>
            {facts.length > 0 && (
                <dl className="space-y-4 mb-8">
                    {facts.map(({ Icon, label, value }) => (
                        // A <dl> group may hold only <dt> and <dd>, so the icon sits
                        // inside the <dt>, placed in the left gutter.
                        <div key={label} className="relative pl-14 min-h-10 min-w-0">
                            <dt className="text-xs text-slate-500 uppercase font-bold tracking-wider mb-1">
                                <span aria-hidden="true" className="absolute left-0 top-0 size-10 rounded-full bg-primary/10 flex items-center justify-center text-slate-900">
                                    <Icon className="w-5 h-5" />
                                </span>
                                {label}
                            </dt>
                            <dd className="font-medium text-slate-900">{value}</dd>
                        </div>
                    ))}
                </dl>
            )}
            {children}
        </div>
    );
}

/**
 * The register button that opens the registration form. Each page keeps the
 * text colour it always had (`textClassName`).
 */
export function RegisterButton({
    onClick,
    label = "Qeydiyyatdan Keç",
    size = "lg",
    textClassName = "text-slate-900",
    className = "",
}: {
    onClick: () => void;
    label?: string;
    /** "lg": services and preschool; "md": training center. */
    size?: "lg" | "md";
    textClassName?: string;
    className?: string;
}) {
    const sizeClass =
        size === "lg"
            ? "text-lg shadow-lg shadow-primary/20 hover:brightness-105"
            : "text-sm hover:brightness-105 hover:-translate-y-0.5";
    return (
        <button
            type="button"
            onClick={onClick}
            aria-haspopup="dialog"
            className={`w-full min-h-14 py-4 bg-primary rounded-xl font-bold transition-all flex justify-center items-center gap-2 cursor-pointer ${sizeClass} ${textClassName} ${className}`}
        >
            {label}
            <ArrowRight aria-hidden="true" className={size === "lg" ? "w-5 h-5" : "w-4 h-4"} />
        </button>
    );
}
