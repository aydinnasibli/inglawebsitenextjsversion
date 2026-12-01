"use client";

import { useActionState, useState } from "react";
import { Eye, EyeOff, Loader2 } from "lucide-react";

import { login, type LoginState } from "@/lib/admin/session-actions";

export function LoginForm() {
    const [state, action, pending] = useActionState<LoginState, FormData>(login, {});
    const [visible, setVisible] = useState(false);

    return (
        <form action={action} className="mt-6 flex flex-col gap-4">
            <div>
                <label htmlFor="admin-password" className="mb-1.5 block text-sm font-semibold text-slate-900">
                    Şifrə
                </label>
                <div className="flex gap-2">
                    <input
                        id="admin-password"
                        name="password"
                        type={visible ? "text" : "password"}
                        autoComplete="current-password"
                        required
                        autoFocus
                        aria-invalid={state.error ? true : undefined}
                        aria-describedby={state.error ? "admin-password-error" : undefined}
                        className="block min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-primary/60 aria-[invalid=true]:border-red-500"
                    />
                    <button
                        type="button"
                        onClick={() => setVisible((v) => !v)}
                        className="grid size-11 shrink-0 place-items-center rounded-lg border border-slate-300 text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                        aria-label={visible ? "Şifrəni gizlət" : "Şifrəni göstər"}
                        aria-pressed={visible}
                    >
                        {visible ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
                    </button>
                </div>
                {state.error && (
                    <p id="admin-password-error" role="alert" className="mt-1.5 text-sm font-medium text-red-600">
                        {state.error}
                    </p>
                )}
            </div>
            <button
                type="submit"
                disabled={pending}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-slate-900 px-5 font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
            >
                {pending && <Loader2 className="size-4 animate-spin" aria-hidden />}
                Daxil ol
            </button>
        </form>
    );
}
