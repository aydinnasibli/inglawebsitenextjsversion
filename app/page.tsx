import type { Metadata } from "next";
import type { SanityImageSource } from "@sanity/image-url";
import HomeClient from "@/components/HomeClient";
import { client } from "@/sanity/lib/client";
import { urlFor } from "@/sanity/lib/image";
import {
    HOMEPAGE_BENTO_QUERY,
    BENTO_CATEGORY_IMAGES_QUERY,
    HOMEPAGE_NEWS_QUERY,
    FAQ_QUERY,
    TESTIMONIALS_QUERY,
} from "@/sanity/lib/queries";
import type { BentoItem } from "@/components/BentoBox";
import type { HomepageNewsData } from "@/types/news";
import type {
    FAQItem,
    SanityFAQItem,
    SanityTestimonialItem,
    TestimonialItem,
} from "@/types/faq-testimonials";

export const revalidate = 600;

const CACHE_OPTIONS = { cache: 'force-cache', next: { revalidate } } as const;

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

/** The bento query returns raw Sanity image refs; the client component only ever sees URLs. */
type SanityBentoItem = Omit<BentoItem, "image"> & { image?: SanityImageSource | null };

type CategoryImage = { img?: SanityImageSource | null } | null;

type CategoryImages = {
    services?: CategoryImage;
    studyabroad?: CategoryImage;
    preschool?: CategoryImage;
    training?: CategoryImage;
};

function resolveImg(ref: SanityImageSource | null | undefined, width: number, height: number): string | undefined {
    if (!ref) return undefined;
    try {
        return urlFor(ref).width(width).height(height).quality(85).url();
    } catch {
        return undefined;
    }
}

function buildBentoFromImages(imgs: CategoryImages): BentoItem[] {
    return [
        {
            _id: "b-services",
            title: "Dil Kursları & IELTS",
            description: "Başlanğıcdan C1-ə qədər intensiv dil proqramları və sınaq hazırlığı.",
            icon: "language",
            image: resolveImg(imgs.services?.img, 900, 700),
            link: "/services",
            linkLabel: "Proqramlara bax",
            size: "large",
            variant: "dark",
            order: 1,
        },
        {
            _id: "b-studyabroad",
            title: "Xaricdə Təhsil",
            description: "50+ aparıcı universitetə qəbul, viza dəstəyi və tam müşayiət.",
            icon: "public",
            image: resolveImg(imgs.studyabroad?.img, 900, 700),
            link: "/studyabroad",
            linkLabel: "Ölkələrə bax",
            size: "tall",
            variant: "dark",
            order: 2,
        },
        {
            _id: "b-preschool",
            title: "Preschool",
            description: "2–6 yaş uşaqlar üçün oyun əsaslı erkən inkişaf.",
            icon: "child_care",
            image: resolveImg(imgs.preschool?.img, 900, 700),
            link: "/preschool",
            linkLabel: "Ətraflı",
            size: "small",
            variant: "primary",
            order: 3,
        },
        {
            _id: "b-training",
            title: "Təlim Mərkəzi",
            description: "Peşəkar sertifikat proqramları.",
            icon: "workspace_premium",
            image: resolveImg(imgs.training?.img, 900, 700),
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
        const cmsBento = await client.fetch<SanityBentoItem[]>(HOMEPAGE_BENTO_QUERY, {}, CACHE_OPTIONS);
        if (Array.isArray(cmsBento) && cmsBento.length > 0) {
            return cmsBento.map(({ image, ...item }) => ({ ...item, image: resolveImg(image, 900, 900) }));
        }

        const imgs = await client.fetch<CategoryImages>(BENTO_CATEGORY_IMAGES_QUERY, {}, CACHE_OPTIONS);
        return buildBentoFromImages(imgs ?? {});
    } catch (error) {
        console.error('Error fetching bento data:', error);
        return [];
    }
}

async function getNewsData(): Promise<HomepageNewsData> {
    try {
        const data = await client.fetch<HomepageNewsData>(HOMEPAGE_NEWS_QUERY, {}, CACHE_OPTIONS);
        return data ?? { featured: null, latest: [] };
    } catch (error) {
        console.error('Error fetching homepage news:', error);
        return { featured: null, latest: [] };
    }
}

async function getFaqData(): Promise<FAQItem[]> {
    try {
        const items = await client.fetch<SanityFAQItem[]>(FAQ_QUERY, {}, CACHE_OPTIONS);
        return (items ?? [])
            .filter(i => i?._id && i.question && i.answer)
            .map(i => ({
                id: i._id,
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
        const items = await client.fetch<SanityTestimonialItem[]>(TESTIMONIALS_QUERY, {}, CACHE_OPTIONS);
        return (items ?? [])
            .filter(i => i?._id && i.name && i.testimonial)
            .map(i => ({
                id: i._id,
                name: i.name,
                position: i.position,
                company: i.company,
                testimonial: i.testimonial,
                image: i.image ? urlFor(i.image).width(96).height(96).quality(85).url() : undefined,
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
