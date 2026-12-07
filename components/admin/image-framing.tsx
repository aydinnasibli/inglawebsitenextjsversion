"use client";

import { useEffect, useRef, useState } from "react";
import Cropper, { type Area } from "react-easy-crop";
import { Crop, Loader2, Maximize, RotateCcw, Scan, X } from "lucide-react";
import { toast } from "sonner";

import { focusPosition } from "@/components/CmsImage";
import type { ImageAsset } from "@/lib/db/schema";
import { cn } from "@/lib/utils";

import { uploadImage } from "./image-input";

/** Crop frames offered. 16:9 is the shape of every list card; the article page shows the image in its own shape. */
const ASPECTS = [
    { id: "16:9", label: "16:9", hint: "tövsiyə olunur", value: 16 / 9 },
    { id: "3:2", label: "3:2", value: 3 / 2 },
    { id: "4:3", label: "4:3", value: 4 / 3 },
    { id: "1:1", label: "1:1", value: 1 },
    { id: "original", label: "Orijinal", value: null },
] as const;

/** Every frame the public site shows a blog or news cover in, at its aspect ratio. */
const PLACEMENTS = [
    { label: "Məqalə səhifəsi", aspect: "natural", wide: true },
    { label: "Kartlar", aspect: "16 / 9", wide: true },
    { label: "Ana səhifə manşeti", aspect: "3 / 2", overlay: true },
    { label: "Seçilmiş kart", aspect: "4 / 3" },
    { label: "Telefonda manşet", aspect: "1 / 1", overlay: true },
    { label: "Kiçik şəkil", aspect: "5 / 4", thumb: true },
] as const;

const MAX_EDGE = 2400;
const QUALITY = 0.88;

const chip =
    "inline-flex min-h-11 items-center gap-1.5 rounded-lg border px-3 text-sm font-semibold transition-colors disabled:opacity-50";
const chipOn = "border-slate-900 bg-slate-900 text-white";
const chipOff = "border-slate-300 bg-white text-slate-700 hover:bg-slate-50";

interface Draft extends ImageAsset {
    /** A crop made in this dialog that isn't uploaded yet. */
    pending?: File;
}

/** Cuts the crop area (percentages) out of the image at `url` and encodes it, at most 2400px on the long edge. */
async function cropImage(url: string, area: Area, name: string): Promise<{ file: File; width: number; height: number }> {
    // fetch, not <img>: an <img> loaded without CORS would taint the canvas.
    const response = await fetch(url);
    if (!response.ok) throw new Error("Şəkil açılmadı.");
    const bitmap = await createImageBitmap(await response.blob());
    try {
        const sx = (area.x / 100) * bitmap.width;
        const sy = (area.y / 100) * bitmap.height;
        const sw = (area.width / 100) * bitmap.width;
        const sh = (area.height / 100) * bitmap.height;
        const scale = Math.min(1, MAX_EDGE / Math.max(sw, sh));
        const width = Math.max(1, Math.round(sw * scale));
        const height = Math.max(1, Math.round(sh * scale));
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const context = canvas.getContext("2d");
        if (!context) throw new Error("Brauzer şəkli kəsə bilmədi.");
        context.imageSmoothingQuality = "high";
        context.drawImage(bitmap, sx, sy, sw, sh, 0, 0, width, height);
        const encode = (type: string) => new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, QUALITY));
        // Safari can't encode WebP and returns PNG instead; use JPEG there.
        let blob = await encode("image/webp");
        if (blob?.type !== "image/webp") blob = await encode("image/jpeg");
        if (!blob) throw new Error("Brauzer şəkli kəsə bilmədi.");
        const base = name.replace(/\.[^.]*$/, "").replace(/-[A-Za-z0-9]{20,}$/, "") || "image";
        const ext = blob.type === "image/webp" ? "webp" : "jpg";
        return { file: new File([blob], `${base}-crop.${ext}`, { type: blob.type }), width, height };
    } finally {
        bitmap.close();
    }
}

function fileName(url: string) {
    try {
        return decodeURIComponent(new URL(url).pathname.split("/").pop() ?? "image");
    } catch {
        return "image";
    }
}

