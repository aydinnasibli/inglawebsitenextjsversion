import FaqList from "@/components/FaqList";
import { JsonLd, faqSchema } from "@/lib/structured-data";
import type { FAQItem } from "@/types/faq-testimonials";

/**
 * The FAQ block of a section index page (services, preschool), with its
 * FAQPage structured data. Renders nothing when the section has no FAQs.
 */
export default function ProgramFaq({ items, idPrefix }: { items: FAQItem[]; idPrefix: string }) {
    if (items.length === 0) return null;
    return (
        <section aria-labelledby={`${idPrefix}-heading`} className="bg-white py-16 md:py-20">
            <JsonLd data={faqSchema(items)} />
            <div className="container-page grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12 items-start">
                <h2 id={`${idPrefix}-heading`} className="text-section-title font-black text-slate-900 text-balance">
                    Tez-tez Verilən Suallar
                </h2>
                <div className="lg:col-span-2 min-w-0">
                    <FaqList items={items} idPrefix={idPrefix} />
                </div>
            </div>
        </section>
    );
}
