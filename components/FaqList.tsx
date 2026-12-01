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
                    <div key={faq.id} className="bg-background-light border border-slate-100 rounded-xl overflow-hidden">
                        <h3>
                            <button
                                type="button"
                                aria-expanded={isOpen}
                                aria-controls={panelId}
                                id={triggerId}
                                className="w-full min-h-14 px-6 py-4 flex justify-between items-center text-left hover:bg-slate-50 transition-colors gap-4"
                                onClick={() => setOpenId(isOpen ? null : faq.id)}
                            >
                                <span className="font-semibold text-slate-900 text-sm md:text-base">{faq.question}</span>
                                <ChevronDown
                                    aria-hidden="true"
                                    className={`w-5 h-5 text-primary shrink-0 transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
                                />
                            </button>
                        </h3>
                        <div
                            id={panelId}
                            role="region"
                            aria-labelledby={triggerId}
                            hidden={!isOpen}
                            className="px-6 pb-5 pt-1 text-slate-600 text-sm md:text-base leading-relaxed border-t border-slate-100 max-w-measure"
                        >
                            {faq.answer}
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
