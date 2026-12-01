import type { Metadata } from "next";
import { Toaster } from "sonner";

export const metadata: Metadata = {
    title: { default: "İdarəetmə paneli", template: "%s · İdarəetmə paneli · Ingla School" },
    robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    return (
        <>
            {children}
            <Toaster position="top-center" richColors closeButton />
        </>
    );
}
