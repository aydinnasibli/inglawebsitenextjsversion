import { Metadata } from 'next';
import StudyAbroadClient from '@/components/StudyAbroadClient';
import { getCountries, getFairs, getFaqs, getTestimonials } from '@/lib/content';
import { JsonLd, faqSchema } from '@/lib/structured-data';
import type { FAQItem, TestimonialItem } from '@/types/faq-testimonials';
import { openGraph } from '@/lib/seo'

export const revalidate = 600;

export const metadata: Metadata = {
    title: 'Xaricdə Təhsil',
    alternates: { canonical: '/studyabroad' },
    description: 'Dünyanın ən yaxşı universitetlərində təhsil imkanları. Xaricdə təhsil üçün peşəkar məsləhət və tam dəstək.',
    keywords: 'xaricdə təhsil, universitet, beynəlxalq təhsil, təhsil qrantları, study abroad',
    openGraph: openGraph({
        path: '/studyabroad',
        title: 'Xaricdə Təhsil | Ingla School',
        description: 'Dünyanın ən yaxşı universitetlərində təhsil imkanları',
    }),
};

async function getStudyAbroadData() {
    try {
        const [countries, fairs] = await Promise.all([getCountries(), getFairs()]);
        return { countries, fairs };
    } catch (error) {
        console.error('Error fetching study abroad data:', error);
        throw error;
    }
}

/** Active FAQs in the admin's "Xaricdə təhsil" category. */
async function getStudyAbroadFaqs(): Promise<FAQItem[]> {
    try {
        const items = await getFaqs();
        return items
            .filter((i) => i.category === 'study-abroad' && i.question && i.answer)
            .map((i) => ({ id: i.id, question: i.question, answer: i.answer, category: i.category }));
    } catch (error) {
        console.error('Error fetching study abroad FAQs:', error);
        throw error;
    }
}

/** Active reviews in the admin's "Rəylər" collection with Proqram = "Xaricdə təhsil". */
async function getStudyAbroadReviews(): Promise<TestimonialItem[]> {
    try {
        const items = await getTestimonials();
        return items
            .filter((i) => i.program === 'study-abroad' && i.name && i.testimonial)
            .map((i) => ({
                id: i.id,
                name: i.name,
                position: i.position ?? undefined,
                company: i.company ?? undefined,
                testimonial: i.testimonial,
                image: i.image?.url || undefined,
                rating: i.rating || 5,
                program: i.program,
                featured: i.featured || false,
            }));
    } catch (error) {
        console.error('Error fetching study abroad reviews:', error);
        throw error;
    }
}

export default async function StudyAbroadPage() {
    const [{ countries, fairs }, faqs, reviews] = await Promise.all([getStudyAbroadData(), getStudyAbroadFaqs(), getStudyAbroadReviews()]);

    return (
        <>
            {faqs.length > 0 && <JsonLd data={faqSchema(faqs)} />}
            <StudyAbroadClient
                initialCountriesData={countries}
                initialFairsData={fairs}
                faqs={faqs}
                reviews={reviews}
            />
        </>
    );
}
