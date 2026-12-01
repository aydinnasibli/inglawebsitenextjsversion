import 'server-only'

import { createHash, createHmac, scryptSync, timingSafeEqual } from 'node:crypto'
import { eq } from 'drizzle-orm'
import { cookies } from 'next/headers'
import { cache } from 'react'

import { db } from '@/lib/db'
import { adminSettings } from '@/lib/db/schema'

/**
 * /admin is protected by one shared password (ADMIN_PASSWORD). Signing in sets
 * a signed, httpOnly session cookie that's valid for SESSION_DAYS.
 *
 * The cookie's signing key is derived from the password with scrypt, so:
 * - changing ADMIN_PASSWORD signs everyone out, and
 * - a stolen cookie can't be used to guess the password quickly offline.
 *
 * Tokens also carry their issue time. "Sign out on all devices" stores a
 * cut-off in admin_settings, and older tokens stop working everywhere at once.
 *
 * Every admin page, query, server action and the upload route calls
 * getAdmin(); there is no other gate.
 */

export const SESSION_COOKIE = 'ingla_admin_session'
const SESSION_DAYS = 7
export const MIN_PASSWORD_LENGTH = 12

function configuredPassword(): string | null {
    const password = process.env.ADMIN_PASSWORD
    return password && password.length >= MIN_PASSWORD_LENGTH ? password : null
}

export function isPasswordConfigured(): boolean {
    return configuredPassword() !== null
}

let keyCache: { password: string; key: Buffer } | null = null

function signingKey(password: string): Buffer {
    if (keyCache?.password !== password) {
        keyCache = { password, key: scryptSync(password, 'ingla-admin-session-v1', 32) }
    }
    return keyCache.key
}

function sign(payload: string, password: string): string {
    return createHmac('sha256', signingKey(password)).update(payload).digest('base64url')
}

function safeEqual(a: string | Buffer, b: string | Buffer): boolean {
    const x = Buffer.from(a)
    const y = Buffer.from(b)
    return x.length === y.length && timingSafeEqual(x, y)
}

/** Returns the token's issue time (ms) when it's authentic and unexpired. */
function verifyToken(token: string, password: string): number | null {
    const [version, issued, expires, signature] = token.split('.')
    if (version !== 'v2' || !issued || !expires || !signature) return null
    if (!/^\d+$/.test(issued) || !/^\d+$/.test(expires)) return null
    if (Number(expires) < Date.now()) return null
    return safeEqual(signature, sign(`v2.${issued}.${expires}`, password)) ? Number(issued) : null
}

/** Sessions issued before this moment are rejected ("sign out on all devices"). */
async function sessionsValidAfter(): Promise<number> {
    try {
        const [row] = await db
            .select({ at: adminSettings.sessionsValidAfter })
            .from(adminSettings)
            .where(eq(adminSettings.id, 1))
            .limit(1)
        return row ? row.at.getTime() : 0
    } catch (error) {
        // Table missing (migration not run yet) or database hiccup: keep the
        // signed-cookie check working rather than locking every editor out.
        console.error('Could not read admin_settings:', error)
        return 0
    }
}

/** Invalidates every existing session, on every device. */
export async function revokeAllSessions(): Promise<void> {
    const now = new Date()
    await db
        .insert(adminSettings)
        .values({ id: 1, sessionsValidAfter: now })
        .onConflictDoUpdate({ target: adminSettings.id, set: { sessionsValidAfter: now } })
}

/** Constant-time comparison of a login attempt with ADMIN_PASSWORD. */
export function passwordMatches(input: string): boolean {
    const password = configuredPassword()
    if (!password) return false
    const digest = (s: string) => createHash('sha256').update(s, 'utf8').digest()
    return safeEqual(digest(input), digest(password))
}

/** Sets the session cookie. Call only after passwordMatches() returned true. */
export async function startSession(): Promise<void> {
    const password = configuredPassword()
    if (!password) throw new Error('ADMIN_PASSWORD is not configured')
    const issued = Date.now()
    const expires = issued + SESSION_DAYS * 24 * 60 * 60 * 1000
    const payload = `v2.${issued}.${expires}`
    const store = await cookies()
    store.set(SESSION_COOKIE, `${payload}.${sign(payload, password)}`, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        // lax: the cookie isn't sent on cross-site POSTs, which blocks CSRF
        // against the upload route; server actions also check the Origin.
        sameSite: 'lax',
        path: '/',
        expires: new Date(expires),
    })
}

export async function endSession(): Promise<void> {
    const store = await cookies()
    store.delete(SESSION_COOKIE)
}

export interface Admin {
    name: string
}

export type AdminStatus = { status: 'signed-out' } | { status: 'admin'; admin: Admin }

// cache(): one check per request, shared by the layout, pages,
// generateMetadata and the admin queries.
export const getAdminStatus = cache(async (): Promise<AdminStatus> => {
    const password = configuredPassword()
    if (!password) return { status: 'signed-out' }
    const token = (await cookies()).get(SESSION_COOKIE)?.value
    const issued = token ? verifyToken(token, password) : null
    if (issued === null) return { status: 'signed-out' }
    if (issued < (await sessionsValidAfter())) return { status: 'signed-out' }
    return { status: 'admin', admin: { name: 'Admin' } }
})

/** For server actions, route handlers and queries: the admin, or null. */
export async function getAdmin(): Promise<Admin | null> {
    const result = await getAdminStatus()
    return result.status === 'admin' ? result.admin : null
}
