import { getFaqs } from "@/lib/content";
import type { FAQItem } from "@/types/faq-testimonials";

/**
 * The active FAQs of the given categories, in their admin order, shaped for
 * <FaqList>. An unreachable database gives an empty list, so the page still
 * renders (without its FAQ block).
 */
export async function getSectionFaqs(categories: string[]): Promise<FAQItem[]> {
    try {
        const rows = await getFaqs();
        return rows
            .filter((row) => categories.includes(row.category) && row.question && row.answer)
            .map((row) => ({ id: row.id, question: row.question, answer: row.answer, category: row.category }));
    } catch (error) {
        console.error("Error fetching FAQs:", error);
        return [];
    }
}
