import type { Metadata } from "next";
import SiteLayout from "./(site)/layout";
import SiteNotFound from "./(site)/not-found";

export const metadata: Metadata = {
    title: "Səhifə tapılmadı",
    robots: { index: false, follow: true },
};

// URLs that match no route render here, inside the root layout only, which has
// no site chrome: so this wraps the site 404 body in the public site layout.
// A missing slug inside the site uses app/(site)/not-found.tsx instead, which
// the site layout already wraps. /admin has its own not-found page.
export default function NotFound() {
    return (
        <SiteLayout>
            <SiteNotFound />
        </SiteLayout>
    );
}
