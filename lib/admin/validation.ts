import 'server-only'

import { z } from 'zod'

import { isAllowedImageSrc, isSitePath, sanitizeRichText } from '@/lib/rich-text'

import { SLUG_PATTERN, type Field } from './fields'

/**
 * Builds the Zod schema for a collection from its field config. This is the
 * server-side gate for everything the admin form sends: the browser's state is
 * never trusted, and the parsed output is exactly what gets written.
 */

const REQUIRED = 'Bu sahəni doldurun.'
const tooLong = (max: number) => `Ən çoxu ${max} simvol olmalıdır.`
const tooMany = (max: number) => `Ən çoxu ${max} bənd əlavə etmək olar.`
const CHOOSE = 'Siyahıdan birini seçin.'

function isHttpUrl(value: string): boolean {
    try {
        const url = new URL(value)
        return url.protocol === 'https:' || url.protocol === 'http:'
    } catch {
        return false
    }
}

const emptyToNull = (v: string) => (v === '' ? null : v)

function textSchema(field: Extract<Field, { type: 'text' | 'textarea' | 'url' | 'email' | 'link' }>) {
    let base = z.string().trim().max(field.max ?? 20000, tooLong(field.max ?? 20000))
    if (field.type === 'url') {
        base = base.refine((v) => v === '' || isHttpUrl(v), 'https:// ilə başlayan tam ünvan daxil edin.')
    }
    if (field.type === 'link') {
        // A site path or a full http(s) URL. Blocks other schemes and "//host".
        base = base.refine(
            (v) => v === '' || isSitePath(v) || isHttpUrl(v),
            'Saytdaxili yol (məsələn, /services) və ya https:// ilə başlayan tam ünvan daxil edin.',
        )
    }
    if (field.type === 'email') {
        base = base.refine((v) => v === '' || z.email().safeParse(v).success, 'Düzgün e-poçt ünvanı daxil edin.')
    }
    if (field.required) return base.min(1, REQUIRED)
    return base.nullable().transform((v) => (v == null ? null : emptyToNull(v)))
}

const percent = z.number().min(0).max(100)

const imageAsset = z.object({
    url: z.string().refine((v) => isAllowedImageSrc(v), 'Şəkilləri idarəetmə paneli vasitəsilə yükləyin.'),
    alt: z.string().trim().max(300, tooLong(300)).optional().transform((v) => v || undefined),
    caption: z.string().trim().max(300, tooLong(300)).optional().transform((v) => v || undefined),
    width: z.number().int().positive().optional(),
    height: z.number().int().positive().optional(),
    focus: z.object({ x: percent, y: percent }).optional(),
    fit: z.literal('contain').optional(),
    source: z
        .object({
            url: z.string().refine((v) => isAllowedImageSrc(v), 'Şəkilləri idarəetmə paneli vasitəsilə yükləyin.'),
            width: z.number().int().positive().optional(),
            height: z.number().int().positive().optional(),
        })
        .optional(),
    crop: z
        .object({ x: percent, y: percent, width: percent, height: percent, aspect: z.string().max(20) })
        .optional(),
})

/** Drops empty values so jsonb objects only hold what was filled in. */
function compact(value: Record<string, unknown>): Record<string, unknown> | null {
    const entries = Object.entries(value).filter(
        ([, v]) => v !== null && v !== undefined && v !== '' && !(Array.isArray(v) && v.length === 0),
    )
    return entries.length > 0 ? Object.fromEntries(entries) : null
}

function fieldSchema(field: Field): z.ZodType {
    switch (field.type) {
        case 'text':
        case 'textarea':
        case 'url':
        case 'email':
        case 'link':
            return textSchema(field)

        case 'slug':
            // Empty is allowed here; saveEntry fills it from the source field.
            return z
                .string()
                .trim()
                .toLowerCase()
                .max(96, tooLong(96))
                .refine((v) => v === '' || SLUG_PATTERN.test(v), 'Yalnız kiçik a–z hərflərindən, rəqəmlərdən və defisdən (-) istifadə edin.')

        case 'number': {
            let n = z.number({ error: 'Rəqəm daxil edin.' }).finite('Rəqəm daxil edin.')
            if (field.integer) n = n.int('Tam ədəd daxil edin.')
            // Integer columns are Postgres int4; anything bigger would fail in
            // the database with a vague error instead of here on the field.
            const max = field.max ?? (field.integer ? 2_147_483_647 : 1_000_000_000)
            const min = field.min ?? (field.integer ? -2_147_483_648 : -1_000_000_000)
            n = n.min(min, `Ən azı ${min} olmalıdır.`).max(max, `Ən çoxu ${max} olmalıdır.`)
            return field.required ? n : n.nullable()
        }

        case 'boolean':
            return z.boolean()

        case 'datetime': {
            const date = z.iso.datetime({ offset: true, error: 'Düzgün tarix və vaxt daxil edin.' }).transform((v) => new Date(v))
            if (!field.required) return date.nullable()
            // An empty required date arrives as null: say "fill it in", not "invalid".
            return z
                .string({ error: REQUIRED })
                .nullable()
                .refine((v) => v !== null && v !== '', REQUIRED)
                .pipe(date)
        }

        case 'select': {
            const values = field.options.map((o) => o.value) as [string, ...string[]]
            const choice = z.enum(values, { error: CHOOSE })
            if (field.required) return choice
            return z.union([choice, z.literal('').transform(() => null), z.null()], { error: CHOOSE })
        }

        case 'image':
            return field.required ? imageAsset.nullable().refine((v) => v !== null, REQUIRED) : imageAsset.nullable()

        case 'gallery':
            return z.array(imageAsset).max(60, 'Ən çoxu 60 şəkil əlavə etmək olar.')

        case 'stringList':
            return z
                .array(z.string().trim().max(500, tooLong(500)))
                .max(100, tooMany(100))
                .transform((items) => items.filter(Boolean))

        case 'objectList': {
            const item = z.object(Object.fromEntries(field.fields.map((f) => [f.name, fieldSchema(f)])))
            return z
                .array(item)
                .max(100, tooMany(100))
                .transform((items) => items.map(compact).filter((v): v is Record<string, unknown> => v !== null))
        }

        case 'object':
            return z
                .object(Object.fromEntries(field.fields.map((f) => [f.name, fieldSchema(f)])))
                .transform(compact)

        case 'richText': {
            const html = z
                .string()
                .max(500_000, 'Mətn çox uzundur, onu qısaldın.')
                .nullable()
                .transform((v) => sanitizeRichText(v))
            return field.required ? html.refine((v) => v !== null, REQUIRED) : html
        }

        case 'reference':
            return field.required
                ? z.uuid(REQUIRED)
                : z.union([z.uuid(CHOOSE), z.literal('').transform(() => null), z.null()], { error: CHOOSE })

        case 'references':
            return z
                .array(z.uuid(CHOOSE))
                .max(50, 'Ən çoxu 50 seçim etmək olar.')
                .transform((ids) => [...new Set(ids)])
    }
}

export function buildSchema(fields: Field[]) {
    return z.object(Object.fromEntries(fields.map((f) => [f.name, fieldSchema(f)])))
}

/** Flattens Zod issues to { "field.path": "message" }, first message per path. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
    const out: Record<string, string> = {}
    for (const issue of error.issues) {
        const key = issue.path.join('.')
        if (!(key in out)) out[key] = issue.message
    }
    return out
}
