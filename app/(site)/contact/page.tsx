"use client";

import { useState } from "react";
import Link from "next/link";
import { z } from "zod";
import { Toaster, toast } from "sonner";
import {
    ChevronRight, HelpCircle, Building2, MapPin, ExternalLink,
    Phone, Mail, Clock, ArrowRight, Loader2, Send,
} from 'lucide-react';
import { submitRegistration } from "@/app/actions/registration";

const ContactSchema = z.object({
    name: z.string().min(2, "Ad ən azı 2 hərf olmalıdır"),
    surname: z.string().min(2, "Soyad ən azı 2 hərf olmalıdır"),
    phone: z.string().min(10, "Düzgün telefon nömrəsi daxil edin"),
    email: z.email("Düzgün e-poçt ünvanı daxil edin"),
    message: z.string().min(10, "Mesaj ən azı 10 hərf olmalıdır"),
});

type FormData = z.infer<typeof ContactSchema>;
type FormErrors = Partial<Record<keyof FormData, string>>;

const LOCATIONS = [
    {
        name: "Grand Hayat Residence",
        address: "Tbilisi pr., Grand Hayat Residence, Bakı, Azərbaycan",
        email: "info@inglaschool.com",
        hours: "09:00 – 21:00",
        mapQuery: "Grand+Hayat+Residence+Tbilisi+prospekti+Baku",
        badge: "Tbilisi prospekti",
        Icon: Building2,
        schools: [
            { name: "Ingla School Baku", phone: "010 310 71 17" },
            { name: "Ingla Kids and Preschool", phone: "010 310 51 15" },
        ],
    },
    {
        name: "Zahid Xəlilov 59a",
        address: "Zahid Xəlilov küç. 59a, Bakı, Azərbaycan",
        email: "info@inglaschool.com",
        hours: "09:00 – 21:00",
        mapQuery: "Zahid+Xelilov+59a+Baku",
        badge: "Zahid Xəlilov",
        Icon: MapPin,
        schools: [
            { name: "Ingla School Baku", phone: "010 310 61 16" },
            { name: "Ingla International", phone: "010 310 41 14" },
        ],
    },
];

