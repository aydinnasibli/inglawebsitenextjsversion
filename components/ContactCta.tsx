import Link from "next/link";
import { ArrowRight, Mail } from "lucide-react";

/**
 * The dark "Sualınız var?" block that closes the blog list and every blog and
 * news article, so a reader always has a next step.
 */
export default function ContactCta({ className = "" }: { className?: string }) {
    return (
        <div className={`bg-background-dark text-white rounded-2xl p-8 flex flex-col items-center text-center shadow-lg ${className}`}>
            <Mail className="w-12 h-12 text-primary mb-4" aria-hidden="true" />
            <h2 className="text-xl font-bold mb-2">Sualınız var?</h2>
            <p className="text-sm text-slate-400 mb-6 max-w-sm">
                Təhsil proqramlarımız barədə ətraflı məlumat üçün bizimlə əlaqə saxlayın —
                ilkin məsləhət pulsuzdur.
            </p>
            <Link
                href="/contact"
                className="inline-flex items-center gap-2 min-h-11 bg-primary text-slate-900 font-bold px-8 py-3 rounded-lg text-sm hover:brightness-110 transition-all"
            >
                Bizimlə Əlaqə <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
        </div>
    );
}
