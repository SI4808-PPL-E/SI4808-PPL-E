import { Link } from '@inertiajs/react';

interface ProfilSubnavProps {
    active: 'edit' | 'pendidikan-pengalaman' | 'portofolio';
    userId: number;
    statusVerifikasi: string;
}

export default function ProfilSubnav({ active, userId, statusVerifikasi }: ProfilSubnavProps) {
    const isTerverifikasi = statusVerifikasi.toLowerCase().includes('terverifikasi') && !statusVerifikasi.toLowerCase().includes('belum');

    const tabs: Array<{ key: 'edit' | 'pendidikan-pengalaman' | 'portofolio'; label: string; href: string }> = [
        { key: 'edit', label: 'Ringkasan & Bio', href: '/profil/freelancer/edit' },
        { key: 'pendidikan-pengalaman', label: 'Pendidikan & Pengalaman', href: '/profil/freelancer/pendidikan-pengalaman' },
        { key: 'portofolio', label: 'Portofolio Karya', href: '/profil/freelancer/portofolio' },
    ];

    return (
        <div className="mb-6 flex flex-col justify-between gap-3 rounded-2xl border border-[var(--fp-line)] bg-[var(--fp-panel)] p-2.5 sm:flex-row sm:items-center">
            <nav aria-label="Navigasi Profil Freelancer" className="flex flex-wrap items-center gap-1.5">
                {tabs.map((tab) => {
                    const isActive = active === tab.key;
                    return (
                        <Link
                            key={tab.key}
                            href={tab.href}
                            className={`inline-flex min-h-[44px] items-center rounded-full px-4 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--fp-focus)] ${
                                isActive ? 'bg-[var(--fp-brand)] text-white' : 'text-[var(--fp-muted)] hover:bg-[var(--fp-panel)] hover:text-[var(--fp-text)]'
                            }`}
                        >
                            {tab.label}
                        </Link>
                    );
                })}
            </nav>

            <div className="flex flex-wrap items-center gap-2 px-1.5 sm:px-0">
                <Link
                    href="/verifikasi"
                    className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--fp-focus)] ${
                        isTerverifikasi ? 'bg-[#DCFCE7] text-[#166534]' : 'bg-[var(--fp-tint)] text-[var(--fp-link)] hover:bg-[var(--fp-tint)]'
                    }`}
                >
                    <span className="material-symbols-outlined text-[15px]">{isTerverifikasi ? 'verified' : 'verified_user'}</span>
                    <span>{isTerverifikasi ? 'Terverifikasi' : 'Verifikasi Akun'}</span>
                </Link>
                <Link
                    href={`/profil/freelancer/${userId}`}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[var(--fp-line)] bg-[var(--fp-panel)] px-4 text-xs font-semibold text-[var(--fp-text)] transition-colors hover:bg-[var(--fp-panel)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--fp-focus)]"
                >
                    <span className="material-symbols-outlined text-[15px]">visibility</span>
                    <span>Pratinjau Publik</span>
                </Link>
            </div>
        </div>
    );
}
