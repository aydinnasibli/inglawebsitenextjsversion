import {
    HelpCircle, Building2, MapPin, ExternalLink,
    Phone, Mail, Clock, ArrowRight,
} from 'lucide-react';
import PageHeader from "@/components/PageHeader";
import ContactForm from "./ContactForm";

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

/** Google's keyless embed. The CSP in next.config.ts allows frames from www.google.com. */
const mapEmbedUrl = (address: string) =>
    `https://www.google.com/maps?q=${encodeURIComponent(address)}&output=embed`;

export default function ContactPage() {
    return (
        <div className="flex-1 bg-background-light text-slate-900">
            <PageHeader
                breadcrumbs={[{ label: "Ana Səhifə", href: "/" }, { label: "Əlaqə" }]}
                badge={{ icon: HelpCircle, label: "Bizimlə Əlaqə" }}
                title="Əlaqə"
                description="Suallarınız üçün bizimlə əlaqə saxlayın — telefon, e-poçt və ya aşağıdakı form vasitəsilə."
                stats={[
                    { value: "09:00–21:00", label: "İş Saatı" },
                    { value: "4", label: "Filial" },
                    { value: "2", label: "Ünvan" },
                ]}
            />

            <div className="container-page py-16 md:py-20">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">

                    {/* ── Form: first on phones, so it is not 2,500px down under the
                        offices and maps; the right column from lg. ── */}
                    {/* Follows the long address column, but only on screens tall enough to
                        show the whole form (a 768px laptop's browser window isn't). */}
                    <div className="lg:col-start-2 lg:row-start-1 bg-white rounded-2xl border border-slate-100 shadow-sm p-6 sm:p-8 lg:top-28 lg:[@media(min-height:50rem)]:sticky">
                        <div className="mb-8">
                            <p className="eyebrow mb-2">Yazın</p>
                            <h2 className="text-2xl font-black text-slate-900">Müraciət Formu</h2>
                            <p className="text-slate-500 text-sm mt-1">Formu doldurun, ən qısa müddətdə cavab verəcəyik.</p>
                        </div>

                        <ContactForm />
                    </div>

                    {/* ── LEFT: Offices ── */}
                    <div className="lg:col-start-1 lg:row-start-1 flex flex-col gap-8">
                        <div>
                            <p className="eyebrow mb-2">Ofislərimiz</p>
                            <h2 className="text-2xl md:text-3xl font-black text-slate-900">Ünvanlarımız</h2>
                        </div>

                        {LOCATIONS.map((location) => (
                            <div key={location.name} className="bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-sm">
                                <div className="flex items-center gap-3 px-6 py-4 border-b border-slate-100">
                                    <div className="size-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                                        <location.Icon className="w-5 h-5 text-primary" aria-hidden="true" />
                                    </div>
                                    <div>
                                        <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">{location.badge}</span>
                                        <p className="font-black text-slate-900 text-sm leading-tight">{location.name}</p>
                                    </div>
                                </div>
                                <div className="px-6 py-5 flex flex-col gap-4">
                                    <div className="flex gap-3">
                                        <MapPin className="w-4 h-4 text-primary shrink-0 mt-0.5" aria-hidden="true" />
                                        <div>
                                            <p className="text-xs text-slate-500 uppercase tracking-wide font-bold mb-0.5">Ünvan</p>
                                            <p className="text-sm text-slate-700">{location.address}</p>
                                            <a href={`https://maps.google.com/?q=${location.mapQuery}`} target="_blank" rel="noreferrer"
                                                className="text-xs link-accent font-bold inline-flex min-h-11 items-center gap-1">
                                                Xəritədə bax <ExternalLink className="w-3 h-3" aria-hidden="true" />
                                            </a>
                                        </div>
                                    </div>
                                    <div className="flex gap-3">
                                        <Phone className="w-4 h-4 text-primary shrink-0 mt-0.5" aria-hidden="true" />
                                        <div className="min-w-0 flex-1">
                                            <p className="text-xs text-slate-500 uppercase tracking-wide font-bold mb-1">Telefon</p>
                                            <ul className="flex flex-col">
                                                {location.schools.map(s => (
                                                    <li key={s.phone} className="flex items-center justify-between gap-4">
                                                        <span className="text-xs text-slate-500">{s.name}</span>
                                                        <a href={`tel:${s.phone.replace(/\s/g, "")}`} className="inline-flex min-h-11 shrink-0 items-center text-sm font-bold text-slate-700 hover:text-slate-900 transition-colors">{s.phone}</a>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div className="flex gap-3 min-w-0">
                                            <Mail className="w-4 h-4 text-primary shrink-0 mt-0.5" aria-hidden="true" />
                                            <div className="min-w-0">
                                                <p className="text-xs text-slate-500 uppercase tracking-wide font-bold mb-0.5">E-poçt</p>
                                                <a href={`mailto:${location.email}`} className="inline-flex min-h-11 items-center text-sm text-slate-700 hover:text-slate-900 transition-colors break-all">{location.email}</a>
                                            </div>
                                        </div>
                                        <div className="flex gap-3">
                                            <Clock className="w-4 h-4 text-primary shrink-0 mt-0.5" aria-hidden="true" />
                                            <div>
                                                <p className="text-xs text-slate-500 uppercase tracking-wide font-bold mb-0.5">İş Saatı</p>
                                                <p className="text-sm font-bold text-slate-900">{location.hours}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                {/* Map: part of the card, edge to edge under a hairline. */}
                                <div className="border-t border-slate-100 bg-slate-100">
                                    <iframe
                                        src={mapEmbedUrl(location.address)}
                                        title={location.address}
                                        loading="lazy"
                                        referrerPolicy="no-referrer-when-downgrade"
                                        className="block w-full aspect-[4/3] sm:aspect-video"
                                    />
                                </div>
                            </div>
                        ))}

                        {/* WhatsApp */}
                        <a href="https://wa.me/994103107117" target="_blank" rel="noreferrer"
                            className="flex items-center gap-4 bg-[#25D366]/10 border border-[#25D366]/20 rounded-2xl px-6 py-4 hover:bg-[#25D366]/20 transition-colors group">
                            <div className="size-12 rounded-xl bg-[#25D366] flex items-center justify-center shrink-0">
                                <svg className="w-6 h-6 fill-white" viewBox="0 0 24 24" aria-hidden="true"><path d="M16.6 14c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1-.2.2-.6.8-.8 1-.1.2-.3.2-.5.1-.7-.3-1.4-.7-2-1.2-.5-.5-1-1.1-1.4-1.7-.1-.2 0-.4.1-.5.1-.1.2-.3.4-.4.1-.1.2-.3.2-.4.1-.2 0-.4 0-.5C10 9.5 9.4 8 9.3 7.8c-.2-.2-.4-.2-.6-.2h-.5c-.2 0-.5.1-.7.3-.6.6-.9 1.3-.9 2.1.1 1.3.8 2.5 1.6 3.4 1 1.1 2.2 2 3.5 2.7 1.3.7 2.8 1.2 4.2 1.2.9.1 1.9-.2 2.6-.8.4-.3.7-.7.9-1.2.1-.2.1-.4.1-.6 0-.1-.1-.1-.3-.2M12 20.3c-1.5 0-3-.4-4.2-1.1l-.3-.2-3.1.8.8-3-.2-.3c-.8-1.2-1.2-2.7-1.2-4.2 0-4.6 3.7-8.3 8.3-8.3 4.6 0 8.3 3.7 8.3 8.3S16.6 20.3 12 20.3M12 2C6.5 2 2 6.5 2 12c0 1.8.5 3.5 1.3 5L2 22l5.1-1.3C8.6 21.5 10.3 22 12 22c5.5 0 10-4.5 10-10S17.5 2 12 2z" /></svg>
                            </div>
                            <div>
                                <p className="font-bold text-slate-900 text-sm">WhatsApp ilə yazın</p>
                                <p className="text-xs text-slate-500">010 310 71 17</p>
                            </div>
                            <ArrowRight className="w-5 h-5 text-[#25D366] ml-auto group-hover:translate-x-1 transition-transform" aria-hidden="true" />
                        </a>
                    </div>

                </div>
            </div>
        </div>
    );
}
