"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function Error({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    useEffect(() => {
        // The digest is the only safe identifier to surface — the message itself
        // may contain server-side detail.
        console.error("Unhandled application error:", error.digest ?? error.message);
    }, [error]);

    return (
        <div className="flex-1 flex flex-col items-center justify-center text-center px-6 py-24 bg-background-light">
            <p className="text-primary font-bold text-sm uppercase tracking-widest mb-3">Xəta</p>
            <h1 className="text-3xl md:text-4xl font-black text-slate-900 mb-4">
                Nəsə səhv getdi
            </h1>
            <p className="text-slate-500 max-w-md mb-8 leading-relaxed">
                Səhifəni yükləyərkən gözlənilməz xəta baş verdi. Zəhmət olmasa yenidən cəhd edin.
            </p>
            <div className="flex flex-wrap gap-3 justify-center">
                <button
                    type="button"
                    onClick={reset}
                    className="px-7 py-3 bg-primary text-slate-900 rounded-xl font-bold text-sm hover:brightness-105 transition-all"
                >
                    Yenidən cəhd et
                </button>
                <Link
                    href="/"
                    className="px-7 py-3 border-2 border-slate-200 text-slate-900 rounded-xl font-bold text-sm hover:border-primary hover:text-primary transition-all"
                >
                    Ana Səhifə
                </Link>
            </div>
        </div>
    );
}
