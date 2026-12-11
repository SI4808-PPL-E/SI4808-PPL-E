import { type SharedData } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { BriefcaseBusiness, Menu } from 'lucide-react';

type Audience = 'freelancer' | 'client';
type ActivePage = 'dashboard' | 'lowongan' | 'lamaran' | 'pelamar' | 'undangan' | 'proyek' | 'profile';

interface NavigationItem {
    key: ActivePage;
    label: string;
    href: string;
}

interface ModuleHeaderProps {
    audience: Audience;
    activePage: ActivePage;
}

interface ModuleFooterProps {
    section: 'Lamaran Freelancer' | 'Seleksi Pelamar' | 'Undangan Lowongan';
}

function initials(name: string): string {
    return (
        name
            .split(/\s+/)
            .filter(Boolean)
            .slice(0, 2)
            .map((part) => part[0]?.toLocaleUpperCase('id-ID'))
            .join('') || '?'
    );
}

export function ModuleHeader({ audience, activePage }: ModuleHeaderProps) {
    const { auth } = usePage<SharedData>().props;
    const isFreelancer = audience === 'freelancer';
    const displayName = auth?.user?.name ?? (isFreelancer ? 'Freelancer' : 'Klien');
    const navigation: NavigationItem[] = isFreelancer
        ? [
              { key: 'dashboard', label: 'Dashboard', href: '/dashboard' },
              { key: 'lowongan', label: 'Cari Lowongan', href: route('lowongan.index') },
              { key: 'lamaran', label: 'Lamaran Saya', href: route('lamaran.index') },
              { key: 'undangan', label: 'Undangan', href: route('lamaran.undangan.masuk') },
              { key: 'proyek', label: 'Proyek', href: route('proyek.index') },
              { key: 'profile', label: 'Ruang Saya', href: '/profil/freelancer/edit' },
          ]
        : [
              { key: 'dashboard', label: 'Dashboard', href: '/dashboard' },
              { key: 'lowongan', label: 'Cari Lowongan', href: route('lowongan.index') },
              { key: 'pelamar', label: 'Pelamar', href: route('lamaran.pelamar.lowongan') },
              { key: 'undangan', label: 'Undangan', href: route('lamaran.undangan.terkirim') },
              { key: 'proyek', label: 'Proyek', href: route('proyek.index') },
          ];

    return (
        <header className="sticky top-0 z-30 border-b border-white/10 bg-[#06494a] text-white shadow-sm">
            <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
                <Link
                    href="/dashboard"
                    className="flex shrink-0 items-center gap-2 rounded-md text-sm font-bold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#75e5d9]"
                >
                    <BriefcaseBusiness aria-hidden="true" className="size-4 text-[#75e5d9]" />
                    JobMate<span className="text-[#75e5d9]">.</span>
                </Link>

                <nav aria-label="Navigasi utama" className="hidden min-w-0 items-center gap-1 md:flex">
                    {navigation.map((item) => {
                        const active = activePage === item.key;

                        return (
                            <Link
                                key={item.key}
                                href={item.href}
                                aria-current={active ? 'page' : undefined}
                                className={`rounded-full px-3 py-2 text-[11px] font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#75e5d9] motion-reduce:transition-none ${
                                    active ? 'bg-white/15 font-semibold text-[#8af2e6]' : 'text-white/75 hover:bg-white/10 hover:text-white'
                                }`}
                            >
                                {item.label}
                            </Link>
                        );
                    })}
                </nav>

                <div className="flex shrink-0 items-center gap-2">
                    <span
                        role="img"
                        aria-label={`Akun ${displayName}`}
                        className="flex size-8 items-center justify-center rounded-full border border-[#75e5d9] bg-[#0b5b5c] text-[10px] font-bold text-white"
                    >
                        {initials(displayName)}
                    </span>
                    <span className="hidden max-w-36 truncate text-[10px] font-medium text-white/90 xl:inline">{displayName}</span>

                    <details className="relative md:hidden">
                        <summary className="flex size-11 cursor-pointer list-none items-center justify-center rounded-xl text-white transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#75e5d9] motion-reduce:transition-none [&::-webkit-details-marker]:hidden">
                            <Menu aria-hidden="true" className="size-5" />
                            <span className="sr-only">Buka navigasi</span>
                        </summary>
                        <nav
                            aria-label="Navigasi utama"
                            className="absolute top-full right-0 z-50 mt-2 w-64 rounded-2xl border border-[#176668] bg-[#06494a] p-2 shadow-lg"
                        >
                            {navigation.map((item) => {
                                const active = activePage === item.key;

                                return (
                                    <Link
                                        key={item.key}
                                        href={item.href}
                                        aria-current={active ? 'page' : undefined}
                                        className={`flex min-h-11 items-center rounded-xl px-4 py-2 text-sm transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#75e5d9] ${
                                            active ? 'bg-white/15 font-semibold text-[#8af2e6]' : 'text-white/80 hover:bg-white/10 hover:text-white'
                                        } motion-reduce:transition-none`}
                                    >
                                        {item.label}
                                    </Link>
                                );
                            })}
                        </nav>
                    </details>
                </div>
            </div>
        </header>
    );
}

export function ModuleFooter({ section }: ModuleFooterProps) {
    return (
        <footer className="mt-auto border-t border-[#e3ecea] bg-white">
            <div className="mx-auto flex max-w-[1440px] flex-col gap-2 px-4 py-5 text-xs text-[#52696a] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
                <span className="font-semibold text-[#06494a]">JobMate</span>
                <span>Modul 4 · {section}</span>
            </div>
        </footer>
    );
}
