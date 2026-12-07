/**
 * Field definitions for the admin forms. Plain data only (no functions), so the
 * same config is read by server components, the server actions that validate
 * input (lib/admin/validation.ts) and the client form (components/admin/).
 */

export interface Option {
    value: string
    label: string
}

interface Base {
    name: string
    label: string
    help?: string
    required?: boolean
    /** Rarely needed (slug, SEO): shown in the closed "Əlavə parametrlər" section. */
    advanced?: boolean
    /** When left empty, saved with the value of this other field instead. */
    fallbackFrom?: string
}

export type Field =
    | (Base & { type: 'text' | 'textarea' | 'url' | 'email' | 'link'; max?: number; rows?: number })
    | (Base & { type: 'slug'; source: string })
    | (Base & { type: 'number'; min?: number; max?: number; integer?: boolean; defaultValue?: number })
    | (Base & { type: 'boolean'; defaultValue?: boolean })
    | (Base & {
          type: 'datetime'
          /** New entries start with the current time. */
          defaultNow?: boolean
          /** Name of another datetime field this one may not be earlier than. */
          notBefore?: string
      })
    | (Base & { type: 'select'; options: Option[]; defaultValue?: string })
    | (Base & {
          type: 'image'
          caption?: boolean
          /** Crop, focus point and fit, previewed in the frames blog and news covers appear in. */
          framing?: boolean
      })
    | (Base & { type: 'gallery' })
    | (Base & { type: 'stringList' })
    | (Base & { type: 'objectList'; fields: Field[]; itemTitle: string })
    | (Base & { type: 'object'; fields: Field[] })
    | (Base & { type: 'richText' })
    | (Base & { type: 'reference'; collection: string })
    | (Base & { type: 'references'; collection: string })

export type FieldType = Field['type']

/** Short fields that sit in the narrow side column on wide screens. */
export function isSideField(field: Field): boolean {
    return ['boolean', 'select', 'datetime', 'number', 'reference', 'references', 'slug'].includes(field.type)
}

// ─── Defaults ────────────────────────────────────────────────────────────────

export type FormValues = Record<string, unknown>

export function defaultValue(field: Field): unknown {
    switch (field.type) {
        case 'boolean':
            return field.defaultValue ?? false
        case 'number':
            return field.defaultValue ?? null
        case 'select':
            return field.defaultValue ?? ''
        case 'gallery':
        case 'stringList':
        case 'objectList':
        case 'references':
            return []
        case 'object':
            return defaultValues(field.fields)
        case 'image':
        case 'datetime':
        case 'reference':
            return null
        default:
            return ''
    }
}

export function defaultValues(fields: Field[]): FormValues {
    return Object.fromEntries(fields.map((f) => [f.name, defaultValue(f)]))
}

// ─── Slugs ───────────────────────────────────────────────────────────────────

const TRANSLITERATION: Record<string, string> = {
    ə: 'e', ı: 'i', ö: 'o', ü: 'u', ş: 's', ç: 'c', ğ: 'g',
    Ə: 'e', İ: 'i', Ö: 'o', Ü: 'u', Ş: 's', Ç: 'c', Ğ: 'g',
}

const MAX_SLUG = 96

/** "Xaricdə Təhsil — İngiltərə" → "xaricde-tehsil-ingiltere" */
export function slugify(input: string): string {
    const full = input
        .replace(/[əıöüşçğƏİÖÜŞÇĞ]/g, (ch) => TRANSLITERATION[ch] ?? ch)
        .normalize('NFKD')
        .replace(/[̀-ͯ]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
    if (full.length <= MAX_SLUG) return full
    // Cut at the last whole word that fits, not mid-word ("...-daskend-f").
    const cut = full.slice(0, MAX_SLUG + 1)
    const dash = cut.lastIndexOf('-')
    return (dash > MAX_SLUG / 2 ? cut.slice(0, dash) : full.slice(0, MAX_SLUG)).replace(/-+$/, '')
}

export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

// ─── Dates ───────────────────────────────────────────────────────────────────

// Editors work in Baku time. Azerbaijan has been UTC+4 all year since 2016, so a
// fixed offset is exact, and it renders identically on the server and in the
// browser (a browser-local conversion would cause hydration mismatches).
const BAKU_OFFSET = '+04:00'
const BAKU_OFFSET_MS = 4 * 60 * 60 * 1000

/** ISO string → "YYYY-MM-DDTHH:mm" for <input type="datetime-local">. */
export function isoToBakuLocal(iso: string | null | undefined): string {
    if (!iso) return ''
    const date = new Date(iso)
    if (Number.isNaN(date.getTime())) return ''
    return new Date(date.getTime() + BAKU_OFFSET_MS).toISOString().slice(0, 16)
}

/** "YYYY-MM-DDTHH:mm" in Baku time → ISO string (UTC). */
export function bakuLocalToIso(local: string): string | null {
    if (!local) return null
    const date = new Date(`${local}:00${BAKU_OFFSET}`)
    return Number.isNaN(date.getTime()) ? null : date.toISOString()
}

// ─── Database row → form state ───────────────────────────────────────────────

function toFormValue(field: Field, value: unknown): unknown {
    if (value === null || value === undefined) return defaultValue(field)
    switch (field.type) {
        case 'datetime':
            return value instanceof Date ? value.toISOString() : String(value)
        case 'boolean':
            return Boolean(value)
        case 'number':
            return typeof value === 'number' ? value : Number(value)
        case 'object':
            return toFormValues(field.fields, value as Record<string, unknown>)
        case 'objectList':
            return Array.isArray(value)
                ? value.map((item) => toFormValues(field.fields, item as Record<string, unknown>))
                : []
        default:
            return value
    }
}

/** Normalizes a stored row (nulls, Dates, partial jsonb) into complete form state. */
export function toFormValues(fields: Field[], row: Record<string, unknown> | null | undefined): FormValues {
    return Object.fromEntries(fields.map((f) => [f.name, toFormValue(f, row?.[f.name])]))
}
