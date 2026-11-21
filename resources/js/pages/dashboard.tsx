import KlienDashboard, { type KlienSummaryData } from '@/components/dashboard/klien-dashboard';
import DynamicIslandNav from '@/components/dynamic-island-nav';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useEffect, useMemo, useState } from 'react';

interface PengumumanItem {
    id: number;
    judul: string;
    isi: string;
    banner_path: string | null;
    target: string;
    tanggal_mulai: string;
    tanggal_selesai: string;
}

interface KuotaSummary {
    terpakai: number;
    batas: number | null;
    tersisa: number | null;
    tingkat: string | null;
}

interface FreelancerMyStats {
    lamaran_diterima_count: number;
    rasio_diterima: number;
    proyek_selesai_count: number;
    total_nilai_proyek_selesai: number;
    rating_avg: number | null;
    rating_count: number;
}

interface FreelancerSummary {
    status_verifikasi: string;
    total_bulan_pengalaman: number;
    tingkat_pengalaman: string;
    pendidikan_count: number;
    pengalaman_count: number;
    portofolio_count: number;
    bio?: string | null;
    has_foto?: boolean;
    kelengkapan_profil?: number;
    kuota?: KuotaSummary;
    lamaran_count?: number;
    proyek_aktif_count?: number;
    bookmark_count?: number;
    my_stats?: FreelancerMyStats;
}

interface KlienUlasanItem {
    id: number;
    rating: number;
    komentar: string;
    pemberi_nama: string;
    tanggal: string;
}

interface LowonganFeedItem {
    id: number;
    judul: string;
    deskripsi: string;
    mode: string;
    kategori_nama: string;
    anggaran_min: number | null;
    anggaran_maks: number | null;
    tenggat: string | null;
    waktu_terbit_label: string;
    klien_profile_id?: number;
    klien_nama: string;
    klien_jenis: string;
    klien_alamat?: string | null;
    klien_lowongan_count?: number;
    klien_lowongan_aktif_count?: number;
    klien_proyek_selesai_count?: number;
    klien_total_nilai_proyek?: number;
    klien_rating_avg?: number | null;
    klien_rating_count?: number;
    klien_ulasan_terbaru?: KlienUlasanItem[];
    lamaran_count: number;
    lamaran_under_review_count?: number;
    lamaran_accepted_count?: number;
    is_bookmarked: boolean;
}

interface AdminSummary {
    total_users: number;
    total_freelancer: number;
    total_klien: number;
}

interface Props {
    role: 'Freelancer' | 'Klien' | 'Admin';
    summary: FreelancerSummary | KlienSummaryData | AdminSummary | Record<string, unknown>;
    pengumuman?: PengumumanItem[];
    lowongan_feed?: LowonganFeedItem[];
}

export default function Dashboard({ role, summary, pengumuman = [], lowongan_feed = [] }: Props) {
    const { auth, flash } = usePage().props as {
        auth: {
            user: {
                id: number;
                name: string;
                email: string;
            };
        };
        flash?: {
            success?: string | null;
            error?: string | null;
        };
    };

    const userName = auth.user?.name ?? 'Pengguna';
    const [toastMessage, setToastMessage] = useState<string | null>(null);

    useEffect(() => {
        if (flash?.success) {
            setToastMessage(flash.success);
            const t = window.setTimeout(() => setToastMessage(null), 3200);
            return () => window.clearTimeout(t);
        }
    }, [flash?.success]);

    const freelancerSummary = role === 'Freelancer' ? (summary as FreelancerSummary) : null;
    const klienSummary = role === 'Klien' ? (summary as KlienSummaryData) : null;
    const adminSummary = role === 'Admin' ? (summary as AdminSummary) : null;

    return (
        <div
            className={`${
                role === 'Freelancer' || role === 'Klien' ? 'bg-white text-[#0F1115]' : 'bg-[#f7fafa] text-[#181c1d]'
            } font-sans antialiased min-h-screen flex flex-col`}
        >
            <Head title={`JobMate - Dashboard ${role}`} />

            {role === 'Freelancer' && (
                <FreelancerDashboardView
                    userName={userName}
                    userEmail={auth.user?.email ?? ''}
                    summary={freelancerSummary}
                    pengumuman={pengumuman}
                    lowonganFeed={lowongan_feed}
                />
            )}

            {role === 'Klien' && (
                <KlienDashboard
                    userName={userName}
                    klienSummary={klienSummary}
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
                    <div className="bg-[#0F1115] text-white px-5 py-3.5 rounded-full shadow-2xl flex items-center gap-3 border border-white/10">
                        <span className="material-symbols-outlined text-[#A78BFA] text-[20px]">check_circle</span>
                        <span className="text-sm font-semibold">{toastMessage}</span>
                    </div>
                </div>
            )}
        </div>
    );
}

function formatRupiahRingkas(nominal: number | null): string {
    if (nominal === null || Number.isNaN(nominal)) {
        return '-';
    }

    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(nominal);
}

function formatRentangAnggaran(min: number | null, maks: number | null): string {
    if (min !== null && maks !== null && min !== maks) {
        return `${formatRupiahRingkas(min)} - ${formatRupiahRingkas(maks)}`;
    }
    if (min !== null) {
        return formatRupiahRingkas(min);
    }
    if (maks !== null) {
        return formatRupiahRingkas(maks);
    }

    return 'Anggaran didiskusikan';
}

/* =========================================================================
   1. FREELANCER DASHBOARD VIEW (Upwork 3-Zone Structure + Closewise Spine)
   ========================================================================= */
