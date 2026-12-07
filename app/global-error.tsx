"use client";

import { useEffect } from "react";
import { Lexend } from "next/font/google";
import "./globals.css";

const lexend = Lexend({ subsets: ["latin", "latin-ext"], variable: "--font-lexend" });

/**
 * Shown when the root layout itself fails, so it replaces <html> and <body>.
 * Same wording and look as app/(site)/error.tsx. "Ana Səhifə" is a plain <a>
 * so it does a full reload instead of relying on the broken client router.
 */
export default function GlobalError({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    useEffect(() => {
        console.error("Unhandled root error:", error.digest ?? error.message);
    }, [error]);

    return (
        <html lang="az">
            <body className={`${lexend.variable} ${lexend.className} min-h-dvh bg-background-light font-display text-slate-900 flex flex-col`}>
                <main className="flex-1 flex flex-col items-center justify-center text-center px-6 py-24">
                    <p className="eyebrow mb-3">Xəta</p>
                    <h1 className="text-3xl md:text-4xl font-black text-slate-900 mb-4">Nəsə səhv getdi</h1>
                    <p className="text-slate-500 max-w-md mb-8 leading-relaxed">
                        Səhifəni yükləyərkən gözlənilməz xəta baş verdi. Zəhmət olmasa yenidən cəhd edin.
                    </p>
                    <div className="flex flex-wrap gap-3 justify-center">
                        <button
                            type="button"
                            onClick={reset}
                            className="min-h-11 px-7 py-3 bg-primary text-slate-900 rounded-xl font-bold text-sm hover:brightness-105 transition-all"
                        >
                            Yenidən cəhd et
                        </button>
                        {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- full reload on purpose */}
                        <a
                            href="/"
                            className="min-h-11 px-7 py-3 border-2 border-slate-200 text-slate-900 rounded-xl font-bold text-sm hover:border-slate-900 transition-all"
                        >
                            Ana Səhifə
                        </a>
                    </div>
                </main>
            </body>
        </html>
    );
}
