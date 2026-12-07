"use client";

import { useId, useRef, useState } from "react";
import Image from "next/image";
import { upload } from "@vercel/blob/client";
import { ArrowLeft, ArrowRight, Crop, ImagePlus, Loader2, RefreshCw, Trash2, TriangleAlert } from "lucide-react";
import { toast } from "sonner";

import type { ImageAsset } from "@/lib/db/schema";
import { focusPosition } from "@/components/CmsImage";
import { cn } from "@/lib/utils";

import { ImageFramingDialog } from "./image-framing";

const ACCEPT = "image/jpeg,image/png,image/webp,image/avif,image/gif";
const MAX_BYTES = 15 * 1024 * 1024;

const smallInput =
    "block min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-primary/60 sm:text-sm";
const iconButton =
    "grid size-11 shrink-0 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 disabled:pointer-events-none disabled:opacity-30";

/** Re-encoded before upload when large. GIF is left alone: it may be animated. */
const SHRINKABLE = ["image/jpeg", "image/png", "image/webp", "image/avif"];
const MAX_EDGE = 2400;
// Low enough to catch PNG photos and screenshots (often 0.5–1.5 MB that WebP
// cuts to a fraction); a re-encode that isn't smaller is discarded anyway.
const SHRINK_ABOVE_BYTES = 500 * 1024;
const QUALITY = 0.85;

interface Prepared {
    file: File;
    dims: { width?: number; height?: number };
}

/** Draws the bitmap at the given size; the result encodes to any image type. */
function drawScaled(bitmap: ImageBitmap, width: number, height: number): ((type: string) => Promise<Blob | null>) | null {
    if (typeof OffscreenCanvas !== "undefined") {
        const canvas = new OffscreenCanvas(width, height);
        const context = canvas.getContext("2d");
        if (context) {
            context.imageSmoothingQuality = "high";
            context.drawImage(bitmap, 0, 0, width, height);
            return (type) => canvas.convertToBlob({ type, quality: QUALITY });
        }
    }
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) return null;
    context.imageSmoothingQuality = "high";
    context.drawImage(bitmap, 0, 0, width, height);
    return (type) => new Promise((resolve) => canvas.toBlob(resolve, type, QUALITY));
}

function withExtension(name: string, ext: string) {
    const dot = name.lastIndexOf(".");
    return `${dot > 0 ? name.slice(0, dot) : name}.${ext}`;
}

/**
 * Reads the image's size and, for big photos (long edge over 2400px or more
 * than 500 KB), scales it down to a 2400px long edge and re-encodes it as
 * WebP in the browser. The original is kept whenever that doesn't make the
 * file smaller or the browser can't do it.
 */
async function prepareImage(file: File): Promise<Prepared> {
    let bitmap: ImageBitmap;
    try {
        bitmap = await createImageBitmap(file);
    } catch {
        return { file, dims: {} };
    }
    const original: Prepared = { file, dims: { width: bitmap.width, height: bitmap.height } };
    try {
        const longEdge = Math.max(bitmap.width, bitmap.height);
        if (!SHRINKABLE.includes(file.type) || (longEdge <= MAX_EDGE && file.size <= SHRINK_ABOVE_BYTES)) return original;

        const scale = Math.min(1, MAX_EDGE / longEdge);
        const width = Math.max(1, Math.round(bitmap.width * scale));
        const height = Math.max(1, Math.round(bitmap.height * scale));
        const encode = drawScaled(bitmap, width, height);
        if (!encode) return original;

        let blob = await encode("image/webp");
        let ext = "webp";
        // Safari can't encode WebP (it returns PNG instead); photos then stay JPEG.
        if (blob?.type !== "image/webp") {
            blob = file.type === "image/jpeg" ? await encode("image/jpeg") : null;
            ext = "jpg";
            if (blob?.type !== "image/jpeg") return original;
        }
        if (!blob || blob.size >= file.size) return original;
        return { file: new File([blob], withExtension(file.name, ext), { type: blob.type }), dims: { width, height } };
    } catch {
        return original;
    } finally {
        bitmap.close();
    }
}

function safeName(name: string) {
    const dot = name.lastIndexOf(".");
    const base = (dot > 0 ? name.slice(0, dot) : name)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 60);
    const ext = dot > 0 ? name.slice(dot + 1).toLowerCase().replace(/[^a-z0-9]/g, "") : "jpg";
    return `${base || "image"}.${ext}`;
}

