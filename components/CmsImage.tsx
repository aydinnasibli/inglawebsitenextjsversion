import Image, { type ImageProps } from "next/image";

import type { ImageAsset } from "@/lib/db/schema";
import { cn } from "@/lib/utils";

/** CSS object-position for the image's focus point (the centre when none was set). */
export function focusPosition(image: Pick<ImageAsset, "focus">): string {
    const { x = 50, y = 50 } = image.focus ?? {};
    return `${x}% ${y}%`;
}

type CmsImageProps = Omit<ImageProps, "src" | "fill" | "style"> & {
    image: ImageAsset;
    /**
     * Crop to the frame around the focus point instead of showing the whole
     * image: for thumbnails too small for a letterboxed picture to read.
     */
    alwaysCover?: boolean;
};

/**
 * An uploaded image filling its (positioned) parent: shown whole, as the
 * editor uploaded or cropped it, over a blurred copy of itself where its shape
 * differs from the frame. Small thumbnails (alwaysCover) are cropped to the
 * frame around the focus point instead.
 */
export function CmsImage({ image, alwaysCover, className, alt, ...props }: CmsImageProps) {
    if (!alwaysCover) {
        return (
            <>
                <Image
                    src={image.url}
                    alt=""
                    aria-hidden
                    fill
                    sizes="64px"
                    loading={props.loading}
                    draggable={props.draggable}
                    className="scale-110 object-cover blur-2xl"
                />
                <Image {...props} src={image.url} alt={alt} fill className={cn(className, "object-contain")} />
            </>
        );
    }
    return <Image {...props} src={image.url} alt={alt} fill className={cn(className, "object-cover")} style={{ objectPosition: focusPosition(image) }} />;
}

/** Tallest shape an article cover keeps whole before it is letterboxed (portrait 4:5). */
const MIN_COVER_RATIO = 4 / 5;

/**
 * An article's cover at the top of its page, in the image's own shape: the
 * whole picture as the editor uploaded or cropped it, never cut to a fixed
 * frame. Very tall images are shown whole at 4:5 over a blurred backdrop, as
 * are images without stored dimensions, in a 16:9 frame.
 */
export function ArticleCover({ image, alt, sizes }: { image: ImageAsset; alt: string; sizes: string }) {
    const ratio = image.width && image.height ? image.width / image.height : null;
    const shape = ratio ? Math.max(ratio, MIN_COVER_RATIO) : 16 / 9;
    return (
        <div
            className="relative mx-auto w-full overflow-hidden rounded-3xl border border-slate-200 shadow-2xl"
            // Keep tall covers within the screen: narrow the box instead of cropping.
            style={{ aspectRatio: shape, maxWidth: `min(100%, calc(80svh * ${shape}))` }}
        >
            <CmsImage image={image} alt={alt} sizes={sizes} loading="eager" fetchPriority="high" />
        </div>
    );
}
