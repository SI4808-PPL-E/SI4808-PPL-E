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

export default function JobMateDashboardLayout({
    children,
    title,
    activeNav = 'lowongan',
}: JobMateDashboardLayoutProps) {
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
        <div className="bg-[#f7fafa] font-sans text-[#181c1d] antialiased min-h-screen flex flex-col">
            {title && <Head title={title} />}

            {/* Header: Portal Klien UMKM / Dashboard Top Navbar */}
            <header className="sticky top-0 z-50 w-full bg-white border-b border-[#bfc8c8]/40 shadow-[0_1px_8px_rgba(11,79,82,0.04)]">
                <div className="h-18 max-w-[1280px] mx-auto px-4 lg:px-8 flex items-center justify-between gap-4">
                    {/* Brand & Portal Badge */}
                    <div className="flex items-center gap-4">
                        <Link href="/dashboard" className="flex items-center gap-1.5">
                            <span className="text-2xl font-bold tracking-tight text-[#003739]">JobMate</span>
                            <div className="w-2 h-2 rounded-full bg-[#7bf7e8]" />
                        </Link>
                        <div className="flex items-center px-3 py-0.5 rounded-full bg-[#ebeeee] border border-[#bfc8c8]/30 text-[#404849] text-[11px] font-medium">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#006a62] mr-1.5" />
                            {isKlien ? 'Portal Klien UMKM' : 'Portal Talenta Kampus'}
                        </div>
                    </div>

                    {/* Navigation Menu */}
                    <nav className="hidden md:flex items-center gap-6 h-full">
                        <Link
                            href="/dashboard"
                            className={`h-full flex items-center transition-colors text-sm font-semibold border-b-2 ${
                                activeNav === 'dashboard'
                                    ? 'text-[#003739] border-[#7bf7e8]'
                                    : 'text-[#404849] hover:text-[#181c1d] border-transparent'
                            }`}
                        >
                            Dashboard
                        </Link>
                        <Link
                            href="/lowongan"
                            className={`h-full flex items-center text-sm font-medium transition-colors border-b-2 ${
                                activeNav === 'lowongan'
                                    ? 'text-[#003739] font-semibold border-[#7bf7e8]'
                                    : 'text-[#404849] hover:text-[#181c1d] border-transparent'
                            }`}
                        >
                            {isKlien ? 'Lowongan Saya' : 'Cari Lowongan'}
                        </Link>
                        {!isKlien && (
                            <Link
                                href="/lowongan/tersimpan"
                                className={`h-full flex items-center text-sm font-medium transition-colors border-b-2 ${
                                    activeNav === 'tersimpan'
                                        ? 'text-[#003739] font-semibold border-[#7bf7e8]'
                                        : 'text-[#404849] hover:text-[#181c1d] border-transparent'
                                }`}
                            >
                                Tersimpan
                            </Link>
                        )}
                        <Link
                            href="/lamaran"
                            className={`h-full flex items-center text-sm font-medium transition-colors border-b-2 ${
                                activeNav === 'lamaran'
                                    ? 'text-[#003739] font-semibold border-[#7bf7e8]'
                                    : 'text-[#404849] hover:text-[#181c1d] border-transparent'
                            }`}
                        >
                            {isKlien ? 'Pelamar' : 'Lamaran'}
                        </Link>
                        <Link
                            href="/proyek"
                            className={`h-full flex items-center text-sm font-medium transition-colors border-b-2 ${
                                activeNav === 'proyek'
                                    ? 'text-[#003739] font-semibold border-[#7bf7e8]'
                                    : 'text-[#404849] hover:text-[#181c1d] border-transparent'
                            }`}
                        >
                            Proyek
                        </Link>
                        <Link
                            href="/dompet"
                            className={`h-full flex items-center text-sm font-medium transition-colors border-b-2 ${
                                activeNav === 'tagihan'
                                    ? 'text-[#003739] font-semibold border-[#7bf7e8]'
                                    : 'text-[#404849] hover:text-[#181c1d] border-transparent'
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
                                activeNav === 'profil'
                                    ? 'text-[#003739] font-semibold'
                                    : 'text-[#404849] hover:text-[#003739]'
                            }`}
                        >
                            Ruang Saya
                        </Link>

                        <div className="relative" ref={dropdownRef}>
                            <button
                                type="button"
                                onClick={() => setUserMenuOpen((prev) => !prev)}
                                className="flex items-center gap-3 pl-4 border-l border-[#bfc8c8]/30 cursor-pointer focus:outline-none"
                            >
                                <div className="flex flex-col text-right hidden sm:block">
                                    <span className="text-xs text-[#181c1d] font-semibold leading-tight max-w-[140px] truncate">
                                        {userName}
                                    </span>
                                    <span className="text-[11px] text-[#404849] leading-none">
                                        {isKlien ? 'Klien Terverifikasi' : 'Talenta Terverifikasi'}
                                    </span>
                                </div>
                                <div className="w-8 h-8 rounded-full bg-[#003739] flex items-center justify-center text-white text-xs font-bold shadow-xs">
                                    <span className="material-symbols-outlined text-[18px]">person</span>
                                </div>
                            </button>

                            {/* Dropdown User Menu */}
                            {userMenuOpen && (
                                <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white p-2.5 shadow-xl border border-gray-100 z-50 animate-in fade-in zoom-in-95 duration-150">
                                    <div className="border-b border-gray-100 pb-2 mb-1 px-2">
                                        <p className="text-xs font-bold text-[#181c1d] truncate">{userName}</p>
                                        <p className="text-[11px] text-[#404849] truncate">{userEmail}</p>
                                    </div>
                                    <Link
                                        href="/settings/profile"
                                        className="flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs text-[#404849] hover:bg-[#f1f4f4] hover:text-[#181c1d] transition"
                                    >
                                        <span className="material-symbols-outlined text-[16px] text-[#006a62]">manage_accounts</span>
                                        Pengaturan Akun
                                    </Link>
                                    <form onSubmit={handleLogout} className="mt-1 border-t border-gray-100 pt-1">
                                        <button
                                            type="submit"
                                            className="flex w-full items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-[#ba1a1a] hover:bg-red-50 transition"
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
            <main className="w-full bg-[#f7fafa] min-h-[calc(100vh-72px)] py-8 flex-1">
                {children}
            </main>

            {/* Footer */}
            <footer className="w-full bg-[#f1f4f4] border-t border-gray-200/60 mt-auto py-8">
                <div className="max-w-[1440px] mx-auto px-4 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-2">
                        <span className="text-base font-bold text-[#003739]">JobMate</span>
                        <span className="text-xs text-[#404849]">© 2025 JobMate Indonesia. Platform Karier &amp; Proyek Terpercaya.</span>
                    </div>
                    <div className="flex items-center gap-6">
                        <a href="#" className="text-xs text-[#404849] hover:text-[#003739] transition-colors">Ketentuan Layanan</a>
                        <a href="#" className="text-xs text-[#404849] hover:text-[#003739] transition-colors">Kebijakan Privasi</a>
                        <a href="#" className="text-xs text-[#404849] hover:text-[#003739] transition-colors">Pusat Bantuan</a>
                    </div>
                </div>
            </footer>

            <Toaster />
        </div>
    );
}
