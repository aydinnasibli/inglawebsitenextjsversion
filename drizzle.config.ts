import { loadEnvConfig } from '@next/env'
import { defineConfig } from 'drizzle-kit'

// Same .env.local / .env lookup as `next dev`, so one file serves both.
loadEnvConfig(process.cwd())

export default defineConfig({
    schema: './lib/db/schema.ts',
    out: './drizzle',
    dialect: 'postgresql',
    casing: 'snake_case',
    dbCredentials: {
        url: process.env.DATABASE_URL ?? '',
    },
})
