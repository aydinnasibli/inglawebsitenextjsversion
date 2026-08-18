import Image from "next/image";
import type { PortableTextComponents } from "@portabletext/react";
import { urlFor } from "@/sanity/lib/image";

/**
 * Shared Portable Text renderer for every CMS body field.
 *
 * Heading styles are rendered one level down from what the editor picked: the
 * page title is already the document's only <h1>, so a "Heading 1" in the body
 * becomes an <h2> element while keeping its visual size.
 */
export const portableTextComponents: PortableTextComponents = {
    types: {
        image: ({ value }) => {
            if (!value?.asset?._ref) return null;
            return (
                <div className="relative w-full h-[400px] my-8 rounded-2xl overflow-hidden shadow-lg border border-slate-200">
                    <Image
                        src={urlFor(value).url()}
                        alt={value.alt || ""}
                        fill
                        sizes="(max-width: 800px) 100vw, 800px"
                        className="object-cover"
                    />
                    {value.caption && (
                        <div className="absolute bottom-0 left-0 right-0 bg-black/60 p-4 backdrop-blur-sm">
                            <p className="text-sm text-white text-center">{value.caption}</p>
                        </div>
                    )}
                </div>
            );
        },
    },
    block: {
        h1: ({ children }) => <h2 className="text-4xl font-bold mt-12 mb-6 text-slate-900 leading-tight">{children}</h2>,
        h2: ({ children }) => <h3 className="text-3xl font-bold mt-10 mb-5 text-slate-900 leading-tight">{children}</h3>,
        h3: ({ children }) => <h4 className="text-2xl font-bold mt-8 mb-4 text-slate-900 leading-tight">{children}</h4>,
        h4: ({ children }) => <h5 className="text-xl font-bold mt-6 mb-3 text-slate-900 leading-tight">{children}</h5>,
        normal: ({ children }) => <p className="text-slate-600 mb-6 leading-relaxed text-lg">{children}</p>,
        blockquote: ({ children }) => (
            <blockquote className="border-l-4 border-primary pl-6 my-8 italic text-slate-700 bg-primary/5 py-4 pr-4 rounded-r-lg">
                {children}
            </blockquote>
        ),
    },
    list: {
        bullet: ({ children }) => <ul className="list-disc pl-6 mb-6 space-y-2 text-slate-600 text-lg marker:text-primary">{children}</ul>,
        number: ({ children }) => <ol className="list-decimal pl-6 mb-6 space-y-2 text-slate-600 text-lg marker:text-primary font-bold">{children}</ol>,
    },
    marks: {
        strong: ({ children }) => <strong className="font-bold text-slate-900">{children}</strong>,
        em: ({ children }) => <em className="italic">{children}</em>,
        link: ({ children, value }) => {
            const href: string = value?.href ?? "#";
            const isExternal = !href.startsWith("/");
            return (
                <a
                    href={href}
                    rel={isExternal ? "noreferrer noopener" : undefined}
                    className="text-primary hover:underline font-medium transition-colors"
                >
                    {children}
                </a>
            );
        },
    },
};
