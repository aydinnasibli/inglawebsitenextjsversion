"use client"
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import Logo from '@/public/assets/logoingla.png'

const links = [
    { name: 'Tədris İstiqamətlərimiz', path: '/services' },
    { name: 'Xaricdə Təhsil', path: '/studyabroad' },
    { name: 'Tədbirlər', path: '/studyabroad/fairs' },
    { name: 'Preschool', path: '/preschool' },
    { name: 'Təlim Mərkəzi', path: '/training-center' },
    { name: 'Haqqımızda', path: '/about' },
    { name: 'Blog', path: '/blog' },
];

// Card shadow: resting, and a little deeper once the page has scrolled.
const SHADOW_REST = 'shadow-[0_1px_2px_rgba(15,23,42,0.04),0_10px_28px_-14px_rgba(15,23,42,0.14)]';
const SHADOW_SCROLLED = 'shadow-[0_1px_2px_rgba(15,23,42,0.06),0_16px_36px_-14px_rgba(15,23,42,0.22)]';

/**
 * Site header ("Yumşaq kart"): a floating white card. From xl up it holds the
 * logo tile, the seven links and the contact button in one row; below xl the
 * card shows the logo and a menu button and expands downward into the menu.
 */
const Navbar = () => {
    const [isScrolled, setIsScrolled] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const toggleRef = useRef<HTMLButtonElement>(null);
    const firstLinkRef = useRef<HTMLAnchorElement>(null);
    const pathname = usePathname();

    useEffect(() => {
        const onScroll = () => setIsScrolled(window.scrollY > 24);
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    // Lock page scroll while the menu is open.
    useEffect(() => {
        if (!menuOpen) return;
        const previous = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = previous;
        };
    }, [menuOpen]);

    // Esc closes the menu and returns focus to the button; opening it moves
    // focus to the first link so keyboard users land inside.
    useEffect(() => {
        if (!menuOpen) return;
        firstLinkRef.current?.focus();
        const onKey = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setMenuOpen(false);
                toggleRef.current?.focus();
            }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [menuOpen]);

    // Close on browser back/forward.
    useEffect(() => {
        const onPop = () => setMenuOpen(false);
        window.addEventListener('popstate', onPop);
        return () => window.removeEventListener('popstate', onPop);
    }, []);

    const close = () => setMenuOpen(false);
    // The most specific matching link is the current page (/studyabroad/fairs
    // marks "Tədbirlər", not "Xaricdə Təhsil").
    const currentPath = links
        .map((l) => l.path)
        .filter((path) => pathname === path || pathname.startsWith(`${path}/`))
        .sort((a, b) => b.length - a.length)[0];
    const isCurrent = (path: string) => path === currentPath;

    return (
        <>
            {/* Dim the page behind the open menu; tapping it closes the menu. */}
            {menuOpen && (
                <button
                    type="button"
                    aria-hidden="true"
                    tabIndex={-1}
                    onClick={close}
                    className="fixed inset-0 z-40 cursor-default bg-slate-900/40 xl:hidden"
                />
            )}

            {/* Same width as the pages' content column (max-w-[1200px] px-6 md:px-10);
                the card sits 9px outside it (8px padding + 1px border) so the logo
                tile and the contact button line up with the content edges. */}
            <header className="sticky top-0 z-50 pt-3 sm:pt-4">
                <div className="mx-auto max-w-[1200px] px-6 md:px-10">
                <div
                    className={`-mx-[9px] rounded-[18px] border border-slate-200 bg-white p-[7px] transition-shadow duration-300 xl:p-2 ${isScrolled ? SHADOW_SCROLLED : SHADOW_REST}`}
                >
                    <div className="flex items-center justify-between gap-3 xl:grid xl:grid-cols-[1fr_auto_1fr]">
                        <Link
                            href="/"
                            onClick={close}
                            aria-label="Ingla School — ana səhifə"
                            className="flex h-11 items-center justify-self-start rounded-[11px] bg-primary px-3 focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-slate-900 xl:h-12 xl:rounded-[10px] xl:px-3.5"
                        >
                            <Image src={Logo} alt="Ingla School Baku" priority className="h-[30px] w-auto brightness-0 xl:h-[34px]" />
                        </Link>

                        <nav aria-label="Əsas menyu" className="hidden xl:flex xl:flex-wrap xl:items-center xl:justify-center xl:gap-0.5">
                            {links.map((link) => (
                                <Link
                                    key={link.path}
                                    href={link.path}
                                    aria-current={isCurrent(link.path) ? 'page' : undefined}
                                    className="inline-flex h-10 items-center whitespace-nowrap rounded-full px-3 text-sm font-medium text-slate-900 transition-colors duration-150 hover:bg-primary focus-visible:bg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
                                >
                                    {link.name}
                                </Link>
                            ))}
                        </nav>

                        <div className="flex items-center gap-2 justify-self-end">
                            <ContactButton className="hidden md:inline-flex" onClick={close} />
                            <button
                                ref={toggleRef}
                                type="button"
                                onClick={() => setMenuOpen((open) => !open)}
                                aria-expanded={menuOpen}
                                aria-controls="site-menu"
                                aria-label={menuOpen ? 'Menyunu bağla' : 'Menyunu aç'}
                                className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-primary text-slate-900 transition-colors duration-150 hover:bg-[#f2ce00] focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-slate-900 xl:hidden"
                            >
                                {menuOpen ? (
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 6l12 12" /><path d="M18 6 6 18" /></svg>
                                ) : (
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 9h14" /><path d="M5 15h14" /></svg>
                                )}
                            </button>
                        </div>
                    </div>

                    {menuOpen && (
                        <div className="mt-[7px] max-h-[calc(100dvh-7rem)] overflow-y-auto border-t border-slate-200 pt-[7px] xl:hidden">
                            <nav id="site-menu" aria-label="Əsas menyu" className="flex flex-col gap-0.5">
                                {links.map((link, i) => (
                                    <Link
                                        key={link.path}
                                        ref={i === 0 ? firstLinkRef : undefined}
                                        href={link.path}
                                        onClick={close}
                                        aria-current={isCurrent(link.path) ? 'page' : undefined}
                                        className="flex min-h-[52px] items-center rounded-[11px] px-3 text-[17px] font-medium text-slate-900 hover:bg-primary active:bg-primary focus-visible:bg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
                                    >
                                        {link.name}
                                    </Link>
                                ))}
                            </nav>
                            <ContactButton className="mt-2.5 flex h-[52px] w-full justify-center text-base md:hidden" onClick={close} />
                        </div>
                    )}
                </div>
                </div>
            </header>
        </>
    );
};

function ContactButton({ className = '', onClick }: { className?: string; onClick?: () => void }) {
    return (
        <Link
            href="/contact"
            onClick={onClick}
            className={`group h-12 items-center gap-2.5 whitespace-nowrap rounded-full bg-slate-900 pr-5 pl-4 text-sm font-semibold text-white transition-colors duration-150 hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-slate-900 ${className}`}
        >
            <span
                aria-hidden="true"
                className="size-2 flex-none rounded-full bg-primary shadow-[0_0_0_3px_rgba(255,217,0,0.22)] transition-transform duration-200 group-hover:scale-[1.35]"
            />
            Bizimlə Əlaqə
        </Link>
    );
}

export default Navbar;
