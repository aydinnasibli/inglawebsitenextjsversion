/**
 * The one way dates are printed on the site, the admin and in emails:
 * Azerbaijani month names in Baku time, e.g. "1 dekabr 2026".
 *
 * Formatted by hand on purpose. toLocaleDateString("az-AZ") depends on the
 * runtime's locale data: Chrome has none for Azerbaijani and prints
 * "2026 M12 1", Node prints something else, so server and browser disagree
 * (hydration errors) and visitors see garbage. Baku has been UTC+4 all year
 * since 2016, so a fixed offset is exact.
 */

const MONTHS = [
    "yanvar", "fevral", "mart", "aprel", "may", "iyun",
    "iyul", "avqust", "sentyabr", "oktyabr", "noyabr", "dekabr",
];

const BAKU_OFFSET_MS = 4 * 60 * 60 * 1000;

type DateInput = string | Date;

function parts(value: DateInput) {
    const d = new Date(new Date(value).getTime() + BAKU_OFFSET_MS);
    return {
        day: d.getUTCDate(),
        month: d.getUTCMonth(),
        year: d.getUTCFullYear(),
        hours: String(d.getUTCHours()).padStart(2, "0"),
        minutes: String(d.getUTCMinutes()).padStart(2, "0"),
    };
}

function isValid(value: DateInput | null | undefined): value is DateInput {
    return value !== null && value !== undefined && value !== "" && !Number.isNaN(new Date(value).getTime());
}

/** "1 dekabr 2026" (empty string for a missing or invalid date). */
export function formatDate(value: DateInput | null | undefined): string {
    if (!isValid(value)) return "";
    const p = parts(value);
    return `${p.day} ${MONTHS[p.month]} ${p.year}`;
}

/** "1 dekabr 2026, 14:36" */
export function formatDateTime(value: DateInput | null | undefined): string {
    if (!isValid(value)) return "";
    const p = parts(value);
    return `${p.day} ${MONTHS[p.month]} ${p.year}, ${p.hours}:${p.minutes}`;
}

/**
 * "19 may 2026", "19–21 may 2026", "19 may – 2 iyun 2026",
 * "28 dekabr 2026 – 3 yanvar 2027".
 */
export function formatDateRange(start: DateInput | null | undefined, end?: DateInput | null): string {
    if (!isValid(start)) return "";
    if (!isValid(end)) return formatDate(start);
    const a = parts(start);
    const b = parts(end);
    if (a.year === b.year && a.month === b.month) {
        return a.day === b.day ? formatDate(start) : `${a.day}–${b.day} ${MONTHS[b.month]} ${b.year}`;
    }
    if (a.year === b.year) return `${a.day} ${MONTHS[a.month]} – ${b.day} ${MONTHS[b.month]} ${b.year}`;
    return `${formatDate(start)} – ${formatDate(end)}`;
}
