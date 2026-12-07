/**
 * Turns stored rich text into clean plain text for excerpts, cards and meta
 * descriptions. Display-only: the stored value is never changed.
 *
 * Most fields hold HTML (see lib/rich-text.ts), but some posts migrated from
 * Sanity keep raw markdown in their excerpt ("# Title", "**bold**"). Both are
 * reduced to the words a reader should see. Pure, so it runs on the server
 * and in client components.
 */

const ENTITIES: Record<string, string> = {
    amp: "&",
    lt: "<",
    gt: ">",
    quot: '"',
    apos: "'",
    nbsp: " ",
    ndash: "–",
    mdash: "—",
    hellip: "…",
    laquo: "«",
    raquo: "»",
    ldquo: "“",
    rdquo: "”",
    lsquo: "‘",
    rsquo: "’",
};

function decodeEntities(text: string): string {
    return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, code: string) => {
        if (code[0] === "#") {
            const n = code[1] === "x" || code[1] === "X" ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
            return Number.isFinite(n) && n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : match;
        }
        return ENTITIES[code.toLowerCase()] ?? match;
    });
}

/** HTML to text, keeping paragraph breaks as blank lines. */
function stripHtml(input: string): string {
    return input
        .replace(/<(script|style)[\s\S]*?<\/\1>/gi, "")
        .replace(/<br\s*\/?>/gi, "\n")
        .replace(/<\/(p|h[1-6]|li|blockquote|div|ul|ol)>/gi, "\n\n")
        .replace(/<[^>]*>/g, "");
}

/** Markdown markers inside one line or paragraph (emphasis, links, code). */
function stripInlineMarkdown(text: string): string {
    return text
        .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1") // images: keep the alt text
        .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1") // links: keep the label
        .replace(/(\*\*|__)(?=\S)([\s\S]*?\S)\1/g, "$2") // **bold**, __bold__
        .replace(/(^|[^\w*])\*(?=\S)([^*\n]*?\S)\*(?!\w)/g, "$1$2") // *italic*
        .replace(/`([^`\n]+)`/g, "$1") // `code`
        .replace(/\*\*/g, ""); // stray bold markers left unclosed
}

/** Markdown markers at the start of a line (headings, quotes, bullets, rules). */
function stripLineMarkdown(line: string): string {
    if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(line)) return ""; // --- rule
    return line
        .replace(/^\s{0,3}#{1,6}\s+/, "") // # Heading
        .replace(/\s+#+\s*$/, "") // closing hashes: "## Heading ##"
        .replace(/^\s*>\s?/, "") // > quote
        .replace(/^\s*[-*+•]\s+/, ""); // - bullet
}

// Zero-width characters some posts carry inside words ("ING​​LA").
const ZERO_WIDTH = /[​-‍⁠﻿]/g;

function normalize(input: string): string {
    return decodeEntities(stripHtml(input)).replace(ZERO_WIDTH, "").replace(/\r\n?/g, "\n");
}

/** Stored HTML or markdown as one line of plain text. */
export function toPlainText(input: string | null | undefined): string {
    if (!input) return "";
    const lines = normalize(input).split("\n").map(stripLineMarkdown);
    return stripInlineMarkdown(lines.join("\n")).replace(/\s+/g, " ").trim();
}

/** Cuts text to at most `max` characters on a word boundary, adding "…". */
export function truncateWords(text: string, max: number): string {
    if (text.length <= max) return text;
    const cut = text.slice(0, max);
    const space = cut.lastIndexOf(" ");
    const head = space > max * 0.6 ? cut.slice(0, space) : cut;
    return head.replace(/[\s,;:–—-]+$/, "") + "…";
}

/** Plain text, truncated: for excerpts on cards and meta descriptions. */
export function excerptFrom(input: string | null | undefined, max = 160): string {
    return truncateWords(toPlainText(input), max);
}

/**
 * Meta description built from a page's own text: joins the sources in order
 * (skipping empty or repeated ones) until there are about 120 characters, then
 * cuts to 160. Pass an editor-written SEO description on its own, not through
 * this, so it is used exactly as typed.
 */
export function metaDescription(...sources: (string | null | undefined)[]): string | undefined {
    let text = "";
    for (const source of sources) {
        const plain = toPlainText(source);
        if (!plain || text.includes(plain)) continue;
        text = text ? `${text.replace(/[.!?…]?$/, ".")} ${plain}` : plain;
        if (text.length >= 120) break;
    }
    return text ? truncateWords(text, 160) : undefined;
}

export interface TextBlock {
    kind: "heading" | "paragraph";
    text: string;
}

/**
 * Stored text split into its paragraphs, with markdown headings ("# …") kept
 * as headings. Used to show a post's excerpt as readable paragraphs when the
 * post has no body text of its own.
 */
export function toTextBlocks(input: string | null | undefined): TextBlock[] {
    if (!input) return [];
    const blocks: TextBlock[] = [];
    for (const chunk of normalize(input).split(/\n\s*\n/)) {
        const lines = chunk.split("\n").filter((line) => line.trim());
        if (lines.length === 0) continue;
        // A heading line followed directly by text on the next line splits off.
        let rest = lines;
        if (/^\s{0,3}#{1,6}\s+/.test(lines[0])) {
            const heading = stripInlineMarkdown(stripLineMarkdown(lines[0])).replace(/\s+/g, " ").trim();
            if (heading) blocks.push({ kind: "heading", text: heading });
            rest = lines.slice(1);
        }
        const text = stripInlineMarkdown(rest.map(stripLineMarkdown).join("\n")).replace(/\s+/g, " ").trim();
        if (text) blocks.push({ kind: "paragraph", text });
    }
    return blocks;
}
