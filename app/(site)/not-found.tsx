import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Səhifə tapılmadı",
    robots: { index: false, follow: true },
};

// The main sections, with the same labels as the site menu.
const sections = [
    { name: "Tədris İstiqamətlərimiz", path: "/services" },
    { name: "Xaricdə Təhsil", path: "/studyabroad" },
    { name: "Preschool", path: "/preschool" },
    { name: "Təlim Mərkəzi", path: "/training-center" },
    { name: "Haqqımızda", path: "/about" },
    { name: "Blog", path: "/blog" },
];

// Shown when a page inside the site calls notFound() (an unknown slug). The
// site layout around it already supplies the navbar, <main> and footer.
// app/not-found.tsx reuses this body for URLs that match no route at all.
export default function SiteNotFound() {
    return (
        <div className="flex-1 flex flex-col items-center justify-center text-center px-6 py-24 bg-background-light">
            <p className="text-primary font-bold text-sm uppercase tracking-widest mb-3">404</p>
            <h1 className="text-3xl md:text-4xl font-black text-slate-900 mb-4">
                Səhifə tapılmadı
            </h1>
            <p className="text-slate-500 max-w-md mb-8 leading-relaxed">
                Axtardığınız səhifə mövcud deyil və ya köçürülüb.
            </p>
            <div className="flex flex-wrap gap-3 justify-center">
                <Link
                    href="/"
                    className="px-7 py-3 bg-primary text-slate-900 rounded-xl font-bold text-sm hover:brightness-105 transition-all"
                >
                    Ana Səhifə
                </Link>
                <Link
                    href="/contact"
                    className="px-7 py-3 border-2 border-slate-200 text-slate-900 rounded-xl font-bold text-sm hover:border-primary hover:text-primary transition-all"
                >
                    Bizimlə Əlaqə
                </Link>
            </div>
            <ul className="mt-10 flex max-w-2xl flex-wrap justify-center gap-x-6">
                {sections.map((section) => (
                    <li key={section.path}>
                        <Link
                            href={section.path}
                            className="inline-flex min-h-11 items-center text-sm font-medium text-slate-700 underline-offset-[6px] decoration-primary decoration-[3px] transition-colors hover:text-slate-900 hover:underline"
                        >
                            {section.name}
                        </Link>
                    </li>
                ))}
            </ul>
        </div>
    );
}