/** Uploads straight from the browser to Vercel Blob via /api/admin/upload. */
export async function uploadImage(file: File, folder: string, onProgress?: (pct: number) => void): Promise<ImageAsset> {
    if (!ACCEPT.split(",").includes(file.type)) throw new Error("JPG, PNG, WebP, AVIF və ya GIF formatında şəkil seçin.");
    if (file.size > MAX_BYTES) throw new Error("Şəklin həcmi ən çoxu 15 MB ola bilər.");
    const prepared = await prepareImage(file);
    const blob = await upload(`${folder}/${safeName(prepared.file.name)}`, prepared.file, {
        access: "public",
        handleUploadUrl: "/api/admin/upload",
        onUploadProgress: onProgress ? ({ percentage }) => onProgress(percentage) : undefined,
    }).catch(() => {
        // The Blob client replaces the server's message with its own English
        // text, so show ours. The usual cause is an expired session.
        throw new Error("Şəkil yüklənmədi. Səhifəni yeniləyin və ya yenidən daxil olub təkrar cəhd edin.");
    });
    return { url: blob.url, ...prepared.dims };
}

function useUploader(folder: string) {
    const [progress, setProgress] = useState<number | null>(null);
    const run = async (files: File[]): Promise<ImageAsset[]> => {
        const done: ImageAsset[] = [];
        for (const [i, file] of files.entries()) {
            setProgress(0);
            try {
                done.push(
                    await uploadImage(file, folder, (pct) =>
                        setProgress(Math.round(((i + pct / 100) / files.length) * 100)),
                    ),
                );
            } catch (error) {
                toast.error(`${file.name}: ${error instanceof Error ? error.message : "Yükləmə alınmadı."}`);
            }
        }
        setProgress(null);
        return done;
    };
    return { progress, uploading: progress !== null, run };
}

function DropZone({
    id,
    multiple,
    busy,
    progress,
    invalid,
    required,
    onFiles,
    label,
}: {
    id?: string;
    multiple?: boolean;
    busy: boolean;
    progress: number | null;
    invalid?: boolean;
    required?: boolean;
    onFiles: (files: File[]) => void;
    label: string;
}) {
    const [over, setOver] = useState(false);
    const fallbackId = useId();
    const inputId = id ?? fallbackId;
    return (
        <label
            htmlFor={inputId}
            onDragOver={(e) => {
                e.preventDefault();
                setOver(true);
            }}
            onDragLeave={() => setOver(false)}
            onDrop={(e) => {
                e.preventDefault();
                setOver(false);
                if (!busy) onFiles(Array.from(e.dataTransfer.files));
            }}
            className={cn(
                // The file input inside is visually hidden, so the zone shows its keyboard
                // focus (outline color set at rest too, so transition-colors doesn't fade it in).
                "flex min-h-32 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-6 text-center outline-slate-900 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2",
                over ? "border-slate-900 bg-primary/10" : invalid ? "border-red-400 bg-red-50/50" : "border-slate-300 bg-slate-50 hover:border-slate-400",
                busy && "pointer-events-none",
            )}
        >
            {busy ? (
                <>
                    <Loader2 className="size-6 animate-spin text-slate-500" aria-hidden />
                    <span className="text-sm font-medium text-slate-700">Yüklənir… {progress ?? 0}%</span>
                </>
            ) : (
                <>
                    <ImagePlus className="size-6 text-slate-500" aria-hidden />
                    <span className="text-sm font-semibold text-slate-900">{label}</span>
                    <span className="text-xs text-slate-500">və ya {multiple ? "şəkilləri" : "şəkli"} bura sürükləyin · JPG, PNG, WebP, ən çoxu 15 MB</span>
                </>
            )}
            <input
                id={inputId}
                type="file"
                accept={ACCEPT}
                multiple={multiple}
                disabled={busy}
                aria-invalid={invalid || undefined}
                aria-required={required || undefined}
                className="sr-only"
                onChange={(e) => {
                    const files = Array.from(e.target.files ?? []);
                    e.target.value = "";
                    if (files.length) onFiles(files);
                }}
            />
        </label>
    );
}

