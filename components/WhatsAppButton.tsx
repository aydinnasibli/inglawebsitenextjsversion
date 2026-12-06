"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { MessageCircle } from "lucide-react";

const DEFAULT_WHATSAPP = "https://wa.me/994103104114";
const STUDY_ABROAD_WHATSAPP = "https://wa.me/994103106116";

const WhatsAppButton = () => {
  const pathname = usePathname();
  const isStudyAbroad = pathname === "/studyabroad" || pathname.startsWith("/studyabroad/");
  const whatsappLink = isStudyAbroad ? STUDY_ABROAD_WHATSAPP : DEFAULT_WHATSAPP;

  // Step aside once the site footer is about to scroll into view, so the
  // button never sits on top of the last content (phone numbers, footer links).
  const [footerInView, setFooterInView] = useState(false);
  useEffect(() => {
    const footers = document.querySelectorAll("footer");
    const footer = footers[footers.length - 1];
    if (!footer || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => setFooterInView(entry.isIntersecting),
      // Start hiding ~96px before the footer appears: the button is 84px tall.
      { rootMargin: "0px 0px 96px 0px" },
    );
    observer.observe(footer);
    return () => observer.disconnect();
  }, []);

  return (
    <Link
      href={whatsappLink}
      target="_blank"
      rel="noopener noreferrer"
      // Hidden while the registration modal is open (it sets data-modal-open
      // on <html>), where it would cover the modal's send button on phones.
      className={`fixed bottom-6 right-6 z-50 group rounded-full transition-[opacity,transform,visibility] duration-300 motion-reduce:transition-none [html[data-modal-open]_&]:hidden ${
        footerInView ? "invisible pointer-events-none translate-y-4 opacity-0" : ""
      }`}
      aria-label="Bizimlə əlaqə"
      // Stays above the page while it crossfades (globals.css).
      style={{ viewTransitionName: "whatsapp-button" }}
    >
      <div className="absolute bottom-full right-0 mb-2 w-max px-3 py-1 bg-black/80 text-white text-xs rounded opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-300 pointer-events-none">
        Bizimlə əlaqə
      </div>
      <div className="bg-[#25D366] text-white p-4 rounded-full shadow-lg hover:shadow-2xl hover:scale-110 hover:bg-[#20bd5a] transition-all duration-300 flex items-center justify-center">
        <MessageCircle className="w-7 h-7" strokeWidth={2.5} aria-hidden="true" />
      </div>
    </Link>
  );
};

export default WhatsAppButton;