/** The image in a frame of the given shape, framed the way the public site's <CmsImage> does it. */
function FramePreview({ image, aspect, alwaysCover, overlay, className }: {
    image: ImageAsset;
    aspect: string;
    alwaysCover?: boolean;
    overlay?: boolean;
    className?: string;
}) {
    if (aspect === "natural") {
        // Mirrors <ArticleCover>: the image in its own shape, tall ones whole at 4:5.
        const ratio = image.width && image.height ? image.width / image.height : null;
        if (!ratio) aspect = "16 / 9";
        else {
            aspect = String(Math.max(ratio, 4 / 5));
            image = ratio < 4 / 5 ? { ...image, fit: "contain" } : { ...image, fit: undefined, focus: undefined };
        }
    }
    const contain = image.fit === "contain" && !alwaysCover;
    return (
        <div className={cn("relative overflow-hidden rounded-lg bg-slate-200", className)} style={{ aspectRatio: aspect }}>
            {contain && (
                // eslint-disable-next-line @next/next/no-img-element -- previews a blob: URL before upload
                <img src={image.url} alt="" aria-hidden className="absolute inset-0 size-full scale-110 object-cover blur-xl" />
            )}
            {/* eslint-disable-next-line @next/next/no-img-element -- previews a blob: URL before upload */}
            <img
                src={image.url}
                alt=""
                className={cn("absolute inset-0 size-full", contain ? "object-contain" : "object-cover")}
                style={contain ? undefined : { objectPosition: focusPosition(image) }}
            />
            {overlay && (
                <div className="absolute inset-0 flex flex-col justify-end gap-1.5 bg-linear-to-t from-black/85 via-black/30 to-transparent p-3">
                    <span className="h-2.5 w-4/5 rounded-full bg-white/90" />
                    <span className="h-2.5 w-1/2 rounded-full bg-white/90" />
                </div>
            )}
        </div>
    );
}

