"use client";

import { Search, X } from "lucide-react";

/**
 * The search box on /blog and /news. One bordered field with the icon inside
 * it: it used to be an icon box glued to an input, and focus drew a hard
 * yellow ring around the input half only, cutting past the icon. Now focus
 * darkens the whole field's border with a soft shadow, the same as the
 * contact form's inputs.
 */
export default function SearchField({
    label,
    placeholder,
    value,
    onChange,
}: {
    label: string;
    placeholder: string;
    value: string;
    onChange: (value: string) => void;
}) {
    return (
        <div className="relative flex h-12 w-full items-center rounded-xl border border-slate-200 bg-white shadow-sm transition-[border-color,box-shadow] focus-within:border-slate-900 focus-within:shadow-[0_0_0_4px_rgba(15,23,42,0.06)]">
            <Search className="pointer-events-none absolute left-4 w-5 h-5 text-slate-400" aria-hidden="true" />
            <input
                type="search"
                aria-label={label}
                placeholder={placeholder}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                // The field's border shows focus, so the input itself draws none.
                className="h-full w-full min-w-0 rounded-xl bg-transparent pl-12 pr-11 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus-visible:outline-none [&::-webkit-search-cancel-button]:appearance-none"
            />
            {value && (
                <button
                    type="button"
                    onClick={() => onChange("")}
                    className="absolute right-1 flex size-10 items-center justify-center rounded-lg text-slate-400 transition-colors hover:text-slate-900 focus-visible:bg-slate-100 focus-visible:text-slate-900 focus-visible:outline-none"
                    aria-label="Axtarışı sil"
                >
                    <X className="w-4 h-4" aria-hidden="true" />
                </button>
            )}
        </div>
    );
}
