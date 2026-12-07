import { SITE_URL } from "@/lib/seo";

export { SITE_URL };
export const ORGANIZATION_ID = `${SITE_URL}/#organization`;

/** A JSON-LD node. Kept structural rather than pulling in a schema.org type package. */
export type JsonLdNode = Record<string, unknown>;

/**
 * Renders a JSON-LD block.
 *
 * The payload embeds CMS-authored text, and JSON.stringify does not escape "<",
 * so a title containing "</script>" would otherwise break out of the tag.
 * Escaping the three HTML-significant characters keeps the JSON valid and inert.
 */
function serialize(data: JsonLdNode | JsonLdNode[]): string {
    return JSON.stringify(data)
        .replace(/</g, "\\u003c")
        .replace(/>/g, "\\u003e")
        .replace(/&/g, "\\u0026");
}

export function JsonLd({ data }: { data: JsonLdNode | JsonLdNode[] }) {
    return (
        <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: serialize(data) }}
        />
    );
}

export interface Crumb {
    name: string;
    /** Root-relative path, e.g. "/blog". Omit on the current (last) crumb. */
    path?: string;
}

export function breadcrumbSchema(crumbs: Crumb[]): JsonLdNode {
    return {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: crumbs.map((crumb, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: crumb.name,
            ...(crumb.path ? { item: `${SITE_URL}${crumb.path}` } : {}),
        })),
    };
}

interface ArticleInput {
    type: "BlogPosting" | "NewsArticle";
    headline: string;
    description?: string;
    /** Root-relative path of the article. */
    path: string;
    imageUrl?: string;
    publishedAt: string;
    updatedAt?: string;
    authorName?: string;
}

export function articleSchema({
    type, headline, description, path, imageUrl, publishedAt, updatedAt, authorName,
}: ArticleInput): JsonLdNode {
    return {
        "@context": "https://schema.org",
        "@type": type,
        headline,
        ...(description ? { description } : {}),
        ...(imageUrl ? { image: [imageUrl] } : {}),
        datePublished: publishedAt,
        dateModified: updatedAt || publishedAt,
        mainEntityOfPage: { "@type": "WebPage", "@id": `${SITE_URL}${path}` },
        author: authorName
            ? { "@type": "Person", name: authorName }
            : { "@id": ORGANIZATION_ID },
        publisher: { "@id": ORGANIZATION_ID },
    };
}

export function faqSchema(items: { question: string; answer: string }[]): JsonLdNode {
    return {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: items.map(({ question, answer }) => ({
            "@type": "Question",
            name: question,
            acceptedAnswer: { "@type": "Answer", text: answer },
        })),
    };
}
