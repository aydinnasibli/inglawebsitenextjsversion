import { BENTO_ICONS } from '@/lib/bento-icons'

import type { Field } from './fields'

/**
 * Every content type the admin manages. Field names match the column keys in
 * lib/db/schema.ts one-to-one; lib/admin/tables.ts pairs each key with its table.
 * Display text (labels, help, option labels, groups) is Azerbaijani; names,
 * keys and option values stay English because they are stored data.
 */
export interface Collection {
    /** URL segment: /admin/<key> */
    key: string
    label: string
    /** Lowercase nominative, e.g. "bloq yazısı". Used as "Yeni {singular}". */
    singular: string
    group: string
    titleField: string
    subtitleField?: string
    imageField?: string
    /** Has an isActive column, shown as Visible / Hidden in lists. */
    hasActive: boolean
    sort: { field: string; dir: 'asc' | 'desc' }[]
    /** Public path prefix; the slug is appended for the "View on site" link. */
    publicPath?: string
    fields: Field[]
}

// ─── Reusable fields ─────────────────────────────────────────────────────────

const active: Field = {
    name: 'isActive',
    label: 'Aktiv',
    type: 'boolean',
    defaultValue: true,
    help: 'Gizli qeydlər saytın heç bir yerində göstərilmir.',
}

const order: Field = {
    name: 'order',
    label: 'Göstərilmə sırası',
    type: 'number',
    integer: true,
    min: 0,
    defaultValue: 0,
    required: true,
    help: 'Kiçik rəqəm əvvəl göstərilir.',
}

// Google title/description overrides. Empty means the page uses its normal
// title and short description, which is what almost every entry should do.
const SEO_HELP = 'Google-da görünən başlıq. Boş qalsa, adi başlıq istifadə olunur.'
const SEO_DESCRIPTION_HELP = 'Google-da görünən təsvir. Boş qalsa, qısa təsvir istifadə olunur.'

const seoFields: Field[] = [
    { name: 'seoTitle', label: 'SEO başlığı', type: 'text', max: 70, help: SEO_HELP, advanced: true },
    { name: 'seoDescription', label: 'SEO təsviri', type: 'textarea', max: 160, rows: 3, help: SEO_DESCRIPTION_HELP, advanced: true },
]

const keyFeatures: Field = {
    name: 'keyFeatures',
    label: 'Əsas xüsusiyyətlər',
    type: 'objectList',
    itemTitle: 'feature',
    fields: [
        { name: 'feature', label: 'Xüsusiyyət', type: 'text', required: true },
        { name: 'description', label: 'Təsvir', type: 'textarea', rows: 2 },
    ],
}

const seoObject: Field = {
    name: 'seo',
    label: 'SEO',
    type: 'object',
    advanced: true,
    fields: [
        { name: 'title', label: 'SEO başlığı', type: 'text', max: 70, help: SEO_HELP },
        { name: 'description', label: 'SEO təsviri', type: 'textarea', max: 160, rows: 3, help: SEO_DESCRIPTION_HELP },
    ],
}

// ─── Collections ─────────────────────────────────────────────────────────────