export default function ContactPage() {
    const [formData, setFormData] = useState<FormData>({ name: "", surname: "", phone: "", email: "", message: "" });
    const [errors, setErrors] = useState<FormErrors>({});
    const [submitting, setSubmitting] = useState(false);

    const set = (field: keyof FormData) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData(prev => ({ ...prev, [field]: e.target.value }));
        if (errors[field]) setErrors(prev => ({ ...prev, [field]: undefined }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Client-side Zod validation
        const result = ContactSchema.safeParse(formData);
        if (!result.success) {
            const fieldErrors: FormErrors = {};
            result.error.issues.forEach(err => {
                const key = err.path[0] as keyof FormData;
                if (!fieldErrors[key]) fieldErrors[key] = err.message;
            });
            setErrors(fieldErrors);
            toast.error("Zəhmət olmasa bütün sahələri düzgün doldurun.");
            return;
        }

        setSubmitting(true);
        const toastId = toast.loading("Göndərilir...");

        try {
            const res = await submitRegistration({ ...result.data, serviceTitle: "Əlaqə Formu" });
            if (res.success) {
                toast.success("Müraciətiniz göndərildi! Tezliklə sizinlə əlaqə saxlayacağıq.", { id: toastId });
                setFormData({ name: "", surname: "", phone: "", email: "", message: "" });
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

    const inputBase = "w-full px-4 py-3 rounded-xl border bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary transition-colors text-sm";
    const inputOk = "border-slate-200";
    const inputErr = "border-red-400 focus:ring-red-400";

    return (
        <div className="flex-1 bg-background-light text-slate-900">
            <Toaster richColors position="top-right" />

            {/* ── PAGE HEADER ── */}
            <div className="relative overflow-hidden bg-slate-900">
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffd90008_1px,transparent_1px),linear-gradient(to_bottom,#ffd90008_1px,transparent_1px)] bg-size-[40px_40px] pointer-events-none" />
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-primary/5 rounded-full blur-3xl pointer-events-none" />
                <div className="relative z-10 max-w-[1200px] mx-auto px-6 md:px-10 py-14 md:py-20">
                    <div className="flex items-center gap-2 text-slate-500 text-xs font-medium mb-6">
                        <Link href="/" className="hover:text-primary transition-colors">Ana Səhifə</Link>
                        <ChevronRight className="w-3 h-3" />
                        <span className="text-primary">Əlaqə</span>
                    </div>
                    <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-8">
                        <div className="flex flex-col gap-4 max-w-2xl">
                            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold uppercase tracking-widest w-fit">
                                <HelpCircle className="w-3.5 h-3.5" />
                                Bizimlə Əlaqə
                            </span>
                            <h1 className="text-white text-3xl md:text-5xl font-black leading-tight tracking-tight">Əlaqə</h1>
                            <p className="text-slate-400 text-base md:text-lg leading-relaxed">
                                Suallarınız üçün bizimlə əlaqə saxlayın — telefon, e-poçt və ya aşağıdakı form vasitəsilə.
                            </p>
                        </div>
                        <div className="flex gap-6 md:gap-8 shrink-0">
                            {[
                                { value: "09:00–21:00", label: "İş Saatı" },
                                { value: "4", label: "Filial" },
                                { value: "2", label: "Ünvan" },
                            ].map(({ value, label }) => (
                                <div key={label} className="text-center">
                                    <p className="text-2xl font-black text-primary leading-none">{value}</p>
                                    <p className="text-xs text-slate-500 mt-1 uppercase tracking-wide">{label}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-[1200px] mx-auto px-6 md:px-10 py-16 md:py-20">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">

                    {/* ── LEFT: Offices ── */}
                    <div className="flex flex-col gap-8">
                        <div>
                            <p className="text-primary font-bold text-sm uppercase tracking-widest mb-2">Ofislərimiz</p>
                            <h2 className="text-2xl md:text-3xl font-black text-slate-900">Ünvanlarımız</h2>
                        </div>

                        {LOCATIONS.map((location) => (
                            <div key={location.name} className="bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-sm">
                                <div className="flex items-center gap-3 px-6 py-4 border-b border-slate-100">
                                    <div className="size-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                                        <location.Icon className="w-5 h-5 text-primary" />
                                    </div>
                                    <div>
                                        <span className="text-[10px] font-bold text-primary uppercase tracking-widest">{location.badge}</span>
                                        <p className="font-black text-slate-900 text-sm leading-tight">{location.name}</p>
                                    </div>
                                </div>
                                <div className="px-6 py-5 flex flex-col gap-4">
                                    <div className="flex gap-3">
                                        <MapPin className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                                        <div>
                                            <p className="text-xs text-slate-500 uppercase tracking-wide font-bold mb-0.5">Ünvan</p>
                                            <p className="text-sm text-slate-700">{location.address}</p>
                                            <a href={`https://maps.google.com/?q=${location.mapQuery}`} target="_blank" rel="noreferrer"
                                                className="text-xs text-primary font-bold mt-1 inline-flex items-center gap-1 hover:underline">
                                                Xəritədə bax <ExternalLink className="w-3 h-3" />
                                            </a>
                                        </div>
                                    </div>
                                    <div className="flex gap-3">
                                        <Phone className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                                        <div>
                                            <p className="text-xs text-slate-500 uppercase tracking-wide font-bold mb-1">Telefon</p>
                                            <div className="flex flex-col gap-2">
                                                {location.schools.map(s => (
                                                    <div key={s.phone} className="flex items-center justify-between gap-4">
                                                        <span className="text-xs text-slate-500">{s.name}</span>
                                                        <a href={`tel:${s.phone.replace(/\s/g, "")}`} className="text-sm font-bold text-slate-700 hover:text-primary transition-colors">{s.phone}</a>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="flex gap-3">
                                            <Mail className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                                            <div>
                                                <p className="text-xs text-slate-500 uppercase tracking-wide font-bold mb-0.5">E-poçt</p>
                                                <a href={`mailto:${location.email}`} className="text-sm text-slate-700 hover:text-primary transition-colors break-all">{location.email}</a>
                                            </div>
                                        </div>
                                        <div className="flex gap-3">
                                            <Clock className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                                            <div>
                                                <p className="text-xs text-slate-500 uppercase tracking-wide font-bold mb-0.5">İş Saatı</p>
                                                <p className="text-sm font-bold text-primary">{location.hours}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}

                        {/* WhatsApp */}
                        <a href="https://wa.me/994103107117" target="_blank" rel="noreferrer"
                            className="flex items-center gap-4 bg-[#25D366]/10 border border-[#25D366]/20 rounded-2xl px-6 py-4 hover:bg-[#25D366]/20 transition-colors group">
                            <div className="size-12 rounded-xl bg-[#25D366] flex items-center justify-center shrink-0">
                                <svg className="w-6 h-6 fill-white" viewBox="0 0 24 24"><path d="M16.6 14c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1-.2.2-.6.8-.8 1-.1.2-.3.2-.5.1-.7-.3-1.4-.7-2-1.2-.5-.5-1-1.1-1.4-1.7-.1-.2 0-.4.1-.5.1-.1.2-.3.4-.4.1-.1.2-.3.2-.4.1-.2 0-.4 0-.5C10 9.5 9.4 8 9.3 7.8c-.2-.2-.4-.2-.6-.2h-.5c-.2 0-.5.1-.7.3-.6.6-.9 1.3-.9 2.1.1 1.3.8 2.5 1.6 3.4 1 1.1 2.2 2 3.5 2.7 1.3.7 2.8 1.2 4.2 1.2.9.1 1.9-.2 2.6-.8.4-.3.7-.7.9-1.2.1-.2.1-.4.1-.6 0-.1-.1-.1-.3-.2M12 20.3c-1.5 0-3-.4-4.2-1.1l-.3-.2-3.1.8.8-3-.2-.3c-.8-1.2-1.2-2.7-1.2-4.2 0-4.6 3.7-8.3 8.3-8.3 4.6 0 8.3 3.7 8.3 8.3S16.6 20.3 12 20.3M12 2C6.5 2 2 6.5 2 12c0 1.8.5 3.5 1.3 5L2 22l5.1-1.3C8.6 21.5 10.3 22 12 22c5.5 0 10-4.5 10-10S17.5 2 12 2z" /></svg>
                            </div>
                            <div>
                                <p className="font-bold text-slate-900 text-sm">WhatsApp ilə yazın</p>
                                <p className="text-xs text-slate-500">010 310 71 17</p>
                            </div>
                            <ArrowRight className="w-5 h-5 text-[#25D366] ml-auto group-hover:translate-x-1 transition-transform" />
                        </a>
                    </div>

                    {/* ── RIGHT: Form ── */}
                    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-8">
                        <div className="mb-8">
                            <p className="text-primary font-bold text-sm uppercase tracking-widest mb-2">Yazın</p>
                            <h2 className="text-2xl font-black text-slate-900">Müraciət Formu</h2>
                            <p className="text-slate-500 text-sm mt-1">Formu doldurun, ən qısa müddətdə cavab verəcəyik.</p>
                        </div>

                        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label htmlFor="contact-name" className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-1.5">Ad *</label>
                                    <input id="contact-name" name="name" type="text" value={formData.name} onChange={set("name")} placeholder="Adınız" disabled={submitting} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? "contact-name-error" : undefined} className={`${inputBase} ${errors.name ? inputErr : inputOk}`} />
                                    {errors.name && <p id="contact-name-error" className="text-red-500 text-xs mt-1">{errors.name}</p>}
                                </div>
                                <div>
                                    <label htmlFor="contact-surname" className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-1.5">Soyad *</label>
                                    <input id="contact-surname" name="surname" type="text" value={formData.surname} onChange={set("surname")} placeholder="Soyadınız" disabled={submitting} aria-invalid={Boolean(errors.surname)} aria-describedby={errors.surname ? "contact-surname-error" : undefined} className={`${inputBase} ${errors.surname ? inputErr : inputOk}`} />
                                    {errors.surname && <p id="contact-surname-error" className="text-red-500 text-xs mt-1">{errors.surname}</p>}
                                </div>
                            </div>

                            <div>
                                <label htmlFor="contact-phone" className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-1.5">Telefon *</label>
                                <input id="contact-phone" name="phone" type="tel" value={formData.phone} onChange={set("phone")} placeholder="010 XXX XX XX" disabled={submitting} aria-invalid={Boolean(errors.phone)} aria-describedby={errors.phone ? "contact-phone-error" : undefined} className={`${inputBase} ${errors.phone ? inputErr : inputOk}`} />
                                {errors.phone && <p id="contact-phone-error" className="text-red-500 text-xs mt-1">{errors.phone}</p>}
                            </div>

                            <div>
                                <label htmlFor="contact-email" className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-1.5">E-poçt *</label>
                                <input id="contact-email" name="email" type="email" value={formData.email} onChange={set("email")} placeholder="email@example.com" disabled={submitting} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "contact-email-error" : undefined} className={`${inputBase} ${errors.email ? inputErr : inputOk}`} />
                                {errors.email && <p id="contact-email-error" className="text-red-500 text-xs mt-1">{errors.email}</p>}
                            </div>

                            <div>
                                <label htmlFor="contact-message" className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-1.5">Mesaj *</label>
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
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                        Göndərilir...
                                    </>
                                ) : (
                                    <>
                                        Göndər
                                        <Send className="w-4 h-4" />
                                    </>
                                )}
                            </button>
                        </form>
                    </div>

                </div>
            </div>
        </div>
    );
}
