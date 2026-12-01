import type { ReactNode } from "react";

/**
 * The body of a programme detail page: the main column, a sidebar and an
 * optional block under the main column.
 *
 * - Phone and tablet: one column in source order (main, sidebar, after).
 * - Large screens: main takes two thirds; the sidebar sits in the last third
 *   and stays in view (sticky) for the whole page, so the register button in
 *   it is always one click away. `after` goes under the main column there
 *   rather than under the sidebar, so the sticky sidebar stays short.
 */
export default function ProgramLayout({
    main,
    sidebar,
    after,
    className = "mt-12",
}: {
    main: ReactNode;
    sidebar: ReactNode;
    after?: ReactNode;
    className?: string;
}) {
    return (
        <div className={`container-page grid grid-cols-1 lg:grid-cols-3 gap-x-12 2xl:gap-x-16 gap-y-10 items-start ${className}`}>
            <div className="lg:col-span-2 flex flex-col gap-10 min-w-0">{main}</div>
            <aside
                className={`lg:col-start-3 lg:row-start-1 lg:sticky lg:top-28 flex flex-col gap-6 min-w-0 ${after ? "lg:row-span-2" : ""}`}
            >
                {sidebar}
            </aside>
            {after && <div className="lg:col-span-2 min-w-0">{after}</div>}
        </div>
    );
}
