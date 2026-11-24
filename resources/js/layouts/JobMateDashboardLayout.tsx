import { Toaster } from '@/components/ui/sonner';
import { useFlashToast } from '@/hooks/use-flash-toast';
import { type SharedData } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import React, { useEffect, useRef, useState } from 'react';

interface JobMateDashboardLayoutProps {
    children: React.ReactNode;
    title?: string;
    activeNav?: 'dashboard' | 'lowongan' | 'lamaran' | 'proyek' | 'tagihan' | 'tersimpan' | 'profil';
}

export default function JobMateDashboardLayout({ children, title, activeNav = 'lowongan' }: JobMateDashboardLayoutProps) {
    useFlashToast();
    const { auth } = usePage<SharedData>().props;
    const [userMenuOpen, setUserMenuOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const { post: logoutPost } = useForm();

    // Force light mode to match dashboard
    useEffect(() => {
        const root = document.documentElement;
        root.classList.remove('dark');
        root.setAttribute('data-theme', 'light');

        const handleClickOutside = (e: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
                setUserMenuOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const user = auth?.user;
    const userRole = (user as { role?: string })?.role || 'Klien';
    const isKlien = userRole === 'Klien';
    const userName = user?.name || (isKlien ? 'Klien UMKM' : 'Freelancer');
    const userEmail = user?.email || '';

    const handleLogout = (e: React.FormEvent) => {
        e.preventDefault();
        logoutPost(route('logout'));
    };

    return (
        <div className="flex min-h-screen flex-col bg-[#f7fafa] font-sans text-[#181c1d] antialiased">
            {title && <Head title={title} />}

            {/* Header: Portal Klien UMKM / Dashboard Top Navbar */}
            <header className="sticky top-0 z-50 w-full border-b border-[#bfc8c8]/40 bg-white shadow-[0_1px_8px_rgba(11,79,82,0.04)]">
                <div className="mx-auto flex h-18 max-w-[1280px] items-center justify-between gap-4 px-4 lg:px-8">
                    {/* Brand & Portal Badge */}
                    <div className="flex items-center gap-4">
                        <Link href="/dashboard" className="flex items-center gap-1.5">
                            <span className="text-2xl font-bold tracking-tight text-[#003739]">JobMate</span>
                            <div className="h-2 w-2 rounded-full bg-[#7bf7e8]" />
                        </Link>
                        <div className="flex items-center rounded-full border border-[#bfc8c8]/30 bg-[#ebeeee] px-3 py-0.5 text-[11px] font-medium text-[#404849]">
                            <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-[#006a62]" />
                            {isKlien ? 'Portal Klien UMKM' : 'Portal Talenta Kampus'}
                        </div>
                    </div>

                    {/* Navigation Menu */}
                    <nav className="hidden h-full items-center gap-6 md:flex">
                        <Link
                            href="/dashboard"
                            className={`flex h-full items-center border-b-2 text-sm font-semibold transition-colors ${
                                activeNav === 'dashboard'
                                    ? 'border-[#7bf7e8] text-[#003739]'
                                    : 'border-transparent text-[#404849] hover:text-[#181c1d]'
                            }`}
                        >
                            Dashboard
                        </Link>
                        <Link
                            href={isKlien ? '/lowongan/kelola' : '/lowongan'}
                            className={`flex h-full items-center border-b-2 text-sm font-medium transition-colors ${
                                activeNav === 'lowongan'
                                    ? 'border-[#7bf7e8] font-semibold text-[#003739]'
                                    : 'border-transparent text-[#404849] hover:text-[#181c1d]'
                            }`}
                        >
                            {isKlien ? 'Lowongan Saya' : 'Cari Lowongan'}
                        </Link>
                        {!isKlien && (
                            <Link
                                href="/lowongan/tersimpan"
                                className={`flex h-full items-center border-b-2 text-sm font-medium transition-colors ${
                                    activeNav === 'tersimpan'
                                        ? 'border-[#7bf7e8] font-semibold text-[#003739]'
                                        : 'border-transparent text-[#404849] hover:text-[#181c1d]'
                                }`}
                            >
                                Tersimpan
                            </Link>
                        )}
                        <Link
                            href="/lamaran"
                            className={`flex h-full items-center border-b-2 text-sm font-medium transition-colors ${
                                activeNav === 'lamaran'
                                    ? 'border-[#7bf7e8] font-semibold text-[#003739]'
                                    : 'border-transparent text-[#404849] hover:text-[#181c1d]'
                            }`}
                        >
                            {isKlien ? 'Pelamar' : 'Lamaran'}
                        </Link>
                        <Link
                            href="/proyek"
                            className={`flex h-full items-center border-b-2 text-sm font-medium transition-colors ${
                                activeNav === 'proyek'
                                    ? 'border-[#7bf7e8] font-semibold text-[#003739]'
                                    : 'border-transparent text-[#404849] hover:text-[#181c1d]'
                            }`}
                        >
                            Proyek
                        </Link>
                        <Link
                            href="/dompet"
                            className={`flex h-full items-center border-b-2 text-sm font-medium transition-colors ${
                                activeNav === 'tagihan'
                                    ? 'border-[#7bf7e8] font-semibold text-[#003739]'
                                    : 'border-transparent text-[#404849] hover:text-[#181c1d]'
                            }`}
                        >
                            Tagihan
                        </Link>
                    </nav>

                    {/* Right User Area */}
                    <div className="flex items-center gap-6">
                        <Link
                            href="/profil"
                            className={`text-sm font-medium transition-colors ${
                                activeNav === 'profil' ? 'font-semibold text-[#003739]' : 'text-[#404849] hover:text-[#003739]'
                            }`}
                        >
                            Ruang Saya
                        </Link>

                        <div className="relative" ref={dropdownRef}>
                            <button
                                type="button"
                                onClick={() => setUserMenuOpen((prev) => !prev)}
                                className="flex cursor-pointer items-center gap-3 border-l border-[#bfc8c8]/30 pl-4 focus:outline-none"
                            >
                                <div className="flex hidden flex-col text-right sm:block">
                                    <span className="max-w-[140px] truncate text-xs leading-tight font-semibold text-[#181c1d]">{userName}</span>
                                    <span className="text-[11px] leading-none text-[#404849]">
                                        {isKlien ? 'Klien Terverifikasi' : 'Talenta Terverifikasi'}
                                    </span>
                                </div>
                                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#003739] text-xs font-bold text-white shadow-xs">
                                    <span className="material-symbols-outlined text-[18px]">person</span>
                                </div>
                            </button>

                            {/* Dropdown User Menu */}
                            {userMenuOpen && (
                                <div className="animate-in fade-in zoom-in-95 absolute right-0 z-50 mt-2 w-56 rounded-2xl border border-gray-100 bg-white p-2.5 shadow-xl duration-150">
                                    <div className="mb-1 border-b border-gray-100 px-2 pb-2">
                                        <p className="truncate text-xs font-bold text-[#181c1d]">{userName}</p>
                                        <p className="truncate text-[11px] text-[#404849]">{userEmail}</p>
                                    </div>
                                    <Link
                                        href="/settings/profile"
                                        className="flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs text-[#404849] transition hover:bg-[#f1f4f4] hover:text-[#181c1d]"
                                    >
                                        <span className="material-symbols-outlined text-[16px] text-[#006a62]">manage_accounts</span>
                                        Pengaturan Akun
                                    </Link>
                                    <form onSubmit={handleLogout} className="mt-1 border-t border-gray-100 pt-1">
                                        <button
                                            type="submit"
                                            className="flex w-full items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-[#ba1a1a] transition hover:bg-red-50"
                                        >
                                            <span className="material-symbols-outlined text-[16px]">logout</span>
                                            Keluar (Logout)
                                        </button>
                                    </form>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="min-h-[calc(100vh-72px)] w-full flex-1 bg-[#f7fafa] py-8">{children}</main>

            {/* Footer */}
            <footer className="mt-auto w-full border-t border-gray-200/60 bg-[#f1f4f4] py-8">
                <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-4 px-4 md:flex-row lg:px-8">
                    <div className="flex items-center gap-2">
                        <span className="text-base font-bold text-[#003739]">JobMate</span>
                        <span className="text-xs text-[#404849]">© 2025 JobMate Indonesia. Platform Karier &amp; Proyek Terpercaya.</span>
                    </div>
                    <div className="flex items-center gap-6">
                        <a href="#" className="text-xs text-[#404849] transition-colors hover:text-[#003739]">
                            Ketentuan Layanan
                        </a>
                        <a href="#" className="text-xs text-[#404849] transition-colors hover:text-[#003739]">
                            Kebijakan Privasi
                        </a>
                        <a href="#" className="text-xs text-[#404849] transition-colors hover:text-[#003739]">
                            Pusat Bantuan
                        </a>
                    </div>
                </div>
            </footer>

            <Toaster />
        </div>
    );
}
