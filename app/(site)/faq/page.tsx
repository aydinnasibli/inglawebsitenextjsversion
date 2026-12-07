import type { Metadata } from 'next'
import PageHeader from '@/components/PageHeader'
import FaqList from '@/components/FaqList'
import ContactCta from '@/components/ContactCta'
import { getFaqs } from '@/lib/content'
import { JsonLd, breadcrumbSchema, faqSchema } from '@/lib/structured-data'
import type { FAQItem } from '@/types/faq-testimonials'
import { openGraph } from '@/lib/seo'

export const revalidate = 600

const TITLE = 'Tez-tez Verilən Suallar'
const DESCRIPTION = 'Ən çox soruşulan suallara burada cavab tapacaqsınız.'

export const metadata: Metadata = {
    title: TITLE,
    description: DESCRIPTION,
    alternates: { canonical: '/faq' },
    openGraph: openGraph({
        path: '/faq',
        title: `${TITLE} | Ingla School`,
        description: DESCRIPTION,
    }),
}

/** The admin's FAQ categories (lib/admin/collections.ts), in page order. */
const GROUPS = [
    { key: 'general', label: 'Ümumi' },
    { key: 'admissions', label: 'Qəbul' },
    { key: 'programs', label: 'Proqramlar' },
    { key: 'study-abroad', label: 'Xaricdə təhsil' },
    { key: 'preschool', label: 'Məktəbəqədər təhsil' },
] as const

const KNOWN = new Set<string>(GROUPS.map((g) => g.key))

async function getFaqGroups() {
    try {
        const faqs = await getFaqs()
        const items: FAQItem[] = faqs
            .filter((f) => f.question && f.answer)
            .map((f) => ({
                id: f.id,
                question: f.question,
                answer: f.answer,
                // A category the admin no longer offers still shows, under "Ümumi".
                category: KNOWN.has(f.category) ? f.category : 'general',
            }))
        return GROUPS.map((group) => ({
            ...group,
            items: items.filter((item) => item.category === group.key),
        })).filter((group) => group.items.length > 0)
    } catch (e) {
        console.error('Failed to fetch FAQs:', e)
        throw e
    }
}

export default async function FaqPage() {
    const groups = await getFaqGroups()
    const allItems = groups.flatMap((group) => group.items)

    return (
        <div className="flex-1 bg-background-light text-slate-900">
            <JsonLd
                data={[
                    ...(allItems.length > 0 ? [faqSchema(allItems)] : []),
                    breadcrumbSchema([{ name: 'Ana Səhifə', path: '/' }, { name: TITLE }]),
                ]}
            />

            <PageHeader
                breadcrumbs={[{ label: 'Ana Səhifə', href: '/' }, { label: TITLE }]}
                title={TITLE}
                description={DESCRIPTION}
            />

            <div className="container-page py-14 md:py-20">
                {groups.length > 1 ? (
                    <div className="flex flex-col gap-12 lg:gap-16">
                        {groups.map((group) => (
                            // Wide screens: the group name on the left, its
                            // questions in a reading-width column on the right.
                            <section
                                key={group.key}
                                aria-labelledby={`faq-group-${group.key}`}
                                className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,var(--container-measure))] xl:gap-16"
                            >
                                <h2
                                    id={`faq-group-${group.key}`}
                                    className="text-2xl md:text-3xl font-black tracking-tight text-slate-900 xl:sticky xl:top-28 xl:self-start"
                                >
                                    {group.label}
                                </h2>
                                <FaqList items={group.items} idPrefix={`faq-${group.key}`} />
                            </section>
                        ))}
                    </div>
                ) : groups.length === 1 ? (
                    // One group: its name beside the questions only left an empty
                    // column, so the questions sit in one centred reading column.
                    <section aria-labelledby={`faq-group-${groups[0].key}`} className="max-w-measure mx-auto">
                        <h2 id={`faq-group-${groups[0].key}`} className="sr-only">{groups[0].label}</h2>
                        <FaqList items={groups[0].items} idPrefix={`faq-${groups[0].key}`} />
                    </section>
                ) : null}

                {/* Did not find the answer: the next step, and the whole page when there are no questions yet. */}
                <ContactCta className={`${groups.length > 0 ? "mt-16 md:mt-20" : ""} ${groups.length === 1 ? "max-w-measure mx-auto" : ""}`} />
            </div>
        </div>
    )
}
