"use client";

import { useEffect, useRef, useState } from "react";
import { z } from "zod";
import { Toaster, toast } from "sonner";
import { Loader2, Send } from "lucide-react";
import { submitRegistration } from "@/app/actions/registration";
import { HoneypotField } from "@/components/HoneypotField";

const ContactSchema = z.object({
    name: z.string().min(2, "Ad ən azı 2 hərf olmalıdır"),
    surname: z.string().min(2, "Soyad ən azı 2 hərf olmalıdır"),
    phone: z.string().min(10, "Düzgün telefon nömrəsi daxil edin"),
    email: z.email("Düzgün e-poçt ünvanı daxil edin"),
    message: z.string().min(10, "Mesaj ən azı 10 hərf olmalıdır"),
});

type FormData = z.infer<typeof ContactSchema>;
type FormErrors = Partial<Record<keyof FormData, string>>;

const EMPTY_FORM: FormData = { name: "", surname: "", phone: "", email: "", message: "" };

// Field order on screen, for moving focus to the first error.
const FIELD_ORDER: (keyof FormData)[] = ["name", "surname", "phone", "email", "message"];

// Focus darkens the border with a soft shadow (as the blog/news search does);
// a 2px yellow ring on white was a heavy frame that still read faintly.
const inputBase = "w-full min-h-11 px-4 py-3 rounded-xl border bg-white text-slate-900 placeholder:text-slate-400 outline-none focus:outline-none transition-[border-color,box-shadow] text-sm";
const inputOk = "border-slate-200 focus:border-slate-900 focus:shadow-[0_0_0_4px_rgba(15,23,42,0.06)]";
const inputErr = "border-red-400 focus:border-red-500 focus:shadow-[0_0_0_4px_rgba(239,68,68,0.12)]";
const labelClass = "block text-xs font-bold text-slate-600 uppercase tracking-wide mb-1.5";

export default function ContactForm() {
    const [formData, setFormData] = useState<FormData>(EMPTY_FORM);
    const [errors, setErrors] = useState<FormErrors>({});
    const [submitting, setSubmitting] = useState(false);
    const focusFirstError = useRef(false);
    const honeypot = useRef<HTMLInputElement>(null);

    const set = (field: keyof FormData) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData(prev => ({ ...prev, [field]: e.target.value }));
        if (errors[field]) setErrors(prev => ({ ...prev, [field]: undefined }));
    };

    // After a failed check, focus the first field with an error once its
    // message has rendered (so screen readers announce it).
    useEffect(() => {
        if (!focusFirstError.current) return;
        focusFirstError.current = false;
        const first = FIELD_ORDER.find((field) => errors[field]);
        if (first) document.getElementById(`contact-${first}`)?.focus();
    }, [errors]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Client-side Zod validation
        const result = ContactSchema.safeParse({
            ...formData,
            email: formData.email.trim(),
            message: formData.message.trim(),
        });
        if (!result.success) {
            const fieldErrors: FormErrors = {};
            result.error.issues.forEach(err => {
                const key = err.path[0] as keyof FormData;
                if (!fieldErrors[key]) fieldErrors[key] = err.message;
            });
            focusFirstError.current = true;
            setErrors(fieldErrors);
            toast.error("Zəhmət olmasa bütün sahələri düzgün doldurun.");
            return;
        }

        setSubmitting(true);
        const toastId = toast.loading("Göndərilir...");

        try {
            const res = await submitRegistration({
                ...result.data,
                serviceTitle: "Əlaqə Formu",
                website: honeypot.current?.value,
            });
            if (res.success) {
                toast.success("Müraciətiniz göndərildi! Tezliklə sizinlə əlaqə saxlayacağıq.", { id: toastId });
                setFormData(EMPTY_FORM);
                setErrors({});
            } else {
                toast.error(res.error || "Xəta baş verdi. Yenidən cəhd edin.", { id: toastId });
            }
        } catch {
            toast.error("Xəta baş verdi. Zəhmət olmasa yenidən cəhd edin.", { id: toastId });
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <>
            <Toaster richColors position="top-right" />
            <form onSubmit={handleSubmit} noValidate className="relative flex flex-col gap-5">
                <HoneypotField inputRef={honeypot} />
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="contact-name" className={labelClass}>Ad *</label>
                        <input id="contact-name" name="name" type="text" autoComplete="given-name" enterKeyHint="next" required value={formData.name} onChange={set("name")} placeholder="Adınız" disabled={submitting} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? "contact-name-error" : undefined} className={`${inputBase} ${errors.name ? inputErr : inputOk}`} />
                        {errors.name && <p id="contact-name-error" className="text-red-500 text-xs mt-1">{errors.name}</p>}
                    </div>
                    <div>
                        <label htmlFor="contact-surname" className={labelClass}>Soyad *</label>
                        <input id="contact-surname" name="surname" type="text" autoComplete="family-name" enterKeyHint="next" required value={formData.surname} onChange={set("surname")} placeholder="Soyadınız" disabled={submitting} aria-invalid={Boolean(errors.surname)} aria-describedby={errors.surname ? "contact-surname-error" : undefined} className={`${inputBase} ${errors.surname ? inputErr : inputOk}`} />
                        {errors.surname && <p id="contact-surname-error" className="text-red-500 text-xs mt-1">{errors.surname}</p>}
                    </div>
                </div>

                <div>
                    <label htmlFor="contact-phone" className={labelClass}>Telefon *</label>
                    <input id="contact-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" enterKeyHint="next" required value={formData.phone} onChange={set("phone")} placeholder="010 XXX XX XX" disabled={submitting} aria-invalid={Boolean(errors.phone)} aria-describedby={errors.phone ? "contact-phone-error" : undefined} className={`${inputBase} ${errors.phone ? inputErr : inputOk}`} />
                    {errors.phone && <p id="contact-phone-error" className="text-red-500 text-xs mt-1">{errors.phone}</p>}
                </div>

                <div>
                    <label htmlFor="contact-email" className={labelClass}>E-poçt *</label>
                    <input id="contact-email" name="email" type="email" inputMode="email" autoComplete="email" enterKeyHint="next" value={formData.email} onChange={set("email")} placeholder="email@example.com" disabled={submitting} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "contact-email-error" : undefined} className={`${inputBase} ${errors.email ? inputErr : inputOk}`} />
                    {errors.email && <p id="contact-email-error" className="text-red-500 text-xs mt-1">{errors.email}</p>}
                </div>

                <div>
                    <label htmlFor="contact-message" className={labelClass}>Mesaj *</label>
                    <textarea id="contact-message" name="message" value={formData.message} onChange={set("message")} rows={4} placeholder="Sualınız, maraq duyduğunuz proqram..." disabled={submitting} aria-invalid={Boolean(errors.message)} aria-describedby={errors.message ? "contact-message-error" : undefined} className={`${inputBase} resize-none ${errors.message ? inputErr : inputOk}`} />
                    {errors.message && <p id="contact-message-error" className="text-red-500 text-xs mt-1">{errors.message}</p>}
                </div>

                <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-4 bg-primary text-slate-900 rounded-xl font-bold text-sm hover:brightness-105 hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed disabled:translate-y-0"
                >
                    {submitting ? (
                        <>
                            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                            Göndərilir...
                        </>
                    ) : (
                        <>
                            Göndər
                            <Send className="w-4 h-4" aria-hidden="true" />
                        </>
                    )}
                </button>
            </form>
        </>
    );
}
