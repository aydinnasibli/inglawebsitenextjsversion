import Link from "next/link";
import { ChevronRight } from "lucide-react";

export interface LegalSection {
    heading: string;
    /** Rendered as paragraphs, in order. */
    paragraphs?: string[];
    /** Rendered as a bulleted list under the paragraphs. */
    bullets?: string[];
}

interface LegalPageProps {
    title: string;
    intro: string;
    /** ISO date — shown to the reader and used as the <time> value. */
    lastUpdated: string;
    sections: LegalSection[];
}

function formatDate(iso: string) {
    return new Date(iso).toLocaleDateString("az-AZ", {
        year: "numeric",
        month: "long",
        day: "numeric",
    });
}

export default function LegalPage({ title, intro, lastUpdated, sections }: LegalPageProps) {
    return (
        <div className="flex-1 bg-background-light text-slate-900">
            {/* Page header */}
            <div className="relative overflow-hidden bg-slate-900">
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffd90008_1px,transparent_1px),linear-gradient(to_bottom,#ffd90008_1px,transparent_1px)] bg-size-[40px_40px] pointer-events-none" />
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-primary/5 rounded-full blur-3xl pointer-events-none" />
                <div className="relative z-10 max-w-[900px] mx-auto px-6 md:px-10 py-14 md:py-20">
                    <div className="flex items-center gap-2 text-slate-500 text-xs font-medium mb-6">
                        <Link href="/" className="hover:text-primary transition-colors">Ana Səhifə</Link>
                        <ChevronRight className="w-3 h-3" aria-hidden="true" />
                        <span className="text-primary">{title}</span>
                    </div>
                    <h1 className="text-white text-3xl md:text-5xl font-black leading-tight tracking-tight">
                        {title}
                    </h1>
                    <p className="text-slate-400 text-base md:text-lg leading-relaxed mt-4">{intro}</p>
                    <p className="text-slate-500 text-xs mt-6">
                        Son yenilənmə:{" "}
                        <time dateTime={lastUpdated}>{formatDate(lastUpdated)}</time>
                    </p>
                </div>
            </div>

            {/* Body */}
            <div className="max-w-[900px] mx-auto px-6 md:px-10 py-14 md:py-20">
                <div className="flex flex-col gap-10">
                    {sections.map((section) => (
                        <section key={section.heading} className="flex flex-col gap-3">
                            <h2 className="text-xl md:text-2xl font-black text-slate-900">
                                {section.heading}
                            </h2>
                            {section.paragraphs?.map((paragraph) => (
                                <p key={paragraph} className="text-slate-600 leading-relaxed">
                                    {paragraph}
                                </p>
                            ))}
                            {section.bullets && section.bullets.length > 0 && (
                                <ul className="flex flex-col gap-2 mt-1">
                                    {section.bullets.map((bullet) => (
                                        <li key={bullet} className="flex gap-3 text-slate-600 leading-relaxed">
                                            <span className="mt-2 size-1.5 rounded-full bg-primary shrink-0" aria-hidden="true" />
                                            <span>{bullet}</span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </section>
                    ))}
                </div>

                <div className="mt-14 pt-8 border-t border-slate-200">
                    <p className="text-slate-600 leading-relaxed">
                        Bu sənədlə bağlı sualınız varsa,{" "}
                        <a href="mailto:info@inglaschool.com" className="text-primary font-semibold hover:underline">
                            info@inglaschool.com
                        </a>{" "}
                        ünvanına yazın və ya{" "}
                        <Link href="/contact" className="text-primary font-semibold hover:underline">
                            əlaqə səhifəsindən
                        </Link>{" "}
                        bizimlə əlaqə saxlayın.
                    </p>
                </div>
            </div>
        </div>
    );
}
