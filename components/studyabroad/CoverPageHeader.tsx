import Image from "next/image";
import type { ComponentProps } from "react";
import PageHeader from "@/components/PageHeader";

type CoverPageHeaderProps = ComponentProps<typeof PageHeader> & {
    /** Photo shown faintly behind the header. Without one this is a plain PageHeader. */
    cover?: string | null;
    /** How faint the photo is, e.g. "opacity-40". */
    coverClassName: string;
    /** The dark gradient over the photo that keeps the text readable. */
    overlayClassName: string;
    /** Repeat PageHeader's soft yellow glow above the photo (country pages had it, fair pages didn't). */
    glow?: boolean;
};

/**
 * PageHeader with a cover photo behind it (country, university and fair pages).
 *
 * PageHeader has no background slot, so the photo goes in a layer stacked over
 * the header's own dark background and under its content (which sits at z-10).
 * The grid pattern, and the glow where asked, are repeated above the photo so
 * the layers paint in the same order as the old hand-written headers.
 */
export default function CoverPageHeader({
    cover,
    coverClassName,
    overlayClassName,
    glow = false,
    ...header
}: CoverPageHeaderProps) {
    if (!cover) return <PageHeader {...header} />;

    return (
        <div className="relative isolate">
            <PageHeader {...header} />
            <div aria-hidden="true" className="absolute inset-0 z-1 overflow-hidden pointer-events-none">
                <Image src={cover} alt="" fill sizes="100vw" priority className={`object-cover ${coverClassName}`} />
                <div className={`absolute inset-0 ${overlayClassName}`} />
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffd90008_1px,transparent_1px),linear-gradient(to_bottom,#ffd90008_1px,transparent_1px)] bg-size-[40px_40px]" />
                {glow && (
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-primary/5 rounded-full blur-3xl" />
                )}
            </div>
        </div>
    );
}
