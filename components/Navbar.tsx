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

    const toggleMobileMenu = () => setMobileMenuOpen(!mobileMenuOpen);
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
                className={`sticky top-0 z-50 border-b border-slate-200 transition-all duration-300 ${isScrolled
                    ? 'bg-white/90 backdrop-blur-md shadow-md'
                    : 'bg-white/80 backdrop-blur-md'
                    }`}
            >
                {/* The shared page container, so the logo lines up with the text below. */}
                <div className="container-page flex items-center justify-between gap-6 whitespace-nowrap py-4">
                <div className="flex items-center gap-8">
                    <Link
                        href="/"
                        className="flex items-center gap-3"
                        onClick={closeMenu}
                    >
                        <div>
                            <Image className='h-12 w-auto object-contain' src={Logo} alt='Ingla School Logo' />
                        </div>

                    </Link>

                    <nav aria-label="Əsas menyu" className="hidden items-center gap-8 xl:flex">
                        <NavLinks />
                    </nav>
                </div>

                <div className="flex shrink-0 items-center justify-end gap-2 sm:gap-4">
                    {/* Phones: the same contact action as an icon, so the bar doesn't crowd. */}
                    <Link
                        href="/contact"
                        aria-label="Bizimlə Əlaqə"
                        className="flex size-11 items-center justify-center rounded-lg bg-primary text-slate-900 transition-all hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 sm:hidden"
                    >
                        <Phone className="size-5" aria-hidden="true" />
                    </Link>
                    <Link href="/contact" className="hidden h-11 items-center justify-center rounded-lg bg-primary px-6 text-sm font-bold text-slate-900 transition-all hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 sm:flex">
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
                    className="fixed inset-0 bg-white/95 backdrop-blur-sm z-40 transition-all duration-300 xl:hidden pt-20"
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

    // The current page keeps the hover look (dark text, yellow underline).
    // Desktop links get a 44px-tall hit area without moving the text.
    const linkClasses = (isCurrent: boolean) => `font-medium underline-offset-[6px] decoration-primary decoration-[3px] transition-colors hover:text-slate-900 hover:underline focus-visible:text-slate-900 focus-visible:underline focus-visible:outline-none ${isCurrent ? 'text-slate-900 underline' : 'text-slate-700'} ${isMobile ? 'flex min-h-11 items-center text-2xl font-bold' : '-my-3 py-3 text-sm'
        }`;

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
