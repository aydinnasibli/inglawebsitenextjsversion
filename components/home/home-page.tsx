import FairsSection from "@/components/FairsSection";
import { toCountryCard, type CountryCardData } from "@/components/studyabroad/CountryCard";
import HomeHero from "@/components/home/HomeHero";
import { CtaBand, DestinationsSection, FaqSection, ProgramsSection, TestimonialsSection } from "@/components/home/HomeSections";
import { FALLBACK_BENTO, FALLBACK_FAQ } from "@/components/home/fallback-content";
import {
    getBentoCategoryImages,
    getCountries,
    getFairs,
    getFaqs,
    getHomepageBento,
    getHomepageNews,
    getPosts,
    HOMEPAGE_NEWS_COUNT,
    getTestimonials,
} from "@/lib/content";
import { JsonLd, faqSchema } from "@/lib/structured-data";
import type { BentoItem } from "@/components/BentoBox";
import type { FairListItem, HomepageNews, ImageAsset, NewsListItem } from "@/types/content";
import type { HeadlineBase } from "@/components/FeaturedNewsHero";
import { toPlainText } from "@/lib/plain-text";
import type { FAQItem, TestimonialItem } from "@/types/faq-testimonials";

type CategoryImages = Awaited<ReturnType<typeof getBentoCategoryImages>>;

const imageUrl = (img: ImageAsset | null | undefined): string | undefined => img?.url || undefined;

/** The image field of a bento card. */
function bentoImage(img: ImageAsset | null | undefined): Pick<BentoItem, "image"> {
    const image = imageUrl(img);
    return image ? { image } : {};
}

function buildBentoFromImages(imgs: CategoryImages): BentoItem[] {
    return [
        {
            id: "b-services",
            title: "Dil Kursları & IELTS",
            description: "Başlanğıcdan C1-ə qədər intensiv dil proqramları və sınaq hazırlığı.",
            icon: "language",
            ...bentoImage(imgs.services),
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
            ...bentoImage(imgs.studyabroad),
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
            ...bentoImage(imgs.preschool),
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
            ...bentoImage(imgs.training),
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
                ...bentoImage(item.image),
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

/**
 * The hero's headlines: the news, or the latest blog posts while the news
 * section is still empty. The first published news item takes over by itself.
 */
async function getHeadlines(): Promise<{ newsData: HomepageNews; headlineBase: HeadlineBase }> {
    const empty: HomepageNews = { latest: [] };
    try {
        const news = await getHomepageNews();
        if (news.latest.length > 0) return { newsData: news, headlineBase: "/news" };

        // getPosts is already newest first by publishedAt.
        const posts = await getPosts();
        const latest: NewsListItem[] = posts.slice(0, HOMEPAGE_NEWS_COUNT).map((p) => ({
            id: p.id,
            slug: p.slug,
            title: p.title,
            mainImage: p.mainImage,
            categoryIds: [],
            categories: [],
            publishedAt: p.publishedAt,
            // Some migrated excerpts still carry markdown or HTML.
            excerpt: toPlainText(p.excerpt) || null,
            featured: false,
            seo: null,
            isActive: true,
            createdAt: p.createdAt,
            updatedAt: p.updatedAt,
        }));
        return { newsData: { latest }, headlineBase: "/blog" };
    } catch (error) {
        console.error('Error fetching homepage headlines:', error);
        return { newsData: empty, headlineBase: "/news" };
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

async function getCountryCards(): Promise<CountryCardData[]> {
    try {
        return (await getCountries()).slice(0, 4).map(toCountryCard);
    } catch (error) {
        console.error('Error fetching countries:', error);
        return [];
    }
}

async function getLatestFairs(): Promise<FairListItem[]> {
    try {
        return (await getFairs()).slice(0, 3);
    } catch (error) {
        console.error('Error fetching fairs:', error);
        return [];
    }
}

/** Everything the homepage shows, loaded from the database. */
export interface HomeData {
    bentoItems: BentoItem[];
    newsData: HomepageNews;
    /** Where the hero headlines link: /news, or /blog while there is no news. */
    headlineBase: HeadlineBase;
    faqItems: FAQItem[];
    testimonials: TestimonialItem[];
    countries: CountryCardData[];
    fairs: FairListItem[];
}

export async function loadHomeData(): Promise<HomeData> {
    const [bentoItems, { newsData, headlineBase }, faqItems, testimonials, countries, fairs] = await Promise.all([
        getBentoData(),
        getHeadlines(),
        getFaqData(),
        getTestimonialsData(),
        getCountryCards(),
        getLatestFairs(),
    ]);
    return { bentoItems, newsData, headlineBase, faqItems, testimonials, countries, fairs };
}

/** The homepage itself, given its data (app/(site)/page.tsx loads it). */
export function HomeView({ bentoItems, newsData, headlineBase, faqItems, testimonials, countries, fairs }: HomeData) {
    const hasNews = newsData.latest.length > 0;
    const displayBento = bentoItems.length > 0 ? bentoItems : FALLBACK_BENTO;
    const displayFaqs = faqItems.length > 0 ? faqItems.slice(0, 6) : FALLBACK_FAQ;

    // Server-rendered; the FAQ accordion (FaqList) is the only client island.
    // The headlines (news, else the latest blog posts) are the manşet inside the hero.
    return (
        <div className="flex-1 bg-background-light text-slate-900">
            <JsonLd data={faqSchema(displayFaqs)} />
            <HomeHero news={hasNews ? newsData : undefined} basePath={headlineBase} />
            <ProgramsSection items={displayBento} />
            <FairsSection fairs={fairs} />
            <DestinationsSection countries={countries} />
            {testimonials.length > 0 && <TestimonialsSection testimonials={testimonials} />}
            <FaqSection items={displayFaqs} />
            <CtaBand />
        </div>
    );
}
