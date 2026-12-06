"use client"
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { Menu, Phone, X } from 'lucide-react';
import Logo from '@/public/assets/logoingla.png'

const Navbar = () => {
    const [isScrolled, setIsScrolled] = useState<boolean>(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
    // Where the menu overlay starts: under the header, which sits lower while
    // the contact stripe above it is still on screen.
    const [menuTop, setMenuTop] = useState<number>(80);
    const headerRef = useRef<HTMLElement>(null);
    const menuRef = useRef<HTMLDivElement>(null);
    const toggleRef = useRef<HTMLButtonElement>(null);

    // Track scroll position to change header style
    useEffect(() => {
        const handleScroll = () => {
            if (window.scrollY > 50) {
                setIsScrolled(true);
            } else {
                setIsScrolled(false);
            }
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // Fix body scroll when mobile menu is open
    useEffect(() => {
        const originalStyle = window.getComputedStyle(document.body).overflow;
        if (mobileMenuOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = originalStyle;
        }
        return () => {
            document.body.style.overflow = originalStyle;
        };
    }, [mobileMenuOpen]);

    const toggleMobileMenu = () => {
        if (!mobileMenuOpen && headerRef.current) setMenuTop(headerRef.current.getBoundingClientRect().bottom);
        setMobileMenuOpen(!mobileMenuOpen);
    };
    const closeMenu = () => setMobileMenuOpen(false);

    useEffect(() => {
        const handleEscKeypress = (event: KeyboardEvent) => {
            if (event.key === 'Escape' && mobileMenuOpen) {
                closeMenu();
                toggleRef.current?.focus();
            }
        };
        window.addEventListener('keydown', handleEscKeypress);
        return () => window.removeEventListener('keydown', handleEscKeypress);
    }, [mobileMenuOpen]);

    // Move focus into the overlay when it opens so keyboard users land inside it.
    useEffect(() => {
        if (mobileMenuOpen) menuRef.current?.focus();
    }, [mobileMenuOpen]);

    useEffect(() => {
        const handleRouteChange = () => closeMenu();
        window.addEventListener('popstate', handleRouteChange);
        return () => window.removeEventListener('popstate', handleRouteChange);
    }, []);

    return (
        <>
            <header
                ref={headerRef}
                // Stays put while the page below it crossfades (globals.css).
                style={{ viewTransitionName: 'site-header' }}
                // Solid white, 64px tall, hairline border; a soft shadow once the page scrolls.
                className={`sticky top-0 z-50 h-16 border-b border-slate-200 bg-white transition-shadow duration-300 ${isScrolled ? 'shadow-[0_1px_12px_rgba(15,23,42,0.06)]' : ''}`}
            >
                {/* The shared page container, so the logo lines up with the text below.
                    Logo left, the menu centred between it and the actions on the right. */}
                <div className="container-page flex h-full items-center justify-between gap-6 whitespace-nowrap">
                    <Link
                        href="/"
                        className="flex shrink-0 items-center"
                        onClick={closeMenu}
                    >
                        <Image className='h-11 w-auto object-contain' src={Logo} alt='Ingla School Logo' />
                    </Link>

                    <nav aria-label="Əsas menyu" className="hidden flex-1 items-center justify-center gap-0.5 xl:flex">
                        <NavLinks />
                    </nav>

                <div className="flex shrink-0 items-center justify-end gap-2 sm:gap-4">
                    {/* Phones: the same contact action as an icon, so the bar doesn't crowd. */}
                    <Link
                        href="/contact"
                        aria-label="Bizimlə Əlaqə"
                        className="flex size-11 items-center justify-center rounded-xl bg-primary text-slate-900 transition-all hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 sm:hidden"
                    >
                        <Phone className="size-5" aria-hidden="true" />
                    </Link>
                    <Link href="/contact" className="hidden h-11 items-center justify-center rounded-xl bg-primary px-5 text-[13px] font-semibold tracking-[0.02em] text-slate-900 transition-[filter,box-shadow] hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 sm:flex">
                        Bizimlə Əlaqə
                    </Link>

                    <button
                        onClick={toggleMobileMenu}
                        ref={toggleRef}
                        type="button"
                        className="flex size-11 items-center justify-center rounded-md text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 xl:hidden"
                        aria-label={mobileMenuOpen ? "Menyunu bağla" : "Menyunu aç"}
                        aria-expanded={mobileMenuOpen}
                        aria-controls="mobile-menu"
                    >
                        {mobileMenuOpen ? <X className="w-6 h-6" aria-hidden="true" /> : <Menu className="w-6 h-6" aria-hidden="true" />}
                    </button>
                </div>
                </div>
            </header>

            {mobileMenuOpen && (
                <div
                    id="mobile-menu"
                    ref={menuRef}
                    tabIndex={-1}
                    style={{ paddingTop: menuTop }}
                    className="fixed inset-0 bg-white/95 backdrop-blur-sm z-40 transition-all duration-300 xl:hidden"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="mobile-menu-heading"
                >
                    <div className="h-full flex flex-col items-center p-6 overflow-y-auto">
                        <h2 id="mobile-menu-heading" className="sr-only">Menyu</h2>

                        {/* space-y-5 + 44px-tall links keeps the old spacing between the words. */}
                        <nav className="flex flex-col items-center space-y-5 w-full">
                            <NavLinks isMobile={true} closeMenu={closeMenu} />

                            <div className="w-full h-px bg-slate-200 mt-5.5 mb-4"></div>

                            <Link href="/contact" onClick={closeMenu} className="flex w-full max-w-sm items-center justify-center rounded-lg h-12 px-6 bg-primary text-slate-900 text-base font-bold hover:brightness-105 transition-all">
                                Bizimlə Əlaqə
                            </Link>
                        </nav>
                    </div>
                </div>
            )}
        </>
    );
};

interface NavLinksProps {
    isMobile?: boolean;
    closeMenu?: () => void;
}

const links = [
    { name: 'Tədris İstiqamətlərimiz', path: '/services' },
    { name: 'Xaricdə Təhsil', path: '/studyabroad' },
    { name: 'Tədbirlər', path: '/studyabroad/fairs' },
    { name: 'Preschool', path: '/preschool' },
    { name: 'Təlim Mərkəzi', path: '/training-center' },
    { name: 'Haqqımızda', path: '/about' },
    { name: 'Blog', path: '/blog' },
];

// The current section: the longest link path the URL starts with, so
// /studyabroad/fairs/x marks "Tədbirlər" and /studyabroad/usa marks "Xaricdə Təhsil".
const activePath = (pathname: string) =>
    links
        .map((link) => link.path)
        .filter((path) => pathname === path || pathname.startsWith(`${path}/`))
        .sort((a, b) => b.length - a.length)[0];

const NavLinks = ({ isMobile = false, closeMenu = () => { } }: NavLinksProps) => {
    const current = activePath(usePathname() ?? '');

    // Desktop: a soft pill. The link is 44px tall for the hit area; the pill
    // itself (::before) is 36px. Faint tint on hover, a little more for the
    // current page.
    const desktopClasses = (isCurrent: boolean) => `relative isolate flex h-11 items-center px-3 text-[13px] font-medium tracking-[0.01em] transition-colors duration-200 before:absolute before:inset-x-0 before:inset-y-1 before:-z-10 before:rounded-xl before:transition-colors before:duration-200 hover:text-slate-900 hover:before:bg-slate-900/[0.04] focus-visible:text-slate-900 focus-visible:outline-none focus-visible:before:bg-slate-900/[0.06] ${isCurrent ? 'text-slate-900 before:bg-slate-900/[0.05]' : 'text-slate-600'}`;
    const mobileClasses = (isCurrent: boolean) => `flex min-h-11 items-center text-2xl font-bold underline-offset-[6px] decoration-primary decoration-[3px] transition-colors hover:text-slate-900 hover:underline focus-visible:text-slate-900 focus-visible:underline focus-visible:outline-none ${isCurrent ? 'text-slate-900 underline' : 'text-slate-700'}`;
    const linkClasses = isMobile ? mobileClasses : desktopClasses;

    return (
        <>
            {links.map((link) => {
                const isCurrent = link.path === current;
                return (
                    <Link
                        key={link.name}
                        href={link.path}
                        className={linkClasses(isCurrent)}
                        aria-current={isCurrent ? 'page' : undefined}
                        onClick={isMobile ? closeMenu : undefined}
                    >
                        {link.name}
                    </Link>
                );
            })}
        </>
    );
};

export default Navbar;
