import Image from "next/image";
import Link from "next/link";
import {
    ArrowRight, Award, Baby, BadgeCheck, Building2, Calendar, ChevronRight, Globe,
    GraduationCap, MapPin, Star, Trophy, User, Users,
} from "lucide-react";
import { BigNewsCard, NewsLabel, SmallNewsCard, pickNews, type HeadlineBase } from "@/components/FeaturedNewsHero";
import type { HomepageNews } from "@/types/content";

const ADVANTAGES = [
    { Icon: GraduationCap, text: "Sertifikatlı Müəllimlər" },
    { Icon: Globe, text: "Beynəlxalq Proqramlar" },
    { Icon: User, text: "Fərdi Yanaşma" },
];

const PROGRAMS = [
    { Icon: GraduationCap, label: "Tədris İstiqamətləri", sub: "Dil, IELTS, SAT", href: "/services" },
    { Icon: Baby, label: "Preschool", sub: "2-6 yaş proqramları", href: "/preschool" },
    { Icon: Award, label: "Təlim Mərkəzi", sub: "Korporativ & sertifikat", href: "/training-center" },
];

const STATS = [
    { Icon: Users, label: "Aktiv Tələbələr", value: "750+" },
    { Icon: BadgeCheck, label: "Qəbul Faizi", value: "98%" },
    { Icon: Building2, label: "Tərəfdaşlar", value: "50+" },
    { Icon: Star, label: "Məmnuniyyət", value: "4.9/5" },
];

/**
 * The photo column is 420px from lg, and widens with the page container
 * (globals.css) at 1920px and 2560px. `heroImageSizes` must match.
 */
const ASIDE_COLUMNS =
    "lg:grid-cols-[minmax(0,1fr)_420px] min-[120rem]:grid-cols-[minmax(0,1fr)_480px] min-[160rem]:grid-cols-[minmax(0,1fr)_560px]";

/**
 * The photo is the LCP image from lg up and hidden below it. Phones still get
 * the preload, so the last entry asks for the smallest file, not a full-width one.
 */
const heroImageSizes = "(min-width: 2560px) 560px, (min-width: 1920px) 480px, (min-width: 1024px) 420px, 1px";

/**
 * The opening of the homepage: what Ingla School is, its programs, and a few
 * numbers. With headlines (news, or the latest blog posts while there is no
 * news yet), the side column becomes the manşet: the lead story plus the next
 * two, in place of the photo. On phones it sits right under the headline.
 */
