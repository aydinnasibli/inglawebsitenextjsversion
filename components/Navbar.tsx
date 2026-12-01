"use client"
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Menu, X } from 'lucide-react';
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
                {/* Same width as the pages' content column, so the logo lines up with the text below. */}
                <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-6 whitespace-nowrap px-6 py-4 md:px-10">
                <div className="flex min-w-0 items-center gap-8">
                    <Link
                        href="/"
                        className="flex shrink-0 items-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-slate-900"
                        onClick={closeMenu}
                        aria-label="Ingla School — ana səhifə"
                    >
                        {/* The logo file is yellow; rendered dark it reads clearly on the white bar. */}
                        <Image className="h-11 w-auto brightness-0" src={Logo} alt="Ingla School Baku" priority />
                    </Link>

                    <nav aria-label="Əsas menyu" className="hidden items-center gap-7 xl:flex">
                        <NavLinks />
                    </nav>
                </div>

                <div className="flex shrink-0 items-center justify-end gap-4">
                    <Link href="/contact" className="hidden h-10 items-center justify-center rounded-lg bg-primary px-6 text-sm font-bold text-slate-900 transition-all hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 sm:flex">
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

                        <nav className="flex flex-col items-center space-y-8 w-full">
                            <NavLinks isMobile={true} closeMenu={closeMenu} />

                            <div className="w-full h-px bg-slate-200 my-4"></div>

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

const NavLinks = ({ isMobile = false, closeMenu = () => { } }: NavLinksProps) => {
    const linkClasses = `font-medium text-slate-700 underline-offset-[6px] decoration-primary decoration-[3px] transition-colors hover:text-slate-900 hover:underline focus-visible:text-slate-900 focus-visible:underline focus-visible:outline-none ${isMobile ? 'text-2xl font-bold' : 'text-sm'
        }`;

    const links = [
        { name: 'Tədris İstiqamətlərimiz', path: '/services' },
        { name: 'Xaricdə Təhsil', path: '/studyabroad' },
        { name: 'Tədbirlər', path: '/studyabroad/fairs' },
        { name: 'Preschool', path: '/preschool' },
        { name: 'Təlim Mərkəzi', path: '/training-center' },
        { name: 'Haqqımızda', path: '/about' },
        { name: 'Blog', path: '/blog' },
    ];

    return (
        <>
            {links.map((link) => (
                <Link
                    key={link.name}
                    href={link.path}
                    className={linkClasses}
                    onClick={isMobile ? closeMenu : undefined}
                >
                    {link.name}
                </Link>
            ))}
        </>
    );
};

export default Navbar;
