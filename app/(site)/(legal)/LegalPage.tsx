import Link from "next/link";
import { formatDate } from "@/lib/format-date";
import PageHeader from "@/components/PageHeader";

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

export default function LegalPage({ title, intro, lastUpdated, sections }: LegalPageProps) {
    return (
        <div className="flex-1 bg-background-light text-slate-900">
            <PageHeader
                breadcrumbs={[{ label: "Ana Səhifə", href: "/" }, { label: title }]}
                title={title}
                description={<p>{intro}</p>}
            >
                <p className="text-slate-500 text-xs mt-6">
                    Son yenilənmə:{" "}
                    <time dateTime={lastUpdated}>{formatDate(lastUpdated)}</time>
                </p>
            </PageHeader>

            {/* Body: aligned with the header on the page container, the text held to a reading
                width (18px text in 44rem is about 70 characters a line). */}
            <div className="container-page py-14 md:py-20">
                <div className="max-w-measure">
                    <div className="flex flex-col gap-10">
                        {sections.map((section) => (
                            <section key={section.heading} className="flex flex-col gap-3">
                                <h2 className="text-xl md:text-2xl font-black text-slate-900">
                                    {section.heading}
                                </h2>
                                {section.paragraphs?.map((paragraph) => (
                                    <p key={paragraph} className="text-slate-600 md:text-lg leading-relaxed">
                                        {paragraph}
                                    </p>
                                ))}
                                {section.bullets && section.bullets.length > 0 && (
                                    <ul className="flex flex-col gap-2 mt-1">
                                        {section.bullets.map((bullet) => (
                                            <li key={bullet} className="flex gap-3 text-slate-600 md:text-lg leading-relaxed">
                                                <span className="mt-2 md:mt-2.5 size-1.5 rounded-full bg-primary shrink-0" aria-hidden="true" />
                                                <span>{bullet}</span>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </section>
                        ))}
                    </div>

                    <div className="mt-14 pt-8 border-t border-slate-200">
                        <p className="text-slate-600 md:text-lg leading-relaxed">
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
        </div>
    );
}
