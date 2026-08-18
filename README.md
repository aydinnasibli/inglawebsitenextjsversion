# Ingla School

Marketing site for Ingla School (Baku), built with Next.js App Router, TypeScript,
Tailwind CSS v4 and Sanity as the CMS.

## Requirements

- Node.js 20+
- npm

## Getting started

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The Sanity Studio is mounted at
[http://localhost:3000/studio](http://localhost:3000/studio).

### Environment variables

See `.env.example`. `NEXT_PUBLIC_SANITY_PROJECT_ID` and `NEXT_PUBLIC_SANITY_DATASET`
are required — `sanity/env.ts` throws at import time if either is missing, so the app
will not boot without them. `EMAIL_USER` / `EMAIL_PASS` are server-only and are needed
for the contact and registration forms to send mail.

## Scripts

| Command             | Description                                    |
| ------------------- | ---------------------------------------------- |
| `npm run dev`       | Dev server (Turbopack)                         |
| `npm run build`     | Production build                               |
| `npm start`         | Serve the production build                     |
| `npm run lint`      | ESLint (flat config, `eslint-config-next`)     |
| `npm run lint:fix`  | ESLint with autofix                            |
| `npm run typecheck` | `tsc --noEmit`                                 |

## Architecture

- **Routing** — App Router (`app/`). Pages are server components that fetch from Sanity
  and pass plain data to presentational components.
- **Caching** — every CMS-backed route sets `export const revalidate = 600` (ISR, 10 min).
- **Content** — GROQ queries live in `sanity/lib/queries.ts`; schemas in
  `sanity/schemaTypes/` (registered in `index.ts`).
- **Forms** — the contact and registration forms call the `submitRegistration` server
  action in `app/actions/registration.ts`, which re-validates input with Zod and sends
  mail via nodemailer.
- **Security headers / CSP** — configured in `next.config.ts`. Add a host there before
  loading any new third-party script, style, image or font.
