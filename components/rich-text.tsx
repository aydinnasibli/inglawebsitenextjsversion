import { cn } from "@/lib/utils";

/**
 * Body images load lazily: they sit under the page's own header and hero
 * image, so they are never what the visitor sees first. The sanitizer strips
 * any `loading` attribute, so every stored <img> gets one here.
 */
function withLazyImages(html: string): string {
    return html.replace(/<img(?=[\s/>])(?![^>]*\sloading=)/gi, '<img loading="lazy" decoding="async"');
}

/**
 * Renders a CMS rich text field.
 *
 * The HTML is trusted because it can only reach the database through
 * sanitizeRichText() in lib/rich-text.ts (admin saves and the Sanity migration
 * both call it). Styling lives in the `.rich-text` rules in app/globals.css.
 *
 * Body headings start at <h2>: the page title is the document's only <h1>.
 */
export function RichText({ html, className }: { html?: string | null; className?: string }) {
    if (!html) return null;
    return <div className={cn("rich-text", className)} dangerouslySetInnerHTML={{ __html: withLazyImages(html) }} />;
}
