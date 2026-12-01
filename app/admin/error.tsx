"use client";

import { useEffect } from "react";
import Link from "next/link";

// Shown instead of Next's crash screen when something in /admin throws.
// Unsaved form edits are kept as a draft in this browser (components/admin/use-draft.ts).
export default function AdminError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
    useEffect(() => {
        console.error("Admin error:", error.digest ?? error.message);
    }, [error]);

    return (
        <main id="main-content" tabIndex={-1} className="grid min-h-dvh grow place-items-center bg-slate-50 px-4 py-12">
            <div className="w-full max-w-md text-center">
                <p className="text-sm font-bold uppercase tracking-widest text-slate-500">Xəta</p>
                <h1 className="mt-2 text-2xl font-bold text-slate-900">Nəsə alınmadı</h1>
                <p className="mt-3 text-slate-600">
                    Səhifəni yükləmək və ya dəyişikliyi göndərmək mümkün olmadı. Yazdıqlarınız bu brauzerdə qaralama kimi
                    saxlanılıb: qeydi yenidən açdıqda onu bərpa edə bilərsiniz.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                    <button
                        type="button"
                        onClick={reset}
                        className="inline-flex min-h-11 items-center rounded-lg bg-slate-900 px-5 font-semibold text-white hover:bg-slate-800"
                    >
                        Yenidən cəhd et
                    </button>
                    <Link
                        href="/admin"
                        className="inline-flex min-h-11 items-center rounded-lg border border-slate-300 bg-white px-5 font-semibold text-slate-700 hover:bg-slate-50"
                    >
                        Ümumi baxışa qayıt
                    </Link>
                </div>
            </div>
        </main>
    );
}
