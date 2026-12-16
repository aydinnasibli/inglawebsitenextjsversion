# Ingla School website

Marketing site and custom CMS for Ingla School in Baku: language courses, preschool, study abroad and a training center. Live at `https://www.inglaschool.az`.

- Stack: Next.js 16 (App Router), React 19, Tailwind CSS v4, TypeScript 6, ESLint 9 flat config, Neon Postgres with Drizzle ORM, Vercel Blob, Tiptap, Zod 4.
- Commands: `npm run dev`, `build`, `start`, `lint`, `lint:fix`, `typecheck`, `db:generate`, `db:migrate`, `db:studio`. There are no tests.
- `build` reads the database, so it needs `DATABASE_URL`. `migrate:sanity` is a one-off import; re-running it overwrites migrated entries, including editors' changes.
- All visible text, public and admin, is Azerbaijani (`lang="az"`). Routes, code and stored option values are English.
- Routes: public pages in `app/(site)/`, admin in `app/admin/`, server actions for forms in `app/actions/`.
- Data: tables in `lib/db/schema.ts`, public reads in `lib/content.ts` (active rows only), types in `types/content.ts`, migrations in `drizzle/`.
- New CMS field or type: schema → `db:generate` + `db:migrate` → `lib/admin/collections.ts` (`name` equals the column key; new types also in `lib/admin/tables.ts`) → `lib/content.ts`.
- Fixed facts: branches, phones and hours in `lib/locations.ts`; site URL and SEO helpers in `lib/seo.ts`; organization JSON-LD (with its own phone and email) in `app/layout.tsx`.
- Env vars (see `.env.example`): `DATABASE_URL`, `ADMIN_PASSWORD`, `BLOB_READ_WRITE_TOKEN`, `EMAIL_USER`, `EMAIL_PASS`, `EMAIL_TO`, `SANITY_*`.
- Layout: public sections use `container-page`, admin uses `admin-container`; tokens are in `app/globals.css` (no Tailwind config file).
- Yellow `primary` is too faint for text on light backgrounds: use it there as a fill, bar or underline.
- Pages use `revalidate = 600`; admin saves call `revalidatePath('/', 'layout')`.
- Every admin page, query, server action and the upload route checks the session itself; new ones must too.
- CSP is in `next.config.ts` (separate public and admin policies): add a host there before loading anything third-party.
- Print dates with `lib/format-date.ts`, never `toLocaleDateString("az-AZ")` (browsers lack the locale data, causing hydration errors).
- CMS rich text is sanitized on save by `lib/rich-text.ts` and rendered by `components/rich-text.tsx`.
@AGENTS.md
