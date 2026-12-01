# Ingla School

Marketing site for Ingla School (Baku), built with Next.js App Router, TypeScript and
Tailwind CSS v4. Content lives in Neon Postgres (via Drizzle ORM) and is edited in a
custom admin at `/admin`, protected by a password. Images are stored in Vercel Blob.

## Requirements

- Node.js 20+
- npm
- A Neon Postgres database and a Vercel Blob store (public)

## Getting started

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run db:migrate           # create the tables in the database
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The admin is at
[http://localhost:3000/admin](http://localhost:3000/admin).

### Environment variables

See `.env.example`, which says where each value comes from.

- `DATABASE_URL` is required: `lib/db/index.ts` throws at import time without it.
- `ADMIN_PASSWORD` (12+ characters) is needed to sign in to `/admin`.
- `BLOB_READ_WRITE_TOKEN` is needed for image uploads.
- `EMAIL_USER` / `EMAIL_PASS` are server-only and needed for the contact and
  registration forms to send mail.

## Admin (`/admin`)

- Editors sign in at `/admin/login` with `ADMIN_PASSWORD`. That sets a signed, httpOnly
  session cookie for 7 days (`lib/admin/auth.ts`). Changing the password signs everyone
  out. Every admin page, query, server action and the upload route checks the session
  itself.
- The admin interface is in Azerbaijani.
- Saving or deleting refreshes the whole site cache, so changes are live immediately.
  Pages also re-fetch every 10 minutes as a fallback.
- Images upload straight from the browser to Vercel Blob (`/api/admin/upload` only issues
  a short-lived token to admins). JPG, PNG, WebP, AVIF and GIF up to 15 MB.
- Rich text is edited with Tiptap and stored as HTML. `lib/rich-text.ts` sanitizes every
  save; the public site renders the stored HTML with `components/rich-text.tsx`.

### Adding a field or content type

1. Add the column/table in `lib/db/schema.ts`, then `npm run db:generate` and
   `npm run db:migrate`.
2. Add the field to the collection in `lib/admin/collections.ts` (the `name` must match the
   column key). New content types also go in `lib/admin/tables.ts`.
3. Read it on the site through a function in `lib/content.ts`.

## Moving content from Sanity (one-off)

```bash
npm run migrate:sanity -- --dry-run   # fetch and convert only; writes nothing
npm run migrate:sanity                # copy images to Blob and rows to Neon
```

Needs `SANITY_PROJECT_ID`, `DATABASE_URL` and `BLOB_READ_WRITE_TOKEN`, with the tables
already created. It's safe to re-run: rows and images keep stable ids and paths. But a
re-run overwrites migrated entries with Sanity's version, so don't run it again once
editors have started working in `/admin`. Sanity image hotspots/crops are not carried
over.

## Scripts

| Command                  | Description                                      |
| ------------------------ | ------------------------------------------------ |
| `npm run dev`            | Dev server (Turbopack)                           |
| `npm run build`          | Production build                                 |
| `npm start`              | Serve the production build                       |
| `npm run lint`           | ESLint (flat config, `eslint-config-next`)       |
| `npm run lint:fix`       | ESLint with autofix                              |
| `npm run typecheck`      | `tsc --noEmit`                                   |
| `npm run db:generate`    | Generate a SQL migration from `lib/db/schema.ts` |
| `npm run db:migrate`     | Apply pending migrations in `drizzle/`           |
| `npm run db:studio`      | Browse the database with Drizzle Studio          |
| `npm run migrate:sanity` | One-off copy of the old Sanity content           |

## Architecture

- **Routing**: App Router. Public pages live in `app/(site)/` (with the navbar/footer
  layout); the CMS lives in `app/admin/`.
- **Data**: tables in `lib/db/schema.ts`; public read queries in `lib/content.ts` (only
  active entries, already serialized for client components); shapes in `types/content.ts`.
- **Caching**: CMS-backed routes set `export const revalidate = 600` (ISR, 10 min), and
  admin saves call `revalidatePath('/', 'layout')`.
- **Forms**: the contact and registration forms call the `submitRegistration` server
  action in `app/actions/registration.ts`, which re-validates input with Zod and sends
  mail via nodemailer.
- **Security headers / CSP**: configured in `next.config.ts`, with a separate, wider
  policy for `/admin` (direct Blob uploads). Add a host there before loading any new
  third-party script, style, image or font.
