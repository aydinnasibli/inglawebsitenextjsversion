import React from "react";
import { Lexend } from "next/font/google";
import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import { JsonLd } from "@/lib/structured-data";

const lexend = Lexend({
  subsets: ["latin"],
  variable: '--font-lexend',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://inglaschool.az'),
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
    url: "https://inglaschool.az",
    siteName: "Ingla School",
    title: "Ingla School | Azərbaycan",
    description: "Bakıda beynəlxalq standartlarda dil kursları, preschool, xaricdə təhsil və peşəkar təlim mərkəzi.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Ingla School | Azərbaycan",
    description: "Bakıda beynəlxalq standartlarda dil kursları, preschool, xaricdə təhsil və peşəkar təlim mərkəzi.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-video-preview": -1, "max-image-preview": "large", "max-snippet": -1 },
  },
  icons: {
    icon: [
      { url: '/icon.png', type: 'image/png' },
    ],
    apple: [
      { url: '/icon.png', type: 'image/png' },
    ],
    shortcut: '/icon.png',
  },
};

const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "EducationalOrganization",
  "@id": "https://inglaschool.az/#organization",
  "name": "Ingla School",
  "url": "https://inglaschool.az",
  "logo": "https://inglaschool.az/assets/logoingla.png",
  "image": "https://inglaschool.az/assets/logoingla.png",
  "description": "Bakıda beynəlxalq standartlarda dil kursları, preschool, xaricdə təhsil və peşəkar təlim mərkəzi.",
  "telephone": "+994103107117",
  "email": "info@inglaschool.com",
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "Tbilisi pr., Grand Hayat Residence",
    "addressLocality": "Bakı",
    "addressCountry": "AZ",
  },
  "openingHoursSpecification": {
    "@type": "OpeningHoursSpecification",
    "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
    "opens": "09:00",
    "closes": "21:00",
  },
  "sameAs": [
    "https://www.facebook.com/inglaschool",
    "https://www.instagram.com/inglaschool",
  ],
};

const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": "https://inglaschool.az/#website",
  "url": "https://inglaschool.az",
  "name": "Ingla School",
  "description": "Bakıda beynəlxalq standartlarda dil kursları, preschool, xaricdə təhsil.",
  "publisher": { "@id": "https://inglaschool.az/#organization" },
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
        <Navbar />
        <main id="main-content" tabIndex={-1} className="grow flex flex-col">{children}</main>
        <WhatsAppButton />
        <Footer />
      </body>
    </html>
  );
}
