import DynamicIslandNav from '@/components/dynamic-island-nav';
import { Link, usePage } from '@inertiajs/react';
import { type ReactNode, useEffect, useRef, useState } from 'react';

interface AuthUser {
    id: number;
    name: string;
    email: string;
    role?: string;
}

interface PageProps {
    auth?: {
        user?: AuthUser;
    };
    flash?: {
        success?: string;
        error?: string;
        status?: string;
    };
    [key: string]: unknown;
}

interface NavDestination {
    label: string;
    href: string;
    active?: boolean;
}

interface JobMateProyekShellProps {
    children: ReactNode;
    activeNav?: 'dashboard' | 'lowongan' | 'lamaran' | 'proyek' | 'ulasan' | 'profil' | 'akun';
}

export default function JobMateProyekShell({ children, activeNav = 'proyek' }: JobMateProyekShellProps) {
    const { auth, flash } = usePage<PageProps>().props;
    const user = auth?.user;
    const userName = user?.name ?? 'Pengguna';
    const userEmail = user?.email ?? '';
    const userRole = user?.role ?? '';
    const isFreelancer = userRole === 'Freelancer';
    const isAdmin = userRole === 'Admin';
    const useRadialNav = !isAdmin;

    const [profileMenuOpen, setProfileMenuOpen] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement | null>(null);

    const navItems: NavDestination[] = [
        { label: 'Beranda', href: '/dashboard', active: activeNav === 'dashboard' },
        {
            label: userRole === 'Klien' ? 'Kelola Lowongan' : 'Lowongan',
            href: userRole === 'Klien' ? '/lowongan/kelola' : '/lowongan',
            active: activeNav === 'lowongan',
        },
        ...(!isAdmin
            ? [
                  {
                      label: userRole === 'Klien' ? 'Pelamar' : 'Lamaran',
                      href: userRole === 'Klien' ? '/pelamar' : '/lamaran',
                      active: activeNav === 'lamaran',
                  },
              ]
            : []),
        { label: 'Proyek', href: '/proyek', active: activeNav === 'proyek' },
        { label: 'Ulasan', href: isAdmin ? '/admin/ulasan' : '/ulasan', active: activeNav === 'ulasan' },
    ];

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setProfileMenuOpen(false);
                setMobileMenuOpen(false);
            }
        };

        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setProfileMenuOpen(false);
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        document.addEventListener('mousedown', handleClickOutside);

        return () => {
            document.removeEventListener('keydown', handleKeyDown);
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const initials = userName
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part.charAt(0).toUpperCase())
        .join('');

    return (
        <div className="flex min-h-screen flex-col bg-white font-sans text-[#0F1115] antialiased">
            <a
                href="#konten-utama"
                className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#0F1115] focus:shadow-md"
            >
                Lewati ke konten utama
            </a>

            {useRadialNav ? (
                <DynamicIslandNav
                    activeSection={
                        activeNav === 'dashboard'
                            ? 'beranda'
                            : activeNav === 'lowongan' || activeNav === 'lamaran'
                              ? 'peluang'
                              : activeNav === 'profil'
                                ? 'profil'
                                : activeNav === 'akun'
                                  ? 'akun'
                                  : 'proyek'
                    }
                    userName={userName}
                    userEmail={userEmail}
                    tingkatPengalaman={isFreelancer ? 'Freelancer' : 'Klien'}
                    statusVerifikasi="Aktif"
                    isTerverifikasi={true}
                    hasFoto={false}
                    bookmarkCount={0}
                    lamaranCount={0}
                    proyekAktifCount={0}
                    portofolioCount={0}
                />
            ) : (
                <header className="sticky top-0 z-50 border-b border-[#E5E7EB] bg-white/95 backdrop-blur-md">
                    <div className="mx-auto flex h-14 max-w-[1280px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
                        <Link
                            href="/dashboard"
                            className="inline-flex items-center gap-2 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C3AED]"
                        >
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#7C3AED] text-[11px] font-extrabold text-white">
                                JM
                            </span>
                            <span className="text-base font-bold tracking-tight text-[#0F1115]">JobMate</span>
                        </Link>

                        <nav aria-label="Navigasi utama" className="hidden items-center gap-6 md:flex">
                            {navItems.map((item) => (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    aria-current={item.active ? 'page' : undefined}
                                    className={`relative inline-flex h-14 items-center text-xs font-semibold transition-colors ${
                                        item.active
                                            ? "text-[#0F1115] after:absolute after:right-0 after:bottom-0 after:left-0 after:h-[2px] after:bg-[#7C3AED] after:content-['']"
                                            : 'text-[#5A6270] hover:text-[#0F1115]'
                                    }`}
                                >
                                    {item.label}
                                </Link>
                            ))}
                        </nav>

                        <div className="flex items-center gap-2">
                            <div className="relative" ref={dropdownRef}>
                                <button
                                    type="button"
                                    onClick={() => setProfileMenuOpen((prev) => !prev)}
                                    aria-expanded={profileMenuOpen}
                                    aria-haspopup="menu"
                                    aria-label="Menu akun pengguna"
                                    className="inline-flex cursor-pointer items-center gap-2 rounded-full px-2 py-1 text-[#0F1115] transition-colors hover:bg-[#F6F6F9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C3AED]"
                                >
                                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#7C3AED] text-[11px] font-bold text-white">
                                        {initials || 'JM'}
                                    </span>
                                    <span className="hidden max-w-[130px] truncate text-xs font-semibold lg:inline">{userName}</span>
                                    <span className="material-symbols-outlined text-[18px] text-[#5A6270]" aria-hidden="true">
                                        {profileMenuOpen ? 'expand_less' : 'expand_more'}
                                    </span>
                                </button>

                                {profileMenuOpen && (
                                    <div
                                        role="menu"
                                        className="absolute top-full right-0 z-50 mt-2 w-56 rounded-2xl border border-[#E5E7EB] bg-white p-2 shadow-[0_14px_38px_rgba(15,17,21,0.12)]"
                                    >
                                        <div className="border-b border-[#E5E7EB] px-3 py-2">
                                            <p className="truncate text-xs font-bold text-[#0F1115]">{userName}</p>
                                            {userEmail && <p className="truncate text-[11px] text-[#5A6270]">{userEmail}</p>}
                                            {userRole && (
                                                <span className="mt-1 inline-block rounded-full bg-[#F5F3FF] px-2 py-0.5 text-[10px] font-semibold text-[#6D28D9]">
                                                    {userRole}
                                                </span>
                                            )}
                                        </div>
                                        <Link
                                            href="/settings/profile"
                                            role="menuitem"
                                            className="mt-1 flex items-center justify-between rounded-xl px-3 py-2 text-xs font-medium text-[#0F1115] hover:bg-[#F6F6F9]"
                                        >
                                            <span>Pengaturan Akun</span>
                                            <span className="material-symbols-outlined text-[16px] text-[#5A6270]">settings</span>
                                        </Link>
                                        <div className="my-1 h-px bg-[#E5E7EB]" />
                                        <Link
                                            href="/logout"
                                            method="post"
                                            as="button"
                                            role="menuitem"
                                            className="flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-medium text-[#B91C1C] hover:bg-red-50"
                                        >
                                            <span>Keluar</span>
                                            <span className="material-symbols-outlined text-[16px]">logout</span>
                                        </Link>
                                    </div>
                                )}
                            </div>

                            <button
                                type="button"
                                onClick={() => setMobileMenuOpen((prev) => !prev)}
                                aria-expanded={mobileMenuOpen}
                                aria-label="Buka navigasi"
                                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#E5E7EB] text-[#0F1115] md:hidden"
                            >
                                <span className="material-symbols-outlined text-[20px]">{mobileMenuOpen ? 'close' : 'menu'}</span>
                            </button>
                        </div>
                    </div>

                    {mobileMenuOpen && (
                        <nav aria-label="Navigasi seluler" className="border-t border-[#E5E7EB] bg-white px-5 py-3 md:hidden">
                            <div className="flex flex-col gap-1">
                                {navItems.map((item) => (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        onClick={() => setMobileMenuOpen(false)}
                                        className={`rounded-xl px-3 py-2 text-xs font-semibold ${
                                            item.active ? 'bg-[#F5F3FF] text-[#6D28D9]' : 'text-[#5A6270] hover:bg-[#F6F6F9]'
                                        }`}
                                    >
                                        {item.label}
                                    </Link>
                                ))}
                            </div>
                        </nav>
                    )}
                </header>
            )}

            {/* Flash Banner */}
            {(flash?.success || flash?.error || flash?.status) && (
                <div className={`mx-auto w-full max-w-[1280px] px-5 pt-4 sm:px-8 lg:pr-12 ${useRadialNav ? 'lg:pl-16' : 'lg:pl-12'}`}>
                    {flash.success && (
                        <div
                            role="status"
                            className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-900"
                        >
                            <span className="material-symbols-outlined text-[18px] text-emerald-700">check_circle</span>
                            <span>{flash.success}</span>
                        </div>
                    )}
                    {flash.error && (
                        <div
                            role="alert"
                            className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-900"
                        >
                            <span className="material-symbols-outlined text-[18px] text-rose-700">error</span>
                            <span>{flash.error}</span>
                        </div>
                    )}
                    {flash.status && !flash.success && (
                        <div
                            role="status"
                            className="flex items-center gap-2 rounded-xl border border-[#DDD6FE] bg-[#F5F3FF] px-4 py-3 text-xs font-medium text-[#5B21B6]"
                        >
                            <span className="material-symbols-outlined text-[18px] text-[#7C3AED]">info</span>
                            <span>{flash.status}</span>
                        </div>
                    )}
                </div>
            )}

            <main id="konten-utama" className={`flex flex-1 flex-col ${useRadialNav ? 'pt-4 sm:pt-6' : ''}`}>
                {children}
            </main>

            <footer className="mt-auto border-t border-[#E5E7EB] bg-white py-6">
                <div className="mx-auto flex max-w-[1280px] flex-col items-center justify-between gap-2 px-5 text-xs text-[#5A6270] sm:flex-row sm:px-8 lg:px-12">
                    <span>JobMate · Platform Karier &amp; Proyek Freelance</span>
                    <div className="flex items-center gap-4">
                        <Link href="/lowongan" className="hover:text-[#0F1115]">
                            Lowongan
                        </Link>
                        <Link href="/proyek" className="hover:text-[#0F1115]">
                            Proyek
                        </Link>
                        <Link href="/ulasan" className="hover:text-[#0F1115]">
                            Ulasan
                        </Link>
                    </div>
                </div>
            </footer>
        </div>
    );
}
