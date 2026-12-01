import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import PageHeader from '@/components/PageHeader'
import FaqList from '@/components/FaqList'
import { getFaqs } from '@/lib/content'
import { JsonLd, breadcrumbSchema, faqSchema } from '@/lib/structured-data'
import type { FAQItem } from '@/types/faq-testimonials'

export const revalidate = 600

const TITLE = 'Tez-tez Verilən Suallar'
const DESCRIPTION = 'Ən çox soruşulan suallara burada cavab tapacaqsınız.'

export const metadata: Metadata = {
    title: TITLE,
    description: DESCRIPTION,
    alternates: { canonical: '/faq' },
    openGraph: {
        title: `${TITLE} | Ingla School`,
        description: DESCRIPTION,
        url: '/faq',
        type: 'website',
    },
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
        return []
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
                {groups.length > 0 ? (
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
                ) : (
                    // No questions yet: point to the contact page instead of an empty page.
                    <div className="max-w-measure flex flex-col items-start gap-4">
                        <h2 className="text-xl font-bold text-slate-900">Sualınız var?</h2>
                        <p className="text-slate-600 leading-relaxed">
                            Təhsil proqramlarımız barədə ətraflı məlumat üçün bizimlə əlaqə saxlayın —
                            ilkin məsləhət pulsuzdur.
                        </p>
                        <Link
                            href="/contact"
                            className="inline-flex items-center gap-2 min-h-11 bg-primary text-slate-900 font-bold px-8 py-3 rounded-lg text-sm hover:brightness-110 transition-all"
                        >
                            Bizimlə Əlaqə <ArrowRight className="w-4 h-4" aria-hidden="true" />
                        </Link>
                    </div>
                )}
            </div>
        </div>
    )
}
