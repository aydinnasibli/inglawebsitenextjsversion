import { CheckCircle2, ClipboardList, Info, Star, Users, type LucideIcon } from "lucide-react";

/**
 * The first card of a programme page: the short description, then who the
 * programme is for and what it asks of you, so a visitor can tell at a glance
 * whether it fits them. Lists render only when they have items.
 */
export function ProgramIntro({
    title = "Xidmət Haqqında",
    lead,
    audience = [],
    requirements = [],
}: {
    title?: string;
    lead?: string | null;
    audience?: string[];
    requirements?: string[];
}) {
    const lists = [
        { key: "audience", Icon: Users, heading: "Kimlər üçün", items: audience },
        { key: "requirements", Icon: ClipboardList, heading: "Tələblər", items: requirements },
    ].filter((list) => list.items.length > 0);

    return (
        <section aria-labelledby="program-intro" className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 md:p-10 shadow-sm">
            <h2 id="program-intro" className="text-2xl font-bold mb-6 flex items-center gap-2">
                <Info aria-hidden="true" className="w-6 h-6 text-primary shrink-0" />
                {title}
            </h2>
            {lead && (
                <p className="text-lg text-slate-600 leading-relaxed font-medium max-w-measure">{lead}</p>
            )}

            {lists.length > 0 && (
                <>
                    <div className="w-full h-px bg-slate-100 my-8" />
                    <div className={`grid grid-cols-1 gap-8 ${lists.length > 1 ? "sm:grid-cols-2" : ""}`}>
                        {lists.map(({ key, Icon, heading, items }) => (
                            <ProgramChecklist key={key} Icon={Icon} heading={heading} items={items} />
                        ))}
                    </div>
                </>
            )}
        </section>
    );
}

function ProgramChecklist({ Icon, heading, items }: { Icon: LucideIcon; heading: string; items: string[] }) {
    return (
        <div>
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                <Icon aria-hidden="true" className="w-5 h-5 text-primary shrink-0" />
                {heading}
            </h3>
            <ul className="flex flex-col gap-3">
                {items.map((item, i) => (
                    <li key={i} className="flex items-start gap-2 text-base text-slate-600 leading-snug">
                        <CheckCircle2 aria-hidden="true" className="w-4 h-4 text-primary shrink-0 mt-1" />
                        {item}
                    </li>
                ))}
            </ul>
        </div>
    );
}

/** "Əsas Xüsusiyyətlər": the format and features of a programme. */
export function ProgramFeatures({ items }: { items: { feature: string; description?: string }[] }) {
    if (items.length === 0) return null;
    return (
        <section aria-labelledby="program-features" className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
            <h2 id="program-features" className="text-2xl font-bold mb-6 flex items-center gap-2">
                <CheckCircle2 aria-hidden="true" className="w-6 h-6 text-primary shrink-0" />
                Əsas Xüsusiyyətlər
            </h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5">
                {items.map((f, i) => (
                    <li key={i} className="flex gap-3">
                        <Star aria-hidden="true" className="w-5 h-5 text-primary fill-primary shrink-0 mt-0.5" />
                        <div>
                            <p className="font-bold text-slate-900 text-sm md:text-base">{f.feature}</p>
                            {f.description && (
                                <p className="text-sm text-slate-500 mt-1 leading-relaxed">{f.description}</p>
                            )}
                        </div>
                    </li>
                ))}
            </ul>
        </section>
    );
}
