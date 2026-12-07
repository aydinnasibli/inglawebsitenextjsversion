"use client";

import { useRef, useState } from "react";
import { Node, type Editor } from "@tiptap/core";
import { NodeViewWrapper, ReactNodeViewRenderer, type NodeViewProps } from "@tiptap/react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, GripVertical, ImagePlus, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { BLOB_HOST_SUFFIX } from "@/lib/blob-host";
import { cn } from "@/lib/utils";

import { uploadImage } from "./image-input";

/**
 * Image blocks for the rich text editor. Each block is stored as plain HTML
 * that lib/rich-text.ts keeps and the `.rich-text` styles in app/globals.css
 * lay out on the site:
 *
 *   <figure data-size="medium"><img …><figcaption>…</figcaption></figure>
 *   <figure data-gallery data-columns="3"><img …><img …><figcaption>…</figcaption></figure>
 *
 * Older bodies hold bare <img> tags; those open as full-width figures.
 */

export interface BodyImage {
    src: string;
    alt: string;
    width: number | null;
    height: number | null;
}

export type FigureSize = "full" | "medium" | "small";
const SIZES: { id: FigureSize; label: string }[] = [
    { id: "full", label: "Tam en" },
    { id: "medium", label: "Orta" },
    { id: "small", label: "Kiçik" },
];

/**
 * Uploads files one after another and returns the ones that made it; each
 * failure is shown as a toast and skipped. `onProgress` gets the count done.
 */
export async function uploadBodyImages(files: File[], folder: string, onProgress?: (done: number) => void): Promise<BodyImage[]> {
    const done: BodyImage[] = [];
    for (const [i, file] of files.entries()) {
        try {
            const image = await uploadImage(file, folder);
            done.push({ src: image.url, alt: "", width: image.width ?? null, height: image.height ?? null });
        } catch (error) {
            toast.error(`${file.name}: ${error instanceof Error ? error.message : "Yükləmə alınmadı."}`);
        }
        onProgress?.(i + 1);
    }
    return done;
}

/** Same rule as lib/rich-text.ts on the server: only our Blob store or site paths survive a save. */
function keepSrc(src: string | null): src is string {
    if (!src) return false;
    if (src.startsWith("/") && !src.startsWith("//")) return true;
    if (src.startsWith("blob:")) return false;
    try {
        const url = new URL(src);
        return url.protocol === "https:" && url.hostname.endsWith(BLOB_HOST_SUFFIX);
    } catch {
        return false;
    }
}

function readNumber(value: string | null): number | null {
    const n = value ? Number.parseInt(value, 10) : NaN;
    return Number.isFinite(n) && n > 0 ? n : null;
}

function readImage(img: Element): BodyImage | null {
    const src = img.getAttribute("src");
    if (!keepSrc(src)) return null;
    return { src, alt: img.getAttribute("alt") ?? "", width: readNumber(img.getAttribute("width")), height: readNumber(img.getAttribute("height")) };
}

function imageHTML(image: BodyImage) {
    const attrs: Record<string, string> = { src: image.src, alt: image.alt ?? "" };
    if (image.width && image.height) {
        attrs.width = String(image.width);
        attrs.height = String(image.height);
    }
    return ["img", attrs] as const;
}

/** Attributes only ever come from the parse rules' getAttrs, never from same-named HTML attributes. */
const attr = <T,>(fallback: T) => ({ default: fallback, rendered: false, parseHTML: () => undefined });

/** Moves the block at `pos` one place up or down among its siblings. */
function moveBlock(editor: Editor, pos: number | undefined, direction: -1 | 1) {
    if (pos === undefined) return;
    const { state } = editor;
    const node = state.doc.nodeAt(pos);
    if (!node) return;
    const $pos = state.doc.resolve(pos);
    const index = $pos.index();
    const sibling = $pos.parent.maybeChild(index + direction);
    if (!sibling) return;
    const tr = state.tr.delete(pos, pos + node.nodeSize);
    const target = direction === -1 ? pos - sibling.nodeSize : pos + sibling.nodeSize;
    tr.insert(target, node);
    editor.view.dispatch(tr.scrollIntoView());
}

