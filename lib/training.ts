/** CMS stores English level slugs; the UI is Azerbaijani everywhere. */
export const TRAINING_LEVEL_LABELS: Record<string, string> = {
    beginner: "Başlanğıc",
    intermediate: "Orta",
    advanced: "Qabaqcıl",
};

export function trainingLevelLabel(level?: string): string | undefined {
    if (!level) return undefined;
    return TRAINING_LEVEL_LABELS[level] ?? level;
}
