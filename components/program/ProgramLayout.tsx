import type { ReactNode } from "react";

/**
 * The body of a programme detail page: an optional lead, the main column, a
 * sidebar and an optional block under the main column.
 *
 * - Phone and tablet: one column in source order (lead, sidebar, main,
 *   after). The lead is the short intro, so the sidebar's facts (duration,
 *   schedule) and register button come right after it instead of under the
 *   whole description and gallery.
 * - Large screens: lead and main take two thirds; the sidebar sits in the
 *   last third and stays in view (sticky) for the whole page, so the register
 *   button in it is always one click away. `after` goes under the main column
 *   there rather than under the sidebar, so the sticky sidebar stays short.
 */
export default function ProgramLayout({
    lead,
    main,
    sidebar,
    after,
    className = "mt-12",
}: {
    lead?: ReactNode;
    main: ReactNode;
    sidebar: ReactNode;
    after?: ReactNode;
    className?: string;
}) {
    // The sidebar spans every row of the left column.
    const rows = 1 + (lead ? 1 : 0) + (after ? 1 : 0);
    const rowSpan = rows === 3 ? "lg:row-span-3" : rows === 2 ? "lg:row-span-2" : "";

    return (
        <div className={`container-page grid grid-cols-1 lg:grid-cols-3 gap-x-12 2xl:gap-x-16 gap-y-10 items-start ${className}`}>
            {lead && <div className="lg:col-span-2 flex flex-col gap-10 min-w-0">{lead}</div>}
            <aside
                className={`lg:col-start-3 lg:row-start-1 lg:sticky lg:top-28 flex flex-col gap-6 min-w-0 ${rowSpan}`}
            >
                {sidebar}
            </aside>
            <div className="lg:col-span-2 flex flex-col gap-10 min-w-0">{main}</div>
            {after && <div className="lg:col-span-2 min-w-0">{after}</div>}
        </div>
    );
}