const smallButton =
    "inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-lg px-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-200 hover:text-slate-900 disabled:pointer-events-none disabled:opacity-30 [&_svg]:size-4";
const fieldClass =
    "block min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-primary/60";

/** Drag handle, up/down and delete, shared by both blocks. */
function BlockControls({ editor, getPos, deleteNode, label }: Pick<NodeViewProps, "editor" | "getPos" | "deleteNode"> & { label: string }) {
    return (
        <div className="flex items-center gap-0.5">
            <span
                data-drag-handle
                draggable
                role="img"
                aria-label={`${label}: yerini dəyişmək üçün sürüşdürün`}
                title="Sürüşdürərək yerini dəyişin"
                className="grid min-h-11 min-w-11 cursor-grab place-items-center rounded-lg text-slate-500 hover:bg-slate-200 active:cursor-grabbing [&_svg]:size-4"
            >
                <GripVertical aria-hidden />
            </span>
            <button type="button" className={smallButton} aria-label="Yuxarı apar" title="Yuxarı apar" onClick={() => moveBlock(editor, getPos(), -1)}>
                <ArrowUp aria-hidden />
            </button>
            <button type="button" className={smallButton} aria-label="Aşağı apar" title="Aşağı apar" onClick={() => moveBlock(editor, getPos(), 1)}>
                <ArrowDown aria-hidden />
            </button>
            <button type="button" className={cn(smallButton, "text-red-700 hover:bg-red-50 hover:text-red-800")} aria-label={`${label} sil`} title="Sil" onClick={deleteNode}>
                <Trash2 aria-hidden />
            </button>
        </div>
    );
}

// ─── Single image ────────────────────────────────────────────────────────────

function FigureView({ node, updateAttributes, deleteNode, selected, editor, getPos }: NodeViewProps) {
    const { src, alt, caption, size, width, height } = node.attrs as BodyImage & { caption: string; size: FigureSize };
    return (
        <NodeViewWrapper
            className={cn("not-prose my-8 rounded-xl border bg-slate-50 p-2", selected ? "border-slate-900 ring-2 ring-primary/60" : "border-slate-200")}
            data-type="figure"
        >
            <div contentEditable={false} className="flex flex-wrap items-center justify-between gap-1 pb-2">
                <div role="group" aria-label="Şəklin ölçüsü" className="flex gap-0.5 rounded-lg bg-white p-0.5 ring-1 ring-slate-200">
                    {SIZES.map((s) => (
                        <button
                            key={s.id}
                            type="button"
                            aria-pressed={size === s.id}
                            onClick={() => updateAttributes({ size: s.id })}
                            className={cn(smallButton, size === s.id && "bg-slate-900 text-white hover:bg-slate-900 hover:text-white")}
                        >
                            {s.label}
                        </button>
                    ))}
                </div>
                <BlockControls editor={editor} getPos={getPos} deleteNode={deleteNode} label="Şəkli" />
            </div>
            <div contentEditable={false} className={cn("mx-auto", size === "medium" && "sm:w-3/4", size === "small" && "sm:w-1/2")}>
                {/* eslint-disable-next-line @next/next/no-img-element -- Blob URL inside the editor */}
                <img src={src} alt={alt} width={width ?? undefined} height={height ?? undefined} draggable={false} className="m-0! block h-auto w-full rounded-lg border-0! shadow-none!" />
            </div>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
                <input
                    value={caption}
                    onChange={(e) => updateAttributes({ caption: e.target.value })}
                    placeholder="Şəkil altı yazı (istəyə bağlı)"
                    aria-label="Şəkil altı yazı"
                    className={fieldClass}
                />
                <input
                    value={alt}
                    onChange={(e) => updateAttributes({ alt: e.target.value })}
                    placeholder="Alternativ mətn: şəkildə nə var?"
                    aria-label="Alternativ mətn (ekran oxuyucuları və Google üçün)"
                    className={fieldClass}
                />
            </div>
        </NodeViewWrapper>
    );
}

