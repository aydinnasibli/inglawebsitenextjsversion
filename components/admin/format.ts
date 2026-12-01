// Azerbaijani dates in Baku time, formatted by hand: browsers ship incomplete
// "az" locale data (Chrome prints "2026 M12 1"), so Intl would render one thing
// on the server and another in the browser. Baku has been UTC+4 all year since 2016.
const MONTHS = [
    "yanvar", "fevral", "mart", "aprel", "may", "iyun",
    "iyul", "avqust", "sentyabr", "oktyabr", "noyabr", "dekabr",
];
const BAKU_OFFSET_MS = 4 * 60 * 60 * 1000;

function bakuParts(iso: string) {
    const d = new Date(new Date(iso).getTime() + BAKU_OFFSET_MS);
    const pad = (n: number) => String(n).padStart(2, "0");
    return {
        day: d.getUTCDate(),
        month: MONTHS[d.getUTCMonth()],
        year: d.getUTCFullYear(),
        time: `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`,
    };
}

/** "1 dekabr 2026, 14:36" */
export function formatDateTime(iso: string): string {
    const p = bakuParts(iso);
    return `${p.day} ${p.month} ${p.year}, ${p.time}`;
}

/** "1 dekabr 2026" */
export function formatDate(iso: string): string {
    const p = bakuParts(iso);
    return `${p.day} ${p.month} ${p.year}`;
}

const ISO_PATTERN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/;

export function looksLikeIsoDate(value: string): boolean {
    return ISO_PATTERN.test(value);
}
