import { Head, Link, usePage } from '@inertiajs/react';
import { useState } from 'react';

interface PengumumanItem {
    id: number;
    judul: string;
    isi: string;
    banner_path: string | null;
    target: string;
    tanggal_mulai: string;
    tanggal_selesai: string;
}

interface FreelancerSummary {
    status_verifikasi: string;
    total_bulan_pengalaman: number;
    tingkat_pengalaman: string;
    pendidikan_count: number;
    pengalaman_count: number;
    portofolio_count: number;
}

interface KlienSummary {
    nama_organisasi: string;
    jenis_organisasi: string;
    alamat: string;
}

interface AdminSummary {
    total_users: number;
    total_freelancer: number;
    total_klien: number;
}

interface Props {
    role: 'Freelancer' | 'Klien' | 'Admin';
    summary: FreelancerSummary | KlienSummary | AdminSummary | Record<string, unknown>;
    pengumuman?: PengumumanItem[];
}

export default function Dashboard({ role, summary, pengumuman = [] }: Props) {
    const { auth } = usePage().props as {
        auth: {
            user: {
                id: number;
                name: string;
                email: string;
            };
        };
    };

    const userName = auth.user?.name ?? 'Pengguna';
    const [toastMessage, setToastMessage] = useState<string | null>(null);

    const triggerActionToast = (actionName: string) => {
        setToastMessage(`${actionName} berhasil diproses!`);
        setTimeout(() => {
            setToastMessage(null);
        }, 3200);
    };

    const freelancerSummary = role === 'Freelancer' ? (summary as FreelancerSummary) : null;
    const klienSummary = role === 'Klien' ? (summary as KlienSummary) : null;
    const adminSummary = role === 'Admin' ? (summary as AdminSummary) : null;

    return (
        <div className="bg-[#f7fafa] font-sans text-[#181c1d] antialiased min-h-screen flex flex-col">
            <Head title={`JobMate - Dashboard ${role}`} />

            {role === 'Freelancer' && (
                <FreelancerDashboardView
                    userName={userName}
                    userEmail={auth.user?.email ?? ''}
                    summary={freelancerSummary}
                    pengumuman={pengumuman}
                />
            )}

            {role === 'Klien' && (
                <KlienDashboardView
                    userName={userName}
                    klienSummary={klienSummary}
                    triggerActionToast={triggerActionToast}
                />
            )}

            {role === 'Admin' && (
                <AdminDashboardView
                    adminSummary={adminSummary}
                    pengumuman={pengumuman}
                />
            )}

            {/* Action Toast Notification */}
            {toastMessage && (
                <div className="fixed bottom-6 right-6 z-50 transition-all duration-300">
                    <div className="bg-[#003739] text-white px-5 py-3.5 rounded-full shadow-2xl flex items-center gap-3 border border-white/10">
                        <span className="material-symbols-outlined text-[#7bf7e8] text-[20px]">check_circle</span>
                        <span className="text-sm font-semibold">{toastMessage}</span>
                    </div>
                </div>
            )}
        </div>
    );
}

/* =========================================================================
   1. FREELANCER DASHBOARD VIEW
   ========================================================================= */
