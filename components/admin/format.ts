export { formatDate, formatDateTime } from "@/lib/format-date";

const ISO_PATTERN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/;

export function looksLikeIsoDate(value: string): boolean {
    return ISO_PATTERN.test(value);
}
