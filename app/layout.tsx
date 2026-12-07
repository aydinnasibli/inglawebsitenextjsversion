import React from "react";
import { Lexend } from "next/font/google";
import type { Metadata } from "next";
import "./globals.css";
import { JsonLd } from "@/lib/structured-data";
import { SITE_NAME, SITE_URL } from "@/lib/seo";
import { LOCATIONS, internationalPhone, mapUrl } from "@/lib/locations";

const lexend = Lexend({
  // latin-ext carries the Azerbaijani letters ə, ğ, ş, ı and İ.
  subsets: ["latin", "latin-ext"],
  variable: '--font-lexend',
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Ingla School | Azərbaycan",
    template: "%s | Ingla School",
  },
  description: "Ingla School — Bakıda beynəlxalq standartlarda dil kursları, preschool, xaricdə təhsil və peşəkar təlim mərkəzi. Uşaqlardan yetkinlərə qədər keyfiyyətli təhsil həlləri.",
  keywords: [
    "ingla school", "dil kursu baku", "ingilis dili kursu", "xaricdə təhsil",
    "preschool baku", "təlim mərkəzi", "IELTS hazırlıq", "SAT hazırlıq",
    "Bakı dil kursu", "ingla school baku", "azerbaycan dil kursu"
  ],
  authors: [{ name: "Ingla School" }],
  creator: "Ingla School",
  publisher: "Ingla School",
  formatDetection: { email: false, address: false, telephone: false },
  openGraph: {
    type: "website",
    locale: "az_AZ",
    siteName: SITE_NAME,
    title: "Ingla School | Azərbaycan",
    description: "Bakıda beynəlxalq standartlarda dil kursları, preschool, xaricdə təhsil və peşəkar təlim mərkəzi.",
  },
  // Card type only: X falls back to each page's og:title, og:description and
  // og:image, so shared links show the page itself, not a site-wide default.
  twitter: {
    card: "summary_large_image",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-video-preview": -1, "max-image-preview": "large", "max-snippet": -1 },
  },
  // Icons come from the file conventions: app/favicon.ico, app/icon.png,
  // app/apple-icon.png, plus app/manifest.ts for Android and installed apps.
};

const OPENING_DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const LOGO = `${SITE_URL}/assets/logoingla.png`;
const ORGANIZATION_ID = `${SITE_URL}/#organization`;

// Each branch is a LocalBusiness of its own (what Google's local results and
// Maps match against), linked to the organization as a department. Data comes
// from lib/locations.ts, the same list the contact page shows.
const branchSchemas = LOCATIONS.map((location) => ({
  "@type": ["EducationalOrganization", "LocalBusiness"],
  "@id": `${SITE_URL}/#location-${location.id}`,
  "name": `Ingla School — ${location.badge}`,
  "url": `${SITE_URL}/contact`,
  "image": LOGO,
  "telephone": internationalPhone(location.schools[0].phone),
  "email": location.email,
  "address": {
    "@type": "PostalAddress",
    "streetAddress": location.street,
    "addressLocality": "Bakı",
    "addressCountry": "AZ",
  },
  "hasMap": mapUrl(location),
  "openingHoursSpecification": {
    "@type": "OpeningHoursSpecification",
    "dayOfWeek": OPENING_DAYS,
    "opens": location.opens,
    "closes": location.closes,
  },
  "parentOrganization": { "@id": ORGANIZATION_ID },
}));

const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "EducationalOrganization",
  "@id": ORGANIZATION_ID,
  "name": SITE_NAME,
  "url": SITE_URL,
  "logo": LOGO,
  "image": LOGO,
  "description": "Bakıda beynəlxalq standartlarda dil kursları, preschool, xaricdə təhsil və peşəkar təlim mərkəzi.",
  "telephone": "+994103107117",
  "email": "info@inglaschool.com",
  "address": branchSchemas[0].address,
  "department": branchSchemas,
  "sameAs": [
    "https://www.facebook.com/inglaschool",
    "https://www.instagram.com/inglaschool",
  ],
};

const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  "url": SITE_URL,
  "name": SITE_NAME,
  "description": "Bakıda beynəlxalq standartlarda dil kursları, preschool, xaricdə təhsil.",
  "publisher": { "@id": ORGANIZATION_ID },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="az">
      <head>
        <JsonLd data={[organizationSchema, websiteSchema]} />
      </head>
      <body
        className={`${lexend.variable} ${lexend.className} min-h-screen bg-background-light font-display text-slate-900 flex flex-col`}
      >
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:rounded-lg focus:bg-slate-900 focus:px-5 focus:py-3 focus:text-sm focus:font-bold focus:text-white"
        >
          Əsas məzmuna keç
        </a>
        {/* Each section's layout supplies its own chrome and <main id="main-content">:
            app/(site)/layout.tsx for the public site, app/admin/layout.tsx for the CMS. */}
        {children}
      </body>
    </html>
  );
}
