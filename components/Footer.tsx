import Link from "next/link";
import Image from "next/image";
import { MapPin, Phone, Mail, Clock } from 'lucide-react';
import { FacebookIcon, InstagramIcon, WhatsAppIcon } from '@/components/social-icons';
import Logo from '@/public/assets/logoingla.png'

const pageLinks = [
    { href: "/services", label: "Tədris İstiqamətləri" },
    { href: "/studyabroad", label: "Xaricdə Təhsil" },
    { href: "/preschool", label: "Preschool" },
    { href: "/training-center", label: "Təlim Mərkəzi" },
    { href: "/about", label: "Haqqımızda" },
    { href: "/blog", label: "Blog" },
    { href: "/news", label: "Xəbərlər" },
    { href: "/faq", label: "Tez-tez Verilən Suallar" },
];

// Shown as people dial them locally; linked in full international form.
const phones = [
    { display: "010 310 71 17", tel: "+994103107117" },
    { display: "010 310 61 16", tel: "+994103106116" },
    { display: "010 310 41 14", tel: "+994103104114" },
    { display: "010 310 51 15", tel: "+994103105115" },
];

export default function Footer() {
    const currentYear = new Date().getFullYear();

    return (
        <footer className="bg-white border-t border-slate-200 py-16 mt-auto">
            <div className="container-page grid grid-cols-1 md:grid-cols-4 gap-12">
                <div className="flex flex-col gap-6">
                    <div className="flex items-center gap-3">
                        <div>
                            <Image className='h-16 w-auto object-contain' src={Logo} alt='Ingla School Logo' />
                        </div>
                        <h2 className="text-lg font-bold leading-tight tracking-tight text-slate-900">Ingla School</h2>
                    </div>
                    <p className="text-sm text-slate-500 leading-relaxed">
                        Uğurlu gələcəyiniz üçün peşəkar təhsil həlləri təqdim edirik.
                        Beynəlxalq standartlarda keyfiyyətli təhsil xidmətləri.
                    </p>
                    {/* p-3 makes each icon a 44px target; -m-1 keeps the row in place. */}
                    <div className="flex gap-4">
                        <a className="text-slate-500 hover:text-slate-900 transition-colors duration-200 group flex items-center justify-center p-3 -m-1 rounded-full hover:bg-primary" href="https://facebook.com" aria-label="Facebook"><FacebookIcon /></a>
                        <a className="text-slate-500 hover:text-slate-900 transition-colors duration-200 group flex items-center justify-center p-3 -m-1 rounded-full hover:bg-primary" href="https://instagram.com" aria-label="Instagram"><InstagramIcon /></a>
                        <a className="text-slate-500 hover:text-slate-900 transition-colors duration-200 group flex items-center justify-center p-3 -m-1 rounded-full hover:bg-primary" href="https://wa.me/994103107117" aria-label="WhatsApp"><WhatsAppIcon /></a>
                    </div>
                </div>

                <div>
                    <h3 className="font-bold mb-6 text-slate-900">Əsas Səhifələr</h3>
                    {/* Each link is a 44px-tall tap target; -my-3 keeps the first and last line in place. */}
                    <ul className="-my-3 flex flex-col text-sm text-slate-500">
                        {pageLinks.map(({ href, label }) => (
                            <li key={href}>
                                <Link className="inline-flex min-h-11 min-w-11 items-center transition-colors hover:text-slate-900 title-accent" href={href}>{label}</Link>
                            </li>
                        ))}
                    </ul>
                </div>

                <div>
                    <h3 className="font-bold mb-6 text-slate-900">Əlaqə Məlumatları</h3>
                    <ul className="flex flex-col gap-4 text-sm text-slate-500">
                        <li className="flex items-start gap-3">
                            <MapPin className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                            <div>
                                <span className="block">Zahid Xəlilov </span>
                                <span className="block">Baku, Azerbaijan</span>
                            </div>
                        </li>
                        <li className="flex items-start gap-3">
                            <Phone className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                            {/* Each number is a 44px row. -mt-3 keeps the first one where it was; no pull at the
                                bottom, so the last one's tap area stays clear of the e-mail link's. */}
                            <div className="-mt-3 flex flex-col">
                                {phones.map(({ display, tel }) => (
                                    <a key={tel} href={`tel:${tel}`} className="inline-flex min-h-11 items-center transition-colors hover:text-slate-900 title-accent">{display}</a>
                                ))}
                            </div>
                        </li>
                        <li className="flex items-center gap-3">
                            <Mail className="w-4 h-4 text-primary" />
                            <a href="mailto:info@inglaschool.com" className="-my-3 inline-flex min-h-11 items-center transition-colors hover:text-slate-900 title-accent">info@inglaschool.com</a>
                        </li>
                    </ul>
                </div>

                <div>
                    <h3 className="font-bold mb-6 text-slate-900">İş Saatları</h3>
                    <ul className="flex flex-col gap-4 text-sm text-slate-500">
                        <li className="flex items-center gap-3">
                            <Clock className="w-4 h-4 text-primary" />
                            İş saatı
                        </li>
                        <li className="flex justify-between items-center p-2 rounded bg-slate-50">
                            <span>Həftəiçi:</span>
                            <span className="text-slate-900 font-semibold">09:00 - 21:00</span>
                        </li>
                        <li className="flex justify-between items-center p-2 rounded bg-slate-50">
                            <span>Bazar:</span>
                            <span className="text-red-500 font-medium">Bağlıdır</span>
                        </li>
                    </ul>
                </div>
            </div>

            <div className="container-page mt-16 pt-8 border-t border-slate-100 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-slate-400">
                <p>© {currentYear} Ingla School. Bütün hüquqlar qorunur.</p>
                {/* -my-3.5/-mx-2 grow each link's tap area to 44px without moving it. */}
                <div className="flex gap-6">
                    <Link className="-my-3.5 -mx-2 inline-flex min-h-11 items-center px-2 transition-colors hover:text-slate-900 title-accent" href="/privacy">Məxfilik</Link>
                    <Link className="-my-3.5 -mx-2 inline-flex min-h-11 items-center px-2 transition-colors hover:text-slate-900 title-accent" href="/terms">İstifadə şərtləri</Link>
                    <Link className="-my-3.5 -mx-2 inline-flex min-h-11 items-center px-2 transition-colors hover:text-slate-900 title-accent" href="/cookies">Cookie</Link>
                </div>
            </div>
        </footer>
    );
}
