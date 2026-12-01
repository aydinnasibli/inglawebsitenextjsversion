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
                    {kicker && <p className="text-primary font-bold text-xs uppercase tracking-widest">{kicker}</p>}
                    <h2 className="font-black text-slate-900">{title}</h2>
                </div>
                {facts.length > 0 && (
                    <dl className="px-6 py-5 flex flex-col gap-4">
                        {facts.map(({ Icon, label, value }) => (
                            <div key={label} className="flex gap-3">
                                <Icon aria-hidden="true" className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                                <div className="min-w-0">
                                    <dt className="text-xs font-bold text-slate-500 uppercase tracking-wide">{label}</dt>
                                    <dd className="text-sm font-semibold text-slate-800">{value}</dd>
                                </div>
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
                        <div key={label} className="flex items-start gap-4">
                            <div className="size-10 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
                                <Icon aria-hidden="true" className="w-5 h-5" />
                            </div>
                            <div className="min-w-0">
                                <dt className="text-xs text-slate-500 uppercase font-bold tracking-wider mb-1">{label}</dt>
                                <dd className="font-medium text-slate-900">{value}</dd>
                            </div>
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