export const Figure = Node.create({
    name: "figure",
    group: "block",
    atom: true,
    draggable: true,
    selectable: true,

    addAttributes() {
        return {
            src: attr<string | null>(null),
            alt: attr(""),
            width: attr<number | null>(null),
            height: attr<number | null>(null),
            caption: attr(""),
            size: attr<FigureSize>("full"),
        };
    },

    parseHTML() {
        return [
            {
                tag: "figure:not([data-gallery])",
                getAttrs: (el) => {
                    const img = el.querySelector("img");
                    const image = img && readImage(img);
                    if (!image) return false;
                    const size = el.getAttribute("data-size");
                    return {
                        ...image,
                        caption: el.querySelector("figcaption")?.textContent?.trim() ?? "",
                        size: size === "medium" || size === "small" ? size : "full",
                    };
                },
            },
            { tag: "img[src]", getAttrs: (el) => readImage(el) ?? false },
        ];
    },

    renderHTML({ node }) {
        const { caption, size } = node.attrs;
        const figureAttrs: Record<string, string> = size === "medium" || size === "small" ? { "data-size": size } : {};
        const img = imageHTML(node.attrs as BodyImage);
        return caption?.trim() ? ["figure", figureAttrs, img, ["figcaption", caption.trim()]] : ["figure", figureAttrs, img];
    },

    addNodeView() {
        return ReactNodeViewRenderer(FigureView);
    },
});

// ─── Gallery ─────────────────────────────────────────────────────────────────

function GalleryView({ node, updateAttributes, deleteNode, selected, editor, getPos, extension }: NodeViewProps) {
    const { images, columns, caption } = node.attrs as { images: BodyImage[]; columns: 2 | 3; caption: string };
    const { folder } = extension.options as { folder: string };
    const fileRef = useRef<HTMLInputElement>(null);
    const [busy, setBusy] = useState(false);

    const setImages = (next: BodyImage[]) => (next.length ? updateAttributes({ images: next }) : deleteNode());
    const move = (i: number, by: -1 | 1) => {
        const next = [...images];
        [next[i], next[i + by]] = [next[i + by], next[i]];
        setImages(next);
    };
    const add = async (files: File[]) => {
        if (!files.length) return;
        setBusy(true);
        try {
            const added = await uploadBodyImages(files, folder);
            // Read the latest images: the node may have changed during the upload.
            const pos = getPos();
            const current = pos === undefined ? images : ((editor.state.doc.nodeAt(pos)?.attrs.images as BodyImage[] | undefined) ?? images);
            if (added.length) updateAttributes({ images: [...current, ...added] });
        } finally {
            setBusy(false);
        }
    };

    return (
        <NodeViewWrapper
            className={cn("not-prose my-8 rounded-xl border bg-slate-50 p-2", selected ? "border-slate-900 ring-2 ring-primary/60" : "border-slate-200")}
            data-type="gallery"
        >
            <div contentEditable={false} className="flex flex-wrap items-center justify-between gap-1 pb-2">
                <div className="flex flex-wrap items-center gap-2">
                    <span className="px-1 text-sm font-semibold text-slate-700">Qalereya · {images.length} şəkil</span>
                    <div role="group" aria-label="Sütun sayı" className="flex gap-0.5 rounded-lg bg-white p-0.5 ring-1 ring-slate-200">
                        {([2, 3] as const).map((n) => (
                            <button
                                key={n}
                                type="button"
                                aria-pressed={columns === n}
                                onClick={() => updateAttributes({ columns: n })}
                                className={cn(smallButton, columns === n && "bg-slate-900 text-white hover:bg-slate-900 hover:text-white")}
                            >
                                {n} sütun
                            </button>
                        ))}
                    </div>
                </div>
                <BlockControls editor={editor} getPos={getPos} deleteNode={deleteNode} label="Qalereyanı" />
            </div>

            <ul contentEditable={false} className={cn("m-0! grid list-none! gap-2 p-0!", columns === 3 ? "grid-cols-2 sm:grid-cols-3" : "grid-cols-2")}>
                {images.map((image, i) => (
                    <li key={`${image.src}-${i}`} className="m-0! flex flex-col gap-1 rounded-lg bg-white p-1.5 ring-1 ring-slate-200">
                        <div className="grid aspect-4/3 place-items-center overflow-hidden rounded-md bg-slate-100">
                            {/* eslint-disable-next-line @next/next/no-img-element -- Blob URL inside the editor */}
                            <img src={image.src} alt={image.alt} draggable={false} className="m-0! max-h-full max-w-full rounded-none! border-0! object-contain shadow-none!" />
                        </div>
                        <input
                            value={image.alt}
                            onChange={(e) => setImages(images.map((im, j) => (j === i ? { ...im, alt: e.target.value } : im)))}
                            placeholder="Alt mətn"
                            aria-label={`${i + 1}-ci şəklin alternativ mətni`}
                            className={fieldClass}
                        />
                        <div className="flex justify-between">
                            <div className="flex">
                                <button type="button" className={smallButton} disabled={i === 0} onClick={() => move(i, -1)} aria-label={`${i + 1}-ci şəkli əvvələ apar`} title="Əvvələ">
                                    <ArrowLeft aria-hidden />
                                </button>
                                <button type="button" className={smallButton} disabled={i === images.length - 1} onClick={() => move(i, 1)} aria-label={`${i + 1}-ci şəkli sona apar`} title="Sona">
                                    <ArrowRight aria-hidden />
                                </button>
                            </div>
                            <button
                                type="button"
                                className={cn(smallButton, "text-red-700 hover:bg-red-50 hover:text-red-800")}
                                onClick={() => setImages(images.filter((_, j) => j !== i))}
                                aria-label={`${i + 1}-ci şəkli qalereyadan çıxar`}
                                title="Çıxar"
                            >
                                <Trash2 aria-hidden />
                            </button>
                        </div>
                    </li>
                ))}
                <li className="m-0! flex">
                    <button
                        type="button"
                        disabled={busy}
                        onClick={() => fileRef.current?.click()}
                        className="flex min-h-32 w-full flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-slate-300 bg-white text-sm font-semibold text-slate-600 hover:border-slate-900 hover:text-slate-900 disabled:opacity-60"
                    >
                        {busy ? <Loader2 className="size-5 animate-spin" aria-hidden /> : <ImagePlus className="size-5" aria-hidden />}
                        {busy ? "Yüklənir…" : "Şəkil əlavə et"}
                    </button>
                    <input
                        ref={fileRef}
                        type="file"
                        multiple
                        accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
                        className="sr-only"
                        tabIndex={-1}
                        aria-hidden
                        onChange={(e) => {
                            const files = [...(e.target.files ?? [])];
                            e.target.value = "";
                            void add(files);
                        }}
                    />
                </li>
            </ul>
            <input
                value={caption}
                onChange={(e) => updateAttributes({ caption: e.target.value })}
                placeholder="Qalereyanın altında yazı (istəyə bağlı)"
                aria-label="Qalereyanın altında yazı"
                className={cn(fieldClass, "mt-2")}
            />
        </NodeViewWrapper>
    );
}