export function ImageInput({
    id,
    value,
    onChange,
    folder,
    withCaption,
    framing,
    invalid,
    required,
}: {
    id: string;
    value: ImageAsset | null;
    onChange: (v: ImageAsset | null | ((prev: ImageAsset | null) => ImageAsset | null)) => void;
    folder: string;
    withCaption?: boolean;
    /** Offer crop, focus point and fit, with a preview of the site's frames (blog and news covers). */
    framing?: boolean;
    invalid?: boolean;
    required?: boolean;
}) {
    const { progress, uploading, run } = useUploader(folder);
    const replaceRef = useRef<HTMLInputElement>(null);
    const [framingOpen, setFramingOpen] = useState(false);

    const replace = async (files: File[]) => {
        const [uploaded] = await run(files.slice(0, 1));
        // Keep the alt text the editor already wrote, including while uploading.
        if (uploaded) onChange((prev) => ({ ...uploaded, alt: prev?.alt, caption: prev?.caption }));
    };

    if (!value) {
        return <DropZone id={id} busy={uploading} progress={progress} invalid={invalid} required={required} onFiles={replace} label="Şəkil yüklə" />;
    }

    const altMissing = !value.alt?.trim();
    // The site's frames are 16:9 to 1:1; a portrait or very wide photo loses a lot in them.
    const ratio = value.width && value.height ? value.width / value.height : null;
    const needsFraming = framing && ratio !== null && (ratio < 1.2 || ratio > 2.2) && !value.focus && !value.fit && !value.crop;

    return (
        <div className="flex flex-col gap-3 rounded-xl border border-slate-200 p-3 sm:flex-row">
            <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-lg bg-slate-100 sm:w-48">
                <Image
                    src={value.url}
                    alt={value.alt ?? ""}
                    fill
                    sizes="(max-width: 640px) 100vw, 192px"
                    className={framing && value.fit === "contain" ? "object-contain" : "object-cover"}
                    style={framing && value.fit !== "contain" ? { objectPosition: focusPosition(value) } : undefined}
                />
                {uploading && (
                    <div className="absolute inset-0 grid place-items-center bg-white/80 text-sm font-medium text-slate-700">
                        <Loader2 className="size-5 animate-spin" aria-hidden /> {progress ?? 0}%
                    </div>
                )}
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-2">
                <label className="text-sm font-medium text-slate-700" htmlFor={`${id}-alt`}>
                    Alternativ mətn <span className="font-normal text-slate-500">(ekran oxuyucuları və Google üçün şəkli təsvir edir)</span>
                </label>
                <input
                    id={`${id}-alt`}
                    value={value.alt ?? ""}
                    onChange={(e) => onChange({ ...value, alt: e.target.value })}
                    aria-describedby={altMissing ? `${id}-alt-hint` : undefined}
                    className={smallInput}
                />
                {altMissing && (
                    <p id={`${id}-alt-hint`} className="flex items-start gap-1.5 text-xs leading-snug text-amber-800">
                        <TriangleAlert className="mt-px size-3.5 shrink-0" aria-hidden />
                        Alternativ mətn boşdur — şəkli qısa təsvir edin (Google və ekran oxuyucuları üçün).
                    </p>
                )}
                {withCaption && (
                    <>
                        <label className="text-sm font-medium text-slate-700" htmlFor={`${id}-caption`}>
                            Şəkil altı yazı
                        </label>
                        <input id={`${id}-caption`} value={value.caption ?? ""} onChange={(e) => onChange({ ...value, caption: e.target.value })} className={smallInput} />
                    </>
                )}
                {needsFraming && (
                    <p className="flex items-start gap-1.5 text-xs leading-snug text-amber-800">
                        <TriangleAlert className="mt-px size-3.5 shrink-0" aria-hidden />
                        {ratio! < 1.2 ? "Şəkil şaquli və ya kvadratdır" : "Şəkil çox enlidir"}{" — "}saytın çərçivələrində kəsiləcək. &quot;Kəs və yerləşdir&quot; ilə necə görünəcəyini yoxlayın.
                    </p>
                )}
                <div className="mt-auto flex flex-wrap gap-2 pt-1">
                    {framing && (
                        <button
                            type="button"
                            onClick={() => setFramingOpen(true)}
                            disabled={uploading}
                            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-slate-900 px-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
                        >
                            <Crop className="size-4" aria-hidden /> Kəs və yerləşdir
                        </button>
                    )}
                    <button
                        type="button"
                        onClick={() => replaceRef.current?.click()}
                        disabled={uploading}
                        className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    >
                        <RefreshCw className="size-4" aria-hidden /> Dəyiş
                    </button>
                    <button
                        type="button"
                        onClick={() => onChange(null)}
                        disabled={uploading}
                        className="inline-flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-red-700 hover:bg-red-50"
                    >
                        <Trash2 className="size-4" aria-hidden /> Sil
                    </button>
                    <input
                        ref={replaceRef}
                        type="file"
                        accept={ACCEPT}
                        className="sr-only"
                        tabIndex={-1}
                        aria-hidden
                        onChange={(e) => {
                            const files = Array.from(e.target.files ?? []);
                            e.target.value = "";
                            if (files.length) void replace(files);
                        }}
                    />
                </div>
            </div>
            {framing && (
                <ImageFramingDialog
                    open={framingOpen}
                    value={value}
                    folder={folder}
                    onClose={() => setFramingOpen(false)}
                    // Keep alt and caption as they are now.
                    onSave={(patch) => onChange((prev) => (prev ? { ...prev, ...patch } : prev))}
                />
            )}
        </div>
    );
}

