import type { Metadata } from "next";
import { Toaster } from "sonner";

export const metadata: Metadata = {
    title: { default: "İdarəetmə paneli", template: "%s · İdarəetmə paneli · Ingla School" },
    robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    return (
        // data-admin scopes the admin-only styles in app/globals.css (visible keyboard focus).
        <div data-admin className="flex min-h-dvh grow flex-col">
            {children}
            <Toaster position="top-center" richColors closeButton />
        </div>
    );
}