/** Drag or click the image to set the point every frame keeps in view; arrow keys nudge it. */
function FocusPicker({ image, onChange }: { image: ImageAsset; onChange: (focus: { x: number; y: number }) => void }) {
    const imgRef = useRef<HTMLImageElement>(null);
    const dragging = useRef(false);
    const { x = 50, y = 50 } = image.focus ?? {};

    const setFrom = (clientX: number, clientY: number) => {
        const rect = imgRef.current?.getBoundingClientRect();
        if (!rect?.width || !rect.height) return;
        const clamp = (v: number) => Math.round(Math.min(100, Math.max(0, v)));
        onChange({ x: clamp(((clientX - rect.left) / rect.width) * 100), y: clamp(((clientY - rect.top) / rect.height) * 100) });
    };

    return (
        <div
            role="slider"
            tabIndex={0}
            aria-label="Fokus nöqtəsi"
            aria-valuetext={`Soldan ${x}%, yuxarıdan ${y}%`}
            aria-valuenow={x}
            className="relative mx-auto w-fit cursor-crosshair touch-none select-none rounded-lg outline-slate-900 focus-visible:outline-2 focus-visible:outline-offset-4"
            onPointerDown={(e) => {
                dragging.current = true;
                e.currentTarget.setPointerCapture(e.pointerId);
                setFrom(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => dragging.current && setFrom(e.clientX, e.clientY)}
            onPointerUp={() => (dragging.current = false)}
            onPointerCancel={() => (dragging.current = false)}
            onKeyDown={(e) => {
                const step = e.shiftKey ? 10 : 2;
                const moves: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
                const move = moves[e.key];
                if (!move) return;
                e.preventDefault();
                onChange({ x: Math.min(100, Math.max(0, x + move[0])), y: Math.min(100, Math.max(0, y + move[1])) });
            }}
        >
            {/* eslint-disable-next-line @next/next/no-img-element -- may be a blob: URL before upload */}
            <img ref={imgRef} src={image.url} alt="" draggable={false} className="block max-h-[min(50dvh,480px)] max-w-full rounded-lg" />
            <span
                aria-hidden
                className="pointer-events-none absolute size-9 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white shadow-[0_0_0_2px_rgb(15_23_42),0_2px_10px_rgb(0_0_0/0.5)]"
                style={{ left: `${x}%`, top: `${y}%` }}
            >
                <span className="absolute left-1/2 top-1/2 size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white" />
            </span>
        </div>
    );
}

/**
 * Crop, focus point and fit for a blog or news cover, with a preview of every
 * frame the public site shows it in. Nothing is uploaded or changed until
 * "Tətbiq et"; the crop is uploaded as its own file and the original is kept,
 * so the crop can be changed or undone later.
 */
export function ImageFramingDialog({ open, value, folder, onClose, onSave }: {
    open: boolean;
    value: ImageAsset;
    folder: string;
    onClose: () => void;
    onSave: (patch: Pick<ImageAsset, "url" | "width" | "height" | "focus" | "fit" | "source" | "crop">) => void;
}) {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const [draft, setDraft] = useState<Draft>(value);
    const [tab, setTab] = useState<"crop" | "frame">("frame");
    const [aspectId, setAspectId] = useState<string>(value.crop?.aspect ?? "16:9");
    const [crop, setCrop] = useState({ x: 0, y: 0 });
    const [zoom, setZoom] = useState(1);
    const [area, setArea] = useState<Area | null>(null);
    const [busy, setBusy] = useState<"crop" | "save" | null>(null);

    // The image crops are cut from: the original upload, never an earlier crop.
    const source = draft.source ?? { url: draft.url, width: draft.width, height: draft.height };
    const aspect = ASPECTS.find((a) => a.id === aspectId) ?? ASPECTS[0];
    const sourceRatio = source.width && source.height ? source.width / source.height : 16 / 9;

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;
        if (open && !dialog.open) {
            setDraft(value);
            setTab("frame");
            setAspectId(value.crop?.aspect ?? "16:9");
            setCrop({ x: 0, y: 0 });
            setZoom(1);
            dialog.showModal();
        } else if (!open && dialog.open) {
            dialog.close();
        }
    }, [open, value]);

    // Crops waiting for upload are shown from blob: URLs; free them when replaced.
    useEffect(() => {
        const url = draft.pending ? draft.url : null;
        return () => {
            if (url) URL.revokeObjectURL(url);
        };
    }, [draft.pending, draft.url]);

    const applyCrop = async () => {
        if (!area) return;
        setBusy("crop");
        try {
            const cut = await cropImage(source.url, area, fileName(source.url));
            setDraft((d) => ({
                ...d,
                url: URL.createObjectURL(cut.file),
                width: cut.width,
                height: cut.height,
                pending: cut.file,
                source,
                crop: { x: area.x, y: area.y, width: area.width, height: area.height, aspect: aspect.id },
                // The old point referred to the uncropped picture.
                focus: undefined,
            }));
            setTab("frame");
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Şəkil kəsilmədi.");
        } finally {
            setBusy(null);
        }
    };

    const removeCrop = () => {
        setDraft((d) => ({ ...d, url: source.url, width: source.width, height: source.height, source: undefined, crop: undefined, pending: undefined, focus: undefined }));
        setTab("frame");
    };

    const save = async () => {
        setBusy("save");
        try {
            let { url, width, height } = draft;
            if (draft.pending) {
                const uploaded = await uploadImage(draft.pending, folder);
                url = uploaded.url;
                width = uploaded.width ?? width;
                height = uploaded.height ?? height;
            }
            onSave({ url, width, height, focus: draft.focus, fit: draft.fit, source: draft.source, crop: draft.crop });
            onClose();
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Yadda saxlanmadı.");
        } finally {
            setBusy(null);
        }
    };

    const initialArea = draft.crop && draft.crop.aspect === aspectId ? draft.crop : undefined;

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby="framing-title"
            onClose={onClose}
            onCancel={(e) => busy && e.preventDefault()}
            className="m-auto h-dvh max-h-none w-full max-w-none bg-white p-0 text-slate-900 backdrop:bg-slate-900/60 sm:h-[min(92dvh,900px)] sm:w-[min(96vw,1200px)] sm:rounded-2xl"
        >
            {open && (
                <div className="flex h-full flex-col">
                    <header className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-3 sm:px-6">
                        <h2 id="framing-title" className="text-lg font-bold">
                            Şəkli kəs və yerləşdir
                        </h2>
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={busy !== null}
                            aria-label="Bağla"
                            className="grid size-11 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                        >
                            <X className="size-5" aria-hidden />
                        </button>
                    </header>

                    <div className="grid min-h-0 flex-1 overflow-y-auto lg:grid-cols-[minmax(0,1fr)_360px] lg:overflow-hidden">
                        {/* Editing */}
                        <section className="flex flex-col gap-4 p-4 sm:p-6 lg:min-h-0 lg:overflow-y-auto">
                            <div role="tablist" aria-label="Redaktə rejimi" className="flex flex-wrap gap-2">
                                <button type="button" role="tab" aria-selected={tab === "frame"} onClick={() => setTab("frame")} className={cn(chip, tab === "frame" ? chipOn : chipOff)}>
                                    <Scan className="size-4" aria-hidden /> Fokus və görünüş
                                </button>
                                <button type="button" role="tab" aria-selected={tab === "crop"} onClick={() => setTab("crop")} className={cn(chip, tab === "crop" ? chipOn : chipOff)}>
                                    <Crop className="size-4" aria-hidden /> Kəs
                                </button>
                            </div>

                            {tab === "crop" ? (
                                <div role="tabpanel" className="flex flex-col gap-4">
                                    <fieldset className="flex flex-col gap-2">
                                        <legend className="mb-2 text-sm font-medium text-slate-700">Çərçivə forması</legend>
                                        <div className="flex flex-wrap gap-2">
                                            {ASPECTS.map((a) => (
                                                <button
                                                    key={a.id}
                                                    type="button"
                                                    aria-pressed={aspectId === a.id}
                                                    onClick={() => {
                                                        setAspectId(a.id);
                                                        setCrop({ x: 0, y: 0 });
                                                        setZoom(1);
                                                    }}
                                                    className={cn(chip, aspectId === a.id ? chipOn : chipOff)}
                                                >
                                                    {a.label}
                                                    {"hint" in a && <span className={cn("text-xs font-normal", aspectId === a.id ? "text-white/80" : "text-slate-500")}>{a.hint}</span>}
                                                </button>
                                            ))}
                                        </div>
                                    </fieldset>
                                    <div className="relative h-[min(52dvh,460px)] min-h-64 overflow-hidden rounded-xl bg-slate-900">
                                        <Cropper
                                            key={`${source.url}-${aspectId}`}
                                            image={source.url}
                                            crop={crop}
                                            zoom={zoom}
                                            maxZoom={4}
                                            aspect={aspect.value ?? sourceRatio}
                                            initialCroppedAreaPercentages={initialArea}
                                            onCropChange={setCrop}
                                            onZoomChange={setZoom}
                                            onCropComplete={(pct) => setArea(pct)}
                                            keyboardStep={10}
                                            mediaProps={{ crossOrigin: "anonymous" }}
                                        />
                                    </div>
                                    <label className="flex items-center gap-3 text-sm font-medium text-slate-700">
                                        Yaxınlaşdır
                                        <input
                                            type="range"
                                            min={1}
                                            max={4}
                                            step={0.01}
                                            value={zoom}
                                            onChange={(e) => setZoom(Number(e.target.value))}
                                            className="h-11 flex-1 accent-slate-900"
                                        />
                                    </label>
                                    <p className="text-sm text-slate-500">Şəkli sürüşdürün və ya ox düymələri ilə yerini dəyişin. Kəsim orijinal şəkildən edilir, orijinal itmir.</p>
                                    <div className="flex flex-wrap gap-2">
                                        <button
                                            type="button"
                                            onClick={applyCrop}
                                            disabled={!area || busy !== null}
                                            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-slate-900 px-4 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
                                        >
                                            {busy === "crop" ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Crop className="size-4" aria-hidden />} Kəsimi tətbiq et
                                        </button>
                                        {draft.crop && (
                                            <button type="button" onClick={removeCrop} disabled={busy !== null} className={cn(chip, chipOff)}>
                                                <RotateCcw className="size-4" aria-hidden /> Orijinal şəklə qayıt
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ) : (
                                <div role="tabpanel" className="flex flex-col gap-4">
                                    <fieldset>
                                        <legend className="mb-2 text-sm font-medium text-slate-700">Çərçivədə necə görünsün</legend>
                                        <div className="flex flex-wrap gap-2">
                                            <button type="button" aria-pressed={draft.fit !== "contain"} onClick={() => setDraft((d) => ({ ...d, fit: undefined }))} className={cn(chip, draft.fit !== "contain" ? chipOn : chipOff)}>
                                                <Scan className="size-4" aria-hidden /> Çərçivəni doldur
                                            </button>
                                            <button type="button" aria-pressed={draft.fit === "contain"} onClick={() => setDraft((d) => ({ ...d, fit: "contain" }))} className={cn(chip, draft.fit === "contain" ? chipOn : chipOff)}>
                                                <Maximize className="size-4" aria-hidden /> Şəkli tam göstər
                                            </button>
                                        </div>
                                        <p className="mt-2 text-sm text-slate-500">
                                            {draft.fit === "contain"
                                                ? "Şəkil heç bir çərçivədə kəsilmir; boş qalan yer şəklin bulanıq surəti ilə dolur. Mətnli afişalar üçün uyğundur."
                                                : "Şəkil hər çərçivəni doldurur, artıq hissələri kəsilir. Aşağıda vacib nöqtəni seçin ki, həmişə görünsün."}
                                        </p>
                                    </fieldset>
                                    {draft.fit !== "contain" && (
                                        <div className="flex flex-col gap-2">
                                            <p className="text-sm font-medium text-slate-700">Fokus nöqtəsi — şəklin ən vacib yerinə toxunun</p>
                                            <FocusPicker image={draft} onChange={(focus) => setDraft((d) => ({ ...d, focus }))} />
                                            {draft.focus && (
                                                <button type="button" onClick={() => setDraft((d) => ({ ...d, focus: undefined }))} className={cn(chip, chipOff, "self-start")}>
                                                    <RotateCcw className="size-4" aria-hidden /> Mərkəzə qaytar
                                                </button>
                                            )}
                                        </div>
                                    )}
                                    {draft.fit === "contain" && <FramePreview image={draft} aspect="16 / 9" className="mx-auto w-full max-w-2xl" />}
                                </div>
                            )}
                        </section>

                        {/* What the public site will show */}
                        <aside aria-labelledby="framing-preview" className="border-t border-slate-200 bg-slate-50 p-4 sm:p-6 lg:overflow-y-auto lg:border-l lg:border-t-0">
                            <h3 id="framing-preview" className="text-sm font-bold">
                                Saytda necə görünəcək
                            </h3>
                            {tab === "crop" && <p className="mt-1 text-xs text-slate-500">Kəsim tətbiq olunandan sonra yenilənir.</p>}
                            <ul className="mt-3 grid grid-cols-2 gap-x-3 gap-y-4">
                                {PLACEMENTS.map((p) => (
                                    <li key={p.label} className={cn("flex flex-col gap-1.5", "wide" in p && "col-span-2")}>
                                        <FramePreview
                                            image={draft}
                                            aspect={p.aspect}
                                            overlay={"overlay" in p}
                                            alwaysCover={"thumb" in p}
                                            className={"thumb" in p ? "w-20" : "w-full"}
                                        />
                                        <span className="text-xs text-slate-600">{p.label}</span>
                                    </li>
                                ))}
                            </ul>
                        </aside>
                    </div>

                    <footer className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-200 px-4 py-3 sm:px-6">
                        <button type="button" onClick={onClose} disabled={busy !== null} className={cn(chip, chipOff)}>
                            Ləğv et
                        </button>
                        <button
                            type="button"
                            onClick={save}
                            disabled={busy !== null}
                            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-slate-900 px-5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
                        >
                            {busy === "save" && <Loader2 className="size-4 animate-spin" aria-hidden />} Tətbiq et
                        </button>
                    </footer>
                </div>
            )}
        </dialog>
    );
}
