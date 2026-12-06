import { ViewTransition } from "react";
import ContactStripe from "@/components/ContactStripe";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ContactStripe />
      <Navbar />
      <main id="main-content" tabIndex={-1} className="grow flex flex-col">
        {/* Page changes crossfade (the "page" class in globals.css). Navigations
            are transitions, so this fires on every route change. */}
        <ViewTransition default="page">
          <div className="grow flex flex-col">{children}</div>
        </ViewTransition>
      </main>
      <WhatsAppButton />
      <Footer />
    </>
  );
}
