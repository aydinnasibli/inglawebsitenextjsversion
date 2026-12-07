import {
    Award,
    Lightbulb, UserCheck, Handshake, Heart, Eye,
    TrendingUp, ThumbsUp, Sparkles, BadgeCheck,
} from 'lucide-react';
import type { Metadata } from 'next';
import Image from 'next/image';
import PageHeader from '@/components/PageHeader';
import { openGraph } from '@/lib/seo'

export const metadata: Metadata = {
    title: 'Haqqımızda',
    description: 'Ingla School haqqında — 13 illik təcrübə, 500+ məzun tələbə, 50+ təcrübəli müəllim. Bakıda keyfiyyətli dil təhsilinin öncülü.',
    alternates: { canonical: '/about' },
    openGraph: openGraph({
        path: '/about',
        title: 'Haqqımızda | Ingla School',
        description: 'Ingla School haqqında — 13 illik təcrübə, 500+ məzun tələbə, 50+ təcrübəli müəllim.',
    }),
};


export default function AboutPage() {
    return (
        <div className="flex-1 bg-background-light text-slate-900">
            <PageHeader
                breadcrumbs={[{ label: 'Ana Səhifə', href: '/' }, { label: 'Haqqımızda' }]}
                badge={{ icon: Sparkles, label: 'Haqqımızda' }}
                title={<>Gələcəyin İnnovativ <span className="text-primary">Lideri</span></>}
                description="İllərlə formalaşan təcrübə ilə sizi uğura aparan bilik və metodlarla zənginləşdiririk. Keyfiyyətli təhsil və innovativ yanaşmalarla gələcəyinizə sərmayə edin."
                aside={
                    // Decorative photo: the heading beside it says what the page is about.
                    <div className="relative w-full md:w-72 lg:w-96 2xl:w-[28rem] aspect-[4/3] shrink-0 rounded-2xl overflow-hidden ring-1 ring-white/10 shadow-2xl">
                        <Image
                            src="/assets/bg.webp"
                            alt=""
                            fill
                            preload
                            sizes="(min-width: 1536px) 448px, (min-width: 1024px) 384px, (min-width: 768px) 288px, 92vw"
                            className="object-cover"
                        />
                    </div>
                }
            />

            {/* Stats Section */}
            <div className="container-page pt-14 md:pt-20 pb-8">
                <div className="mb-8">
                    <h2 className="text-section-title font-bold tracking-tight mb-2">Uğur Hekayəmiz</h2>
                    <p className="text-slate-500">Bizimlə birlikdə irəliləyənlər</p>
                </div>
                <dl className="grid grid-cols-2 lg:grid-cols-4 border-y border-slate-200 divide-slate-200 max-sm:[&>*:nth-child(odd)]:border-r max-sm:[&>*:nth-child(-n+2)]:border-b sm:divide-x">
                    <div className="flex flex-col-reverse gap-1 py-6 sm:px-6 first:sm:pl-0">
                        <dt className="text-slate-500 text-sm">İllik Təcrübə</dt>
                        <dd className="text-4xl font-extrabold text-slate-900 tabular-nums">13+</dd>
                    </div>
                    <div className="flex flex-col-reverse gap-1 py-6 sm:px-6 first:sm:pl-0">
                        <dt className="text-slate-500 text-sm">Məzun Tələbə</dt>
                        <dd className="text-4xl font-extrabold text-slate-900 tabular-nums">500+</dd>
                    </div>
                    <div className="flex flex-col-reverse gap-1 py-6 sm:px-6 first:sm:pl-0">
                        <dt className="text-slate-500 text-sm">Təcrübəli Müəllim</dt>
                        <dd className="text-4xl font-extrabold text-slate-900 tabular-nums">50+</dd>
                    </div>
                    <div className="flex flex-col-reverse gap-1 py-6 sm:px-6 first:sm:pl-0">
                        <dt className="text-slate-500 text-sm">Ölkəyə Məzun</dt>
                        <dd className="text-4xl font-extrabold text-slate-900 tabular-nums">15+</dd>
                    </div>
                </dl>
            </div>

            {/* Values Section */}
            <section className="bg-slate-50 py-20 mt-10">
                <div className="container-page">
                    <div className="flex flex-col gap-4 mb-12">
                        <p className="eyebrow">Prinsiplərimiz</p>
                        <h2 className="text-section-title font-bold max-w-2xl">
                            Dəyərlərimiz
                        </h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-10">
                        {/* Value 1 */}
                        <div className="flex flex-col gap-2 border-t border-slate-300 pt-5">
                            <div className="flex flex-col gap-2">
                                <h3 className="flex items-center gap-2.5 text-lg font-bold">
                                    <Award className="w-5 h-5 shrink-0 text-slate-500" aria-hidden="true" />
                                    Keyfiyyət
                                </h3>
                                <p className="text-slate-600 leading-relaxed text-sm">
                                    Təhsil və təqdim etdiyimiz xidmətlərdə yüksək standartları qoruyuruq.
                                </p>
                            </div>
                        </div>
                        {/* Value 2 */}
                        <div className="flex flex-col gap-2 border-t border-slate-300 pt-5">
                            <div className="flex flex-col gap-2">
                                <h3 className="flex items-center gap-2.5 text-lg font-bold">
                                    <Lightbulb className="w-5 h-5 shrink-0 text-slate-500" aria-hidden="true" />
                                    İnnovasiya
                                </h3>
                                <p className="text-slate-600 leading-relaxed text-sm">
                                    Yenilikçi metodlar və texnologiyalardan istifadə edərək daim inkişaf edirik.
                                </p>
                            </div>
                        </div>
                        {/* Value 3 */}
                        <div className="flex flex-col gap-2 border-t border-slate-300 pt-5">
                            <div className="flex flex-col gap-2">
                                <h3 className="flex items-center gap-2.5 text-lg font-bold">
                                    <UserCheck className="w-5 h-5 shrink-0 text-slate-500" aria-hidden="true" />
                                    Fərdi Yanaşma
                                </h3>
                                <p className="text-slate-600 leading-relaxed text-sm">
                                    Hər insanın və müəssisənin ehtiyaclarına uyğun fərdi həllər hazırlayırıq.
                                </p>
                            </div>
                        </div>
                        {/* Value 4 */}
                        <div className="flex flex-col gap-2 border-t border-slate-300 pt-5">
                            <div className="flex flex-col gap-2">
                                <h3 className="flex items-center gap-2.5 text-lg font-bold">
                                    <Handshake className="w-5 h-5 shrink-0 text-slate-500" aria-hidden="true" />
                                    Beynəlxalq Əməkdaşlıq
                                </h3>
                                <p className="text-slate-600 leading-relaxed text-sm">
                                    Akademik və biznes tərəfdaşlıqlar quraraq qlobal rəqabətə davamlı mütəxəssislər yetişdiririk.
                                </p>
                            </div>
                        </div>
                        {/* Value 5 */}
                        <div className="flex flex-col gap-2 border-t border-slate-300 pt-5">
                            <div className="flex flex-col gap-2">
                                <h3 className="flex items-center gap-2.5 text-lg font-bold">
                                    <Heart className="w-5 h-5 shrink-0 text-slate-500" aria-hidden="true" />
                                    Məsuliyyətlilik
                                </h3>
                                <p className="text-slate-600 leading-relaxed text-sm">
                                    Cəmiyyət və fərdlər qarşısında etik və sosial məsuliyyətimizi qoruyuruq.
                                </p>
                            </div>
                        </div>
                        {/* Value 6 */}
                        <div className="flex flex-col gap-2 border-t border-slate-300 pt-5">
                            <div className="flex flex-col gap-2">
                                <h3 className="flex items-center gap-2.5 text-lg font-bold">
                                    <Eye className="w-5 h-5 shrink-0 text-slate-500" aria-hidden="true" />
                                    Şəffaflıq və Dürüstlük
                                </h3>
                                <p className="text-slate-600 leading-relaxed text-sm">
                                    Müştərilərimizlə açıq və etibarlı əməkdaşlıq qururuq.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Goals Section */}
            <section className="container-page py-20">
                <div className="flex flex-col gap-4 mb-12">
                    <h2 className="text-section-title font-bold">
                        Hədəflərimiz
                    </h2>
                    <p className="text-slate-500 max-w-2xl">
                        Gələcək üçün müəyyən etdiyimiz əsas istiqamətlər və hədəflər
                    </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-10">
                    <div className="flex gap-4 border-t border-slate-300 pt-5">
                        <TrendingUp className="w-6 h-6 shrink-0 mt-0.5 text-slate-500" aria-hidden="true" />
                        <div>
                            <h3 className="font-bold text-lg mb-2">Qlobal Mövqe və İnkişaf</h3>
                            <p className="text-slate-600 text-sm leading-relaxed max-w-measure">Şirkət olaraq qlobal bazarda daha geniş yer tutmağı və beynəlxalq əməkdaşlıqlar qurmağı hədəfləyirik.</p>
                        </div>
                    </div>
                    <div className="flex gap-4 border-t border-slate-300 pt-5">
                        <ThumbsUp className="w-6 h-6 shrink-0 mt-0.5 text-slate-500" aria-hidden="true" />
                        <div>
                            <h3 className="font-bold text-lg mb-2">Müştəri Məmnuniyyəti</h3>
                            <p className="text-slate-600 text-sm leading-relaxed max-w-measure">Keyfiyyətə verdiyimiz önəm sayəsində, ən effektiv və etibarlı həlləri təqdim etməyə sadiqik.</p>
                        </div>
                    </div>
                    <div className="flex gap-4 border-t border-slate-300 pt-5">
                        <Sparkles className="w-6 h-6 shrink-0 mt-0.5 text-slate-500" aria-hidden="true" />
                        <div>
                            <h3 className="font-bold text-lg mb-2">İnnovasiya və Fərdi Yanaşma</h3>
                            <p className="text-slate-600 text-sm leading-relaxed max-w-measure">Daim yenilənən texnologiyalar vasitəsilə fərdi yanaşmanı əsas götürərək xüsusi həllər hazırlayırıq.</p>
                        </div>
                    </div>
                    <div className="flex gap-4 border-t border-slate-300 pt-5">
                        <BadgeCheck className="w-6 h-6 shrink-0 mt-0.5 text-slate-500" aria-hidden="true" />
                        <div>
                            <h3 className="font-bold text-lg mb-2">Dəyər Yaratmaq</h3>
                            <p className="text-slate-600 text-sm leading-relaxed max-w-measure">Cəmiyyət qarşısında məsuliyyətli yanaşmanı qoruyaraq dayanıqlı inkişafı təmin etməyə çalışırıq.</p>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