function FreelancerDashboardView({
    userName,
    userEmail,
    summary,
    pengumuman,
}: {
    userName: string;
    userEmail: string;
    summary: FreelancerSummary | null;
    pengumuman: PengumumanItem[];
}) {
    const [mode, setMode] = useState<'karier' | 'freelance'>('karier');
    const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

    const tingkatPengalaman = summary?.tingkat_pengalaman ?? 'Pemula';
    const statusVerifikasi = summary?.status_verifikasi ?? 'Terverifikasi';
    const isTerverifikasi =
        statusVerifikasi.toLowerCase().includes('terverifikasi') &&
        !statusVerifikasi.toLowerCase().includes('belum');

    return (
        <>
            {/* Top Navigation Bar */}
            <header className="fixed top-0 left-0 right-0 z-50 bg-[#003739] shadow-[0_1px_8px_rgba(0,0,0,0.08)]">
                <div className="h-20 max-w-[1440px] mx-auto px-4 lg:px-8 flex items-center justify-between">
                    <div className="flex items-center gap-6">
                        <Link href="/dashboard" className="flex items-center gap-2.5">
                            <div className="w-9 h-9 rounded-full bg-white p-1.5 shadow-sm flex items-center justify-center shrink-0">
                                <div className="w-full h-full rounded-full bg-[#003739] flex items-center justify-center text-white font-extrabold text-xs tracking-tighter">
                                    JM
                                </div>
                            </div>
                            <span className="text-xl font-bold text-white tracking-tight">JobMate</span>
                            <span className="w-2 h-2 rounded-full bg-[#7bf7e8] inline-block" />
                        </Link>

                        <div className="hidden xl:flex items-center bg-[#0b4f52] p-1 rounded-full border border-white/10">
                            <button
                                type="button"
                                onClick={() => setMode('karier')}
                                className={`px-4 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                                    mode === 'karier'
                                        ? 'bg-[#006a62] text-white shadow-xs'
                                        : 'text-[#86bfc2] hover:text-white'
                                }`}
                            >
                                Mode Karier
                            </button>
                            <button
                                type="button"
                                onClick={() => setMode('freelance')}
                                className={`px-4 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                                    mode === 'freelance'
                                        ? 'bg-[#006a62] text-white shadow-xs'
                                        : 'text-[#86bfc2] hover:text-white'
                                }`}
                            >
                                Mode Freelance
                            </button>
                        </div>
                    </div>

                    <nav className="hidden md:flex items-center gap-8">
                        <Link
                            href="/lowongan"
                            className="transition-colors py-1 text-white font-semibold text-sm relative after:content-[''] after:absolute after:-bottom-2 after:left-0 after:right-0 after:h-[3px] after:bg-[#7bf7e8] after:rounded-full"
                        >
                            Cari Lowongan
                        </Link>
                        <Link href="/lamaran" className="text-sm font-semibold text-[#86bfc2] hover:text-white transition-colors py-1">
                            Lamaran
                        </Link>
                        <Link href="/proyek" className="text-sm font-semibold text-[#86bfc2] hover:text-white transition-colors py-1">
                            Proyek
                        </Link>
                        <Link href="/dompet" className="text-sm font-semibold text-[#86bfc2] hover:text-white transition-colors py-1">
                            Dompet
                        </Link>
                    </nav>

                    <div className="flex items-center gap-6">
                        <Link href="/profil/freelancer/edit" className="hidden sm:inline-block text-sm font-semibold text-white hover:text-[#5cdacc] transition-colors">
                            Ruang Saya
                        </Link>

                        <div className="relative">
                            <button
                                type="button"
                                onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                                className="flex items-center gap-2 py-1.5 px-2 rounded-full hover:bg-[#0b4f52] transition-colors focus:outline-none cursor-pointer"
                            >
                                <div className="w-8 h-8 rounded-full bg-[#7bf7e8] text-[#003739] font-bold text-xs flex items-center justify-center ring-2 ring-[#7bf7e8]">
                                    {userName.charAt(0).toUpperCase()}
                                </div>
                                <span className="material-symbols-outlined text-[#86bfc2] text-lg transition-transform duration-200">
                                    {profileDropdownOpen ? 'expand_less' : 'expand_more'}
                                </span>
                            </button>

                            {profileDropdownOpen && (
                                <div className="absolute right-0 top-full pt-2 w-56 z-50">
                                    <div className="bg-white rounded-2xl shadow-xl p-2 border border-gray-100 flex flex-col">
                                        <div className="px-4 py-3 border-b border-gray-100">
                                            <p className="text-xs font-bold text-[#181c1d]">{userName}</p>
                                            <p className="text-[11px] text-[#404849] truncate">{userEmail}</p>
                                            <span className="mt-1 inline-block text-[10px] bg-teal-50 text-[#006a62] font-semibold px-2 py-0.5 rounded-full">
                                                Freelancer • {tingkatPengalaman}
                                            </span>
                                        </div>
                                        <Link
                                            href="/profil/freelancer/edit"
                                            className="px-4 py-2.5 rounded-xl text-xs font-semibold text-[#181c1d] hover:bg-gray-50 hover:text-[#003739] transition-colors flex items-center justify-between"
                                        >
                                            <span>Profil Saya</span>
                                            <span className="material-symbols-outlined text-sm text-gray-400">badge</span>
                                        </Link>
                                        <Link
                                            href="/settings/profile"
                                            className="px-4 py-2.5 rounded-xl text-xs font-semibold text-[#181c1d] hover:bg-gray-50 hover:text-[#003739] transition-colors flex items-center justify-between"
                                        >
                                            <span>Pengaturan</span>
                                            <span className="material-symbols-outlined text-sm text-gray-400">settings</span>
                                        </Link>
                                        <div className="h-[1px] bg-gray-100 my-1" />
                                        <Link
                                            href={route('logout')}
                                            method="post"
                                            as="button"
                                            className="w-full text-left px-4 py-2.5 rounded-xl text-xs font-semibold text-[#ba1a1a] hover:bg-[#ffdad6]/40 transition-colors flex items-center justify-between cursor-pointer"
                                        >
                                            <span>Keluar</span>
                                            <span className="material-symbols-outlined text-sm text-[#ba1a1a]">logout</span>
                                        </Link>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="w-full pt-28 pb-16 bg-[#f7fafa] flex-1">
                <div className="max-w-[1440px] mx-auto px-4 lg:px-8">
                    <div className="flex flex-col w-full gap-8">
                        {/* Hero Banner */}
                        <section className="relative w-full rounded-3xl bg-[#003739] p-6 lg:p-10 text-white shadow-xl overflow-hidden">
                            <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-[#7bf7e8]/10 blur-3xl pointer-events-none" />
                            <div className="absolute -bottom-20 left-1/3 w-80 h-80 rounded-full bg-[#0b4f52]/40 blur-2xl pointer-events-none" />

                            <div className="relative z-10 flex flex-col gap-6">
                                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                                    <div className="flex flex-col gap-2">
                                        <div className="flex flex-wrap items-center gap-3">
                                            <h1 className="text-2xl lg:text-3xl text-white font-bold tracking-tight">Halo, {userName}</h1>
                                            <span className="bg-[#136367] text-white px-3 py-1 rounded-full text-xs font-semibold shadow-xs">
                                                {tingkatPengalaman}
                                            </span>
                                            <span className="bg-emerald-950/60 text-emerald-300 px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 shadow-xs border border-emerald-500/20">
                                                <span className="material-symbols-outlined text-[15px]">{isTerverifikasi ? 'verified' : 'pending'}</span>
                                                {statusVerifikasi}
                                            </span>
                                        </div>
                                        <p className="text-sm lg:text-base text-[#86bfc2] max-w-2xl leading-relaxed">
                                            Siap menemukan peluang baru hari ini? Tingkatkan portofolio dan selesaikan proyek tepat waktu.
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-3 self-start lg:self-center shrink-0">
                                        <Link
                                            href="/lowongan"
                                            className="inline-flex items-center gap-2 bg-[#7bf7e8] text-[#00201d] font-bold text-sm px-6 py-3 rounded-full shadow-md hover:bg-[#5cdacc] transition-all hover:scale-[1.02] active:scale-[0.98]"
                                        >
                                            <span className="material-symbols-outlined text-[20px]">search</span>
                                            <span>Cari Lowongan</span>
                                        </Link>
                                    </div>
                                </div>

                                {!isTerverifikasi && (
                                    <div className="w-full bg-[#FFFBEB] text-[#B45309] p-3.5 rounded-2xl text-xs sm:text-sm font-medium flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs border border-amber-200">
                                        <div className="flex items-center gap-2">
                                            <span className="material-symbols-outlined text-[20px] text-[#B45309] shrink-0">warning</span>
                                            <span>Lengkapi verifikasi dokumen agar bisa melamar ke lowongan bertanda <strong>Klien Prioritas</strong></span>
                                        </div>
                                        <Link href="/profil/freelancer/pendidikan-pengalaman" className="text-[#B45309] font-bold text-xs hover:underline flex items-center gap-1 shrink-0">
                                            <span>Verifikasi Sekarang</span>
                                            <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                                        </Link>
                                    </div>
                                )}
                            </div>
                        </section>

                        {/* 4 Stat Cards */}
                        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                            <div className="bg-white rounded-2xl p-5 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between border border-gray-100">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-semibold text-[#404849]">Sisa Kuota Lamaran</span>
                                    <div className="w-8 h-8 rounded-full bg-[#f1f4f4] flex items-center justify-center text-[#003739]">
                                        <span className="material-symbols-outlined text-[18px]">send_time_extension</span>
                                    </div>
                                </div>
                                <div className="flex items-baseline justify-between mt-3">
                                    <div className="flex items-baseline gap-1">
                                        <span className="text-2xl font-bold text-[#003739]">7</span>
                                        <span className="text-sm font-semibold text-[#404849]">/ 10</span>
                                    </div>
                                    <div className="relative w-9 h-9">
                                        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                                            <path className="text-[#ebeeee]" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="4" />
                                            <path className="text-[#7bf7e8]" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeDasharray="70, 100" strokeLinecap="round" strokeWidth="4.2" />
                                        </svg>
                                    </div>
                                </div>
                                <p className="text-[11px] text-[#404849] mt-2">Tingkat {tingkatPengalaman} (Maks. 10 per hari)</p>
                            </div>

                            <div className="bg-white rounded-2xl p-5 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between border border-gray-100">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-semibold text-[#404849]">Lamaran Aktif</span>
                                    <div className="w-8 h-8 rounded-full bg-[#f1f4f4] flex items-center justify-center text-[#003739]">
                                        <span className="material-symbols-outlined text-[18px]">pending_actions</span>
                                    </div>
                                </div>
                                <div className="mt-3">
                                    <span className="text-2xl font-bold text-[#003739]">4</span>
                                </div>
                                <p className="text-[11px] text-amber-700 mt-2 flex items-center gap-1.5 font-medium">
                                    <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
                                    <span>2 Menunggu review klien</span>
                                </p>
                            </div>

                            <div className="bg-white rounded-2xl p-5 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between border border-gray-100">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-semibold text-[#404849]">Proyek Berjalan</span>
                                    <div className="w-8 h-8 rounded-full bg-[#f1f4f4] flex items-center justify-center text-[#003739]">
                                        <span className="material-symbols-outlined text-[18px]">rocket_launch</span>
                                    </div>
                                </div>
                                <div className="mt-3">
                                    <span className="text-2xl font-bold text-[#003739]">1</span>
                                </div>
                                <p className="text-[11px] text-[#404849] mt-2">Milestone 2 dari 3 dikerjakan</p>
                            </div>

                            <div className="bg-white rounded-2xl p-5 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between border border-gray-100">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-semibold text-[#404849]">Saldo Dompet</span>
                                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#f1f4f4] text-[#404849]">Simulasi Escrow</span>
                                </div>
                                <div className="mt-3 flex items-center justify-between">
                                    <span className="text-2xl font-bold text-[#003739]">Rp 1.250.000</span>
                                    <span className="flex items-center text-emerald-600 text-xs font-bold">
                                        <span className="material-symbols-outlined text-[16px]">arrow_upward</span> +100%
                                    </span>
                                </div>
                                <p className="text-[11px] text-[#404849] mt-2">Tersimpan aman di Rekening Bersama</p>
                            </div>
                        </section>

                        {/* Content Grid (8 cols & 4 cols) */}
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                            <div className="lg:col-span-8 flex flex-col gap-6">
                                {pengumuman.length > 0 ? (
                                    <article className="bg-white rounded-3xl overflow-hidden shadow-xs border border-gray-100 flex flex-col md:flex-row hover:shadow-md transition-shadow">
                                        <div className="md:w-5/12 h-48 md:h-auto bg-[#003739] relative flex items-center justify-center p-6 text-white overflow-hidden">
                                            <div className="absolute top-3 left-3 bg-[#002021]/80 text-[#7bf7e8] text-[10px] font-bold px-2.5 py-1 rounded-full backdrop-blur-md border border-white/10 uppercase tracking-wider">
                                                {pengumuman[0].target === 'Semua' ? 'Pengumuman Resmi' : `Khusus ${pengumuman[0].target}`}
                                            </div>
                                            <span className="material-symbols-outlined text-6xl text-white/30">campaign</span>
                                        </div>
                                        <div className="md:w-7/12 p-6 flex flex-col justify-between gap-4">
                                            <div className="flex flex-col gap-1.5">
                                                <div className="flex items-center gap-1.5 text-[#404849] text-xs">
                                                    <span className="material-symbols-outlined text-[16px]">calendar_today</span>
                                                    <span>{pengumuman[0].tanggal_mulai} s.d. {pengumuman[0].tanggal_selesai}</span>
                                                </div>
                                                <h2 className="text-base font-bold text-[#003739] leading-snug">{pengumuman[0].judul}</h2>
                                                <p className="text-xs text-[#404849] line-clamp-3 leading-relaxed">{pengumuman[0].isi}</p>
                                            </div>
                                            <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                                                <span className="text-[11px] text-[#404849]">JobMate Announcement</span>
                                                <span className="text-xs font-bold text-[#006a62] hover:underline flex items-center gap-1">
                                                    Baca Selengkapnya
                                                    <span className="material-symbols-outlined text-[16px]">chevron_right</span>
                                                </span>
                                            </div>
                                        </div>
                                    </article>
                                ) : (
                                    <article className="bg-white rounded-3xl overflow-hidden shadow-xs border border-gray-100 flex flex-col md:flex-row hover:shadow-md transition-shadow">
                                        <div className="md:w-5/12 h-48 md:h-auto bg-[#0b4f52] relative flex flex-col items-center justify-center p-6 text-white text-center">
                                            <div className="absolute top-3 left-3 bg-[#002021]/80 text-[#7bf7e8] text-[10px] font-bold px-2.5 py-1 rounded-full backdrop-blur-md border border-white/10 uppercase tracking-wider">
                                                Program Spesial
                                            </div>
                                            <span className="material-symbols-outlined text-5xl text-[#7bf7e8] mb-2">school</span>
                                            <p className="text-xs font-medium text-white/90">Workshop Interaktif Desain</p>
                                        </div>
                                        <div className="md:w-7/12 p-6 flex flex-col justify-between gap-4">
                                            <div className="flex flex-col gap-1.5">
                                                <div className="flex items-center gap-1.5 text-[#404849] text-xs">
                                                    <span className="material-symbols-outlined text-[16px]">calendar_today</span>
                                                    <span>24 Okt 2026 • <strong className="text-[#006a62]">Live Mentoring Gratis</strong></span>
                                                </div>
                                                <h2 className="text-base font-bold text-[#003739] leading-snug">
                                                    Program Mentoring Karir &amp; Penulisan Proposal Batch 3
                                                </h2>
                                                <p className="text-xs text-[#404849] line-clamp-2 leading-relaxed">
                                                    Tingkatkan daya pikat portofolio serta pelajari formula proposal penawaran terbukti memenangkan proyek pertama dari UMKM terverifikasi.
                                                </p>
                                            </div>
                                            <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                                                <span className="text-[11px] text-[#404849]">Kuota Terbatas 50 Peserta</span>
                                                <button
                                                    type="button"
                                                    className="bg-[#003739] text-white hover:bg-[#0b4f52] px-4 py-1.5 rounded-full text-xs font-semibold transition-colors inline-flex items-center gap-1 cursor-pointer"
                                                >
                                                    Daftar Kelas
                                                    <span className="material-symbols-outlined text-[16px]">chevron_right</span>
                                                </button>
                                            </div>
                                        </div>
                                    </article>
                                )}

                                {/* Recent Applications List */}
                                <div className="bg-white rounded-3xl p-6 shadow-xs border border-gray-100 flex flex-col gap-4">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <h2 className="text-lg font-bold text-[#181c1d] tracking-tight">Lamaran Terbaru</h2>
                                            <p className="text-xs text-[#404849]">Pantau status penawaran dan respons dari pemilik proyek</p>
                                        </div>
                                        <Link href="/lamaran" className="text-xs font-bold text-[#006a62] hover:text-[#003739] flex items-center gap-0.5">
                                            <span>Lihat Semua</span>
                                            <span className="material-symbols-outlined text-[16px]">chevron_right</span>
                                        </Link>
                                    </div>

                                    <div className="flex flex-col gap-3">
                                        <div className="p-4 rounded-2xl bg-[#f7fafa] hover:bg-[#ebeeee] transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 border border-gray-100">
                                            <div className="flex items-start gap-3 min-w-0">
                                                <div className="w-10 h-10 rounded-full bg-[#e0e3e3] flex items-center justify-center text-[#003739] font-bold text-xs shrink-0">KN</div>
                                                <div className="flex flex-col min-w-0">
                                                    <h3 className="text-sm font-semibold text-[#181c1d] truncate">Desain UI/UX Landing Page UMKM Kopi Lokal</h3>
                                                    <div className="flex items-center gap-2 text-xs text-[#404849] mt-0.5">
                                                        <span>Kopi Nusantara</span> • <span>Rp 850.000</span> • <span>Diajukan kemarin</span>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
                                                <span className="bg-[#FEF3C7] text-[#92400E] px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5">
                                                    <span className="w-1.5 h-1.5 rounded-full bg-[#D97706]" /> Under Review
                                                </span>
                                            </div>
                                        </div>

                                        <div className="p-4 rounded-2xl bg-[#f7fafa] hover:bg-[#ebeeee] transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 border border-gray-100">
                                            <div className="flex items-start gap-3 min-w-0">
                                                <div className="w-10 h-10 rounded-full bg-[#e0e3e3] flex items-center justify-center text-[#003739] font-bold text-xs shrink-0">MK</div>
                                                <div className="flex flex-col min-w-0">
                                                    <h3 className="text-sm font-semibold text-[#181c1d] truncate">Frontend React Developer untuk Portal Berita</h3>
                                                    <div className="flex items-center gap-2 text-xs text-[#404849] mt-0.5">
                                                        <span>PT Media Kreasi</span> • <span>Rp 3.500.000</span> • <span>Diajukan 3 hari lalu</span>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
                                                <span className="bg-[#e0e3e3] text-[#3e4853] px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5">
                                                    <span className="w-1.5 h-1.5 rounded-full bg-[#707979]" /> Dikirim
                                                </span>
                                            </div>
                                        </div>

                                        <div className="p-4 rounded-2xl bg-[#f7fafa] hover:bg-[#ebeeee] transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 border border-gray-100">
                                            <div className="flex items-start gap-3 min-w-0">
                                                <div className="w-10 h-10 rounded-full bg-[#e0e3e3] flex items-center justify-center text-[#003739] font-bold text-xs shrink-0">TB</div>
                                                <div className="flex flex-col min-w-0">
                                                    <h3 className="text-sm font-semibold text-[#181c1d] truncate">Redesain Kemasan &amp; Banner Digital</h3>
                                                    <div className="flex items-center gap-2 text-xs text-[#404849] mt-0.5">
                                                        <span>Toko Berkah Mandiri</span> • <span>Rp 1.200.000</span> • <span className="text-emerald-700 font-semibold">Proposal Disetujui!</span>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
                                                <span className="bg-[#D1FAE5] text-[#065F46] px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5">
                                                    <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" /> Accepted
                                                </span>
                                                <Link href="/proyek" className="bg-[#006a62] text-white px-3 py-1 rounded-full text-xs font-semibold hover:bg-[#003739] transition-colors">
                                                    Konfirmasi Proyek
                                                </Link>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Right Section */}
                            <div className="lg:col-span-4 flex flex-col gap-6">
                                <section className="bg-white rounded-3xl p-6 shadow-xs border border-gray-100 flex flex-col gap-4">
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs font-bold uppercase tracking-wider text-[#006a62]">PROYEK BERJALAN</span>
                                        <span className="inline-flex items-center gap-1.5 text-emerald-600 text-xs font-semibold">
                                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> Aktif
                                        </span>
                                    </div>
                                    <div className="flex flex-col gap-0.5">
                                        <h2 className="text-base font-bold text-[#003739]">Sistem Kasir Web Toko Sembako</h2>
                                        <p className="text-xs text-[#404849]">Klien: CV Maju Lancar</p>
                                    </div>
                                    <div className="flex flex-col gap-2 bg-[#f7fafa] p-4 rounded-2xl border border-gray-100">
                                        <div className="flex items-center justify-between text-xs">
                                            <span className="text-[#404849] font-medium">Kemajuan Proyek</span>
                                            <span className="text-[#003739] font-bold">65% Selesai</span>
                                        </div>
                                        <div className="w-full bg-[#e0e3e3] h-2 rounded-full overflow-hidden">
                                            <div className="bg-[#7bf7e8] h-full rounded-full transition-all duration-500" style={{ width: '65%' }} />
                                        </div>
                                        <div className="flex flex-col gap-0.5 mt-1 text-[#404849] text-xs">
                                            <span className="font-semibold text-[#181c1d]">Target Milestone 2:</span>
                                            <span className="text-[11px]">Penyelesaian Modul Laporan Penjualan</span>
                                            <div className="flex items-center gap-1 text-[#ba1a1a] text-xs font-medium mt-1">
                                                <span className="material-symbols-outlined text-[15px]">schedule</span>
                                                <span>Tenggat: 28 Okt 2026 (WIB)</span>
                                            </div>
                                        </div>
                                    </div>
                                    <Link
                                        href="/proyek"
                                        className="w-full text-center bg-[#003739] text-white hover:bg-[#0b4f52] text-xs font-semibold py-3 rounded-full transition-colors shadow-xs flex items-center justify-center gap-1.5"
                                    >
                                        <span className="material-symbols-outlined text-[18px]">forum</span>
                                        <span>Buka Ruang Diskusi &amp; Workspace</span>
                                    </Link>
                                </section>

                                <aside className="bg-[#003739] text-white rounded-3xl p-6 shadow-xs relative overflow-hidden flex flex-col gap-3">
                                    <div className="w-10 h-10 rounded-full bg-[#7bf7e8]/20 flex items-center justify-center text-[#7bf7e8]">
                                        <span className="material-symbols-outlined text-[22px]">lightbulb</span>
                                    </div>
                                    <div className="flex flex-col gap-1">
                                        <h3 className="text-sm font-bold text-white">Tips Sukses Melamar</h3>
                                        <p className="text-xs text-[#86bfc2] leading-relaxed">
                                            Klien JobMate memprioritaskan pelamar yang melampirkan portofolio nyata dan estimasi pengerjaan realistis. Hindari menyalin template proposal umum.
                                        </p>
                                    </div>
                                    <Link href="/profil/freelancer/portofolio" className="text-xs text-[#7bf7e8] hover:underline inline-flex items-center gap-1 pt-1 font-semibold">
                                        <span>Baca Panduan Proposal Singkat</span>
                                        <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                                    </Link>
                                </aside>
                            </div>
                        </div>
                    </div>
                </div>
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
        </>
    );
}

/* =========================================================================
   2. KLIEN / UMKM DASHBOARD VIEW
   ========================================================================= */
function KlienDashboardView({
    userName,
    klienSummary,
    triggerActionToast,
}: {
    userName: string;
    klienSummary: KlienSummary | null;
    triggerActionToast: (name: string) => void;
}) {
    const namaOrganisasi = klienSummary?.nama_organisasi && klienSummary.nama_organisasi !== '-' ? klienSummary.nama_organisasi : userName;

    return (
        <>
            {/* Header: Portal Klien UMKM */}
            <header className="sticky top-0 z-50 w-full bg-white border-b border-[#bfc8c8]/40 shadow-[0_1px_8px_rgba(11,79,82,0.04)]">
                <div className="h-18 max-w-[1280px] mx-auto px-4 lg:px-8 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <Link href="/dashboard" className="flex items-center gap-1.5">
                            <span className="text-2xl font-bold tracking-tight text-[#003739]">JobMate</span>
                            <div className="w-2 h-2 rounded-full bg-[#7bf7e8]" />
                        </Link>
                        <div className="flex items-center px-3 py-0.5 rounded-full bg-[#ebeeee] border border-[#bfc8c8]/30 text-[#404849] text-[11px] font-medium">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#006a62] mr-1.5" />
                            Portal Klien UMKM
                        </div>
                    </div>

                    <nav className="hidden md:flex items-center gap-6 h-full">
                        <Link href="/dashboard" className="h-full flex items-center transition-colors text-[#003739] text-sm font-semibold border-b-2 border-[#7bf7e8]">
                            Dashboard
                        </Link>
                        <Link href="/lowongan" className="h-full flex items-center text-[#404849] hover:text-[#181c1d] text-sm font-medium transition-colors border-b-2 border-transparent">
                            Lowongan Saya
                        </Link>
                        <Link href={route('lamaran.pelamar.lowongan')} className="h-full flex items-center text-[#404849] hover:text-[#181c1d] text-sm font-medium transition-colors border-b-2 border-transparent">
                            Pelamar
                        </Link>
                        <Link href="/proyek" className="h-full flex items-center text-[#404849] hover:text-[#181c1d] text-sm font-medium transition-colors border-b-2 border-transparent">
                            Proyek
                        </Link>
                        <Link href="/dompet" className="h-full flex items-center text-[#404849] hover:text-[#181c1d] text-sm font-medium transition-colors border-b-2 border-transparent">
                            Tagihan
                        </Link>
                    </nav>

                    <div className="flex items-center gap-6">
                        <Link href="/settings/profile" className="text-sm font-medium text-[#404849] hover:text-[#003739] transition-colors">
                            Ruang Saya
                        </Link>
                        <div className="flex items-center gap-3 pl-4 border-l border-[#bfc8c8]/30">
                            <div className="flex flex-col text-right hidden sm:block">
                                <span className="text-xs text-[#181c1d] font-semibold leading-tight">{namaOrganisasi}</span>
                                <span className="text-[11px] text-[#404849] leading-none">Klien Terverifikasi</span>
                            </div>
                            <div className="w-8 h-8 rounded-full bg-[#003739] flex items-center justify-center text-white">
                                <span className="material-symbols-outlined text-[18px]">person</span>
                            </div>
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="w-full bg-[#f7fafa] min-h-[calc(100vh-72px)] py-8">
                <div className="max-w-[1280px] w-full mx-auto px-4 lg:px-8 flex flex-col gap-8">
                    {/* Dark Teal Hero Banner (#0B4F52) */}
                    <section className="relative overflow-hidden bg-[#003739] rounded-2xl text-white p-6 lg:p-10 shadow-xl flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
                        <div className="absolute -right-20 -top-24 w-96 h-96 rounded-full bg-[#7bf7e8]/10 blur-3xl pointer-events-none" />
                        <div className="absolute -left-12 -bottom-16 w-64 h-64 rounded-full bg-[#2c676a]/20 blur-2xl pointer-events-none" />

                        <div className="relative z-10 flex flex-col gap-2 max-w-2xl">
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-[#7bf7e8] text-xs font-semibold tracking-wide">
                                    <span className="material-symbols-outlined text-[16px] text-[#7bf7e8]">verified</span>
                                    Klien Terverifikasi
                                </span>
                                <span className="inline-flex items-center px-3 py-1 rounded-full bg-white/10 text-[#86bfc2] text-xs font-medium">
                                    Akun Bisnis / UMKM
                                </span>
                                <span className="text-xs text-[#bfc8c8]/80 hidden sm:inline">• ID: JM-94821</span>
                            </div>
                            <h1 className="text-3xl lg:text-4xl text-white font-extrabold tracking-tight mt-1">
                                Halo, {namaOrganisasi}
                            </h1>
                            <p className="text-sm lg:text-base text-[#86bfc2] max-w-xl leading-relaxed">
                                Kelola lowongan aktif, tinjau berkas pelamar terkurasi, dan pantau progres pengerjaan proyek Anda secara transparan.
                            </p>
                            <div className="flex items-center gap-4 pt-2 text-xs text-[#bfc8c8]/90">
                                <div className="flex items-center gap-1.5">
                                    <span className="w-2 h-2 rounded-full bg-[#7bf7e8] animate-pulse" />
                                    <span>Rekening Bersama Aktif</span>
                                </div>
                                <span className="text-[#bfc8c8]/40">•</span>
                                <div className="flex items-center gap-1.5">
                                    <span className="material-symbols-outlined text-[16px]">schedule</span>
                                    <span>Update: 24 Okt 2026, 14:15 WIB</span>
                                </div>
                            </div>
                        </div>

                        <div className="relative z-10 flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full lg:w-auto">
                            <button
                                type="button"
                                onClick={() => triggerActionToast('Formulir buat lowongan baru')}
                                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#7bf7e8] hover:bg-[#5cdacc] text-[#007168] text-sm font-bold shadow-lg hover:shadow-xl transition-all cursor-pointer"
                            >
                                <span className="material-symbols-outlined text-[20px]">add</span>
                                <span>Buat Lowongan</span>
                            </button>
                            <Link
                                href="/lowongan"
                                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full bg-white/10 hover:bg-white/20 text-white text-sm font-medium transition-colors"
                            >
                                <span className="material-symbols-outlined text-[18px]">folder_open</span>
                                <span>Kelola Draf</span>
                            </Link>
                        </div>
                    </section>

                    {/* 4 Metric Stats */}
                    <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="bg-white rounded-2xl p-5 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between border border-gray-100">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-xs font-semibold text-[#404849]">Lowongan Terbit</span>
                                <div className="w-10 h-10 rounded-full bg-[#f1f4f4] flex items-center justify-center text-[#003739]">
                                    <span className="material-symbols-outlined text-[22px]">campaign</span>
                                </div>
                            </div>
                            <div>
                                <div className="flex items-baseline gap-2">
                                    <span className="text-3xl text-[#181c1d] font-bold">3</span>
                                    <span className="text-xs text-[#006a62] font-semibold">Aktif</span>
                                </div>
                                <p className="text-xs text-[#404849] mt-1">2 Mode Freelance, 1 Mode Karier</p>
                            </div>
                        </div>

                        <div className="bg-white rounded-2xl p-5 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between border border-gray-100">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-xs font-semibold text-[#404849]">Pelamar Baru</span>
                                <div className="w-10 h-10 rounded-full bg-[#7bf7e8]/30 flex items-center justify-center text-[#006a62]">
                                    <span className="material-symbols-outlined text-[22px]">group_add</span>
                                </div>
                            </div>
                            <div>
                                <div className="flex items-baseline gap-2">
                                    <span className="text-3xl text-[#181c1d] font-bold">12</span>
                                    <span className="text-xs text-[#404849]">Menunggu Tinjauan</span>
                                </div>
                                <div className="flex items-center gap-1 text-[#006a62] text-xs font-semibold mt-1">
                                    <span className="material-symbols-outlined text-[15px]">trending_up</span>
                                    <span>+4 pelamar hari ini</span>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-2xl p-5 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between border border-gray-100">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-xs font-semibold text-[#404849]">Proyek Berjalan</span>
                                <div className="w-10 h-10 rounded-full bg-[#f1f4f4] flex items-center justify-center text-[#0b4f52]">
                                    <span className="material-symbols-outlined text-[22px]">assignment_turned_in</span>
                                </div>
                            </div>
                            <div>
                                <div className="flex items-baseline gap-2">
                                    <span className="text-3xl text-[#181c1d] font-bold">2</span>
                                    <span className="text-xs text-[#006a62] font-semibold">Sedang Dikerjakan</span>
                                </div>
                                <p className="text-xs text-[#404849] mt-1">Milestone aktif berjalan lancar</p>
                            </div>
                        </div>

                        <div className="bg-white rounded-2xl p-5 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between relative overflow-hidden border border-gray-100">
                            <div className="absolute top-0 right-0 w-2 h-full bg-amber-500" />
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-xs font-semibold text-[#404849]">Tagihan Menunggu</span>
                                <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center text-amber-700">
                                    <span className="material-symbols-outlined text-[22px]">payments</span>
                                </div>
                            </div>
                            <div>
                                <div className="flex items-baseline gap-1.5">
                                    <span className="text-2xl text-[#181c1d] font-bold">Rp 2.450.000</span>
                                </div>
                                <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 text-[11px] font-semibold mt-1">
                                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                                    <span>1 tagihan jatuh tempo segera</span>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Split Layout: 8 cols left, 4 cols right */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                        {/* LEFT COLUMN */}
                        <section className="lg:col-span-8 flex flex-col gap-6">
                            {/* Announcement Banner */}
                            <div className="bg-white rounded-2xl p-6 shadow-xs border border-gray-100 flex flex-col md:flex-row items-center gap-6 relative overflow-hidden">
                                <div className="w-full md:w-44 h-32 md:h-full min-h-[128px] rounded-xl overflow-hidden bg-[#003739] relative flex-shrink-0 flex items-center justify-center text-white">
                                    <span className="material-symbols-outlined text-5xl text-[#7bf7e8]">store</span>
                                </div>
                                <div className="flex-1 flex flex-col gap-1">
                                    <div className="flex items-center justify-between">
                                        <span className="px-2.5 py-0.5 rounded-full bg-[#7bf7e8]/40 text-[#007168] text-xs font-semibold">
                                            Program Pembinaan UMKM Batch 2
                                        </span>
                                        <span className="text-xs text-[#404849] flex items-center gap-1">
                                            <span className="material-symbols-outlined text-[15px]">event</span> 24 Okt 2026
                                        </span>
                                    </div>
                                    <h2 className="text-base font-bold text-[#181c1d] mt-1">
                                        Subsidi Komisi Platform &amp; SPK Proyek Digital
                                    </h2>
                                    <p className="text-xs text-[#404849] leading-relaxed">
                                        Dapatkan subsidi komisi platform dan bimbingan pembuatan SPK proyek digital bersama tim JobMate Mentor untuk rekrutmen talenta muda yang aman.
                                    </p>
                                    <div className="pt-2 flex items-center gap-4">
                                        <button
                                            type="button"
                                            onClick={() => triggerActionToast('Program Pembinaan UMKM Batch 2')}
                                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#003739] hover:bg-[#0b4f52] text-white text-xs font-semibold transition-colors cursor-pointer"
                                        >
                                            <span>Pelajari Program</span>
                                            <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                                        </button>
                                        <a href="#" className="text-xs font-semibold text-[#006a62] hover:text-[#003739] transition-colors">
                                            Syarat &amp; Ketentuan
                                        </a>
                                    </div>
                                </div>
                            </div>

                            {/* Pelamar Terbaru Section */}
                            <div className="bg-white rounded-2xl p-6 shadow-xs border border-gray-100 flex flex-col gap-4">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2">
                                    <div>
                                        <h2 className="text-base font-bold text-[#181c1d]">Pelamar Terbaru</h2>
                                        <p className="text-xs text-[#404849]">Daftar talenta yang baru mengajukan lamaran ke lowongan Anda</p>
                                    </div>
                                    <Link href={route('lamaran.pelamar.lowongan')} className="inline-flex items-center gap-1 text-[#006a62] hover:text-[#003739] text-xs font-semibold transition-colors">
                                        <span>Lihat Semua Pelamar (12)</span>
                                        <span className="material-symbols-outlined text-[18px]">chevron_right</span>
                                    </Link>
                                </div>

                                <div className="w-full overflow-x-auto">
                                    <table className="w-full text-left border-collapse min-w-[640px]">
                                        <thead>
                                            <tr className="bg-[#f1f4f4] text-[#404849] text-xs uppercase tracking-wider font-semibold">
                                                <th className="py-3 px-4 rounded-l-xl">Nama Pelamar</th>
                                                <th className="py-3 px-4">Lowongan &amp; Mode</th>
                                                <th className="py-3 px-4">Tawaran / Portofolio</th>
                                                <th className="py-3 px-4">Status</th>
                                                <th className="py-3 px-4 text-right rounded-r-xl">Aksi</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100 text-xs">
                                            <tr className="hover:bg-gray-50 transition-colors">
                                                <td className="py-3.5 px-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-9 h-9 rounded-full bg-[#003739] text-white flex items-center justify-center font-bold text-xs shrink-0">
                                                            RF
                                                        </div>
                                                        <div className="flex flex-col">
                                                            <span className="font-bold text-[#181c1d]">Rafsanzani</span>
                                                            <div className="flex items-center gap-1 mt-0.5">
                                                                <span className="px-2 py-0.2 rounded-full bg-[#7bf7e8]/30 text-[#007168] text-[10px] font-semibold">Pemula</span>
                                                                <span className="material-symbols-outlined text-[14px] text-[#006a62]">verified</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="py-3.5 px-4">
                                                    <div className="flex flex-col">
                                                        <span className="font-semibold text-[#181c1d]">Desain UI/UX Landing Page UMKM</span>
                                                        <span className="text-[11px] text-[#404849]">Mode Freelance</span>
                                                    </div>
                                                </td>
                                                <td className="py-3.5 px-4">
                                                    <div className="flex flex-col">
                                                        <span className="font-bold text-[#003739]">Rp 850.000</span>
                                                        <span className="text-[11px] text-[#404849]">3 Studi Kasus Figma</span>
                                                    </div>
                                                </td>
                                                <td className="py-3.5 px-4">
                                                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-800 text-[11px] font-semibold">
                                                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500" /> Under Review
                                                    </span>
                                                </td>
                                                <td className="py-3.5 px-4 text-right">
                                                    <button
                                                        type="button"
                                                        onClick={() => triggerActionToast('Membuka tinjauan Rafsanzani')}
                                                        className="px-4 py-1.5 rounded-full bg-[#ebeeee] hover:bg-[#e0e3e3] text-[#181c1d] text-xs font-semibold transition-colors cursor-pointer"
                                                    >
                                                        Tinjau
                                                    </button>
                                                </td>
                                            </tr>

                                            <tr className="hover:bg-gray-50 transition-colors">
                                                <td className="py-3.5 px-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-9 h-9 rounded-full bg-[#006a62] text-white flex items-center justify-center font-bold text-xs shrink-0">
                                                            SP
                                                        </div>
                                                        <div className="flex flex-col">
                                                            <span className="font-bold text-[#181c1d]">Salsabila Putri</span>
                                                            <div className="flex items-center gap-1 mt-0.5">
                                                                <span className="px-2 py-0.2 rounded-full bg-[#d9e3f1] text-[#121d26] text-[10px] font-semibold">Menengah</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="py-3.5 px-4">
                                                    <div className="flex flex-col">
                                                        <span className="font-semibold text-[#181c1d]">Frontend React Portal Berita</span>
                                                        <span className="text-[11px] text-[#404849]">Mode Freelance</span>
                                                    </div>
                                                </td>
                                                <td className="py-3.5 px-4">
                                                    <div className="flex flex-col">
                                                        <span className="font-bold text-[#003739]">Rp 3.200.000</span>
                                                        <span className="text-[11px] text-[#404849]">Live Demo + GitHub</span>
                                                    </div>
                                                </td>
                                                <td className="py-3.5 px-4">
                                                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#7bf7e8]/30 text-[#007168] text-[11px] font-semibold">
                                                        <span className="w-1.5 h-1.5 rounded-full bg-[#006a62]" /> Baru
                                                    </span>
                                                </td>
                                                <td className="py-3.5 px-4 text-right">
                                                    <button
                                                        type="button"
                                                        onClick={() => triggerActionToast('Membuka tinjauan Salsabila Putri')}
                                                        className="px-4 py-1.5 rounded-full bg-[#7bf7e8] hover:bg-[#5cdacc] text-[#007168] text-xs font-bold transition-colors cursor-pointer"
                                                    >
                                                        Tinjau
                                                    </button>
                                                </td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </section>

                        {/* RIGHT COLUMN */}
                        <section className="lg:col-span-4 flex flex-col gap-6">
                            {/* Proyek Menunggu Pendanaan (Escrow Simulasi) */}
                            <div className="bg-white rounded-2xl p-6 shadow-xs border border-gray-100 flex flex-col gap-4 relative overflow-hidden">
                                <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-amber-500" />
                                <div className="flex items-center justify-between">
                                    <span className="text-sm font-bold text-[#181c1d]">Menunggu Pendanaan</span>
                                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-semibold">
                                        <span className="material-symbols-outlined text-[14px]">timer</span>
                                        Jatuh tempo 2 hari lagi
                                    </span>
                                </div>

                                <div className="bg-[#f1f4f4] rounded-xl p-3.5 flex flex-col gap-1.5">
                                    <span className="text-[10px] text-[#404849] uppercase tracking-wider font-bold">Proyek Terpilih</span>
                                    <h3 className="text-xs font-bold text-[#181c1d] leading-snug">
                                        Pengembangan Website Toko Sembako (Katalog &amp; Kasir)
                                    </h3>
                                    <div className="flex items-center gap-2 pt-1">
                                        <div className="w-6 h-6 rounded-full bg-[#7bf7e8] flex items-center justify-center text-[#007168] text-[10px] font-bold">
                                            BS
                                        </div>
                                        <span className="text-xs text-[#181c1d] font-semibold">Budi Santoso</span>
                                        <span className="px-2 py-0.2 rounded-full bg-[#e0e3e3] text-[#404849] text-[10px] font-semibold">Menengah</span>
                                    </div>
                                </div>

                                <div className="flex flex-col gap-1 text-xs">
                                    <div className="flex items-center justify-between text-[#404849]">
                                        <span>Nominal Kontrak:</span>
                                        <span className="font-semibold text-[#181c1d]">Rp 1.850.000</span>
                                    </div>
                                    <div className="flex items-center justify-between text-[#404849]">
                                        <span>Biaya Garansi Escrow:</span>
                                        <span className="text-[#006a62] font-semibold">Gratis (Subsidi UMKM)</span>
                                    </div>
                                    <div className="flex items-center justify-between pt-2 border-t border-gray-100 font-bold text-[#181c1d]">
                                        <span>Total Setoran Simulasi:</span>
                                        <span className="text-[#003739] text-base font-extrabold">Rp 1.850.000</span>
                                    </div>
                                </div>

                                <div className="flex items-start gap-2 p-2.5 rounded-xl bg-[#f1f4f4] text-[#404849] text-xs leading-relaxed">
                                    <span className="material-symbols-outlined text-[#006a62] text-[18px] mt-0.5">shield</span>
                                    <span>Dana aman tersimpan di Rekening Bersama JobMate hingga proyek disetujui tuntas oleh Anda.</span>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => triggerActionToast('Setor dana escrow simulasi')}
                                    className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#7bf7e8] hover:bg-[#5cdacc] text-[#007168] text-sm font-bold shadow-md hover:shadow-lg transition-all cursor-pointer"
                                >
                                    <span className="material-symbols-outlined text-[20px]">account_balance_wallet</span>
                                    <span>Setor Dana Sekarang (Simulasi)</span>
                                </button>
                            </div>

                            {/* Tips Memilih Talenta Pemula */}
                            <div className="bg-white rounded-2xl p-6 shadow-xs border border-gray-100 flex flex-col gap-3">
                                <div className="flex items-center gap-2">
                                    <div className="w-8 h-8 rounded-full bg-[#f1f4f4] flex items-center justify-center text-[#003739]">
                                        <span className="material-symbols-outlined text-[18px]">lightbulb</span>
                                    </div>
                                    <h3 className="text-sm font-bold text-[#181c1d]">Tips Memilih Talenta Pemula</h3>
                                </div>
                                <p className="text-xs text-[#404849] leading-relaxed">
                                    Periksa bukti portofolio mandiri atau riwayat jalur bootcamp pelamar untuk melihat kecocokan kualitas pengerjaan sebelum menjadwalkan wawancara singkat.
                                </p>
                                <div className="space-y-1.5 pt-1 text-xs text-[#181c1d]">
                                    <div className="flex items-center gap-2">
                                        <span className="material-symbols-outlined text-[#006a62] text-[16px]">check_circle</span>
                                        <span>Prioritaskan pelamar dengan badge Terverifikasi</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="material-symbols-outlined text-[#006a62] text-[16px]">check_circle</span>
                                        <span>Gunakan Milestone untuk membagi tenggat proyek</span>
                                    </div>
                                </div>
                            </div>
                        </section>
                    </div>
                </div>
            </main>

            <footer className="w-full bg-white border-t border-[#bfc8c8]/40 py-6 mt-auto">
                <div className="max-w-[1280px] mx-auto px-4 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
                    <span className="text-xs text-[#404849]">© 2024 JobMate Indonesia. Seluruh hak cipta dilindungi undang-undang.</span>
                    <div className="flex items-center gap-6 text-xs text-[#404849]">
                        <a href="#" className="hover:text-[#003739] transition-colors">Ketentuan Layanan</a>
                        <a href="#" className="hover:text-[#003739] transition-colors">Kebijakan Privasi</a>
                        <a href="#" className="hover:text-[#003739] transition-colors">Pusat Bantuan</a>
                    </div>
                </div>
            </footer>
        </>
    );
}

/* =========================================================================
   3. ADMIN PLATFORM DASHBOARD VIEW
   ========================================================================= */
function AdminDashboardView({
    adminSummary,
    pengumuman,
}: {
    adminSummary: AdminSummary | null;
    pengumuman: PengumumanItem[];
}) {
    const totalUsers = adminSummary?.total_users ?? 4892;
    const totalFreelancer = adminSummary?.total_freelancer ?? 3420;
    const totalKlien = adminSummary?.total_klien ?? 1472;

    return (
        <>
            {/* Header: Admin Platform */}
            <header className="fixed top-0 left-0 right-0 z-50 bg-[#003739] shadow-[0_1px_8px_rgba(0,0,0,0.06)]">
                <div className="h-[72px] w-full max-w-[1440px] mx-auto px-4 lg:px-8 flex items-center justify-between gap-6">
                    <div className="flex items-center gap-4 shrink-0">
                        <Link href="/dashboard" className="flex items-center gap-1.5 cursor-pointer">
                            <span className="text-xl font-bold tracking-tight text-white">JobMate</span>
                            <span className="h-2 w-2 rounded-full bg-[#7bf7e8]" />
                        </Link>
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#0b4f52] text-[10px] font-bold uppercase tracking-wider text-[#b2edf0] border border-white/10">
                            Admin Platform
                        </span>
                    </div>

                    <nav className="hidden xl:flex items-center gap-6 h-full">
                        <Link href="/dashboard" className="relative flex items-center h-full transition-colors text-white text-sm font-semibold after:content-[''] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[3px] after:bg-[#7bf7e8] after:rounded-full">
                            Dashboard
                        </Link>
                        <Link href="/admin/verifikasi" className="relative flex items-center h-full text-[#86bfc2] hover:text-white transition-colors text-xs font-semibold">
                            Verifikasi
                        </Link>
                        <Link href="/admin/pengguna" className="relative flex items-center h-full text-[#86bfc2] hover:text-white transition-colors text-xs font-semibold">
                            Pengguna
                        </Link>
                        <Link href="/admin/laporan" className="relative flex items-center h-full text-[#86bfc2] hover:text-white transition-colors text-xs font-semibold">
                            Laporan Kendala
                        </Link>
                        <Link href="/admin/konfigurasi" className="relative flex items-center h-full text-[#86bfc2] hover:text-white transition-colors text-xs font-semibold">
                            Konfigurasi
                        </Link>
                        <Link href="/admin/analitik" className="relative flex items-center h-full text-[#86bfc2] hover:text-white transition-colors text-xs font-semibold">
                            Analitik
                        </Link>
                        <Link href="/admin/pengumuman" className="relative flex items-center h-full text-[#86bfc2] hover:text-white transition-colors text-xs font-semibold">
                            Pengumuman
                        </Link>
                    </nav>

                    <div className="flex items-center gap-4 shrink-0">
                        <Link href="/settings/profile" className="text-xs font-semibold text-[#86bfc2] hover:text-white transition-colors">
                            Ruang Saya
                        </Link>
                        <div className="h-4 w-px bg-white/20" />
                        <div className="flex items-center gap-2 cursor-pointer select-none">
                            <div className="w-8 h-8 rounded-full bg-[#0b4f52] flex items-center justify-center text-white font-bold text-xs">
                                AD
                            </div>
                            <span className="text-xs font-semibold text-white">Admin Super</span>
                        </div>
                    </div>
                </div>
            </header>

            {/* Sub-header Banner */}
            <div className="w-full bg-[#f1f4f4] pt-[88px] pb-5 px-4 lg:px-8 border-b border-gray-200/60 shadow-xs">
                <div className="max-w-[1280px] mx-auto flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white font-semibold text-[11px] text-[#003739] border border-gray-200">
                                <span className="w-2 h-2 rounded-full bg-[#006a62]" />
                                Sistem Normal • Sinkronisasi Real-time (WIB)
                            </span>
                            <span className="text-[11px] text-[#404849]">Server ID: JM-PROD-JKT01</span>
                        </div>
                        <h1 className="text-2xl lg:text-3xl font-extrabold text-[#003739] tracking-tight">
                            Dashboard Tata Kelola &amp; Administrasi
                        </h1>
                        <p className="text-xs text-[#404849] mt-0.5">
                            Pantau integritas platform, antrean kurasi verifikasi talenta, laporan kendala aktif, dan transaksi escrow simulasi.
                        </p>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap shrink-0">
                        <Link
                            href="/admin/laporan"
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#ffdad6] text-[#93000a] hover:bg-red-100 transition-all text-xs font-bold shadow-xs"
                        >
                            <span className="material-symbols-outlined text-[18px]">warning</span>
                            <span>Kendala Terbuka</span>
                            <span className="px-1.5 py-0.2 rounded-full bg-[#ba1a1a] text-white text-[10px]">3</span>
                        </Link>
                        <Link
                            href="/admin/analitik"
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white text-[#181c1d] hover:bg-gray-50 transition-all text-xs font-semibold shadow-xs border border-gray-200"
                        >
                            <span className="material-symbols-outlined text-[18px] text-[#003739]">query_stats</span>
                            <span>Analitik Platform</span>
                        </Link>
                        <Link
                            href="/admin/konfigurasi"
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white text-[#181c1d] hover:bg-gray-50 transition-all text-xs font-semibold shadow-xs border border-gray-200"
                        >
                            <span className="material-symbols-outlined text-[18px] text-[#003739]">settings</span>
                            <span>Konfigurasi Aturan</span>
                        </Link>
                    </div>
                </div>
            </div>

            {/* Primary Dashboard Container */}
            <main className="w-full px-4 lg:px-8 py-8 flex-1">
                <div className="max-w-[1280px] mx-auto flex flex-col gap-8">
                    {/* 4 Stat Cards */}
                    <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                        <div className="bg-white rounded-2xl p-5 shadow-xs hover:shadow-md transition-shadow relative overflow-hidden flex flex-col justify-between border border-gray-100">
                            <div className="flex items-start justify-between gap-2 mb-2">
                                <span className="text-xs font-semibold uppercase tracking-wider text-[#404849]">Antrean Verifikasi Pending</span>
                                <div className="w-9 h-9 rounded-full bg-[#f1f4f4] flex items-center justify-center text-[#003739] shrink-0">
                                    <span className="material-symbols-outlined text-[20px]">badge</span>
                                </div>
                            </div>
                            <div>
                                <div className="flex items-baseline gap-2 mb-1">
                                    <span className="text-3xl font-extrabold text-[#181c1d]">18</span>
                                    <span className="text-xs text-[#404849]">Pengajuan</span>
                                </div>
                                <div className="flex flex-wrap items-center gap-1.5 mt-2">
                                    <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#e6e9e9] text-[#003739] text-[10px] font-semibold">
                                        12 Akademik • 6 Portofolio
                                    </span>
                                    <span className="text-[10px] text-[#006a62] font-semibold flex items-center">
                                        <span className="material-symbols-outlined text-[14px]">trending_up</span> +5 hari ini
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-2xl p-5 shadow-xs hover:shadow-md transition-shadow relative overflow-hidden flex flex-col justify-between border border-gray-100">
                            <div className="flex items-start justify-between gap-2 mb-2">
                                <span className="text-xs font-semibold uppercase tracking-wider text-[#404849]">Laporan Kendala Terbuka</span>
                                <div className="w-9 h-9 rounded-full bg-[#ffdad6] flex items-center justify-center text-[#ba1a1a] shrink-0">
                                    <span className="material-symbols-outlined text-[20px]">gavel</span>
                                </div>
                            </div>
                            <div>
                                <div className="flex items-baseline gap-2 mb-1">
                                    <span className="text-3xl font-extrabold text-[#ba1a1a]">3</span>
                                    <span className="text-xs text-[#404849]">Kasus Aktif</span>
                                </div>
                                <div className="flex flex-wrap items-center gap-1.5 mt-2">
                                    <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#ffdad6] text-[#93000a] text-[10px] font-bold">
                                        1 Mediasi Segera
                                    </span>
                                    <span className="text-[10px] text-[#404849]">2 Verifikasi Bukti</span>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-2xl p-5 shadow-xs hover:shadow-md transition-shadow relative overflow-hidden flex flex-col justify-between border border-gray-100">
                            <div className="flex items-start justify-between gap-2 mb-2">
                                <span className="text-xs font-semibold uppercase tracking-wider text-[#404849]">Total Pengguna Aktif</span>
                                <div className="w-9 h-9 rounded-full bg-[#7bf7e8] flex items-center justify-center text-[#0b4f52] shrink-0">
                                    <span className="material-symbols-outlined text-[20px]">group</span>
                                </div>
                            </div>
                            <div>
                                <div className="flex items-baseline gap-2 mb-1">
                                    <span className="text-3xl font-extrabold text-[#181c1d]">{totalUsers.toLocaleString('id-ID')}</span>
                                    <span className="text-xs text-[#404849]">Akun</span>
                                </div>
                                <div className="flex flex-wrap items-center gap-1.5 mt-2">
                                    <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#ebeeee] text-[#181c1d] text-[10px] font-semibold">
                                        {totalFreelancer.toLocaleString('id-ID')} Freelancer • {totalKlien.toLocaleString('id-ID')} UMKM
                                    </span>
                                    <span className="text-[10px] text-[#006a62] font-semibold flex items-center">
                                        <span className="material-symbols-outlined text-[14px]">arrow_drop_up</span> +8.4% bln ini
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-2xl p-5 shadow-xs hover:shadow-md transition-shadow relative overflow-hidden flex flex-col justify-between border border-gray-100">
                            <div className="flex items-start justify-between gap-2 mb-2">
                                <span className="text-xs font-semibold uppercase tracking-wider text-[#404849]">Perputaran Escrow Simulasi</span>
                                <div className="w-9 h-9 rounded-full bg-[#f1f4f4] flex items-center justify-center text-[#003739] shrink-0">
                                    <span className="material-symbols-outlined text-[20px]">account_balance_wallet</span>
                                </div>
                            </div>
                            <div>
                                <div className="flex items-baseline gap-1.5 mb-1">
                                    <span className="text-2xl font-extrabold text-[#003739]">Rp 148.650.000</span>
                                </div>
                                <p className="text-[11px] text-[#404849] mt-1">
                                    Simulasi dana aman • <strong className="text-[#003739]">24 proyek berjalan</strong>
                                </p>
                            </div>
                        </div>
                    </section>

                    {/* Main Layout Grid: 8 cols / 4 cols */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                        {/* Left Column (8 Cols) */}
                        <div className="lg:col-span-8 flex flex-col gap-6">
                            {/* Chart Card */}
                            <div className="bg-white rounded-2xl p-6 shadow-xs border border-gray-100 flex flex-col">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 gap-3">
                                    <div>
                                        <h2 className="text-base font-bold text-[#181c1d]">Tren Pendaftaran 30 Hari Terakhir</h2>
                                        <p className="text-xs text-[#404849]">Pertumbuhan akun fresh graduate, mahasiswa vokasi, dan klien bisnis lokal.</p>
                                    </div>
                                    <div className="flex items-center gap-4 shrink-0">
                                        <div className="flex items-center gap-1.5">
                                            <span className="w-2.5 h-2.5 rounded-full bg-[#006a62]" />
                                            <span className="text-xs text-[#181c1d]">Talenta</span>
                                        </div>
                                        <div className="flex items-center gap-1.5">
                                            <span className="w-2.5 h-2.5 rounded-full bg-[#0b4f52]" />
                                            <span className="text-xs text-[#181c1d]">Klien UMKM</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="relative w-full h-56 mt-2">
                                    <svg className="w-full h-full overflow-visible" preserveAspectRatio="none" viewBox="0 0 700 220">
                                        <defs>
                                            <linearGradient id="gradTealTalent" x1="0%" x2="0%" y1="0%" y2="100%">
                                                <stop offset="0%" stopColor="#2BB5A8" stopOpacity="0.35" />
                                                <stop offset="100%" stopColor="#2BB5A8" stopOpacity="0.0" />
                                            </linearGradient>
                                            <linearGradient id="gradTealClient" x1="0%" x2="0%" y1="0%" y2="100%">
                                                <stop offset="0%" stopColor="#0B4F52" stopOpacity="0.25" />
                                                <stop offset="100%" stopColor="#0B4F52" stopOpacity="0.0" />
                                            </linearGradient>
                                        </defs>
                                        <line stroke="#E2E8F0" strokeDasharray="3 3" strokeWidth="1" x1="0" x2="700" y1="30" y2="30" />
                                        <line stroke="#E2E8F0" strokeDasharray="3 3" strokeWidth="1" x1="0" x2="700" y1="85" y2="85" />
                                        <line stroke="#E2E8F0" strokeDasharray="3 3" strokeWidth="1" x1="0" x2="700" y1="140" y2="140" />
                                        <line stroke="#E2E8F0" strokeWidth="1" x1="0" x2="700" y1="195" y2="195" />
                                        <polygon fill="url(#gradTealTalent)" points="0,170 50,150 110,160 170,120 230,135 290,90 350,110 410,75 470,85 530,45 590,55 650,25 700,35 700,195 0,195" />
                                        <polygon fill="url(#gradTealClient)" points="0,185 50,180 110,185 170,165 230,170 290,150 350,155 410,140 470,135 530,125 590,120 650,105 700,110 700,195 0,195" />
                                        <polyline fill="none" points="0,170 50,150 110,160 170,120 230,135 290,90 350,110 410,75 470,85 530,45 590,55 650,25 700,35" stroke="#006a62" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" />
                                        <polyline fill="none" points="0,185 50,180 110,185 170,165 230,170 290,150 350,155 410,140 470,135 530,125 590,120 650,105 700,110" stroke="#0b4f52" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" />
                                    </svg>
                                </div>

                                <div className="flex items-center justify-between pt-3 mt-2 bg-[#f7fafa] px-4 py-2.5 rounded-xl border border-gray-100">
                                    <span className="text-xs text-[#404849]">Akumulasi: <strong className="text-[#181c1d]">1.240 Akun Baru Terdaftar</strong> (Rata-rata 41 pengguna/hari)</span>
                                    <span className="text-xs text-[#006a62] font-semibold flex items-center gap-1">
                                        <span className="material-symbols-outlined text-[16px]">verified</span> Rasio lolos verifikasi: 91.2%
                                    </span>
                                </div>
                            </div>

                            {/* Table Card: Antrean Verifikasi */}
                            <div className="bg-white rounded-2xl p-6 shadow-xs border border-gray-100 flex flex-col">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 gap-3">
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <h2 className="text-base font-bold text-[#181c1d]">Antrean Verifikasi Profil Talenta</h2>
                                            <span className="px-2 py-0.5 rounded-full bg-[#ebeeee] text-xs font-bold text-[#003739]">18 Tertunda</span>
                                        </div>
                                        <p className="text-xs text-[#404849]">Kurasi identitas dan berkas kualifikasi sebelum lencana verified diberikan.</p>
                                    </div>
                                </div>

                                <div className="overflow-x-auto w-full">
                                    <table className="w-full text-left">
                                        <thead>
                                            <tr className="bg-[#f1f4f4] text-[#404849] text-xs uppercase tracking-wider font-semibold">
                                                <th className="py-3 px-4 rounded-l-xl">Nama &amp; Kategori</th>
                                                <th className="py-3 px-4">Jalur &amp; Kelengkapan</th>
                                                <th className="py-3 px-4">Waktu Masuk</th>
                                                <th className="py-3 px-4 text-right rounded-r-xl">Aksi Kurasi</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100 text-xs">
                                            <tr className="hover:bg-gray-50 transition-colors">
                                                <td className="py-3.5 px-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-8 h-8 rounded-full bg-[#0b4f52] text-white flex items-center justify-center font-bold text-xs">FN</div>
                                                        <div>
                                                            <div className="font-bold text-[#181c1d]">Fajar Nugraha</div>
                                                            <div className="text-[11px] text-[#404849]">Pemula • S1 Ilmu Komputer Univ. Brawijaya</div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="py-3.5 px-4">
                                                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#ebeeee] text-[11px] font-medium text-[#003739]">
                                                        <span className="material-symbols-outlined text-[14px]">school</span> KTM &amp; SKL Terlampir
                                                    </span>
                                                </td>
                                                <td className="py-3.5 px-4 text-[#404849]">24 Okt 2026, 11:20 WIB</td>
                                                <td className="py-3.5 px-4 text-right">
                                                    <button type="button" className="px-3.5 py-1.5 rounded-full bg-[#0b4f52] hover:bg-[#003739] text-white text-xs font-semibold transition-all">
                                                        Tinjau Berkas
                                                    </button>
                                                </td>
                                            </tr>

                                            <tr className="hover:bg-gray-50 transition-colors">
                                                <td className="py-3.5 px-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-8 h-8 rounded-full bg-[#006a62] text-white flex items-center justify-center font-bold text-xs">NS</div>
                                                        <div>
                                                            <div className="font-bold text-[#181c1d]">Nadia Saraswati</div>
                                                            <div className="text-[11px] text-[#404849]">Menengah • Bootcamp UI/UX Alumni</div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="py-3.5 px-4">
                                                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#ebeeee] text-[11px] font-medium text-[#003739]">
                                                        <span className="material-symbols-outlined text-[14px]">auto_stories</span> Sertifikat &amp; Portofolio
                                                    </span>
                                                </td>
                                                <td className="py-3.5 px-4 text-[#404849]">24 Okt 2026, 09:45 WIB</td>
                                                <td className="py-3.5 px-4 text-right">
                                                    <button type="button" className="px-3.5 py-1.5 rounded-full bg-[#0b4f52] hover:bg-[#003739] text-white text-xs font-semibold transition-all">
                                                        Tinjau Berkas
                                                    </button>
                                                </td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>

                        {/* Right Column (4 Cols) */}
                        <div className="lg:col-span-4 flex flex-col gap-6">
                            {/* Laporan Butuh Tindakan */}
                            <div className="bg-white rounded-2xl p-6 shadow-xs border border-gray-100 flex flex-col gap-3">
                                <div className="flex items-center justify-between pb-2">
                                    <div className="flex items-center gap-2">
                                        <span className="material-symbols-outlined text-[#ba1a1a] text-[20px]">notification_important</span>
                                        <h2 className="text-sm font-bold text-[#181c1d]">Laporan Butuh Tindakan</h2>
                                    </div>
                                    <span className="px-2 py-0.5 rounded-full bg-[#ffdad6] text-[#93000a] text-[11px] font-bold">1 Darurat</span>
                                </div>
                                <p className="text-xs text-[#404849]">Sengketa proyek aktif yang membutuhkan peran mediasi admin platform.</p>

                                <div className="p-4 rounded-xl bg-[#f7fafa] flex flex-col gap-2 border border-gray-100">
                                    <div className="flex items-start justify-between gap-2">
                                        <span className="text-xs font-bold text-[#181c1d]">Desain Kemasan Keripik Singkong</span>
                                        <span className="px-2 py-0.5 rounded-full bg-[#ba1a1a] text-white text-[10px] font-bold">MEDIASI</span>
                                    </div>
                                    <div className="text-[11px] text-[#404849]">
                                        Klien: <strong className="text-[#181c1d]">PT Berkah Jaya</strong> vs Freelancer: <strong className="text-[#181c1d]">Dwi Saputra</strong>
                                    </div>
                                    <p className="text-xs text-[#181c1d] bg-white p-2 rounded-lg border border-gray-100 leading-relaxed">
                                        &ldquo;Batas waktu revisi 48 jam terlampaui tanpa serah-terima aset final beresolusi tinggi.&rdquo;
                                    </p>
                                    <div className="flex items-center justify-between pt-1">
                                        <span className="text-[11px] text-[#404849]">Nilai Escrow: Rp 1.500.000</span>
                                        <button type="button" className="px-3 py-1 rounded-full bg-[#ba1a1a] text-white text-xs font-bold hover:bg-red-700 transition-colors">
                                            Buka Kasus #LK-108
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Pengumuman Terpasang */}
                            <div className="bg-white rounded-2xl p-6 shadow-xs border border-gray-100 flex flex-col gap-3">
                                <div className="flex items-center justify-between pb-2">
                                    <div>
                                        <h2 className="text-sm font-bold text-[#181c1d]">Pengumuman Terpasang</h2>
                                        <span className="text-xs text-[#404849]">Banner aktif di beranda talenta &amp; klien</span>
                                    </div>
                                    <Link href="/admin/pengumuman" className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#006a62] hover:bg-[#003739] text-white text-xs font-semibold transition-all">
                                        <span className="material-symbols-outlined text-[16px]">add</span> Buat Baru
                                    </Link>
                                </div>

                                <div className="flex flex-col gap-2">
                                    {pengumuman.slice(0, 3).map((item) => (
                                        <div key={item.id} className="p-3 rounded-xl bg-[#f7fafa] flex flex-col gap-1 border border-gray-100">
                                            <div className="flex items-center justify-between">
                                                <span className="text-[10px] font-bold text-[#006a62] uppercase tracking-wider">{item.target}</span>
                                                <span className="inline-flex items-center gap-1 text-[10px] text-[#006a62] font-semibold">
                                                    <span className="w-1.5 h-1.5 rounded-full bg-[#006a62]" /> Tayang
                                                </span>
                                            </div>
                                            <h3 className="text-xs font-bold text-[#181c1d]">{item.judul}</h3>
                                            <span className="text-[10px] text-[#404849]">Masa Tayang: {item.tanggal_mulai} s.d. {item.tanggal_selesai}</span>
                                        </div>
                                    ))}
                                    {pengumuman.length === 0 && (
                                        <div className="p-3 rounded-xl bg-[#f7fafa] flex flex-col gap-1 border border-gray-100">
                                            <div className="flex items-center justify-between">
                                                <span className="text-[10px] font-bold text-[#006a62] uppercase tracking-wider">Klien &amp; Talenta</span>
                                                <span className="inline-flex items-center gap-1 text-[10px] text-[#006a62] font-semibold">
                                                    <span className="w-1.5 h-1.5 rounded-full bg-[#006a62]" /> Tayang
                                                </span>
                                            </div>
                                            <h3 className="text-xs font-bold text-[#181c1d]">Program Pembinaan UMKM &amp; Subsidi Komisi Batch 2</h3>
                                            <span className="text-[10px] text-[#404849]">Masa Tayang: 15 Okt – 30 Nov 2026</span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Tata Kelola & Keamanan Audit */}
                            <div className="bg-[#0b4f52] text-white rounded-2xl p-6 shadow-xs flex flex-col justify-between">
                                <div>
                                    <div className="flex items-center gap-2 mb-2">
                                        <span className="material-symbols-outlined text-[#7bf7e8] text-[20px]">shield</span>
                                        <h3 className="text-sm font-bold text-white">Tata Kelola &amp; Keamanan Audit</h3>
                                    </div>
                                    <p className="text-xs text-[#86bfc2] leading-relaxed">
                                        Seluruh aksi kurasi, pemindahan status sengketa, dan persetujuan penarikan saldo escrow tercatat permanen dalam audit trail yang tidak dapat diubah (immutable log).
                                    </p>
                                    <div className="mt-4 flex flex-col gap-2 text-xs">
                                        <div className="flex items-center justify-between py-1 border-b border-white/10">
                                            <span className="text-[#86bfc2]">Audit Log Terakhir:</span>
                                            <span className="text-white font-semibold">12 mnt lalu oleh Admin Super</span>
                                        </div>
                                        <div className="flex items-center justify-between py-1 border-b border-white/10">
                                            <span className="text-[#86bfc2]">Retensi Berkas Identitas:</span>
                                            <span className="text-white font-semibold">90 Hari Enkripsi</span>
                                        </div>
                                        <div className="flex items-center justify-between py-1">
                                            <span className="text-[#86bfc2]">Grace Period Escrow:</span>
                                            <span className="text-white font-semibold">48 Jam Pasca Serah Terima</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="mt-4 pt-2">
                                    <Link
                                        href="/admin/konfigurasi"
                                        className="w-full py-2.5 rounded-full bg-[#7bf7e8] hover:bg-[#5cdacc] text-[#00201d] text-center text-xs font-bold inline-block transition-colors"
                                    >
                                        Kelola Parameter Kebijakan
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            <footer className="w-full bg-[#f1f4f4] py-6 border-t border-gray-200/60 mt-auto">
                <div className="w-full max-w-[1280px] mx-auto px-4 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
                    <p className="text-xs text-[#404849] text-center md:text-left">
                        © 2026 JobMate Indonesia. Portal Administrasi &amp; Tata Kelola.
                    </p>
                    <div className="flex items-center gap-6 text-xs text-[#404849]">
                        <a href="#" className="hover:text-[#003739] transition-colors">Ketentuan Layanan</a>
                        <a href="#" className="hover:text-[#003739] transition-colors">Kebijakan Privasi</a>
                        <a href="#" className="hover:text-[#003739] transition-colors">Pusat Bantuan</a>
                    </div>
                </div>
            </footer>
        </>
    );
}
