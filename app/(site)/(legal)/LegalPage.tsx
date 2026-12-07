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
                width (18px text in 44rem is about 70 characters a line). From lg the
                section list fills the space to the right and follows the reader. */}
            <div className="container-page py-14 md:py-20 lg:grid lg:grid-cols-[minmax(0,var(--container-measure))_minmax(0,17rem)] lg:justify-between lg:gap-16">
                <div className="min-w-0">
                    <div className="flex flex-col gap-10">
                        {sections.map((section, i) => (
                            <section key={section.heading} id={`bolme-${i + 1}`} className="flex flex-col gap-3">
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
                            <a href="mailto:info@inglaschool.com" className="link-accent font-semibold">
                                info@inglaschool.com
                            </a>{" "}
                            ünvanına yazın və ya{" "}
                            <Link href="/contact" className="link-accent font-semibold">
                                əlaqə səhifəsindən
                            </Link>{" "}
                            bizimlə əlaqə saxlayın.
                        </p>
                    </div>
                </div>

                <nav aria-label="Mündəricat" className="hidden lg:block sticky top-28 self-start">
                    <ol className="flex flex-col border-l-2 border-slate-200">
                        {sections.map((section, i) => (
                            <li key={section.heading}>
                                <a
                                    href={`#bolme-${i + 1}`}
                                    className="-ml-0.5 flex min-h-11 items-center border-l-2 border-transparent py-2 pl-4 text-sm font-medium text-slate-600 hover:border-primary hover:text-slate-900 transition-colors"
                                >
                                    {section.heading}
                                </a>
                            </li>
                        ))}
                    </ol>
                </nav>
            </div>
        </div>
    );
}
