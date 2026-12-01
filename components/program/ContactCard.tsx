import Link from "next/link";
import { Mail, Phone } from "lucide-react";

/**
 * "Sualınız var?": the dark card with the phone, WhatsApp and (optionally)
 * contact form links, under a programme page's main content.
 */
export default function ContactCard({
    description,
    phoneLabel,
    showContactForm = false,
}: {
    description: string;
    /** The number as shown; the link always dials the main line. */
    phoneLabel: string;
    showContactForm?: boolean;
}) {
    const link = "flex items-center gap-3 min-h-11 p-3 rounded-lg transition-colors text-sm font-medium";
    return (
        <section
            aria-labelledby="program-contact"
            className="bg-slate-900 text-white rounded-2xl p-6 md:p-8 shadow-lg border border-slate-800 relative overflow-hidden grid gap-6 md:grid-cols-2 md:items-center"
        >
            <div className="absolute -top-6 -right-6 w-24 h-24 bg-primary/20 rounded-full blur-2xl pointer-events-none" />
            <div className="relative z-10">
                <h2 id="program-contact" className="text-lg font-bold mb-2">Sualınız var?</h2>
                <p className="text-slate-400 text-sm max-w-sm">{description}</p>
            </div>
            <div className="flex flex-col gap-3 relative z-10">
                <a href="tel:+994103107117" className={`${link} bg-white/10 hover:bg-white/20`}>
                    <Phone aria-hidden="true" className="w-5 h-5 text-primary shrink-0" />
                    {phoneLabel}
                </a>
                <a href="https://wa.me/994103107117" className={`${link} bg-[#25D366]/10 hover:bg-[#25D366]/20 text-[#25D366]`}>
                    <svg aria-hidden="true" className="w-5 h-5 fill-current shrink-0" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M16.6 14c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1-.2.2-.6.8-.8 1-.1.2-.3.2-.5.1-.7-.3-1.4-.7-2-1.2-.5-.5-1-1.1-1.4-1.7-.1-.2 0-.4.1-.5.1-.1.2-.3.4-.4.1-.1.2-.3.2-.4.1-.2 0-.4 0-.5C10 9.5 9.4 8 9.3 7.8c-.2-.2-.4-.2-.6-.2h-.5c-.2 0-.5.1-.7.3-.6.6-.9 1.3-.9 2.1.1 1.3.8 2.5 1.6 3.4 1 1.1 2.2 2 3.5 2.7 1.3.7 2.8 1.2 4.2 1.2.9.1 1.9-.2 2.6-.8.4-.3.7-.7.9-1.2.1-.2.1-.4.1-.6 0-.1-.1-.1-.3-.2M12 20.3c-1.5 0-3-.4-4.2-1.1l-.3-.2-3.1.8.8-3-.2-.3c-.8-1.2-1.2-2.7-1.2-4.2 0-4.6 3.7-8.3 8.3-8.3 4.6 0 8.3 3.7 8.3 8.3S16.6 20.3 12 20.3M12 2C6.5 2 2 6.5 2 12c0 1.8.5 3.5 1.3 5L2 22l5.1-1.3C8.6 21.5 10.3 22 12 22c5.5 0 10-4.5 10-10S17.5 2 12 2z" /></svg>
                    WhatsApp ilə yaz
                </a>
                {showContactForm && (
                    <Link href="/contact" className={`${link} bg-white/10 hover:bg-white/20`}>
                        <Mail aria-hidden="true" className="w-5 h-5 text-primary shrink-0" />
                        Əlaqə Formu
                    </Link>
                )}
            </div>
        </section>
    );
}
