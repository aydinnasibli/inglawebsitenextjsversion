import { Clock, Mail, Phone } from "lucide-react";
import { FacebookIcon, InstagramIcon, WhatsAppIcon } from "@/components/social-icons";

const PHONE = { display: "010 310 71 17", tel: "+994103107117" };
const EMAIL = "info@inglaschool.com";
const HOURS = "09:00 – 21:00";

const SOCIALS = [
    { label: "Instagram", href: "https://www.instagram.com/inglaschool", Icon: InstagramIcon },
    { label: "Facebook", href: "https://www.facebook.com/inglaschool", Icon: FacebookIcon },
    { label: "WhatsApp", href: "https://wa.me/994103107117", Icon: WhatsAppIcon },
];

/** Phone and e-mail: 44px-tall tap targets (the stripe is exactly that tall); the text darkens on hover. */
const textLink = "group inline-flex min-h-11 items-center gap-2 transition-colors duration-200 hover:text-slate-900 focus-visible:text-slate-900 focus-visible:underline focus-visible:outline-none";
const icon = "size-3.5 text-slate-400 transition-colors duration-200 group-hover:text-slate-900";

/**
 * The thin light bar above the header: phone, e-mail, hours and social links.
 * It scrolls away; the header below it stays sticky. Phones keep the phone
 * number and the social icons, and the rest joins from sm and md.
 */
export default function ContactStripe() {
    // An <aside> landmark, so screen-reader landmark lists include the stripe
    // (it sits above the header, outside every other landmark).
    return (
        <aside aria-label="Əlaqə Məlumatları" className="border-b border-slate-200/70 bg-background-light text-slate-600">
            <div className="container-page flex items-center justify-between gap-4 text-xs font-medium">
                <ul className="flex items-center gap-x-6">
                    <li>
                        <a href={`tel:${PHONE.tel}`} className={textLink}>
                            <Phone aria-hidden="true" className={icon} />
                            {PHONE.display}
                        </a>
                    </li>
                    <li className="hidden sm:block">
                        <a href={`mailto:${EMAIL}`} className={textLink}>
                            <Mail aria-hidden="true" className={icon} />
                            {EMAIL}
                        </a>
                    </li>
                    <li className="hidden md:flex min-h-11 items-center gap-2">
                        <Clock aria-hidden="true" className="size-3.5 text-slate-400" />
                        {HOURS}
                    </li>
                </ul>

                {/* Each icon sits in a 32px circle that fills yellow on hover, inside a
                    44px tap target; -mr-1.5 lines the last circle up with the page edge. */}
                <ul className="-mr-1.5 flex items-center">
                    {SOCIALS.map(({ label, href, Icon }) => (
                        <li key={label}>
                            <a
                                href={href}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={label}
                                className="group flex size-11 items-center justify-center focus-visible:outline-none"
                            >
                                <span className="flex size-8 items-center justify-center rounded-full text-slate-500 transition-[background-color,color,transform] duration-200 ease-out group-hover:-translate-y-px group-hover:bg-primary group-hover:text-slate-900 group-focus-visible:bg-primary group-focus-visible:text-slate-900 group-active:translate-y-0">
                                    <Icon className="size-4" />
                                </span>
                            </a>
                        </li>
                    ))}
                </ul>
            </div>
        </aside>
    );
}
