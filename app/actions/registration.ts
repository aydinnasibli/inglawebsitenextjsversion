'use server';

import { z } from 'zod';
import nodemailer from 'nodemailer';
import { gt, lt, sql } from 'drizzle-orm';
import { headers } from 'next/headers';
import { formatDateTime } from '@/lib/format-date';
import { db } from '@/lib/db';
import { formSubmissions } from '@/lib/db/schema';

// Upper bounds keep a hostile client from posting megabytes into an email body.
const RegistrationSchema = z.object({
    name: z.string().trim().min(2, { message: 'Name is required' }).max(100),
    surname: z.string().trim().min(2, { message: 'Surname is required' }).max(100),
    phone: z.string().trim().min(10, { message: 'Valid phone number is required' }).max(32),
    email: z.email({ message: 'Valid email is required' }).max(254),
    message: z.string().trim().min(10, { message: 'Message must be at least 10 characters' }).max(5000),
    serviceTitle: z.string().trim().min(1, { message: 'Service title is required' }).max(200),
    // Honeypot: a field hidden from people. Bots that fill every input set it.
    website: z.string().max(200).optional(),
});

export type RegistrationFormData = z.infer<typeof RegistrationSchema>;

interface RegistrationSubmissionResult {
    success: boolean;
    message?: string;
    error?: string;
}

function escapeHtml(str: string): string {
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

// Emails sent per IP, and across everyone, within WINDOW_MS. The global cap
// keeps a flood spread over many IPs from using up the Gmail account's daily
// sending limit (about 500), which would block real enquiries for a day.
const WINDOW_MS = 60 * 60 * 1000;
const MAX_PER_IP = 5;
const MAX_TOTAL = 100;
const TOO_MANY = 'Həddən çox müraciət göndərildi. Bir az sonra yenidən cəhd edin və ya bizə zəng edin.';

async function clientIp(): Promise<string> {
    const h = await headers();
    // Vercel sets x-real-ip itself; clients can't spoof it there.
    return h.get('x-real-ip') ?? h.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';
}

async function isRateLimited(ip: string): Promise<boolean> {
    try {
        const since = new Date(Date.now() - WINDOW_MS);
        const [row] = await db
            .select({
                perIp: sql<number>`count(*) filter (where ${formSubmissions.ip} = ${ip})::int`,
                total: sql<number>`count(*)::int`,
            })
            .from(formSubmissions)
            .where(gt(formSubmissions.createdAt, since));
        return (row?.perIp ?? 0) >= MAX_PER_IP || (row?.total ?? 0) >= MAX_TOTAL;
    } catch (error) {
        // A database hiccup shouldn't stop real enquiries from arriving.
        console.error('Form rate limit check failed:', error);
        return false;
    }
}

async function recordSubmission(ip: string): Promise<void> {
    try {
        await db.insert(formSubmissions).values({ ip });
        // Keep the table small: anything older than a day is irrelevant.
        await db.delete(formSubmissions).where(lt(formSubmissions.createdAt, new Date(Date.now() - 86_400_000)));
    } catch (error) {
        console.error('Could not record form submission:', error);
    }
}

const createTransporter = () => {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
        throw new Error('Email credentials are not defined in environment variables');
    }
    return nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS,
        },
    });
};

export async function submitRegistration(formData: RegistrationFormData): Promise<RegistrationSubmissionResult> {
    // Never trust the client payload: re-validate everything server-side.
    const validated = RegistrationSchema.safeParse(formData);
    if (!validated.success) {
        return { success: false, error: 'Form validation failed. Please check your inputs.' };
    }

    const { name, surname, phone, email, message, serviceTitle, website } = validated.data;

    // Pretend success so the bot has no reason to retry.
    if (website) return { success: true, message: 'Registration submitted successfully' };

    const ip = await clientIp();
    if (await isRateLimited(ip)) return { success: false, error: TOO_MANY };

    const safe = {
        name: escapeHtml(name),
        surname: escapeHtml(surname),
        phone: escapeHtml(phone),
        email: escapeHtml(email),
        message: escapeHtml(message).replace(/\n/g, '<br>'),
        serviceTitle: escapeHtml(serviceTitle),
    };

    try {
        const transporter = createTransporter();
        const emailTo = process.env.EMAIL_TO || 'info@inglaschool.com';

        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: emailTo,
            // Staff pressing "Reply" answer the person, not the sending account.
            replyTo: { name: `${name} ${surname}`, address: email },
            subject: `New Registration: ${safe.serviceTitle}`,
            html: `
                <h2>New Service Registration</h2>
                <div style="background-color:#f5f5f5;padding:20px;border-radius:8px;font-family:Arial,sans-serif;">
                    <h3 style="color:#333;margin-bottom:20px;">Service: ${safe.serviceTitle}</h3>
                    <table style="width:100%;border-collapse:collapse;">
                        <tr>
                            <td style="padding:8px 0;font-weight:bold;color:#555;">Full Name:</td>
                            <td style="padding:8px 0;color:#333;">${safe.name} ${safe.surname}</td>
                        </tr>
                        <tr>
                            <td style="padding:8px 0;font-weight:bold;color:#555;">Email:</td>
                            <td style="padding:8px 0;color:#333;">${safe.email}</td>
                        </tr>
                        <tr>
                            <td style="padding:8px 0;font-weight:bold;color:#555;">Phone:</td>
                            <td style="padding:8px 0;color:#333;">${safe.phone}</td>
                        </tr>
                        <tr>
                            <td style="padding:8px 0;font-weight:bold;color:#555;vertical-align:top;">Message:</td>
                            <td style="padding:8px 0;color:#333;">${safe.message}</td>
                        </tr>
                        <tr>
                            <td style="padding:8px 0;font-weight:bold;color:#555;">Time:</td>
                            <td style="padding:8px 0;color:#333;">${formatDateTime(new Date())} (Bakı vaxtı)</td>
                        </tr>
                    </table>
                </div>
                <p style="margin-top:20px;color:#666;font-size:12px;">Submitted via website contact form.</p>
            `,
        });

        await recordSubmission(ip);
        return { success: true, message: 'Registration submitted successfully' };
    } catch (error: unknown) {
        const msg = error instanceof Error ? error.message : String(error);
        console.error('Registration email error:', msg);
        return { success: false, error: 'An unexpected error occurred. Please try again later.' };
    }
}