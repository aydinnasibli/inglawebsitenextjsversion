/**
 * Icon vocabulary for homepage bento cards.
 *
 * Values are kept as the original Material Symbol names so existing CMS
 * documents keep rendering after the switch to lucide icons. This module holds
 * no icon components, so the admin's field config can import it without
 * pulling lucide-react into the admin form bundle.
 */
export const BENTO_ICONS = [
    { value: 'language', title: 'Dil kursları' },
    { value: 'public', title: 'Qlobus / Xaricdə təhsil' },
    { value: 'child_care', title: 'Uşaq / Preschool' },
    { value: 'workspace_premium', title: 'Sertifikat / Mükafat' },
    { value: 'school', title: 'Təhsil / Məzuniyyət' },
    { value: 'groups', title: 'Qrup / Komanda' },
    { value: 'star', title: 'Ulduz' },
    { value: 'menu_book', title: 'Kitab' },
    { value: 'flight_takeoff', title: 'Səyahət' },
    { value: 'verified', title: 'Təsdiqlənmiş' },
    { value: 'support_agent', title: 'Dəstək' },
    { value: 'event', title: 'Tədbir / Təqvim' },
] as const;

export type BentoIconName = (typeof BENTO_ICONS)[number]['value'];