export default function HomeHero({ news, basePath = "/news" }: { news?: HomepageNews; basePath?: HeadlineBase }) {
    const { lead, rest } = news ? pickNews(news, 2) : { lead: null, rest: [] };

    return (
        <>
            <section className="bg-white border-y border-slate-100">
                <div className="container-page py-16 md:py-20">
                    {/* Three blocks: intro, side column, the rest. On lg the side column
                        spans both rows on the right; on phones they simply stack. */}
                    <div className={`grid grid-cols-1 ${ASIDE_COLUMNS} gap-x-10 xl:gap-x-16 gap-y-6`}>

                        <div className="lg:col-start-1 lg:row-start-1 self-end">
                            <p className="text-primary font-bold text-sm uppercase tracking-widest mb-3">Niyə Ingla School?</p>
                            <h1 className="text-[length:clamp(1.875rem,1rem+2.6vw,5.5rem)] font-black leading-[1.08] tracking-tight text-slate-900">
                                Bakıda{" "}
                                <span className="relative whitespace-nowrap">
                                    <span className="text-primary">Beynəlxalq</span>
                                    <svg className="absolute -bottom-1 left-0 w-full" viewBox="0 0 200 8" preserveAspectRatio="none" height="5" aria-hidden="true">
                                        <path d="M0 6 Q100 0 200 6" className="stroke-primary" strokeWidth="2.5" fill="none" strokeLinecap="round" />
                                    </svg>
                                </span>{" "}
                                Standartlarda Təhsil
                            </h1>
                            <p className="text-base text-slate-600 max-w-xl leading-relaxed mt-4">
                                Dil kurslarından xaricdə təhsilə, preschooldan peşəkar sertifikat proqramlarına qədər — hər ehtiyacınız üçün doğru proqram burada.
                            </p>
                        </div>

                        {lead ? (
                            <div className="flex flex-col gap-3 mt-4 lg:mt-0 lg:col-start-2 lg:row-start-1 lg:row-span-2 self-center">
                                <div className="flex items-center justify-between gap-4">
                                    <NewsLabel />
                                    <Link href={basePath} className="inline-flex items-center gap-1.5 min-h-11 text-sm font-bold text-primary hover:underline">
                                        Bütün xəbərlər <ArrowRight aria-hidden="true" className="w-4 h-4" />
                                    </Link>
                                </div>
                                <BigNewsCard post={lead} variant="hero" basePath={basePath} />
                                {rest.map((post) => (
                                    <SmallNewsCard key={post.id} post={post} basePath={basePath} />
                                ))}
                            </div>
                        ) : (
                            <HeroPhoto />
                        )}

                        <div className="flex flex-col gap-6 lg:col-start-1 lg:row-start-2">

                            {/* Key advantages: plain facts, deliberately not boxed so they don't read as buttons */}
                            <ul className="flex flex-wrap gap-x-8 gap-y-3">
                                {ADVANTAGES.map(({ Icon, text }) => (
                                    <li key={text} className="flex items-center gap-2.5">
                                        <Icon aria-hidden="true" className="w-5 h-5 text-primary shrink-0" />
                                        <span className="text-sm font-semibold text-slate-800">{text}</span>
                                    </li>
                                ))}
                            </ul>

                            {/* Program links: the boxed rows with a chevron are the clickable ones */}
                            <div className="flex flex-col gap-3">
                                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Əsas İstiqamətlər</p>
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                    {PROGRAMS.map(({ Icon, label, sub, href }) => (
                                        <Link
                                            key={label}
                                            href={href}
                                            className="group flex items-center gap-3 min-h-14 bg-background-light border border-slate-100 rounded-xl px-4 py-3 hover:border-primary hover:shadow-md transition-all ease-out"
                                        >
                                            <Icon aria-hidden="true" className="w-5 h-5 text-primary shrink-0" />
                                            <span className="min-w-0">
                                                <span className="block text-sm font-bold text-slate-900 leading-tight">{label}</span>
                                                <span className="block text-xs text-slate-500 mt-0.5">{sub}</span>
                                            </span>
                                            <ChevronRight aria-hidden="true" className="w-5 h-5 text-slate-300 ml-auto shrink-0 group-hover:text-primary group-hover:translate-x-0.5 transition ease-out" />
                                        </Link>
                                    ))}
                                </div>
                            </div>

                            <div className="flex flex-wrap gap-3">
                                <Link
                                    href="/studyabroad"
                                    className="px-7 py-3 bg-primary text-slate-900 rounded-xl font-bold text-sm hover:shadow-xl hover:shadow-primary/25 hover:-translate-y-0.5 transition-all ease-out flex items-center gap-2"
                                >
                                    Xaricdə Təhsil <Globe aria-hidden="true" className="w-4 h-4" />
                                </Link>
                                <Link
                                    href="/about"
                                    className="px-7 py-3 border-2 border-slate-200 text-slate-900 rounded-xl font-bold text-sm hover:border-primary hover:text-primary transition-all ease-out"
                                >
                                    Haqqımızda
                                </Link>
                            </div>
                        </div>

                    </div>
                </div>
            </section>

            <section className="bg-background-light border-b border-slate-100">
                <div className="container-page py-8">
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                        {STATS.map(({ Icon, label, value }) => (
                            <div key={label} className="flex items-center gap-4">
                                <div className="size-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                                    <Icon aria-hidden="true" className="w-5 h-5 text-primary" />
                                </div>
                                <div>
                                    <p className="text-2xl font-extrabold text-slate-900 leading-none">{value}</p>
                                    <p className="text-xs text-slate-500 mt-1 uppercase tracking-wide font-medium">{label}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        </>
    );
}

/** The side column when there is no news: the school photo and two quick facts. */
function HeroPhoto() {
    return (
        <div className="relative hidden lg:flex flex-col gap-3 lg:col-start-2 lg:row-start-1 lg:row-span-2 self-center">
            <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden shadow-xl">
                {/* The LCP image: `preload` is Next 16's name for `priority` */}
                <Image src="/assets/bg.webp" alt="Ingla School" fill preload sizes={heroImageSizes} className="object-cover" />
                <div className="absolute inset-0 bg-linear-to-t from-black/40 via-transparent to-transparent" />
                <div className="absolute top-4 left-4 flex items-center gap-2 bg-white/90 backdrop-blur-sm rounded-xl px-3 py-2">
                    <MapPin aria-hidden="true" className="w-4 h-4 text-primary" />
                    <span className="text-xs font-bold text-slate-800">Zahid Xəlilov, Bakı</span>
                </div>
            </div>

            {/* Flat tiles: no border or shadow, so they don't stack as cards on cards */}
            <div className="grid grid-cols-2 gap-3">
                <div className="bg-background-light rounded-2xl px-4 py-4 flex items-center gap-3">
                    <div className="size-10 rounded-xl bg-primary flex items-center justify-center shrink-0">
                        <Trophy aria-hidden="true" className="w-5 h-5 text-slate-900" />
                    </div>
                    <div>
                        <p className="text-lg font-black text-slate-900 leading-none">98%</p>
                        <p className="text-xs text-slate-500 mt-0.5 leading-tight">IELTS məzunları<br />hədəf bala çatır</p>
                    </div>
                </div>
                <div className="bg-slate-900 rounded-2xl px-4 py-4 flex items-center gap-3">
                    <div className="size-10 rounded-xl bg-primary/15 flex items-center justify-center shrink-0">
                        <Calendar aria-hidden="true" className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                        <p className="text-xs text-slate-400 mb-0.5 leading-tight">Növbəti Başlanğıc</p>
                        <p className="text-sm font-black text-white leading-none">Hər Ay</p>
                        <p className="text-xs text-primary font-semibold mt-0.5 leading-tight">Yer sayı məhduddur</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