export const collections: Collection[] = [
    {
        key: 'homepage-bento',
        label: 'Ana səhifə kartları',
        singular: 'kart',
        group: 'Ana səhifə',
        titleField: 'title',
        subtitleField: 'description',
        imageField: 'image',
        hasActive: true,
        sort: [{ field: 'order', dir: 'asc' }],
        fields: [
            { name: 'title', label: 'Başlıq', type: 'text', required: true },
            { name: 'description', label: 'Təsvir', type: 'textarea', rows: 2, help: 'Kartda göstərilən qısa mətn.' },
            { name: 'image', label: 'Fon və ya əsas şəkil', type: 'image' },
            {
                name: 'icon',
                label: 'İkon',
                type: 'select',
                options: BENTO_ICONS.map((i) => ({ value: i.value, label: i.title })),
                help: 'Kartın yuxarısında göstərilən ikon.',
            },
            { name: 'link', label: 'Link (URL)', type: 'link', help: 'Saytdaxili yol (məsələn, /services) və ya tam URL.' },
            { name: 'linkLabel', label: 'Link mətni', type: 'text', help: 'Düymənin üzərindəki mətn (məsələn, "Ətraflı Bax").' },
            {
                name: 'size',
                label: 'Kartın ölçüsü',
                type: 'select',
                required: true,
                defaultValue: 'small',
                options: [
                    { value: 'large', label: 'Böyük (2×2)' },
                    { value: 'wide', label: 'Üfüqi (2×1)' },
                    { value: 'tall', label: 'Şaquli (1×2)' },
                    { value: 'small', label: 'Kiçik (1×1)' },
                ],
            },
            {
                name: 'variant',
                label: 'Rəng variantı',
                type: 'select',
                required: true,
                defaultValue: 'light',
                options: [
                    { value: 'primary', label: 'Əsas (sarı)' },
                    { value: 'dark', label: 'Tünd' },
                    { value: 'light', label: 'Açıq' },
                    { value: 'image', label: 'Şəkil fonu' },
                ],
            },
            order,
            active,
        ],
    },
    {
        key: 'services',
        label: 'Tədris istiqamətləri',
        singular: 'tədris istiqaməti',
        group: 'Kurslar',
        titleField: 'title',
        subtitleField: 'shortDescription',
        imageField: 'featuredImage',
        hasActive: true,
        sort: [{ field: 'order', dir: 'asc' }],
        publicPath: '/services/',
        fields: [
            { name: 'title', label: 'Başlıq', type: 'text', required: true },
            { name: 'slug', label: 'URL ünvanı (slug)', type: 'slug', source: 'title', required: true, advanced: true, help: 'Səhifənin ünvanı. Başlıqdan avtomatik yaradılır; dəyişsəniz köhnə keçidlər işləməyəcək.' },
            { name: 'shortDescription', label: 'Qısa təsvir', type: 'textarea', required: true, max: 200, rows: 3, help: 'Tədris istiqamətləri siyahısında göstərilir.' },
            { name: 'fullDescription', label: 'Ətraflı təsvir', type: 'richText' },
            { name: 'featuredImage', label: 'Əsas şəkil', type: 'image', required: true },
            { name: 'gallery', label: 'Qalereya', type: 'gallery' },
            keyFeatures,
            { name: 'duration', label: 'Kursun müddəti', type: 'text', help: 'Məsələn, 6 ay, 1 il.' },
            { name: 'priceRange', label: 'Qiymət aralığı', type: 'text', help: 'Məsələn, 200-500 AZN və ya "Qiymət üçün əlaqə saxlayın".' },
            { name: 'scheduleInfo', label: 'Dərs cədvəli', type: 'textarea', rows: 3, help: 'Dərslərin günləri və saatları.' },
            { name: 'requirements', label: 'Tələblər', type: 'stringList', help: 'Kursa qoşulmaq üçün ilkin tələblər.' },
            order,
            active,
            { name: 'isFeatured', label: 'Seçilmiş istiqamət', type: 'boolean', help: 'Tədris istiqamətləri səhifəsində öndə göstərilir.' },
            ...seoFields,
        ],
    },
    {
        key: 'preschool',
        label: 'Məktəbəqədər xidmətlər',
        singular: 'məktəbəqədər xidmət',
        group: 'Kurslar',
        titleField: 'title',
        subtitleField: 'shortDescription',
        imageField: 'featuredImage',
        hasActive: true,
        sort: [{ field: 'order', dir: 'asc' }],
        publicPath: '/preschool/',
        fields: [
            { name: 'title', label: 'Başlıq', type: 'text', required: true, max: 100 },
            { name: 'slug', label: 'URL ünvanı (slug)', type: 'slug', source: 'title', required: true, advanced: true, help: 'Səhifənin ünvanı. Başlıqdan avtomatik yaradılır; dəyişsəniz köhnə keçidlər işləməyəcək.' },
            { name: 'shortDescription', label: 'Qısa təsvir', type: 'textarea', required: true, max: 300, rows: 3, help: 'Xidmətlər siyahısında göstərilir.' },
            { name: 'fullDescription', label: 'Ətraflı təsvir', type: 'richText' },
            { name: 'featuredImage', label: 'Əsas şəkil', type: 'image', required: true },
            { name: 'gallery', label: 'Qalereya', type: 'gallery' },
            keyFeatures,
            { name: 'targetAgeGroup', label: 'Yaş qrupu', type: 'text', help: 'Məsələn, 3–4 yaş.' },
            { name: 'duration', label: 'Müddət', type: 'text' },
            { name: 'priceRange', label: 'Qiymət aralığı', type: 'text' },
            { name: 'scheduleInfo', label: 'Dərs cədvəli', type: 'textarea', rows: 3 },
            { name: 'requirements', label: 'Tələblər', type: 'stringList', help: 'Xidmətdən istifadə üçün tələblər.' },
            {
                name: 'activities',
                label: 'Fəaliyyətlər',
                type: 'objectList',
                itemTitle: 'activity',
                fields: [
                    { name: 'activity', label: 'Fəaliyyət', type: 'text', required: true },
                    { name: 'description', label: 'Təsvir', type: 'textarea', rows: 2 },
                ],
            },
            { name: 'learningOutcomes', label: 'Öyrənmə nəticələri', type: 'stringList', help: 'Uşaqların qazanacağı bilik və bacarıqlar.' },
            order,
            active,
            { name: 'isFeatured', label: 'Seçilmiş xidmət', type: 'boolean' },
            ...seoFields,
        ],
    },
    {
        key: 'trainings',
        label: 'Təlim proqramları',
        singular: 'təlim proqramı',
        group: 'Kurslar',
        titleField: 'title',
        subtitleField: 'startDate',
        imageField: 'featuredImage',
        hasActive: true,
        sort: [{ field: 'startDate', dir: 'desc' }],
        publicPath: '/training-center/',
        fields: [
            { name: 'title', label: 'Başlıq', type: 'text', required: true },
            { name: 'slug', label: 'URL ünvanı (slug)', type: 'slug', source: 'title', required: true, advanced: true, help: 'Səhifənin ünvanı. Başlıqdan avtomatik yaradılır; dəyişsəniz köhnə keçidlər işləməyəcək.' },
            { name: 'description', label: 'Təsvir', type: 'textarea', rows: 3 },
            { name: 'content', label: 'Mətn', type: 'richText' },
            { name: 'featuredImage', label: 'Əsas şəkil', type: 'image' },
            { name: 'duration', label: 'Müddət', type: 'text', help: 'Məsələn, "2 həftə", "1 ay".' },
            {
                name: 'level',
                label: 'Səviyyə',
                type: 'select',
                // Same wording as TRAINING_LEVEL_LABELS in lib/training.ts (public site).
                options: [
                    { value: 'beginner', label: 'Başlanğıc' },
                    { value: 'intermediate', label: 'Orta' },
                    { value: 'advanced', label: 'İrəli' },
                ],
            },
            { name: 'price', label: 'Qiymət (AZN)', type: 'number', min: 0 },
            {
                name: 'category',
                label: 'Kateqoriya',
                type: 'select',
                options: [
                    { value: 'web-development', label: 'Veb proqramlaşdırma' },
                    { value: 'mobile-development', label: 'Mobil proqramlaşdırma' },
                    { value: 'data-science', label: 'Data Science' },
                    { value: 'design', label: 'Dizayn' },
                    { value: 'devops', label: 'DevOps' },
                ],
            },
            { name: 'instructor', label: 'Təlimçi', type: 'text' },
            { name: 'startDate', label: 'Başlama tarixi', type: 'datetime' },
            { name: 'endDate', label: 'Bitmə tarixi', type: 'datetime' },
            active,
        ],
    },
    {
        key: 'countries',
        label: 'Ölkələr',
        singular: 'ölkə',
        group: 'Xaricdə təhsil',
        titleField: 'nameAz',
        subtitleField: 'name',
        imageField: 'flagImage',
        hasActive: true,
        sort: [{ field: 'order', dir: 'asc' }],
        publicPath: '/studyabroad/',
        fields: [
            { name: 'name', label: 'Ölkənin adı', type: 'text', required: true, help: 'URL ünvanı (slug) bu addan yaradılır.' },
            { name: 'nameAz', label: 'Ölkənin adı (azərbaycanca)', type: 'text', required: true, help: 'Saytda bu ad göstərilir.' },
            { name: 'slug', label: 'URL ünvanı (slug)', type: 'slug', source: 'name', required: true, advanced: true, help: 'Səhifənin ünvanı. Başlıqdan avtomatik yaradılır; dəyişsəniz köhnə keçidlər işləməyəcək.' },
            { name: 'shortDescription', label: 'Qısa təsvir', type: 'textarea', required: true, max: 200, rows: 3, help: 'Ölkə kartında göstərilir.' },
            { name: 'fullDescription', label: 'Ətraflı təsvir', type: 'richText' },
            { name: 'flagImage', label: 'Bayraq şəkli', type: 'image', required: true },
            { name: 'coverImage', label: 'Örtük şəkli', type: 'image', required: true },
            { name: 'gallery', label: 'Qalereya', type: 'gallery' },
            {
                name: 'highlights',
                label: 'Ölkənin üstünlükləri',
                type: 'objectList',
                itemTitle: 'title',
                fields: [
                    { name: 'title', label: 'Başlıq', type: 'text', required: true },
                    { name: 'description', label: 'Təsvir', type: 'textarea', rows: 2 },
                ],
            },
            {
                name: 'studyInfo',
                label: 'Təhsil haqqında məlumat',
                type: 'object',
                fields: [
                    { name: 'language', label: 'Əsas tədris dili', type: 'text' },
                    { name: 'currency', label: 'Valyuta', type: 'text' },
                    { name: 'averageCost', label: 'Orta təhsil haqqı', type: 'text' },
                    { name: 'livingCost', label: 'Orta yaşayış xərci', type: 'text' },
                    { name: 'applicationDeadline', label: 'Müraciətin son tarixi', type: 'text' },
                    { name: 'visaRequirements', label: 'Viza tələbləri', type: 'stringList' },
                ],
            },
            { name: 'popularPrograms', label: 'Populyar ixtisaslar', type: 'stringList', help: 'Bu ölkədə ən çox seçilən ixtisaslar.' },
            {
                name: 'universitiesCount',
                label: 'Tərəfdaş universitetlərin sayı',
                type: 'number',
                integer: true,
                min: 0,
                defaultValue: 5,
                help: 'Ölkə kartının altında göstərilir (məsələn, 12 → "12+ Tərəfdaş Universitet").',
            },
            order,
            active,
            { name: 'isFeatured', label: 'Seçilmiş ölkə', type: 'boolean', help: 'Ölkələr səhifəsində öndə göstərilir.' },
            ...seoFields,
        ],
    },
    {
        key: 'universities',
        label: 'Universitetlər',
        singular: 'universitet',
        group: 'Xaricdə təhsil',
        titleField: 'name',
        imageField: 'logo',
        hasActive: true,
        sort: [{ field: 'order', dir: 'asc' }, { field: 'name', dir: 'asc' }],
        fields: [
            { name: 'name', label: 'Universitetin adı', type: 'text', required: true },
            { name: 'countryId', label: 'Ölkə', type: 'reference', collection: 'countries', required: true },
            { name: 'logo', label: 'Loqo', type: 'image' },
            { name: 'isFeatured', label: 'Seçilmiş', type: 'boolean', help: 'Ölkə səhifəsində siyahının əvvəlində göstərilir.' },
            order,
            active,
            { name: 'slug', label: 'URL ünvanı (slug)', type: 'slug', source: 'name', required: true, advanced: true, help: 'Daxili identifikator. Adətən dəyişmək lazım deyil.' },
        ],
    },
    {
        key: 'fairs',
        label: 'Sərgilər',
        singular: 'sərgi',
        group: 'Xaricdə təhsil',
        titleField: 'name',
        subtitleField: 'startDate',
        imageField: 'coverImage',
        hasActive: true,
        sort: [{ field: 'startDate', dir: 'desc' }],
        publicPath: '/studyabroad/fairs/',
        fields: [
            { name: 'name', label: 'Sərginin adı', type: 'text', required: true },
            { name: 'slug', label: 'URL ünvanı (slug)', type: 'slug', source: 'name', required: true, advanced: true, help: 'Səhifənin ünvanı. Başlıqdan avtomatik yaradılır; dəyişsəniz köhnə keçidlər işləməyəcək.' },
            { name: 'startDate', label: 'Başlama tarixi', type: 'datetime', required: true },
            { name: 'endDate', label: 'Bitmə tarixi', type: 'datetime' },
            { name: 'location', label: 'Məkan', type: 'text', required: true, help: 'Məsələn, Marriott Hotel, Bakı.' },
            { name: 'shortDescription', label: 'Qısa təsvir', type: 'textarea', required: true, max: 220, rows: 3, help: 'Sərgi kartında göstərilir.' },
            { name: 'fullDescription', label: 'Ətraflı təsvir', type: 'richText' },
            { name: 'coverImage', label: 'Örtük şəkli', type: 'image', required: true },
            {
                name: 'participatingUniversities',
                label: 'İştirak edən universitetlər',
                type: 'objectList',
                itemTitle: 'universityName',
                fields: [
                    { name: 'universityName', label: 'Universitetin adı', type: 'text', required: true },
                    { name: 'country', label: 'Ölkə', type: 'text' },
                    { name: 'logo', label: 'Loqo', type: 'image' },
                ],
            },
            { name: 'registrationLink', label: 'Qeydiyyat linki', type: 'url', help: 'Xarici qeydiyyat səhifəsinin linki (istəyə bağlı).' },
            {
                name: 'status',
                label: 'Status',
                type: 'select',
                required: true,
                defaultValue: 'upcoming',
                options: [
                    { value: 'upcoming', label: 'Tezliklə' },
                    { value: 'ongoing', label: 'Davam edir' },
                    { value: 'completed', label: 'Tamamlandı' },
                ],
            },
            active,
            order,
            ...seoFields,
        ],
    },
    {
        key: 'posts',
        label: 'Bloq yazıları',
        singular: 'bloq yazısı',
        group: 'Bloq',
        titleField: 'title',
        subtitleField: 'publishedAt',
        imageField: 'mainImage',
        hasActive: true,
        sort: [{ field: 'publishedAt', dir: 'desc' }],
        publicPath: '/blog/',
        fields: [
            { name: 'title', label: 'Başlıq', type: 'text', required: true },
            { name: 'slug', label: 'URL ünvanı (slug)', type: 'slug', source: 'title', required: true, advanced: true, help: 'Səhifənin ünvanı. Başlıqdan avtomatik yaradılır; dəyişsəniz köhnə keçidlər işləməyəcək.' },
            { name: 'authorId', label: 'Müəllif', type: 'reference', collection: 'authors', required: true },
            { name: 'mainImage', label: 'Əsas şəkil', type: 'image' },
            { name: 'categoryIds', label: 'Kateqoriyalar', type: 'references', collection: 'blog-categories' },
            { name: 'publishedAt', label: 'Dərc tarixi', type: 'datetime', required: true },
            { name: 'excerpt', label: 'Qısa məzmun', type: 'textarea', rows: 3 },
            { name: 'body', label: 'Mətn', type: 'richText' },
            { name: 'featured', label: 'Seçilmiş', type: 'boolean', help: 'Yazını seçilmiş kimi işarələyin.' },
            { ...active, label: 'Dərc olunub', help: 'Dərc olunmamış yazılar saytda göstərilmir.' },
            seoObject,
        ],
    },
    {
        key: 'authors',
        label: 'Müəlliflər',
        singular: 'müəllif',
        group: 'Bloq',
        titleField: 'name',
        subtitleField: 'email',
        imageField: 'image',
        hasActive: false,
        sort: [{ field: 'name', dir: 'asc' }],
        fields: [
            { name: 'name', label: 'Ad və soyad', type: 'text', required: true },
            { name: 'slug', label: 'URL ünvanı (slug)', type: 'slug', source: 'name', required: true, advanced: true, help: 'Səhifənin ünvanı. Başlıqdan avtomatik yaradılır; dəyişsəniz köhnə keçidlər işləməyəcək.' },
            { name: 'image', label: 'Şəkil', type: 'image' },
            { name: 'bio', label: 'Bioqrafiya', type: 'richText' },
            { name: 'email', label: 'E-poçt', type: 'email' },
        ],
    },
    {
        key: 'blog-categories',
        label: 'Bloq kateqoriyaları',
        singular: 'bloq kateqoriyası',
        group: 'Bloq',
        titleField: 'title',
        subtitleField: 'description',
        hasActive: false,
        sort: [{ field: 'title', dir: 'asc' }],
        fields: [
            { name: 'title', label: 'Başlıq', type: 'text', required: true },
            { name: 'slug', label: 'URL ünvanı (slug)', type: 'slug', source: 'title', required: true, advanced: true, help: 'Səhifənin ünvanı. Başlıqdan avtomatik yaradılır; dəyişsəniz köhnə keçidlər işləməyəcək.' },
            { name: 'description', label: 'Təsvir', type: 'textarea', rows: 3 },
        ],
    },
    {
        key: 'news',
        label: 'Xəbərlər',
        singular: 'xəbər',
        group: 'Xəbərlər',
        titleField: 'title',
        subtitleField: 'publishedAt',
        imageField: 'mainImage',
        hasActive: true,
        sort: [{ field: 'publishedAt', dir: 'desc' }],
        publicPath: '/news/',
        fields: [
            { name: 'title', label: 'Başlıq', type: 'text', required: true },
            { name: 'slug', label: 'URL ünvanı (slug)', type: 'slug', source: 'title', required: true, advanced: true, help: 'Səhifənin ünvanı. Başlıqdan avtomatik yaradılır; dəyişsəniz köhnə keçidlər işləməyəcək.' },
            { name: 'mainImage', label: 'Əsas şəkil', type: 'image' },
            { name: 'categoryIds', label: 'Kateqoriyalar', type: 'references', collection: 'news-categories' },
            { name: 'publishedAt', label: 'Dərc tarixi', type: 'datetime', required: true },
            { name: 'excerpt', label: 'Qısa məzmun', type: 'textarea', rows: 3 },
            { name: 'body', label: 'Mətn', type: 'richText' },
            { name: 'featured', label: 'Seçilmiş', type: 'boolean', help: 'Xəbər ana səhifənin yuxarı hissəsində göstərilir.' },
            { ...active, label: 'Dərc olunub', help: 'Dərc olunmamış xəbərlər saytda göstərilmir.' },
            seoObject,
        ],
    },
    {
        key: 'news-categories',
        label: 'Xəbər kateqoriyaları',
        singular: 'xəbər kateqoriyası',
        group: 'Xəbərlər',
        titleField: 'title',
        subtitleField: 'description',
        hasActive: false,
        sort: [{ field: 'title', dir: 'asc' }],
        fields: [
            { name: 'title', label: 'Başlıq', type: 'text', required: true },
            { name: 'slug', label: 'URL ünvanı (slug)', type: 'slug', source: 'title', required: true, advanced: true, help: 'Səhifənin ünvanı. Başlıqdan avtomatik yaradılır; dəyişsəniz köhnə keçidlər işləməyəcək.' },
            { name: 'description', label: 'Təsvir', type: 'textarea', rows: 3 },
        ],
    },
    {
        key: 'faqs',
        label: 'Tez-tez verilən suallar',
        singular: 'sual',
        group: 'Ümumi',
        titleField: 'question',
        subtitleField: 'category',
        hasActive: true,
        sort: [{ field: 'order', dir: 'asc' }],
        fields: [
            { name: 'question', label: 'Sual', type: 'text', required: true },
            { name: 'answer', label: 'Cavab', type: 'textarea', required: true, max: 500, rows: 4 },
            {
                name: 'category',
                label: 'Kateqoriya',
                type: 'select',
                required: true,
                defaultValue: 'general',
                options: [
                    { value: 'general', label: 'Ümumi' },
                    { value: 'admissions', label: 'Qəbul' },
                    { value: 'programs', label: 'Proqramlar' },
                    { value: 'study-abroad', label: 'Xaricdə təhsil' },
                    { value: 'preschool', label: 'Məktəbəqədər təhsil' },
                ],
            },
            order,
            active,
        ],
    },
    {
        key: 'testimonials',
        label: 'Rəylər',
        singular: 'rəy',
        group: 'Ümumi',
        titleField: 'name',
        subtitleField: 'testimonial',
        imageField: 'image',
        hasActive: true,
        sort: [{ field: 'order', dir: 'asc' }],
        fields: [
            { name: 'name', label: 'Ad və soyad', type: 'text', required: true },
            { name: 'position', label: 'Vəzifə və ya status', type: 'text', help: 'Məsələn, tələbə, valideyn, məzun.' },
            { name: 'company', label: 'Şirkət və ya təhsil müəssisəsi', type: 'text', help: 'İstəyə bağlı: harada işləyir və ya oxuyur.' },
            { name: 'testimonial', label: 'Rəy', type: 'textarea', required: true, max: 300, rows: 4 },
            { name: 'image', label: 'Foto', type: 'image', help: 'Rəy yazanın fotosu (istəyə bağlı).' },
            { name: 'rating', label: 'Qiymətləndirmə', type: 'number', integer: true, min: 1, max: 5, defaultValue: 5, required: true, help: '1-dən 5-ə qədər ulduz.' },
            {
                name: 'program',
                label: 'Proqram',
                type: 'select',
                required: true,
                defaultValue: 'general',
                options: [
                    { value: 'language-courses', label: 'Dil kursları' },
                    { value: 'study-abroad', label: 'Xaricdə təhsil' },
                    { value: 'preschool', label: 'Məktəbəqədər təhsil' },
                    { value: 'training-center', label: 'Təlim mərkəzi' },
                    { value: 'general', label: 'Ümumi' },
                ],
            },
            order,
            active,
            { name: 'featured', label: 'Seçilmiş', type: 'boolean', help: 'Rəylər arasında öndə göstərilir.' },
        ],
    },
]

/** Sidebar and dashboard order. Must match the `group` values above exactly. */
export const GROUP_ORDER = ['Ana səhifə', 'Kurslar', 'Xaricdə təhsil', 'Bloq', 'Xəbərlər', 'Ümumi']

export function getCollection(key: string): Collection | undefined {
    return collections.find((c) => c.key === key)
}

export function collectionsByGroup(): { group: string; items: Collection[] }[] {
    return GROUP_ORDER.map((group) => ({ group, items: collections.filter((c) => c.group === group) }))
}
