import 'server-only'

import { neon } from '@neondatabase/serverless'
import { drizzle } from 'drizzle-orm/neon-http'

import * as schema from './schema'

const url = process.env.DATABASE_URL
if (!url) {
    throw new Error('Missing environment variable: DATABASE_URL')
}

// HTTP driver: one stateless request per query, which suits serverless functions
// and ISR renders. It doesn't support interactive transactions; use db.batch()
// when several writes must succeed or fail together.
export const db = drizzle({ client: neon(url), schema, casing: 'snake_case' })

export { schema }
