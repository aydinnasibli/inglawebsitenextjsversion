"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ExternalLink, LayoutDashboard, LogOut, Menu, MonitorX, X } from "lucide-react";

import { logout, logoutEverywhere } from "@/lib/admin/session-actions";
import { cn } from "@/lib/utils";

interface NavGroup {
    group: string;
    items: { key: string; label: string }[];
}

/**
 * Sidebar on large screens; a top bar with a toggle-able menu below `lg`.
 */
export function AdminNav({ groups }: { groups: NavGroup[] }) {
    const pathname = usePathname();
    const [open, setOpen] = useState(false);

    const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));

    const links = (
        // A click on any link closes the phone menu.
        <nav
            aria-label="Məzmun növləri"
            className="flex flex-col gap-6 px-3 py-4"
            onClick={(e) => {
                if ((e.target as HTMLElement).closest("a")) setOpen(false);
            }}
        >
            <NavLink href="/admin" active={isActive("/admin")}>
                <LayoutDashboard className="size-4" aria-hidden />
                Ümumi baxış
            </NavLink>
            {groups.map(({ group, items }) => (
                <div key={group}>
                    <p className="px-3 pb-1.5 text-xs font-bold uppercase tracking-wider text-slate-400">{group}</p>
                    <ul className="flex flex-col gap-0.5">
                        {items.map((item) => (
                            <li key={item.key}>
                                <NavLink href={`/admin/${item.key}`} active={isActive(`/admin/${item.key}`)}>
                                    {item.label}
                                </NavLink>
                            </li>
                        ))}
                    </ul>
                </div>
            ))}
        </nav>
    );

    const footer = (
        <div className="border-t border-slate-800 px-3 py-3">
            <div className="flex items-center gap-2">
                <form action={logout} className="min-w-0 flex-1">
                    <button
                        type="submit"
                        className="flex min-h-11 w-full items-center gap-2 rounded-lg px-3 text-sm font-medium text-slate-300 hover:bg-slate-800 hover:text-white"
                    >
                        <LogOut className="size-4" aria-hidden />
                        Çıxış
                    </button>
                </form>
                <a
                    href="/"
                    target="_blank"
                    rel="noopener"
                    className="grid size-11 shrink-0 place-items-center rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white"
                    aria-label="Saytı yeni vərəqdə aç"
                    title="Saytı aç"
                >
                    <ExternalLink className="size-4" aria-hidden />
                </a>
            </div>
            {/* For when a device is lost or someone should no longer have access. */}
            <form
                action={logoutEverywhere}
                onSubmit={(e) => {
                    if (!window.confirm("Bütün cihazlarda (o cümlədən bu cihazda) idarəetmə panelindən çıxılsın? Hər kəs yenidən şifrə ilə daxil olmalı olacaq.")) {
                        e.preventDefault();
                    }
                }}
            >
                <button
                    type="submit"
                    className="flex min-h-11 w-full items-center gap-2 rounded-lg px-3 text-xs font-medium text-slate-400 hover:bg-slate-800 hover:text-white"
                >
                    <MonitorX className="size-4" aria-hidden />
                    Bütün cihazlardan çıxış
                </button>
            </form>
        </div>
    );

    return (
        <>
            {/* Phone / tablet: top bar */}
            <header className="sticky top-0 z-40 bg-slate-900 text-white lg:hidden">
                <div className="flex h-14 items-center justify-between px-2">
                    <Link href="/admin" className="flex min-h-11 items-center px-2 font-bold">
                        Ingla <span className="ml-1.5 rounded bg-primary px-1.5 text-xs text-slate-900">İdarəetmə paneli</span>
                    </Link>
                    <button
                        type="button"
                        onClick={() => setOpen((v) => !v)}
                        aria-expanded={open}
                        aria-controls="admin-mobile-nav"
                        className="grid size-11 place-items-center rounded-lg hover:bg-slate-800"
                    >
                        {open ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
                        <span className="sr-only">{open ? "Menyunu bağla" : "Menyunu aç"}</span>
                    </button>
                </div>
                {open && (
                    <div id="admin-mobile-nav" className="max-h-[calc(100dvh-3.5rem)] overflow-y-auto border-t border-slate-800">
                        {links}
                        {footer}
                    </div>
                )}
            </header>

            {/* Desktop: sidebar */}
            <aside className="sticky top-0 hidden h-dvh flex-col bg-slate-900 lg:flex">
                <Link href="/admin" className="flex h-16 shrink-0 items-center px-6 text-lg font-bold text-white">
                    Ingla <span className="ml-2 rounded bg-primary px-1.5 text-xs text-slate-900">İdarəetmə paneli</span>
                </Link>
                <div className="min-h-0 flex-1 overflow-y-auto">{links}</div>
                {footer}
            </aside>
        </>
    );
}

function NavLink({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
    return (
        <Link
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
                "flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-medium transition-colors",
                active ? "bg-primary text-slate-900" : "text-slate-300 hover:bg-slate-800 hover:text-white",
            )}
        >
            {children}
        </Link>
    );
}
