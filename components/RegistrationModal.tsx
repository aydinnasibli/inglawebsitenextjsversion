"use client";

import { useEffect, useRef, useState } from "react";
import { X, User, Mail, Phone, MessageSquare, Send, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { submitRegistration } from "@/app/actions/registration";
import { HoneypotField } from "@/components/HoneypotField";

interface RegistrationModalProps {
    isOpen: boolean;
    onClose: () => void;
    serviceTitle: string;
}

interface FormData {
    name: string;
    surname: string;
    phone: string;
    email: string;
    message: string;
}

interface FormErrors {
    name?: string;
    surname?: string;
    phone?: string;
    email?: string;
    message?: string;
}

const EMPTY_FORM: FormData = { name: "", surname: "", phone: "", email: "", message: "" };

// The UI kit's Button draws a half-yellow ring on focus, which vanishes on the
// yellow send button: a white outline instead, as on the site's other dark panels.
const BUTTON_FOCUS = "focus-visible:ring-0 focus-visible:border-transparent focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

// Field order on screen, for moving focus to the first error.
const FIELD_ORDER: (keyof FormData)[] = ["name", "surname", "phone", "email", "message"];

/** Set on <html> while the modal is open; WhatsAppButton hides itself then. */
const OPEN_ATTRIBUTE = "data-modal-open";

const inputClass = (invalid: boolean) =>
    `w-full min-h-11 px-4 py-3 bg-gray-800 border rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-yellow-500 transition-colors ${invalid ? "border-red-500" : "border-gray-600"}`;

export default function RegistrationModal({ isOpen, onClose, serviceTitle }: RegistrationModalProps) {
    // The component stays mounted while closed, so what was typed survives
    // closing and reopening. It's only cleared after a successful send.
    const [formData, setFormData] = useState<FormData>(EMPTY_FORM);

    const [errors, setErrors] = useState<FormErrors>({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
    const [errorMessage, setErrorMessage] = useState<string>("");
    const dialogRef = useRef<HTMLDivElement>(null);
    const successRef = useRef<HTMLDivElement>(null);
    const focusFirstError = useRef(false);
    const honeypot = useRef<HTMLInputElement>(null);

    const validateForm = (): boolean => {
        const newErrors: FormErrors = {};

        if (!formData.name.trim()) {
            newErrors.name = "Ad mütləqdir";
        } else if (formData.name.trim().length < 2) {
            newErrors.name = "Ad ən azı 2 hərf olmalıdır";
        }

        if (!formData.surname.trim()) {
            newErrors.surname = "Soyad mütləqdir";
        } else if (formData.surname.trim().length < 2) {
            newErrors.surname = "Soyad ən azı 2 hərf olmalıdır";
        }

        if (!formData.phone.trim()) {
            newErrors.phone = "Telefon nömrəsi mütləqdir";
        } else if (formData.phone.trim().length < 10) {
            newErrors.phone = "Telefon nömrəsi ən azı 10 rəqəm olmalıdır";
        }

        if (!formData.email.trim()) {
            newErrors.email = "Email mütləqdir";
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
            newErrors.email = "Email formatı düzgün deyil";
        }

        if (!formData.message.trim()) {
            newErrors.message = "Mesaj mütləqdir";
        } else if (formData.message.trim().length < 10) {
            newErrors.message = "Mesaj ən azı 10 hərf olmalıdır";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateForm()) {
            focusFirstError.current = true;
            return;
        }

        setIsSubmitting(true);
        setSubmitStatus('idle');
        setErrorMessage("");

        try {
            const result = await submitRegistration({
                name: formData.name.trim(),
                surname: formData.surname.trim(),
                phone: formData.phone.trim(),
                email: formData.email.trim(),
                message: formData.message.trim(),
                serviceTitle,
                website: honeypot.current?.value,
            });

            if (result.success) {
                // The confirmation stays until the visitor closes the modal.
                setFormData(EMPTY_FORM);
                setErrors({});
                setSubmitStatus('success');
            } else {
                setSubmitStatus('error');
                setErrorMessage(result.error || "Naməlum xəta baş verdi");
                console.error('Submission error:', result.error);
            }
        } catch (error) {
            setSubmitStatus('error');
            setErrorMessage("Şəbəkə xətası baş verdi");
            console.error('Form submission error:', error);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleInputChange = (field: keyof FormData, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        // Clear error when user starts typing
        if (errors[field]) {
            setErrors(prev => ({ ...prev, [field]: undefined }));
        }
        // Clear submit status when user makes changes
        if (submitStatus !== 'idle') {
            setSubmitStatus('idle');
            setErrorMessage("");
        }
    };

    // Backdrop, Esc and both close buttons all come here. Typed values are kept;
    // only the result banner of the last send is cleared for next time.
    const handleClose = () => {
        if (isSubmitting) return;
        if (submitStatus !== 'idle') {
            setSubmitStatus('idle');
            setErrorMessage("");
        }
        onClose();
    };
    const closeRef = useRef(handleClose);
    useEffect(() => {
        closeRef.current = handleClose;
    });

    // While open: move focus into the dialog (and back afterwards), keep Tab
    // inside it, close on Escape, stop the page behind from scrolling, and
    // mark <html> so the floating WhatsApp button steps aside.
    useEffect(() => {
        if (!isOpen) return;

        const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        dialogRef.current?.focus();

        const root = document.documentElement;
        root.setAttribute(OPEN_ATTRIBUTE, "");
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                closeRef.current();
                return;
            }
            // Tab used to walk out of the dialog into the page behind it.
            if (event.key !== "Tab" || !dialogRef.current) return;
            const focusable = Array.from(
                dialogRef.current.querySelectorAll<HTMLElement>(
                    'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
                )
            ).filter((el) => el.offsetParent !== null);
            if (focusable.length === 0) return;
            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            const current = document.activeElement;
            const inside = dialogRef.current.contains(current);
            if (event.shiftKey && (current === first || !inside || current === dialogRef.current)) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && (current === last || !inside)) {
                event.preventDefault();
                first.focus();
            }
        };
        document.addEventListener("keydown", onKeyDown);
        return () => {
            document.removeEventListener("keydown", onKeyDown);
            root.removeAttribute(OPEN_ATTRIBUTE);
            document.body.style.overflow = previousOverflow;
            previousFocus?.focus();
        };
    }, [isOpen]);

    // After a failed check, focus the first field with an error once it has
    // rendered with its message (so screen readers announce it).
    useEffect(() => {
        if (!focusFirstError.current) return;
        focusFirstError.current = false;
        const first = FIELD_ORDER.find((field) => errors[field]);
        if (first) document.getElementById(`registration-${first}`)?.focus();
    }, [errors]);

    // On success, bring the confirmation into view: on phones the dialog is
    // scrolled down to the send button, and the message sits at the top.
    useEffect(() => {
        if (submitStatus !== 'success') return;
        dialogRef.current?.scrollTo({ top: 0, behavior: "smooth" });
        successRef.current?.focus({ preventScroll: true });
    }, [submitStatus]);

    // Don't render if not open
    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                onClick={handleClose}
            >
                <motion.div
                    ref={dialogRef}
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="registration-modal-title"
                    tabIndex={-1}
                    initial={{ opacity: 0, scale: 0.95, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 20 }}
                    transition={{ duration: 0.3 }}
                    className="bg-gray-900 border border-gray-700 rounded-2xl p-6 sm:p-8 w-full max-w-md max-h-[90dvh] overflow-y-auto overscroll-contain shadow-2xl focus:outline-none"
                    onClick={(e) => e.stopPropagation()}
                >
                    {/* Header */}
                    <div className="flex items-start justify-between gap-4 mb-6">
                        <div>
                            <h2 id="registration-modal-title" className="text-2xl font-bold text-yellow-500">Qeydiyyat</h2>
                            <p className="text-gray-400 text-sm mt-1">{serviceTitle}</p>
                        </div>
                        <button
                            type="button"
                            aria-label="Bağla"
                            onClick={handleClose}
                            disabled={isSubmitting}
                            className="-mr-2 -mt-1 grid size-11 shrink-0 place-items-center text-gray-400 hover:text-white transition-colors hover:bg-gray-800 rounded-lg disabled:opacity-50"
                        >
                            <X className="w-5 h-5" aria-hidden="true" />
                        </button>
                    </div>

                    {/* Success Message */}
                    {submitStatus === 'success' && (
                        <motion.div
                            ref={successRef}
                            tabIndex={-1}
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            role="status"
                            className="bg-green-900/50 border border-green-700 rounded-lg p-4 mb-6 focus:outline-none"
                        >
                            <p className="flex items-start gap-2 text-green-300 text-sm">
                                <CheckCircle2 aria-hidden="true" className="w-4 h-4 shrink-0 mt-0.5" />
                                Qeydiyyatınız uğurla göndərildi! Tezliklə sizinlə əlaqə saxlayacağıq.
                            </p>
                        </motion.div>
                    )}

                    {/* Error Message */}
                    {submitStatus === 'error' && (
                        <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            role="alert"
                            className="bg-red-900/50 border border-red-700 rounded-lg p-4 mb-6"
                        >
                            <p className="flex items-start gap-2 text-red-300 text-sm">
                                <AlertCircle aria-hidden="true" className="w-4 h-4 shrink-0 mt-0.5" />
                                {errorMessage || "Xəta baş verdi. Zəhmət olmasa yenidən cəhd edin."}
                            </p>
                        </motion.div>
                    )}

                    {/* Form */}
                    <form onSubmit={handleSubmit} noValidate className="relative space-y-6">
                        <HoneypotField inputRef={honeypot} />
                        {/* Name and Surname Row */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label htmlFor="registration-name" className="block text-sm font-medium text-gray-300 mb-2">
                                    <User className="w-4 h-4 inline mr-2" aria-hidden="true" />
                                    Ad *
                                </label>
                                <input
                                    id="registration-name"
                                    name="name"
                                    type="text"
                                    autoComplete="given-name"
                                    enterKeyHint="next"
                                    required
                                    aria-invalid={Boolean(errors.name)}
                                    aria-describedby={errors.name ? "registration-name-error" : undefined}
                                    value={formData.name}
                                    onChange={(e) => handleInputChange('name', e.target.value)}
                                    className={inputClass(Boolean(errors.name))}
                                    placeholder="Adınız"
                                    disabled={isSubmitting}
                                />
                                {errors.name && (
                                    <p id="registration-name-error" className="text-red-400 text-xs mt-1">{errors.name}</p>
                                )}
                            </div>

                            <div>
                                <label htmlFor="registration-surname" className="block text-sm font-medium text-gray-300 mb-2">
                                    <User className="w-4 h-4 inline mr-2" aria-hidden="true" />
                                    Soyad *
                                </label>
                                <input
                                    id="registration-surname"
                                    name="surname"
                                    type="text"
                                    autoComplete="family-name"
                                    enterKeyHint="next"
                                    required
                                    aria-invalid={Boolean(errors.surname)}
                                    aria-describedby={errors.surname ? "registration-surname-error" : undefined}
                                    value={formData.surname}
                                    onChange={(e) => handleInputChange('surname', e.target.value)}
                                    className={inputClass(Boolean(errors.surname))}
                                    placeholder="Soyadınız"
                                    disabled={isSubmitting}
                                />
                                {errors.surname && (
                                    <p id="registration-surname-error" className="text-red-400 text-xs mt-1">{errors.surname}</p>
                                )}
                            </div>
                        </div>

                        {/* Phone */}
                        <div>
                            <label htmlFor="registration-phone" className="block text-sm font-medium text-gray-300 mb-2">
                                <Phone className="w-4 h-4 inline mr-2" aria-hidden="true" />
                                Telefon *
                            </label>
                            <input
                                id="registration-phone"
                                name="phone"
                                type="tel"
                                inputMode="tel"
                                autoComplete="tel"
                                enterKeyHint="next"
                                required
                                aria-invalid={Boolean(errors.phone)}
                                aria-describedby={errors.phone ? "registration-phone-error" : undefined}
                                value={formData.phone}
                                onChange={(e) => handleInputChange('phone', e.target.value)}
                                className={inputClass(Boolean(errors.phone))}
                                placeholder="+994 XX XXX XX XX"
                                disabled={isSubmitting}
                            />
                            {errors.phone && (
                                <p id="registration-phone-error" className="text-red-400 text-xs mt-1">{errors.phone}</p>
                            )}
                        </div>

                        {/* Email */}
                        <div>
                            <label htmlFor="registration-email" className="block text-sm font-medium text-gray-300 mb-2">
                                <Mail className="w-4 h-4 inline mr-2" aria-hidden="true" />
                                Email *
                            </label>
                            <input
                                id="registration-email"
                                name="email"
                                type="email"
                                inputMode="email"
                                autoComplete="email"
                                enterKeyHint="next"
                                aria-invalid={Boolean(errors.email)}
                                aria-describedby={errors.email ? "registration-email-error" : undefined}
                                value={formData.email}
                                onChange={(e) => handleInputChange('email', e.target.value)}
                                className={inputClass(Boolean(errors.email))}
                                placeholder="email@example.com"
                                disabled={isSubmitting}
                            />
                            {errors.email && (
                                <p id="registration-email-error" className="text-red-400 text-xs mt-1">{errors.email}</p>
                            )}
                        </div>

                        {/* Message */}
                        <div>
                            <label htmlFor="registration-message" className="block text-sm font-medium text-gray-300 mb-2">
                                <MessageSquare className="w-4 h-4 inline mr-2" aria-hidden="true" />
                                Mesaj *
                            </label>
                            <textarea
                                id="registration-message"
                                name="message"
                                aria-invalid={Boolean(errors.message)}
                                aria-describedby={errors.message ? "registration-message-error" : undefined}
                                value={formData.message}
                                onChange={(e) => handleInputChange('message', e.target.value)}
                                rows={4}
                                className={`${inputClass(Boolean(errors.message))} resize-none`}
                                placeholder="Bu xidmətlə bağlı suallarınız və ya əlavə məlumatlar..."
                                disabled={isSubmitting}
                            />
                            {errors.message && (
                                <p id="registration-message-error" className="text-red-400 text-xs mt-1">{errors.message}</p>
                            )}
                        </div>

                        {/* Submit Button */}
                        <div className="flex gap-3 pt-4">
                            <Button
                                type="button"
                                onClick={handleClose}
                                disabled={isSubmitting}
                                className={`flex-1 h-11 bg-gray-700 hover:bg-gray-600 text-white border-0 ${BUTTON_FOCUS}`}
                            >
                                Ləğv et
                            </Button>
                            <Button
                                type="submit"
                                disabled={isSubmitting}
                                className={`flex-1 h-11 bg-yellow-500 hover:bg-yellow-600 text-black font-semibold ${BUTTON_FOCUS}`}
                            >
                                {isSubmitting ? (
                                    <>
                                        <Loader2 className="w-4 h-4 mr-2 animate-spin" aria-hidden="true" />
                                        Göndərilir...
                                    </>
                                ) : (
                                    <>
                                        <Send className="w-4 h-4 mr-2" aria-hidden="true" />
                                        Göndər
                                    </>
                                )}
                            </Button>
                        </div>
                    </form>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
}
