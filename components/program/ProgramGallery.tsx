"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X, ZoomIn } from "lucide-react";
import type { ImageAsset } from "@/types/content";

/**
 * A programme page's photo gallery. Thumbnails show the whole photo (no
 * cropping: some are result sheets whose scores must stay readable) and open
 * full size in a lightbox.
 *
 * The lightbox is a native modal <dialog>: the rest of the page is inert while
 * it is open, so focus stays inside; Escape closes it and focus returns to the
 * thumbnail that opened it. Left/right arrow keys page through the photos.
 */

/** Tile shape: the photos' own typical aspect ratio, kept within sane bounds. */
function tileAspectRatio(images: ImageAsset[]): number {
    const ratios = images
        .filter((img) => img.width && img.height)
        .map((img) => img.width! / img.height!)
        .sort((a, b) => a - b);
    if (ratios.length === 0) return 4 / 3;
    const median = ratios[Math.floor(ratios.length / 2)];
    return Math.min(16 / 9, Math.max(3 / 4, median));
}

export default function ProgramGallery({ images, title }: { images: ImageAsset[]; title: string }) {
    const [index, setIndex] = useState<number | null>(null);
    const dialogRef = useRef<HTMLDialogElement>(null);
    const count = images.length;
    const isOpen = index !== null;

    // Open and close the native dialog with the state.
    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;
        if (isOpen && !dialog.open) dialog.showModal();
        if (!isOpen && dialog.open) dialog.close();
    }, [isOpen]);

    // The page behind must not scroll while the lightbox is open.
    useEffect(() => {
        if (!isOpen) return;
        const previous = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => {
            document.body.style.overflow = previous;
        };
    }, [isOpen]);

    if (count === 0) return null;

    const step = (delta: number) => setIndex((i) => (i === null ? i : (i + delta + count) % count));

    const onKeyDown = (event: KeyboardEvent<HTMLDialogElement>) => {
        // Tab wraps around the lightbox's buttons instead of leaving the page.
        if (event.key === "Tab") {
            const buttons = [...event.currentTarget.querySelectorAll<HTMLButtonElement>("button")];
            const first = buttons[0];
            const last = buttons[buttons.length - 1];
            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
            return;
        }
        if (count < 2) return;
        if (event.key === "ArrowLeft") {
            event.preventDefault();
            step(-1);
        } else if (event.key === "ArrowRight") {
            event.preventDefault();
            step(1);
        }
    };

    // A click on the dark area around the photo closes the lightbox.
    const onDialogClick = (event: MouseEvent<HTMLDialogElement>) => {
        if (event.target === event.currentTarget) setIndex(null);
    };

    const threeUp = count >= 3;
    const sizes = threeUp
        ? "(min-width: 1920px) 340px, (min-width: 1024px) 19vw, (min-width: 768px) 31vw, 50vw"
        : "(min-width: 1920px) 500px, (min-width: 1024px) 28vw, 50vw";
    const current = index === null ? null : images[index];
    const aspectRatio = tileAspectRatio(images);

    return (
        <section aria-labelledby="program-gallery">
            <h2 id="program-gallery" className="text-2xl font-bold mb-6">Qalereya</h2>
            <ul className={`grid grid-cols-2 gap-3 sm:gap-4 ${threeUp ? "md:grid-cols-3" : ""}`}>
                {images.map((img, idx) => (
                    <li key={`${img.url}-${idx}`}>
                        <button
                            type="button"
                            aria-label={`${img.alt || title} — şəkli böyüt`}
                            aria-haspopup="dialog"
                            onClick={() => setIndex(idx)}
                            className="relative block w-full rounded-xl overflow-hidden group border border-slate-200 bg-slate-100 cursor-zoom-in"
                            style={{ aspectRatio }}
                        >
                            <Image
                                src={img.url}
                                // The button's aria-label names it for screen readers; the alt is
                                // still what image search indexes, so it is never left empty.
                                alt={img.alt || `${title} — ${idx + 1}`}
                                fill
                                sizes={sizes}
                                className="object-contain transition-transform duration-500 group-hover:scale-[1.03]"
                            />
                            {/* Hover: the picture eases in and a small zoom badge appears in
                                the corner. A 20% black wash over the whole poster turned
                                the yellow artwork a muddy grey. */}
                            <span className="absolute right-2 bottom-2 flex size-9 items-center justify-center rounded-full bg-white/95 text-slate-900 shadow-md opacity-0 translate-y-1 transition-[opacity,transform] group-hover:opacity-100 group-hover:translate-y-0 group-focus-visible:opacity-100 group-focus-visible:translate-y-0">
                                <ZoomIn aria-hidden="true" className="w-4 h-4" />
                            </span>
                        </button>
                    </li>
                ))}
            </ul>

            <dialog
                ref={dialogRef}
                aria-label="Qalereya"
                onClose={() => setIndex(null)}
                onKeyDown={onKeyDown}
                onClick={onDialogClick}
                className="fixed inset-0 m-0 size-full max-w-none max-h-none p-4 bg-black/90 backdrop-blur-sm backdrop:bg-transparent open:flex items-center justify-center overscroll-contain"
            >
                {/* First in the dialog, so it gets focus when the lightbox opens. */}
                <button
                    type="button"
                    aria-label="Bağla"
                    className="absolute top-4 right-4 z-10 size-12 flex items-center justify-center text-white bg-white/10 hover:bg-white/20 rounded-full transition-colors"
                    onClick={() => setIndex(null)}
                >
                    <X aria-hidden="true" className="w-7 h-7" />
                </button>

                {current && index !== null && (
                    <figure className="relative m-0">
                        {/* Sized before it loads: as wide as fits the screen and,
                            through its aspect ratio, 9rem shorter than the screen. */}
                        <Image
                            key={current.url}
                            src={current.url}
                            alt={current.alt || `${title} — ${index + 1}`}
                            width={current.width || 1200}
                            height={current.height || 800}
                            sizes="(min-width: 1024px) 64rem, 100vw"
                            style={{ "--ratio": (current.width || 1200) / (current.height || 800) } as CSSProperties}
                            className="block h-auto w-[min(calc(100vw-2rem),calc((100dvh-9rem)*var(--ratio)))] md:w-[min(64rem,calc(100vw-10rem),calc((100dvh-9rem)*var(--ratio)))] rounded-2xl object-contain"
                        />
                        {current.caption && (
                            <figcaption className="absolute bottom-0 left-0 right-0 rounded-b-2xl bg-black/60 text-white text-sm text-center py-2 px-4">
                                {current.caption}
                            </figcaption>
                        )}
                        <p aria-live="polite" className="absolute top-3 left-3 bg-black/50 text-white text-xs px-2 py-1 rounded-full">
                            {index + 1} / {count}
                        </p>
                    </figure>
                )}

                {/* Phones: under the photo, over the dark backdrop. Wider: either side. */}
                {count > 1 && (
                    <>
                        <button
                            type="button"
                            aria-label="Əvvəlki şəkil"
                            className="absolute bottom-3 left-1/2 -translate-x-[calc(100%+0.5rem)] md:bottom-auto md:top-1/2 md:left-4 md:translate-x-0 md:-translate-y-1/2 size-12 md:size-13 flex items-center justify-center text-white bg-white/10 hover:bg-white/20 rounded-full transition-colors"
                            onClick={() => step(-1)}
                        >
                            <ChevronLeft aria-hidden="true" className="w-7 h-7" />
                        </button>
                        <button
                            type="button"
                            aria-label="Növbəti şəkil"
                            className="absolute bottom-3 left-1/2 translate-x-2 md:bottom-auto md:top-1/2 md:left-auto md:right-4 md:translate-x-0 md:-translate-y-1/2 size-12 md:size-13 flex items-center justify-center text-white bg-white/10 hover:bg-white/20 rounded-full transition-colors"
                            onClick={() => step(1)}
                        >
                            <ChevronRight aria-hidden="true" className="w-7 h-7" />
                        </button>
                    </>
                )}
            </dialog>
        </section>
    );
}