function FreelancerDashboardView({
    userName,
    userEmail,
    summary,
    pengumuman,
    lowonganFeed,
}: {
    userName: string;
    userEmail: string;
    summary: FreelancerSummary | null;
    pengumuman: PengumumanItem[];
    lowonganFeed: LowonganFeedItem[];
}) {
    const [activeTab, setActiveTab] = useState<'semua' | 'freelance' | 'karier' | 'tersimpan'>('semua');
    const [searchQuery, setSearchQuery] = useState('');
    const [announcementIdx, setAnnouncementIdx] = useState(0);
    const [bannerDismissed, setBannerDismissed] = useState(false);
    const [bookmarkBusyId, setBookmarkBusyId] = useState<number | null>(null);
    const [selectedJobId, setSelectedJobId] = useState<number | null>(null);
    const viewedStorageKey = `jobmate_viewed_jobs_${userEmail || 'guest'}`;
    const [viewedJobIds, setViewedJobIds] = useState<number[]>(() => {
        if (typeof window === 'undefined') {
            return [];
        }
        try {
            const raw = window.localStorage.getItem(viewedStorageKey);
            const parsed = raw ? JSON.parse(raw) : [];
            return Array.isArray(parsed) ? parsed.filter((id): id is number => typeof id === 'number') : [];
        } catch {
            return [];
        }
    });

    const handleOpenJob = (jobId: number) => {
        setSelectedJobId(jobId);
        setViewedJobIds((prev) => {
            if (prev.includes(jobId)) {
                return prev;
            }
            const next = [...prev, jobId].slice(-100);
            try {
                window.localStorage.setItem(viewedStorageKey, JSON.stringify(next));
            } catch {
                // Ignore storage quota errors
            }
            return next;
        });
    };

    const selectedJob = useMemo(
        () => (selectedJobId !== null ? lowonganFeed.find((j) => j.id === selectedJobId) ?? null : null),
        [lowonganFeed, selectedJobId],
    );

    useEffect(() => {
        if (selectedJobId === null) {
            return;
        }
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                setSelectedJobId(null);
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [selectedJobId]);

    const tingkatPengalaman = summary?.tingkat_pengalaman ?? 'Pemula';
    const statusVerifikasi = summary?.status_verifikasi ?? 'Belum Terverifikasi';
    const isTerverifikasi =
        statusVerifikasi.toLowerCase().includes('terverifikasi') &&
        !statusVerifikasi.toLowerCase().includes('belum');
    const isMenungguVerifikasi =
        statusVerifikasi.toLowerCase().includes('menunggu') ||
        statusVerifikasi.toLowerCase().includes('proses');

    const kelengkapanProfil = summary?.kelengkapan_profil ?? 0;
    const pendidikanCount = summary?.pendidikan_count ?? 0;
    const pengalamanCount = summary?.pengalaman_count ?? 0;
    const portofolioCount = summary?.portofolio_count ?? 0;
    const lamaranCount = summary?.lamaran_count ?? 0;
    const proyekAktifCount = summary?.proyek_aktif_count ?? 0;
    const bookmarkCount = summary?.bookmark_count ?? lowonganFeed.filter((j) => j.is_bookmarked).length;
    const kuota = summary?.kuota;
    const hasFoto = Boolean(summary?.has_foto);
    const userInitial = userName.trim().charAt(0).toUpperCase() || 'F';

    const currentAnnouncement = pengumuman.length > 0 ? pengumuman[announcementIdx % pengumuman.length] : null;

    const filteredJobs = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();

        return lowonganFeed.filter((job) => {
            if (activeTab === 'freelance' && job.mode.toLowerCase() !== 'freelance') {
                return false;
            }
            if (activeTab === 'karier' && job.mode.toLowerCase() !== 'karier') {
                return false;
            }
            if (activeTab === 'tersimpan' && !job.is_bookmarked) {
                return false;
            }
            if (q.length > 0) {
                const haystack = `${job.judul} ${job.deskripsi} ${job.kategori_nama} ${job.klien_nama} ${job.mode}`.toLowerCase();
                return haystack.includes(q);
            }

            return true;
        });
    }, [lowonganFeed, activeTab, searchQuery]);

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const trimmed = searchQuery.trim();
        router.get('/lowongan', trimmed ? { q: trimmed } : {});
    };

    const handleToggleBookmark = (lowonganId: number) => {
        if (bookmarkBusyId === lowonganId) {
            return;
        }
        setBookmarkBusyId(lowonganId);
        router.post(
            `/lowongan/${lowonganId}/bookmark`,
            {},
            {
                preserveState: true,
                preserveScroll: true,
                onFinish: () => setBookmarkBusyId(null),
            },
        );
    };

    const renderAvatar = (sizeClass: string, textClass: string) =>
        hasFoto ? (
            <img
                src="/profil/freelancer/foto/saya"
                alt={`Foto profil ${userName}`}
                className={`${sizeClass} rounded-full object-cover border border-[#E5E7EB] shrink-0`}
            />
        ) : (
            <div
                className={`${sizeClass} rounded-full bg-[#7C3AED] text-white font-bold ${textClass} flex items-center justify-center shrink-0`}
            >
                {userInitial}
            </div>
        );

    return (
        <div className="min-h-screen bg-white text-[#0F1115]">
            {/* Floating Dynamic Island Navigation (Top Center) */}
            <DynamicIslandNav
                activeSection="beranda"
                userName={userName}
                userEmail={userEmail}
                tingkatPengalaman={tingkatPengalaman}
                statusVerifikasi={statusVerifikasi}
                isTerverifikasi={isTerverifikasi}
                hasFoto={hasFoto}
                bookmarkCount={bookmarkCount}
                lamaranCount={lamaranCount}
                proyekAktifCount={proyekAktifCount}
                portofolioCount={portofolioCount}
            />

            {/* Spacious 2-Column Content Grid (Balanced Wide Container + Left Orb Safe Lane) */}
            <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:pl-16 lg:pr-12 pt-10 sm:pt-12 pb-16">
                <div className="flex flex-col lg:flex-row items-start gap-8 lg:gap-10">
                    {/* Main Center Feed */}
                    <main className="flex-1 min-w-0 w-full flex flex-col gap-5">
                            {/* Dark Highlight Banner (Closewise #0F1115 + #7C3AED) */}
                            {!bannerDismissed && (
                                <section className="relative rounded-2xl bg-[#0F1115] text-white p-5 sm:p-6 overflow-hidden">
                                    <div className="absolute -top-20 -right-16 w-56 h-56 rounded-full bg-[#7C3AED]/25 blur-3xl pointer-events-none" />

                                    <button
                                        type="button"
                                        onClick={() => setBannerDismissed(true)}
                                        aria-label="Tutup banner"
                                        className="absolute top-3.5 right-3.5 w-7 h-7 rounded-full text-white/70 hover:text-white hover:bg-white/10 flex items-center justify-center transition-colors cursor-pointer"
                                    >
                                        <span className="material-symbols-outlined text-[17px]">close</span>
                                    </button>

                                    {currentAnnouncement ? (
                                        <div className="relative z-10 flex flex-col gap-3 pr-8">
                                            <div className="flex flex-wrap items-center gap-2 text-[11px]">
                                                <span className="px-2.5 py-0.5 rounded-full bg-[#7C3AED] text-white font-semibold">
                                                    {currentAnnouncement.target === 'Semua'
                                                        ? 'Pengumuman Resmi'
                                                        : `Khusus ${currentAnnouncement.target}`}
                                                </span>
                                                <span className="text-white/65">
                                                    {currentAnnouncement.tanggal_mulai} s.d. {currentAnnouncement.tanggal_selesai}
                                                </span>
                                            </div>
                                            <div>
                                                <h1 className="text-lg sm:text-xl font-bold tracking-tight leading-snug">
                                                    {currentAnnouncement.judul}
                                                </h1>
                                                <p className="mt-1 text-xs sm:text-sm text-white/75 line-clamp-2 max-w-2xl leading-relaxed">
                                                    {currentAnnouncement.isi}
                                                </p>
                                            </div>
                                            <div className="flex flex-wrap items-center justify-between gap-3 pt-0.5">
                                                <Link
                                                    href="/lowongan"
                                                    className="inline-flex items-center gap-1.5 bg-white text-[#0F1115] hover:bg-[#F6F6F9] font-semibold text-xs px-4 py-2 rounded-full transition-colors"
                                                >
                                                    <span>Jelajahi Lowongan</span>
                                                    <span className="material-symbols-outlined text-[15px]">arrow_forward</span>
                                                </Link>

                                                {pengumuman.length > 1 && (
                                                    <div className="flex items-center gap-1.5" aria-label="Navigasi pengumuman">
                                                        {pengumuman.map((item, idx) => (
                                                            <button
                                                                key={item.id}
                                                                type="button"
                                                                onClick={() => setAnnouncementIdx(idx)}
                                                                aria-label={`Pengumuman ${idx + 1}`}
                                                                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                                                                    idx === announcementIdx % pengumuman.length
                                                                        ? 'w-5 bg-white'
                                                                        : 'w-2 bg-white/30 hover:bg-white/50'
                                                                }`}
                                                            />
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="relative z-10 flex flex-col items-start gap-3.5 pr-8 max-w-xl">
                                            <div className="flex flex-col gap-1.5">
                                                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#C4B5FD]">
                                                    Halo, {userName.split(' ')[0]}
                                                </p>
                                                <h1 className="text-lg sm:text-[21px] font-bold tracking-tight leading-snug">
                                                    {kelengkapanProfil < 100
                                                        ? `Profil Anda ${kelengkapanProfil}% lengkap. Lengkapi agar lebih mudah dipilih klien.`
                                                        : 'Temukan proyek UMKM dan peluang karier yang cocok dengan keahlian Anda.'}
                                                </h1>
                                            </div>
                                            <Link
                                                href={kelengkapanProfil < 100 ? '/profil/freelancer/edit' : '/lowongan'}
                                                className="inline-flex items-center gap-1.5 bg-white text-[#0F1115] hover:bg-[#F6F6F9] font-semibold text-xs px-4 py-2 rounded-full transition-colors"
                                            >
                                                <span>{kelengkapanProfil < 100 ? 'Lengkapi Profil' : 'Cari Lowongan'}</span>
                                                <span className="material-symbols-outlined text-[15px]">arrow_forward</span>
                                            </Link>
                                        </div>
                                    )}
                                </section>
                            )}

                            {/* Clean Single-Piece Search Input (Upwork-style) */}
                            <form onSubmit={handleSearchSubmit} className="relative">
                                <span className="material-symbols-outlined text-[19px] text-[#5A6270] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none">
                                    search
                                </span>
                                <input
                                    type="search"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Cari lowongan berdasarkan judul, kategori, atau klien..."
                                    aria-label="Cari lowongan"
                                    className="w-full h-10 pl-10 pr-4 rounded-xl bg-white border border-[#E5E7EB] text-sm text-[#0F1115] placeholder:text-[#5A6270] focus:outline-none focus:border-[#7C3AED] focus:ring-2 focus:ring-[#7C3AED]/15 transition-all"
                                />
                            </form>

                            {/* Feed Section Header & Upwork-style Underline Tabs */}
                            <section aria-label="Daftar lowongan untuk Anda">
                                <div className="flex items-center justify-between gap-4 border-b border-[#E5E7EB]">
                                    <div className="flex items-center gap-6 overflow-x-auto" role="tablist" aria-label="Filter tab lowongan">
                                        {(
                                            [
                                                { id: 'semua', label: 'Terbaru' },
                                                { id: 'freelance', label: 'Mode Freelance' },
                                                { id: 'karier', label: 'Mode Karier' },
                                                { id: 'tersimpan', label: `Tersimpan (${bookmarkCount})` },
                                            ] as const
                                        ).map((tab) => {
                                            const selected = activeTab === tab.id;
                                            return (
                                                <button
                                                    key={tab.id}
                                                    type="button"
                                                    role="tab"
                                                    aria-selected={selected}
                                                    onClick={() => setActiveTab(tab.id)}
                                                    className={`pb-3 text-sm whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                                                        selected
                                                            ? 'border-[#7C3AED] text-[#0F1115] font-semibold'
                                                            : 'border-transparent text-[#5A6270] font-medium hover:text-[#0F1115]'
                                                    }`}
                                                >
                                                    {tab.label}
                                                </button>
                                            );
                                        })}
                                    </div>

                                    <Link
                                        href="/lowongan"
                                        aria-label="Buka filter lengkap di direktori lowongan"
                                        title="Filter lengkap di direktori lowongan"
                                        className="mb-2 w-9 h-9 rounded-full border border-[#E5E7EB] text-[#0F1115] hover:border-[#7C3AED] hover:text-[#6D28D9] flex items-center justify-center shrink-0 transition-colors"
                                    >
                                        <span className="material-symbols-outlined text-[18px]">tune</span>
                                    </Link>
                                </div>

                                {/* Job Feed List */}
                                {filteredJobs.length === 0 ? (
                                    <div className="py-12 px-4 text-center border-b border-[#E5E7EB]">
                                        <div className="w-12 h-12 rounded-2xl bg-[#F6F6F9] text-[#5A6270] flex items-center justify-center mx-auto mb-3">
                                            <span className="material-symbols-outlined text-[24px]">work_outline</span>
                                        </div>
                                        <h2 className="text-base font-semibold text-[#0F1115]">
                                            {activeTab === 'tersimpan'
                                                ? 'Belum ada lowongan tersimpan'
                                                : searchQuery.trim()
                                                  ? 'Tidak ada lowongan yang cocok'
                                                  : 'Belum ada lowongan aktif saat ini'}
                                        </h2>
                                        <p className="mt-1 text-sm text-[#5A6270] max-w-md mx-auto">
                                            {activeTab === 'tersimpan'
                                                ? 'Klik ikon markah pada lowongan untuk menyimpannya agar mudah ditinjau kembali.'
                                                : 'Coba ubah kata kunci pencarian atau buka direktori lengkap untuk melihat semua lowongan.'}
                                        </p>
                                        <div className="mt-4 flex items-center justify-center gap-3">
                                            {(activeTab !== 'semua' || searchQuery.trim() !== '') && (
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setActiveTab('semua');
                                                        setSearchQuery('');
                                                    }}
                                                    className="px-4 py-2 rounded-full border border-[#E5E7EB] text-sm font-medium text-[#0F1115] hover:bg-[#F6F6F9] cursor-pointer"
                                                >
                                                    Reset Filter
                                                </button>
                                            )}
                                            <Link
                                                href="/lowongan"
                                                className="px-4 py-2 rounded-full bg-[#0F1115] text-white text-sm font-semibold hover:bg-[#1F242D]"
                                            >
                                                Buka Direktori Lowongan
                                            </Link>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="divide-y divide-[#E5E7EB]">
                                        {filteredJobs.map((job) => {
                                            const isViewed = viewedJobIds.includes(job.id);

                                            return (
                                                <article
                                                    key={job.id}
                                                    onClick={() => handleOpenJob(job.id)}
                                                    className={`py-5 px-4 rounded-xl transition-colors flex flex-col gap-2.5 cursor-pointer ${
                                                        isViewed
                                                            ? 'bg-[#FAFAFC] hover:bg-[#F4F4F8] border-l-2 border-[#C4B5FD] pl-3.5'
                                                            : 'hover:bg-[#FAFAFC]'
                                                    }`}
                                                >
                                                    {/* Top Meta + Visited Badge + Bookmark */}
                                                    <div className="flex items-start justify-between gap-4">
                                                        <div className="min-w-0">
                                                            <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#5A6270]">
                                                                <span>
                                                                    Diposting {job.waktu_terbit_label} · {job.lamaran_count} pelamar
                                                                </span>
                                                                {isViewed && (
                                                                    <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-[#F5F3FF] text-[#6D28D9] text-[10px] font-semibold">
                                                                        <span className="material-symbols-outlined text-[12px]">
                                                                            visibility
                                                                        </span>
                                                                        Sudah dilihat
                                                                    </span>
                                                                )}
                                                            </div>
                                                            <h2 className="mt-1.5 text-[18px] sm:text-[19px] font-semibold leading-snug">
                                                                <button
                                                                    type="button"
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        handleOpenJob(job.id);
                                                                    }}
                                                                    className={`text-left hover:text-[#6D28D9] hover:underline underline-offset-4 transition-colors cursor-pointer ${
                                                                        isViewed ? 'text-[#4B5563]' : 'text-[#0F1115]'
                                                                    }`}
                                                                >
                                                                    {job.judul}
                                                                </button>
                                                            </h2>
                                                        </div>

                                                        <button
                                                            type="button"
                                                            disabled={bookmarkBusyId === job.id}
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                handleToggleBookmark(job.id);
                                                            }}
                                                            aria-label={
                                                                job.is_bookmarked
                                                                    ? `Hapus ${job.judul} dari tersimpan`
                                                                    : `Simpan lowongan ${job.judul}`
                                                            }
                                                            aria-pressed={job.is_bookmarked}
                                                            className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-colors cursor-pointer disabled:opacity-50 ${
                                                                job.is_bookmarked
                                                                    ? 'bg-[#F5F3FF] text-[#6D28D9]'
                                                                    : 'text-[#5A6270] hover:bg-[#F3F4F6] hover:text-[#6D28D9]'
                                                            }`}
                                                        >
                                                            <span
                                                                className="material-symbols-outlined text-[19px]"
                                                                style={{
                                                                    fontVariationSettings: job.is_bookmarked ? "'FILL' 1" : "'FILL' 0",
                                                                }}
                                                            >
                                                                bookmark
                                                            </span>
                                                        </button>
                                                    </div>

                                                    {/* Quiet Specs Line */}
                                                    <p className="text-xs text-[#5A6270] flex flex-wrap items-center gap-x-1.5 gap-y-1">
                                                        <span>Mode {job.mode}</span>
                                                        <span>·</span>
                                                        <span>{formatRentangAnggaran(job.anggaran_min, job.anggaran_maks)}</span>
                                                        {job.tenggat && (
                                                            <>
                                                                <span>·</span>
                                                                <span>Tenggat {job.tenggat}</span>
                                                            </>
                                                        )}
                                                    </p>

                                                    {/* Description Snippet */}
                                                    <p
                                                        className={`text-[13.5px] line-clamp-3 leading-relaxed pt-0.5 ${
                                                            isViewed ? 'text-[#5A6270]' : 'text-[#1F2937]'
                                                        }`}
                                                    >
                                                        {job.deskripsi}
                                                    </p>

                                                    {/* Soft Category Pills */}
                                                    <div className="flex flex-wrap items-center gap-2 pt-1">
                                                        <span className="px-2.5 py-1 rounded-full bg-[#F3F4F6] text-[#374151] text-[11px] font-medium">
                                                            {job.kategori_nama}
                                                        </span>
                                                        <span className="px-2.5 py-1 rounded-full bg-[#F3F4F6] text-[#5A6270] text-[11px] font-medium">
                                                            {job.mode}
                                                        </span>
                                                    </div>

                                                    {/* Quiet Trust & Location Footer (No Competing Bold CTAs) */}
                                                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-1.5 text-xs text-[#5A6270]">
                                                        {job.klien_profile_id ? (
                                                            <Link
                                                                href={`/profil/klien/${job.klien_profile_id}`}
                                                                onClick={(e) => e.stopPropagation()}
                                                                className="inline-flex items-center gap-1 font-medium text-[#374151] hover:text-[#6D28D9] hover:underline underline-offset-2 transition-colors"
                                                            >
                                                                <span className="material-symbols-outlined text-[14px] text-[#7C3AED]">
                                                                    business
                                                                </span>
                                                                {job.klien_nama}
                                                            </Link>
                                                        ) : (
                                                            <span className="inline-flex items-center gap-1">
                                                                <span className="material-symbols-outlined text-[14px] text-[#7C3AED]">
                                                                    business
                                                                </span>
                                                                {job.klien_nama}
                                                            </span>
                                                        )}

                                                        {job.klien_rating_avg !== null && job.klien_rating_avg !== undefined ? (
                                                            <span className="inline-flex items-center gap-1 tabular-nums">
                                                                <span className="material-symbols-outlined text-[14px] text-amber-500">
                                                                    star
                                                                </span>
                                                                <span className="font-medium text-[#374151]">
                                                                    {job.klien_rating_avg.toFixed(1)}
                                                                </span>
                                                                <span>({job.klien_rating_count ?? 0})</span>
                                                            </span>
                                                        ) : (
                                                            <span>Klien baru</span>
                                                        )}

                                                        {(job.klien_total_nilai_proyek ?? 0) > 0 && (
                                                            <span className="tabular-nums">
                                                                {formatRupiahRingkas(job.klien_total_nilai_proyek ?? 0)} proyek
                                                            </span>
                                                        )}

                                                        <span className="inline-flex items-center gap-1">
                                                            <span className="material-symbols-outlined text-[14px]">
                                                                location_on
                                                            </span>
                                                            <span className="max-w-[200px] truncate">
                                                                {job.klien_alamat?.trim() || 'Indonesia'}
                                                            </span>
                                                        </span>
                                                    </div>
                                                </article>
                                            );
                                        })}
                                    </div>
                                )}

                                {lowonganFeed.length > 0 && (
                                    <div className="pt-5 flex justify-center">
                                        <Link
                                            href="/lowongan"
                                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#E5E7EB] text-sm font-semibold text-[#0F1115] hover:border-[#0F1115] transition-colors"
                                        >
                                            <span>Lihat Semua Lowongan di Direktori</span>
                                            <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                                        </Link>
                                    </div>
                                )}
                            </section>
                        </main>

                        {/* Right Contextual Rail (Airy & Borderless like Upwork) */}
                        <aside className="w-full lg:w-[288px] shrink-0 flex flex-col gap-4">
                            {/* Card 1: Profile Summary & Completeness */}
                            <section className="rounded-2xl bg-[#F9F9FB] p-5 flex flex-col gap-4">
                                <div className="flex items-center gap-3">
                                    {renderAvatar('w-11 h-11', 'text-sm')}
                                    <div className="min-w-0 flex-1">
                                        <Link
                                            href="/profil/freelancer/edit"
                                            className="text-sm font-bold text-[#0F1115] hover:text-[#6D28D9] underline underline-offset-4 truncate block"
                                        >
                                            {userName}
                                        </Link>
                                        <p className="text-xs text-[#5A6270] truncate mt-0.5">
                                            {summary?.bio?.trim() || `Freelancer · ${tingkatPengalaman}`}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex flex-col gap-1.5">
                                    <div className="flex items-center justify-between text-xs">
                                        <Link
                                            href="/profil/freelancer/edit"
                                            className="font-medium text-[#0F1115] hover:text-[#6D28D9] underline underline-offset-4"
                                        >
                                            Kelengkapan profil
                                        </Link>
                                        <span className="font-semibold text-[#0F1115] tabular-nums">{kelengkapanProfil}%</span>
                                    </div>
                                    <div className="w-full h-1.5 rounded-full bg-[#E5E7EB] overflow-hidden">
                                        <div
                                            className="h-full rounded-full bg-[#7C3AED] transition-all duration-300"
                                            style={{ width: `${Math.min(100, Math.max(0, kelengkapanProfil))}%` }}
                                        />
                                    </div>
                                </div>

                                <div className="flex items-center justify-between text-[11px] text-[#5A6270] pt-1 border-t border-[#E5E7EB]/70">
                                    <Link href="/profil/freelancer/pendidikan-pengalaman" className="hover:text-[#6D28D9]">
                                        {pendidikanCount} Pend. · {pengalamanCount} Peng.
                                    </Link>
                                    <Link href="/profil/freelancer/portofolio" className="font-medium text-[#0F1115] hover:text-[#6D28D9]">
                                        {portofolioCount} Portofolio
                                    </Link>
                                </div>
                            </section>

                            {/* Card 2: Identity Verification */}
                            <section className="rounded-2xl bg-[#F9F9FB] p-5 flex flex-col gap-2.5">
                                <div className="flex items-center gap-2">
                                    <span className="material-symbols-outlined text-[18px] text-[#0F1115]">badge</span>
                                    <h2 className="text-[13px] font-bold text-[#0F1115]">Verifikasi Identitas</h2>
                                </div>

                                <span
                                    className={`self-start text-[11px] font-semibold px-2.5 py-0.5 rounded-full whitespace-nowrap ${
                                        isTerverifikasi
                                            ? 'bg-emerald-100 text-emerald-800'
                                            : isMenungguVerifikasi
                                              ? 'bg-amber-100 text-amber-800'
                                              : 'bg-white text-[#5A6270] border border-[#E5E7EB]'
                                    }`}
                                >
                                    {statusVerifikasi}
                                </span>

                                <p className="text-xs text-[#5A6270] leading-relaxed">
                                    {isTerverifikasi
                                        ? 'Lencana terverifikasi aktif di profil Anda.'
                                        : 'Tingkatkan kepercayaan klien UMKM melalui verifikasi dokumen.'}
                                </p>

                                <Link
                                    href="/verifikasi"
                                    className="text-xs font-semibold text-[#6D28D9] hover:text-[#5B21B6] underline underline-offset-4 self-start"
                                >
                                    {isTerverifikasi ? 'Lihat detail' : 'Ajukan verifikasi'}
                                </Link>
                            </section>

                            {/* Card 3: Quota & Activity Summary */}
                            <section className="rounded-2xl bg-[#F9F9FB] p-5 flex flex-col gap-3">
                                <h2 className="text-xs font-bold text-[#0F1115]">Kuota &amp; Aktivitas</h2>

                                <div className="flex flex-col gap-2 text-xs">
                                    <div className="flex items-center justify-between">
                                        <span className="text-[#5A6270]">Tingkat</span>
                                        <span className="font-semibold text-[#0F1115]">{tingkatPengalaman}</span>
                                    </div>

                                    <div className="flex items-center justify-between">
                                        <span className="text-[#5A6270]">Kuota Hari Ini</span>
                                        <span className="font-semibold text-[#0F1115] tabular-nums">
                                            {kuota && kuota.batas !== null && kuota.tersisa !== null
                                                ? `${kuota.tersisa} / ${kuota.batas}`
                                                : 'Menunggu'}
                                        </span>
                                    </div>

                                    <div className="h-px bg-[#E5E7EB]/70 my-0.5" />

                                    <Link
                                        href="/lamaran"
                                        className="flex items-center justify-between py-0.5 hover:text-[#6D28D9] transition-colors"
                                    >
                                        <span className="text-[#5A6270]">Lamaran Saya</span>
                                        <span className="font-semibold text-[#0F1115] tabular-nums flex items-center gap-0.5">
                                            {lamaranCount}
                                            <span className="material-symbols-outlined text-[15px] text-[#5A6270]">
                                                chevron_right
                                            </span>
                                        </span>
                                    </Link>

                                    <Link
                                        href="/proyek"
                                        className="flex items-center justify-between py-0.5 hover:text-[#6D28D9] transition-colors"
                                    >
                                        <span className="text-[#5A6270]">Proyek Berjalan</span>
                                        <span className="font-semibold text-[#0F1115] tabular-nums flex items-center gap-0.5">
                                            {proyekAktifCount}
                                            <span className="material-symbols-outlined text-[15px] text-[#5A6270]">
                                                chevron_right
                                            </span>
                                        </span>
                                    </Link>
                                </div>
                            </section>

                            {/* Card 4: Statistik Saya (My Stats) */}
                            <section className="rounded-2xl bg-[#F9F9FB] p-5 flex flex-col gap-3">
                                <div className="flex items-center justify-between">
                                    <h2 className="text-xs font-bold text-[#0F1115]">Statistik Saya</h2>
                                    <span className="text-[11px] font-medium text-[#5A6270]">Ringkasan</span>
                                </div>

                                <div className="grid grid-cols-2 gap-2.5">
                                    <div className="rounded-xl bg-white border border-[#E5E7EB]/80 p-3">
                                        <p className="text-[11px] text-[#5A6270]">Rating</p>
                                        <p className="mt-1 flex items-center gap-1 text-sm font-bold text-[#0F1115] tabular-nums">
                                            <span className="material-symbols-outlined text-[15px] text-amber-500">
                                                star
                                            </span>
                                            {summary?.my_stats?.rating_avg !== null &&
                                            summary?.my_stats?.rating_avg !== undefined
                                                ? summary.my_stats.rating_avg.toFixed(1)
                                                : '-'}
                                        </p>
                                        <p className="mt-0.5 text-[10px] text-[#5A6270] tabular-nums">
                                            {summary?.my_stats?.rating_count ?? 0} ulasan
                                        </p>
                                    </div>

                                    <div className="rounded-xl bg-white border border-[#E5E7EB]/80 p-3">
                                        <p className="text-[11px] text-[#5A6270]">Rasio Diterima</p>
                                        <p className="mt-1 text-sm font-bold text-[#0F1115] tabular-nums">
                                            {summary?.my_stats?.rasio_diterima ?? 0}%
                                        </p>
                                        <p className="mt-0.5 text-[10px] text-[#5A6270] tabular-nums">
                                            {summary?.my_stats?.lamaran_diterima_count ?? 0} dari {lamaranCount}
                                        </p>
                                    </div>

                                    <div className="rounded-xl bg-white border border-[#E5E7EB]/80 p-3">
                                        <p className="text-[11px] text-[#5A6270]">Proyek Selesai</p>
                                        <p className="mt-1 text-sm font-bold text-[#0F1115] tabular-nums">
                                            {summary?.my_stats?.proyek_selesai_count ?? 0}
                                        </p>
                                        <p className="mt-0.5 text-[10px] text-[#5A6270]">Kolaborasi tuntas</p>
                                    </div>

                                    <div className="rounded-xl bg-white border border-[#E5E7EB]/80 p-3">
                                        <p className="text-[11px] text-[#5A6270]">Nilai Selesai</p>
                                        <p className="mt-1 text-sm font-bold text-[#0F1115] tabular-nums truncate">
                                            {(summary?.my_stats?.total_nilai_proyek_selesai ?? 0) > 0
                                                ? formatRupiahRingkas(
                                                      summary?.my_stats?.total_nilai_proyek_selesai ?? 0,
                                                  )
                                                : 'Rp 0'}
                                        </p>
                                        <p className="mt-0.5 text-[10px] text-[#5A6270]">Total proyek</p>
                                    </div>
                                </div>
                            </section>
                        </aside>
                    </div>
                </div>

                {/* Slide-Over Job Detail Drawer (Upwork Pattern + Closewise Spine) */}
                {selectedJob && (
                    <div
                        className="fixed inset-0 z-50 flex justify-end"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="job-drawer-title"
                    >
                        <div
                            className="fixed inset-0 bg-[#0F1115]/40 backdrop-blur-[1px]"
                            onClick={() => setSelectedJobId(null)}
                            aria-hidden="true"
                        />

                        <div className="relative z-10 w-full max-w-[920px] bg-white h-full overflow-y-auto shadow-2xl flex flex-col">
                            {/* Sticky Top Drawer Bar */}
                            <div className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-[#E5E7EB] px-5 sm:px-7 py-3.5 flex items-center justify-between gap-4">
                                <button
                                    type="button"
                                    onClick={() => setSelectedJobId(null)}
                                    aria-label="Tutup rincian lowongan"
                                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0F1115] hover:text-[#6D28D9] transition-colors cursor-pointer"
                                >
                                    <span className="material-symbols-outlined text-[20px]">arrow_back</span>
                                    <span className="hidden sm:inline">Kembali</span>
                                </button>

                                <Link
                                    href={`/lowongan/${selectedJob.id}`}
                                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6D28D9] hover:text-[#5B21B6]"
                                >
                                    <span>Buka di halaman penuh</span>
                                    <span className="material-symbols-outlined text-[16px]">open_in_new</span>
                                </Link>
                            </div>

                            {/* Drawer 2-Column Content */}
                            <div className="grid grid-cols-1 md:grid-cols-12 flex-1">
                                {/* Left Main Detail Column */}
                                <div className="md:col-span-8 md:border-r border-[#E5E7EB] divide-y divide-[#E5E7EB]">
                                    {/* Title & Meta */}
                                    <div className="p-6 sm:p-7 flex flex-col gap-3">
                                        <h2 id="job-drawer-title" className="text-xl sm:text-2xl font-bold text-[#0F1115] leading-snug">
                                            {selectedJob.judul}
                                        </h2>
                                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#5A6270]">
                                            <span>Diposting {selectedJob.waktu_terbit_label}</span>
                                            <span className="inline-flex items-center gap-1">
                                                <span className="material-symbols-outlined text-[15px]">location_on</span>
                                                {selectedJob.klien_alamat?.trim() || 'Indonesia'}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Full Description */}
                                    <div className="p-6 sm:p-7 flex flex-col gap-3">
                                        <h3 className="text-xs font-bold uppercase tracking-wider text-[#5A6270]">
                                            Ringkasan Pekerjaan
                                        </h3>
                                        <p className="text-sm text-[#1F2937] leading-relaxed whitespace-pre-line">
                                            {selectedJob.deskripsi}
                                        </p>
                                    </div>

                                    {/* Key Specs Row */}
                                    <div className="p-6 sm:p-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
                                        <div className="flex items-start gap-2.5">
                                            <span className="material-symbols-outlined text-[19px] text-[#7C3AED] mt-0.5">
                                                payments
                                            </span>
                                            <div>
                                                <p className="text-sm font-semibold text-[#0F1115]">
                                                    {formatRentangAnggaran(selectedJob.anggaran_min, selectedJob.anggaran_maks)}
                                                </p>
                                                <p className="text-xs text-[#5A6270]">Estimasi Anggaran</p>
                                            </div>
                                        </div>
                                        <div className="flex items-start gap-2.5">
                                            <span className="material-symbols-outlined text-[19px] text-[#7C3AED] mt-0.5">
                                                work_outline
                                            </span>
                                            <div>
                                                <p className="text-sm font-semibold text-[#0F1115]">Mode {selectedJob.mode}</p>
                                                <p className="text-xs text-[#5A6270]">Skema Kerja</p>
                                            </div>
                                        </div>
                                        <div className="flex items-start gap-2.5">
                                            <span className="material-symbols-outlined text-[19px] text-[#7C3AED] mt-0.5">
                                                event
                                            </span>
                                            <div>
                                                <p className="text-sm font-semibold text-[#0F1115]">
                                                    {selectedJob.tenggat || 'Fleksibel'}
                                                </p>
                                                <p className="text-xs text-[#5A6270]">Batas Lamaran</p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Category & Skills */}
                                    <div className="p-6 sm:p-7 flex flex-col gap-3">
                                        <h3 className="text-sm font-bold text-[#0F1115]">Kategori &amp; Bidang</h3>
                                        <div className="flex flex-wrap gap-2">
                                            <span className="px-3 py-1 rounded-full bg-[#F6F6F9] text-[#0F1115] text-xs font-medium">
                                                {selectedJob.kategori_nama}
                                            </span>
                                            <span className="px-3 py-1 rounded-full bg-[#F6F6F9] text-[#5A6270] text-xs font-medium">
                                                Mode {selectedJob.mode}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Activity on this job */}
                                    <div className="p-6 sm:p-7 flex flex-col gap-3">
                                        <h3 className="text-sm font-bold text-[#0F1115]">Aktivitas Lowongan Ini</h3>
                                        <div className="flex flex-col gap-2 text-xs">
                                            <div className="flex items-center justify-between max-w-xs">
                                                <span className="text-[#5A6270]">Total pelamar</span>
                                                <span className="font-semibold text-[#0F1115] tabular-nums">
                                                    {selectedJob.lamaran_count}
                                                </span>
                                            </div>
                                            <div className="flex items-center justify-between max-w-xs">
                                                <span className="text-[#5A6270]">Sedang ditinjau klien</span>
                                                <span className="font-semibold text-[#0F1115] tabular-nums">
                                                    {selectedJob.lamaran_under_review_count ?? 0}
                                                </span>
                                            </div>
                                            <div className="flex items-center justify-between max-w-xs">
                                                <span className="text-[#5A6270]">Pelamar diterima</span>
                                                <span className="font-semibold text-[#0F1115] tabular-nums">
                                                    {selectedJob.lamaran_accepted_count ?? 0}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Client Recent History (Reviews) */}
                                    <div className="p-6 sm:p-7 flex flex-col gap-3.5">
                                        <h3 className="text-sm font-bold text-[#0F1115]">
                                            Riwayat Ulasan Klien ({selectedJob.klien_rating_count ?? 0})
                                        </h3>

                                        {(selectedJob.klien_ulasan_terbaru?.length ?? 0) === 0 ? (
                                            <p className="text-xs text-[#5A6270]">
                                                Klien ini belum memiliki riwayat ulasan proyek selesai di JobMate.
                                            </p>
                                        ) : (
                                            <div className="flex flex-col gap-3">
                                                {selectedJob.klien_ulasan_terbaru?.map((ulasan) => (
                                                    <div
                                                        key={ulasan.id}
                                                        className="rounded-xl bg-[#F6F6F9] p-4 flex flex-col gap-1.5"
                                                    >
                                                        <div className="flex items-center justify-between gap-2 text-xs">
                                                            <span className="inline-flex items-center gap-1 font-semibold text-[#0F1115]">
                                                                <span className="material-symbols-outlined text-[15px] text-amber-500">
                                                                    star
                                                                </span>
                                                                {ulasan.rating}.0 · {ulasan.pemberi_nama}
                                                            </span>
                                                            <span className="text-[#5A6270]">{ulasan.tanggal}</span>
                                                        </div>
                                                        <p className="text-xs text-[#374151] leading-relaxed">
                                                            {ulasan.komentar}
                                                        </p>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Right Action & Client Info Column */}
                                <div className="md:col-span-4 p-6 flex flex-col gap-6 bg-[#FAFAFC]">
                                    {/* Action Buttons + Daily Quota */}
                                    <div className="flex flex-col gap-2.5">
                                        <Link
                                            href={`/lamaran/create?lowongan_id=${selectedJob.id}`}
                                            className="w-full h-10 rounded-full bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-sm font-semibold flex items-center justify-center transition-colors"
                                        >
                                            Lamar Lowongan
                                        </Link>

                                        <button
                                            type="button"
                                            disabled={bookmarkBusyId === selectedJob.id}
                                            onClick={() => handleToggleBookmark(selectedJob.id)}
                                            className={`w-full h-10 rounded-full border text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50 ${
                                                selectedJob.is_bookmarked
                                                    ? 'border-[#7C3AED] bg-[#F5F3FF] text-[#6D28D9]'
                                                    : 'border-[#0F1115] bg-white text-[#0F1115] hover:bg-[#F6F6F9]'
                                            }`}
                                        >
                                            <span
                                                className="material-symbols-outlined text-[18px]"
                                                style={{
                                                    fontVariationSettings: selectedJob.is_bookmarked ? "'FILL' 1" : "'FILL' 0",
                                                }}
                                            >
                                                bookmark
                                            </span>
                                            <span>{selectedJob.is_bookmarked ? 'Tersimpan' : 'Simpan Lowongan'}</span>
                                        </button>

                                        <div className="mt-1 rounded-xl bg-white border border-[#E5E7EB] p-3 text-xs text-[#5A6270] flex flex-col gap-1">
                                            <div className="flex items-center justify-between">
                                                <span>Kuota lamaran hari ini</span>
                                                <span className="font-semibold text-[#0F1115] tabular-nums">
                                                    {kuota && kuota.batas !== null && kuota.tersisa !== null
                                                        ? `${kuota.tersisa} / ${kuota.batas}`
                                                        : 'Belum ditetapkan'}
                                                </span>
                                            </div>
                                            <span className="text-[11px]">
                                                Tingkat {tingkatPengalaman} · 1 kuota per lamaran
                                            </span>
                                        </div>
                                    </div>

                                    <div className="h-px bg-[#E5E7EB]" />

                                    {/* About the Client */}
                                    <div className="flex flex-col gap-3.5">
                                        <h3 className="text-sm font-bold text-[#0F1115]">Tentang Klien</h3>

                                        <div className="flex flex-col gap-1">
                                            {selectedJob.klien_profile_id ? (
                                                <Link
                                                    href={`/profil/klien/${selectedJob.klien_profile_id}`}
                                                    className="inline-flex items-center gap-1 text-sm font-semibold text-[#0F1115] hover:text-[#6D28D9] hover:underline underline-offset-2 self-start transition-colors"
                                                >
                                                    <span>{selectedJob.klien_nama}</span>
                                                    <span className="material-symbols-outlined text-[15px]">
                                                        open_in_new
                                                    </span>
                                                </Link>
                                            ) : (
                                                <p className="text-sm font-semibold text-[#0F1115]">
                                                    {selectedJob.klien_nama}
                                                </p>
                                            )}
                                            <p className="text-xs text-[#5A6270]">{selectedJob.klien_jenis}</p>
                                        </div>

                                        {selectedJob.klien_rating_avg !== null && selectedJob.klien_rating_avg !== undefined ? (
                                            <div className="flex items-center gap-1.5 text-xs">
                                                <span className="material-symbols-outlined text-[16px] text-amber-500">star</span>
                                                <span className="font-bold text-[#0F1115] tabular-nums">
                                                    {selectedJob.klien_rating_avg.toFixed(1)}
                                                </span>
                                                <span className="text-[#5A6270]">
                                                    dari {selectedJob.klien_rating_count ?? 0} ulasan
                                                </span>
                                            </div>
                                        ) : (
                                            <p className="text-xs text-[#5A6270]">Belum ada ulasan proyek</p>
                                        )}

                                        <div className="flex flex-col gap-2.5 text-xs text-[#0F1115]">
                                            <div>
                                                <p className="font-semibold">
                                                    {selectedJob.klien_alamat?.trim() || 'Indonesia'}
                                                </p>
                                                <p className="text-[#5A6270]">Lokasi organisasi</p>
                                            </div>

                                            <div>
                                                <p className="font-semibold tabular-nums">
                                                    {selectedJob.klien_lowongan_count ?? 1} lowongan diposting
                                                </p>
                                                <p className="text-[#5A6270] tabular-nums">
                                                    {selectedJob.klien_lowongan_aktif_count ?? 1} lowongan sedang aktif
                                                </p>
                                            </div>

                                            <div>
                                                <p className="font-semibold tabular-nums">
                                                    {selectedJob.klien_proyek_selesai_count ?? 0} proyek selesai
                                                </p>
                                                <p className="text-[#5A6270] tabular-nums">
                                                    Total nilai proyek:{' '}
                                                    {formatRupiahRingkas(selectedJob.klien_total_nilai_proyek ?? 0)}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
        </div>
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
