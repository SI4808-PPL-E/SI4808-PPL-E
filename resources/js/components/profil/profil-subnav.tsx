import { Link } from '@inertiajs/react';

interface ProfilSubnavProps {
    active: 'edit' | 'pendidikan-pengalaman' | 'portofolio';
    userId: number;
    statusVerifikasi: string;
}

export default function ProfilSubnav({ active, userId, statusVerifikasi }: ProfilSubnavProps) {
    const isTerverifikasi =
        statusVerifikasi.toLowerCase().includes('terverifikasi') && !statusVerifikasi.toLowerCase().includes('belum');

    const tabs: Array<{ key: 'edit' | 'pendidikan-pengalaman' | 'portofolio'; label: string; href: string }> = [
        { key: 'edit', label: 'Ringkasan & Bio', href: '/profil/freelancer/edit' },
        { key: 'pendidikan-pengalaman', label: 'Pendidikan & Pengalaman', href: '/profil/freelancer/pendidikan-pengalaman' },
        { key: 'portofolio', label: 'Portofolio Karya', href: '/profil/freelancer/portofolio' },
    ];

    return (
        <div className="mb-6 flex flex-col justify-between gap-3 rounded-2xl border border-[#E4E4E7] bg-white p-2.5 sm:flex-row sm:items-center">
            <nav aria-label="Navigasi Profil Freelancer" className="flex flex-wrap items-center gap-1.5">
                {tabs.map((tab) => {
                    const isActive = active === tab.key;
                    return (
                        <Link
                            key={tab.key}
                            href={tab.href}
                            className={`inline-flex min-h-[44px] items-center rounded-full px-4 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9] ${
                                isActive
                                    ? 'bg-[#7C3AED] text-white'
                                    : 'text-[#52525B] hover:bg-[#F6F6F9] hover:text-[#0F1115]'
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
                    className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9] ${
                        isTerverifikasi
                            ? 'bg-[#DCFCE7] text-[#166534]'
                            : 'bg-[#F3EEFF] text-[#6D28D9] hover:bg-[#EDE9FE]'
                    }`}
                >
                    <span className="material-symbols-outlined text-[15px]">{isTerverifikasi ? 'verified' : 'verified_user'}</span>
                    <span>{isTerverifikasi ? 'Terverifikasi' : 'Verifikasi Akun'}</span>
                </Link>
                <Link
                    href={`/profil/freelancer/${userId}`}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#D4D4D8] bg-white px-4 text-xs font-semibold text-[#0F1115] transition-colors hover:bg-[#F6F6F9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9]"
                >
                    <span className="material-symbols-outlined text-[15px]">visibility</span>
                    <span>Pratinjau Publik</span>
                </Link>
            </div>
        </div>
    );
}

