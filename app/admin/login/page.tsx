import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { LoginForm } from "@/components/admin/login-form";
import { getAdmin } from "@/lib/admin/auth";

export const metadata: Metadata = { title: "Daxil ol" };

export default async function AdminLoginPage() {
    if (await getAdmin()) redirect("/admin");

    return (
        <main id="main-content" tabIndex={-1} className="grid min-h-dvh grow place-items-center bg-slate-100 px-4 py-12">
            <div className="w-full max-w-sm">
                <p className="text-center text-sm font-bold uppercase tracking-widest text-slate-500">Ingla School</p>
                <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                    <h1 className="text-xl font-bold text-slate-900">İdarəetmə panelinə giriş</h1>
                    <p className="mt-1 text-sm text-slate-600">Davam etmək üçün şifrəni daxil edin.</p>
                    <LoginForm />
                </div>
            </div>
        </main>
    );
}
