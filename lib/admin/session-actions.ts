'use server'

import { redirect } from 'next/navigation'

import { endSession, isPasswordConfigured, MIN_PASSWORD_LENGTH, passwordMatches, startSession } from './auth'

export interface LoginState {
    error?: string
}

export async function login(_previous: LoginState, formData: FormData): Promise<LoginState> {
    if (!isPasswordConfigured()) {
        return {
            error: `Giriş hələ qurulmayıb: serverdə ADMIN_PASSWORD təyin edilməyib və ya ${MIN_PASSWORD_LENGTH} simvoldan qısadır.`,
        }
    }

    const password = formData.get('password')
    if (typeof password !== 'string' || !passwordMatches(password)) {
        // Slows down guessing. The real protection is a long, random password.
        await new Promise((resolve) => setTimeout(resolve, 1000))
        return { error: 'Şifrə yanlışdır.' }
    }

    await startSession()
    redirect('/admin')
}

export async function logout(): Promise<void> {
    await endSession()
    redirect('/admin/login')
}
