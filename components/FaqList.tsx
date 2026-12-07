"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import type { FAQItem } from "@/types/faq-testimonials";

/**
 * The FAQ accordion: one answer open at a time. Used on the homepage, the
 * /faq page and the FAQ block of each section (services, study abroad,
 * preschool), so all of them look and behave the same.
 */
export default function FaqList({ items, idPrefix = "faq" }: { items: FAQItem[]; idPrefix?: string }) {
    const [openId, setOpenId] = useState<string | null>(null);

    return (
        <div className="flex flex-col gap-3">
            {items.map((faq) => {
                const isOpen = openId === faq.id;
                const triggerId = `${idPrefix}-trigger-${faq.id}`;
                const panelId = `${idPrefix}-panel-${faq.id}`;
                return (
                    <div
                        key={faq.id}
                        // Open and hovered items lift with a neutral border: a half-yellow
                        // border read as a faint wash. Yellow stays a solid accent (the
                        // chevron circle); keyboard focus uses the site-wide dark outline.
                        className={`group rounded-xl border transition-[border-color,box-shadow,background-color,transform] duration-300 ease-out ${isOpen
                            ? "border-slate-200 bg-white shadow-lg shadow-slate-900/5"
                            : "border-slate-100 bg-background-light hover:-translate-y-0.5 hover:border-slate-200 hover:bg-white hover:shadow-md hover:shadow-slate-900/5"
                            }`}
                    >
                        <h3>
                            <button
                                type="button"
                                aria-expanded={isOpen}
                                aria-controls={panelId}
                                id={triggerId}
                                className="w-full min-h-14 px-6 py-4 flex justify-between items-center text-left gap-4 rounded-xl"
                                onClick={() => setOpenId(isOpen ? null : faq.id)}
                            >
                                <span className="font-semibold text-slate-900 text-sm md:text-base">{faq.question}</span>
                                {/* The chevron sits in a circle that fills yellow on hover and when open */}
                                <span
                                    aria-hidden="true"
                                    className={`flex size-8 shrink-0 items-center justify-center rounded-full transition-colors duration-300 ${isOpen ? "bg-primary text-slate-900" : "bg-primary/10 text-slate-700 group-hover:bg-primary group-hover:text-slate-900"}`}
                                >
                                    <ChevronDown className={`w-4 h-4 transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`} />
                                </span>
                            </button>
                        </h3>
                        {/* Slides open: the grid row animates from 0fr to 1fr. inert keeps a
                            closed answer out of the tab order and away from screen readers. */}
                        <div
                            id={panelId}
                            role="region"
                            aria-labelledby={triggerId}
                            inert={!isOpen}
                            className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
                        >
                            <div className="overflow-hidden">
                                <div className="mx-6 border-t border-slate-100 pb-5 pt-4 text-slate-600 text-sm md:text-base leading-relaxed max-w-measure">
                                    {faq.answer}
                                </div>
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
