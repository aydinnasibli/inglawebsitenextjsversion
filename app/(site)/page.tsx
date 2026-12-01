import type { Metadata } from "next";
import HomeClient from "@/components/HomeClient";
import {
    getBentoCategoryImages,
    getFaqs,
    getHomepageBento,
    getHomepageNews,
    getTestimonials,
} from "@/lib/content";
import type { BentoItem } from "@/components/BentoBox";
import type { HomepageNews, ImageAsset } from "@/types/content";
import type { FAQItem, TestimonialItem } from "@/types/faq-testimonials";

export const revalidate = 600;

export const metadata: Metadata = {
    title: { absolute: 'Ingla School - Dünya Səviyyəsində Təhsil' },
    description: 'Beynəlxalq standartlara uyğun dil kursları, preschool, xaricdə təhsil proqramları və peşəkar təlim mərkəzi. Bakıda keyfiyyətli təhsil.',
    alternates: { canonical: '/' },
    openGraph: {
        title: 'Ingla School - Dünya Səviyyəsində Təhsil',
        description: 'Beynəlxalq standartlara uyğun dil kursları, preschool, xaricdə təhsil proqramları.',
        type: 'website',
    },
};

type CategoryImages = Awaited<ReturnType<typeof getBentoCategoryImages>>;

const imageUrl = (img: ImageAsset | null | undefined): string | undefined => img?.url || undefined;

function buildBentoFromImages(imgs: CategoryImages): BentoItem[] {
    return [
        {
            id: "b-services",
            title: "Dil Kursları & IELTS",
            description: "Başlanğıcdan C1-ə qədər intensiv dil proqramları və sınaq hazırlığı.",
            icon: "language",
            image: imgs.services?.url,
            link: "/services",
            linkLabel: "Proqramlara bax",
            size: "large",
            variant: "dark",
            order: 1,
        },
        {
            id: "b-studyabroad",
            title: "Xaricdə Təhsil",
            description: "50+ aparıcı universitetə qəbul, viza dəstəyi və tam müşayiət.",
            icon: "public",
            image: imgs.studyabroad?.url,
            link: "/studyabroad",
            linkLabel: "Ölkələrə bax",
            size: "tall",
            variant: "dark",
            order: 2,
        },
        {
            id: "b-preschool",
            title: "Preschool",
            description: "2–6 yaş uşaqlar üçün oyun əsaslı erkən inkişaf.",
            icon: "child_care",
            image: imgs.preschool?.url,
            link: "/preschool",
            linkLabel: "Ətraflı",
            size: "small",
            variant: "primary",
            order: 3,
        },
        {
            id: "b-training",
            title: "Təlim Mərkəzi",
            description: "Peşəkar sertifikat proqramları.",
            icon: "workspace_premium",
            image: imgs.training?.url,
            link: "/training-center",
            linkLabel: "Bax",
            size: "small",
            variant: "dark",
            order: 4,
        },
    ];
}

async function getBentoData(): Promise<BentoItem[]> {
    try {
        const cmsBento = await getHomepageBento();
        if (cmsBento.length > 0) {
            return cmsBento.map((item) => ({
                id: item.id,
                title: item.title,
                description: item.description ?? undefined,
                image: imageUrl(item.image),
                icon: item.icon ?? undefined,
                link: item.link ?? undefined,
                linkLabel: item.linkLabel ?? undefined,
                size: item.size as BentoItem["size"],
                variant: item.variant as BentoItem["variant"],
                order: item.order,
            }));
        }

        return buildBentoFromImages(await getBentoCategoryImages());
    } catch (error) {
        console.error('Error fetching bento data:', error);
        return [];
    }
}

async function getNewsData(): Promise<HomepageNews> {
    try {
        return await getHomepageNews();
    } catch (error) {
        console.error('Error fetching homepage news:', error);
        return { featured: null, latest: [] };
    }
}

async function getFaqData(): Promise<FAQItem[]> {
    try {
        const items = await getFaqs();
        return items
            .filter(i => i.question && i.answer)
            .map(i => ({
                id: i.id,
                question: i.question,
                answer: i.answer,
                category: i.category || "general",
            }));
    } catch (error) {
        console.error('Error fetching FAQ data:', error);
        return [];
    }
}

async function getTestimonialsData(): Promise<TestimonialItem[]> {
    try {
        const items = await getTestimonials();
        return items
            .filter(i => i.name && i.testimonial)
            .map(i => ({
                id: i.id,
                name: i.name,
                position: i.position ?? undefined,
                company: i.company ?? undefined,
                testimonial: i.testimonial,
                image: imageUrl(i.image),
                rating: i.rating || 5,
                program: i.program || "general",
                featured: i.featured || false,
            }));
    } catch (error) {
        console.error('Error fetching testimonials data:', error);
        return [];
    }
}

export default async function Home() {
    const [bentoItems, newsData, faqItems, testimonials] = await Promise.all([
        getBentoData(),
        getNewsData(),
        getFaqData(),
        getTestimonialsData(),
    ]);

    return (
        <HomeClient
            bentoItems={bentoItems}
            newsData={newsData}
            faqItems={faqItems}
            testimonials={testimonials}
        />
    );
}
