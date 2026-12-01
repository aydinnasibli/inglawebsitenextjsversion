import Link from "next/link";
import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
    title: "Səhifə tapılmadı",
    robots: { index: false, follow: true },
};

// Rendered inside the root layout only, which has no site chrome, so it brings
// the public navbar and footer itself. /admin has its own not-found page.
export default function NotFound() {
    return (
        <>
            <Navbar />
            <main id="main-content" tabIndex={-1} className="grow flex flex-col">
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
                </div>
            </main>
            <Footer />
        </>
    );
}
