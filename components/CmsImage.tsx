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
     * Crop to the frame even when the editor chose "show the whole image":
     * for thumbnails too small for a letterboxed picture to read.
     */
    alwaysCover?: boolean;
};

/**
 * An uploaded image filling its (positioned) parent the way the editor framed
 * it in the admin: cropped to the frame around its focus point, or, with
 * fit "contain", shown whole over a blurred copy of itself.
 */
export function CmsImage({ image, alwaysCover, className, alt, ...props }: CmsImageProps) {
    if (image.fit === "contain" && !alwaysCover) {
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