export function GalleryInput({
    id,
    value,
    onChange,
    folder,
}: {
    id: string;
    value: ImageAsset[];
    onChange: (v: ImageAsset[] | ((prev: ImageAsset[]) => ImageAsset[])) => void;
    folder: string;
}) {
    const { progress, uploading, run } = useUploader(folder);

    const add = async (files: File[]) => {
        const uploaded = await run(files);
        // Append to the gallery as it is now, not as it was when the upload began.
        if (uploaded.length) onChange((prev) => [...prev, ...uploaded]);
    };
    const update = (i: number, patch: Partial<ImageAsset>) => onChange(value.map((img, j) => (j === i ? { ...img, ...patch } : img)));
    const move = (from: number, to: number) => {
        const next = [...value];
        const [item] = next.splice(from, 1);
        next.splice(to, 0, item);
        onChange(next);
    };

    return (
        <div className="flex flex-col gap-3">
            {value.length > 0 && (
                <ul className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-3">
                    {value.map((img, i) => (
                        <li key={`${img.url}-${i}`} className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white">
                            <div className="relative aspect-[4/3] bg-slate-100">
                                <Image src={img.url} alt={img.alt ?? ""} fill sizes="(max-width: 640px) 100vw, 320px" className="object-cover" />
                            </div>
                            <div className="flex flex-col gap-2 p-3">
                                {/* The hidden "Şəkil N:" tells screen readers which image the field belongs to. */}
                                <div className="flex flex-col gap-1">
                                    <label htmlFor={`${id}-${i}-alt`} className="text-xs font-medium text-slate-700">
                                        <span className="sr-only">Şəkil {i + 1}: </span>Alternativ mətn
                                    </label>
                                    <input id={`${id}-${i}-alt`} value={img.alt ?? ""} onChange={(e) => update(i, { alt: e.target.value })} className={smallInput} />
                                </div>
                                <div className="flex flex-col gap-1">
                                    <label htmlFor={`${id}-${i}-caption`} className="text-xs font-medium text-slate-700">
                                        <span className="sr-only">Şəkil {i + 1}: </span>Şəkil altı yazı{" "}
                                        <span className="font-normal text-slate-500">(istəyə bağlı)</span>
                                    </label>
                                    <input id={`${id}-${i}-caption`} value={img.caption ?? ""} onChange={(e) => update(i, { caption: e.target.value })} className={smallInput} />
                                </div>
                                <div className="flex justify-between">
                                    <div className="flex">
                                        <button type="button" className={iconButton} onClick={() => move(i, i - 1)} disabled={i === 0} aria-label={`${i + 1} nömrəli şəkli əvvələ daşı`}>
                                            <ArrowLeft className="size-4" aria-hidden />
                                        </button>
                                        <button type="button" className={iconButton} onClick={() => move(i, i + 1)} disabled={i === value.length - 1} aria-label={`${i + 1} nömrəli şəkli sonraya daşı`}>
                                            <ArrowRight className="size-4" aria-hidden />
                                        </button>
                                    </div>
                                    <button type="button" className={cn(iconButton, "hover:bg-red-50 hover:text-red-700")} onClick={() => onChange(value.filter((_, j) => j !== i))} aria-label={`${i + 1} nömrəli şəkli sil`}>
                                        <Trash2 className="size-4" aria-hidden />
                                    </button>
                                </div>
                            </div>
                        </li>
                    ))}
                </ul>
            )}
            <DropZone id={id} multiple busy={uploading} progress={progress} onFiles={add} label="Şəkil əlavə et" />
        </div>
    );
}
