import type { NextConfig } from "next";
const isDev = process.env.NODE_ENV !== "production";

import { BLOB_HOST_SUFFIX, ownBlobHost } from "./lib/blob-host";

// Uploaded CMS images live on our own Vercel Blob store (lib/rich-text.ts
// enforces the same host). Falls back to any Blob host if the token is absent
// at build time.
const BLOB_HOSTNAME = ownBlobHost() ?? `*${BLOB_HOST_SUFFIX}`;
const BLOB_HOST = `https://${BLOB_HOSTNAME}`;

const csp = (directives: Record<string, string[]>) =>
  Object.entries(directives)
    .map(([name, values]) => [name, ...values].join(" "))
    .join("; ");

// Public site. next/font self-hosts fonts, next/image serves images from 'self',
// and rich text <img> tags point at Vercel Blob. No third-party analytics or tag
// manager is loaded anywhere on the site.
const publicCsp = csp({
  "default-src": ["'self'"],
  "base-uri": ["'self'"],
  "form-action": ["'self'"],
  "frame-ancestors": ["'self'"],
  "object-src": ["'none'"],
  // 'unsafe-eval' only for the dev server (React refresh); never in production.
  "script-src": ["'self'", "'unsafe-inline'", ...(isDev ? ["'unsafe-eval'"] : [])],
  "style-src": ["'self'", "'unsafe-inline'"],
  "font-src": ["'self'"],
  "img-src": ["'self'", "data:", "blob:", BLOB_HOST],
  "connect-src": ["'self'"],
  "frame-src": ["'self'", "https://www.google.com"],
  "media-src": ["'self'"],
});

// /admin: adds direct browser uploads to Vercel Blob.
const adminCsp = csp({
  "default-src": ["'self'"],
  "base-uri": ["'self'"],
  "form-action": ["'self'"],
  "frame-ancestors": ["'none'"],
  "object-src": ["'none'"],
  "script-src": ["'self'", "'unsafe-inline'", ...(isDev ? ["'unsafe-eval'"] : [])],
  "style-src": ["'self'", "'unsafe-inline'"],
  "font-src": ["'self'"],
  "img-src": ["'self'", "data:", "blob:", BLOB_HOST],
  "connect-src": ["'self'", "https://vercel.com", BLOB_HOST],
  "frame-src": ["'none'"],
  "media-src": ["'self'"],
});

const baseHeaders = [
  { key: "X-DNS-Prefetch-Control", value: "on" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
];

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: BLOB_HOSTNAME,
      },
    ],
  },
  async headers() {
    return [
      {
        source: "/((?!admin|api/admin).*)",
        headers: [
          ...baseHeaders,
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Content-Security-Policy", value: publicCsp },
        ],
      },
      {
        source: "/admin/:path*",
        headers: [
          ...baseHeaders,
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Content-Security-Policy", value: adminCsp },
        ],
      },
      {
        source: "/api/admin/:path*",
        headers: baseHeaders,
      },
    ];
  },
  experimental: {
    // Page-change crossfade: <ViewTransition> in app/(site)/layout.tsx.
    viewTransition: true,
    // Default is 7s. Migrated originals are 2–3 MB PNGs; on a slow connection
    // (local dev) several downloading at once can exceed that and show as broken.
    imgOptTimeoutInSeconds: 30,
    // Rich text bodies can be large; the 1 MB default would make saving a long
    // post fail. Vercel caps request bodies at 4.5 MB.
    serverActions: { bodySizeLimit: "4mb" },
  },
  // Strip console.log in production builds
  compiler: {
    removeConsole: process.env.NODE_ENV === "production" ? { exclude: ["error"] } : false,
  },
};

export default nextConfig;