export const Gallery = Node.create<{ folder: string }>({
    name: "gallery",
    group: "block",
    atom: true,
    draggable: true,
    selectable: true,

    addOptions() {
        return { folder: "uploads" };
    },

    addAttributes() {
        return {
            images: attr<BodyImage[]>([]),
            columns: attr<2 | 3>(3),
            caption: attr(""),
        };
    },

    parseHTML() {
        return [
            {
                tag: "figure[data-gallery]",
                getAttrs: (el) => {
                    const images = [...el.querySelectorAll("img")].map(readImage).filter((i): i is BodyImage => i !== null);
                    if (!images.length) return false;
                    return {
                        images,
                        columns: el.getAttribute("data-columns") === "2" ? 2 : 3,
                        caption: el.querySelector("figcaption")?.textContent?.trim() ?? "",
                    };
                },
            },
        ];
    },

    renderHTML({ node }) {
        const { images, columns, caption } = node.attrs as { images: BodyImage[]; columns: 2 | 3; caption: string };
        const children: unknown[] = images.map(imageHTML);
        if (caption?.trim()) children.push(["figcaption", caption.trim()]);
        return ["figure", { "data-gallery": "", "data-columns": String(columns === 2 ? 2 : 3) }, ...children] as never;
    },

    addNodeView() {
        return ReactNodeViewRenderer(GalleryView);
    },
});
