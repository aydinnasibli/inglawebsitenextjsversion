'use server'

import { eq, gt, lt, sql } from 'drizzle-orm'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'

import { db } from '@/lib/db'
import { adminLoginAttempts } from '@/lib/db/schema'

import {
    endSession,
    getAdmin,
    isPasswordConfigured,
    MIN_PASSWORD_LENGTH,
    passwordMatches,
    revokeAllSessions,
    startSession,
} from './auth'

export interface LoginState {
    error?: string
}

// Failed attempts allowed in WINDOW_MS, per IP and across everyone. Recorded
// in Neon because serverless instances share no memory; the global cap stops
// guessing spread across many IPs, at the cost of a 15-minute lockout for
// everyone if someone floods the form.
const WINDOW_MS = 15 * 60 * 1000
const MAX_PER_IP = 10
const MAX_TOTAL = 200
const TOO_MANY = 'Həddən çox uğursuz cəhd edildi. 15 dəqiqə sonra yenidən yoxlayın.'

async function clientIp(): Promise<string> {
    const h = await headers()
    // Vercel sets x-real-ip itself; clients can't spoof it there.
    return h.get('x-real-ip') ?? h.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown'
}

async function isRateLimited(ip: string): Promise<boolean> {
    try {
        const since = new Date(Date.now() - WINDOW_MS)
        const [row] = await db
            .select({
                perIp: sql<number>`count(*) filter (where ${adminLoginAttempts.ip} = ${ip})::int`,
                total: sql<number>`count(*)::int`,
            })
            .from(adminLoginAttempts)
            .where(gt(adminLoginAttempts.createdAt, since))
        return (row?.perIp ?? 0) >= MAX_PER_IP || (row?.total ?? 0) >= MAX_TOTAL
    } catch (error) {
        // Without the table (migration not run) fall back to no limit rather
        // than locking editors out; the password still has to match.
        console.error('Login rate limit check failed:', error)
        return false
    }
}

async function recordFailure(ip: string): Promise<void> {
    try {
        await db.insert(adminLoginAttempts).values({ ip })
        // Keep the table small: anything older than a day is irrelevant.
        await db.delete(adminLoginAttempts).where(lt(adminLoginAttempts.createdAt, new Date(Date.now() - 86_400_000)))
    } catch (error) {
        console.error('Could not record failed login:', error)
    }
}

export async function login(_previous: LoginState, formData: FormData): Promise<LoginState> {
    if (!isPasswordConfigured()) {
        return {
            error: `Giriş hələ qurulmayıb: serverdə ADMIN_PASSWORD təyin edilməyib və ya ${MIN_PASSWORD_LENGTH} simvoldan qısadır.`,
        }
    }

    const ip = await clientIp()
    if (await isRateLimited(ip)) return { error: TOO_MANY }

    const password = formData.get('password')
    if (typeof password !== 'string' || !passwordMatches(password)) {
        await recordFailure(ip)
        await new Promise((resolve) => setTimeout(resolve, 1000))
        return { error: 'Şifrə yanlışdır.' }
    }

    try {
        await db.delete(adminLoginAttempts).where(eq(adminLoginAttempts.ip, ip))
    } catch {
        // not important
    }
    await startSession()
    redirect('/admin')
}

export async function logout(): Promise<void> {
    await endSession()
    redirect('/admin/login')
}

/** Signs out every browser that's signed in, including this one. */
export async function logoutEverywhere(): Promise<void> {
    if (await getAdmin()) await revokeAllSessions()
    await endSession()
    redirect('/admin/login')
}
