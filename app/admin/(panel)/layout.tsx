import { redirect } from "next/navigation";

import { AdminNav } from "@/components/admin/admin-nav";
import { getAdmin } from "@/lib/admin/auth";
import { collectionsByGroup } from "@/lib/admin/collections";

export default async function AdminPanelLayout({ children }: { children: React.ReactNode }) {
    // Pages, queries and actions check the session too; this only routes
    // signed-out visitors to the login page.
    if (!(await getAdmin())) redirect("/admin/login");

    const nav = collectionsByGroup().map(({ group, items }) => ({
        group,
        items: items.map((c) => ({ key: c.key, label: c.label })),
    }));

    return (
        <div className="flex min-h-dvh grow flex-col bg-slate-50 lg:grid lg:grid-cols-[17rem_minmax(0,1fr)]">
            <AdminNav groups={nav} />
            <main id="main-content" tabIndex={-1} className="min-w-0 grow pb-16 outline-none">
                {children}
            </main>
        </div>
    );
}
