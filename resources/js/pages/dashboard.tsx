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

interface AdminAntreanItem {
    id: number;
    nama: string;
    tingkat: string;
    jalur: string;
    dokumen_count: number;
    waktu_masuk: string;
}

interface AdminSummary {
    total_users: number;
    total_freelancer: number;
    total_klien: number;
    pendaftar_30_hari_count?: number;
    verifikasi_pending_count?: number;
    verifikasi_akademik_count?: number;
    verifikasi_profesional_count?: number;
    verifikasi_hari_ini_count?: number;
    antrean_verifikasi?: AdminAntreanItem[];
    proyek_berjalan_count?: number;
    escrow_perputaran_total?: number;
    kendala_terbuka_count?: number;
    kendala_terbaru?: {
        id: number;
        kategori: string;
        deskripsi: string;
        status: string;
    } | null;
    retensi_dokumen_hari?: number | null;
    batas_setoran_escrow_jam?: number | null;
    audit_terakhir?: {
        aksi: string;
        aktor: string;
        waktu: string;
    } | null;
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
        <div className={`flex min-h-screen flex-col font-sans text-[#0F1115] antialiased ${role === 'Admin' ? 'bg-[#FAFAFC]' : 'bg-white'}`}>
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

            {role === 'Klien' && <KlienDashboard userName={userName} klienSummary={klienSummary} />}

            {role === 'Admin' && <AdminDashboardView adminSummary={adminSummary} pengumuman={pengumuman} userName={userName} />}

            {/* Action Toast Notification */}
            {toastMessage && (
                <div className="fixed right-6 bottom-6 z-50 transition-all duration-300">
                    <div className="flex items-center gap-3 rounded-full border border-white/10 bg-[#0F1115] px-5 py-3.5 text-white shadow-2xl">
                        <span className="material-symbols-outlined text-[20px] text-[#A78BFA]">check_circle</span>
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
        () => (selectedJobId !== null ? (lowonganFeed.find((j) => j.id === selectedJobId) ?? null) : null),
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
    const isTerverifikasi = statusVerifikasi.toLowerCase().includes('terverifikasi') && !statusVerifikasi.toLowerCase().includes('belum');
    const isMenungguVerifikasi = statusVerifikasi.toLowerCase().includes('menunggu') || statusVerifikasi.toLowerCase().includes('proses');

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
                className={`${sizeClass} shrink-0 rounded-full border border-[#E5E7EB] object-cover`}
            />
        ) : (
            <div className={`${sizeClass} rounded-full bg-[#7C3AED] font-bold text-white ${textClass} flex shrink-0 items-center justify-center`}>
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
            <div className="mx-auto max-w-[1280px] px-5 pt-10 pb-16 sm:px-8 sm:pt-12 lg:pr-12 lg:pl-16">
                <div className="flex flex-col items-start gap-8 lg:flex-row lg:gap-10">
                    {/* Main Center Feed */}
                    <main className="flex w-full min-w-0 flex-1 flex-col gap-5">
                        {/* Dark Highlight Banner (Closewise #0F1115 + #7C3AED) */}
                        {!bannerDismissed && (
                            <section className="relative overflow-hidden rounded-2xl bg-[#0F1115] p-5 text-white sm:p-6">
                                <div className="pointer-events-none absolute -top-20 -right-16 h-56 w-56 rounded-full bg-[#7C3AED]/25 blur-3xl" />

                                <button
                                    type="button"
                                    onClick={() => setBannerDismissed(true)}
                                    aria-label="Tutup banner"
                                    className="absolute top-3.5 right-3.5 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-white/70 transition-colors hover:bg-white/10 hover:text-white"
                                >
                                    <span className="material-symbols-outlined text-[17px]">close</span>
                                </button>

                                {currentAnnouncement ? (
                                    <div className="relative z-10 flex flex-col gap-3 pr-8">
                                        <div className="flex flex-wrap items-center gap-2 text-[11px]">
                                            <span className="rounded-full bg-[#7C3AED] px-2.5 py-0.5 font-semibold text-white">
                                                {currentAnnouncement.target === 'Semua' ? 'Pengumuman Resmi' : `Khusus ${currentAnnouncement.target}`}
                                            </span>
                                            <span className="text-white/65">
                                                {currentAnnouncement.tanggal_mulai} s.d. {currentAnnouncement.tanggal_selesai}
                                            </span>
                                        </div>
                                        <div>
                                            <h1 className="text-lg leading-snug font-bold tracking-tight sm:text-xl">{currentAnnouncement.judul}</h1>
                                            <p className="mt-1 line-clamp-2 max-w-2xl text-xs leading-relaxed text-white/75 sm:text-sm">
                                                {currentAnnouncement.isi}
                                            </p>
                                        </div>
                                        <div className="flex flex-wrap items-center justify-between gap-3 pt-0.5">
                                            <Link
                                                href="/lowongan"
                                                className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#0F1115] transition-colors hover:bg-[#F6F6F9]"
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
                                                            className={`h-1.5 cursor-pointer rounded-full transition-all ${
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
                                    <div className="relative z-10 flex max-w-xl flex-col items-start gap-3.5 pr-8">
                                        <div className="flex flex-col gap-1.5">
                                            <p className="text-[11px] font-semibold tracking-wider text-[#C4B5FD] uppercase">
                                                Halo, {userName.split(' ')[0]}
                                            </p>
                                            <h1 className="text-lg leading-snug font-bold tracking-tight sm:text-[21px]">
                                                {kelengkapanProfil < 100
                                                    ? `Profil Anda ${kelengkapanProfil}% lengkap. Lengkapi agar lebih mudah dipilih klien.`
                                                    : 'Temukan proyek UMKM dan peluang karier yang cocok dengan keahlian Anda.'}
                                            </h1>
                                        </div>
                                        <Link
                                            href={kelengkapanProfil < 100 ? '/profil/freelancer/edit' : '/lowongan'}
                                            className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#0F1115] transition-colors hover:bg-[#F6F6F9]"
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
                            <span className="material-symbols-outlined pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[19px] text-[#5A6270]">
                                search
                            </span>
                            <input
                                type="search"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Cari lowongan berdasarkan judul, kategori, atau klien..."
                                aria-label="Cari lowongan"
                                className="h-10 w-full rounded-xl border border-[#E5E7EB] bg-white pr-4 pl-10 text-sm text-[#0F1115] transition-all placeholder:text-[#5A6270] focus:border-[#7C3AED] focus:ring-2 focus:ring-[#7C3AED]/15 focus:outline-none"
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
                                                className={`cursor-pointer border-b-2 pb-3 text-sm whitespace-nowrap transition-colors ${
                                                    selected
                                                        ? 'border-[#7C3AED] font-semibold text-[#0F1115]'
                                                        : 'border-transparent font-medium text-[#5A6270] hover:text-[#0F1115]'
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
                                    className="mb-2 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#E5E7EB] text-[#0F1115] transition-colors hover:border-[#7C3AED] hover:text-[#6D28D9]"
                                >
                                    <span className="material-symbols-outlined text-[18px]">tune</span>
                                </Link>
                            </div>

                            {/* Job Feed List */}
                            {filteredJobs.length === 0 ? (
                                <div className="border-b border-[#E5E7EB] px-4 py-12 text-center">
                                    <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F6F6F9] text-[#5A6270]">
                                        <span className="material-symbols-outlined text-[24px]">work_outline</span>
                                    </div>
                                    <h2 className="text-base font-semibold text-[#0F1115]">
                                        {activeTab === 'tersimpan'
                                            ? 'Belum ada lowongan tersimpan'
                                            : searchQuery.trim()
                                              ? 'Tidak ada lowongan yang cocok'
                                              : 'Belum ada lowongan aktif saat ini'}
                                    </h2>
                                    <p className="mx-auto mt-1 max-w-md text-sm text-[#5A6270]">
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
                                                className="cursor-pointer rounded-full border border-[#E5E7EB] px-4 py-2 text-sm font-medium text-[#0F1115] hover:bg-[#F6F6F9]"
                                            >
                                                Reset Filter
                                            </button>
                                        )}
                                        <Link
                                            href="/lowongan"
                                            className="rounded-full bg-[#0F1115] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1F242D]"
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
                                                className={`flex cursor-pointer flex-col gap-2.5 rounded-xl px-4 py-5 transition-colors ${
                                                    isViewed
                                                        ? 'border-l-2 border-[#C4B5FD] bg-[#FAFAFC] pl-3.5 hover:bg-[#F4F4F8]'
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
                                                                <span className="inline-flex items-center gap-0.5 rounded-full bg-[#F5F3FF] px-2 py-0.5 text-[10px] font-semibold text-[#6D28D9]">
                                                                    <span className="material-symbols-outlined text-[12px]">visibility</span>
                                                                    Sudah dilihat
                                                                </span>
                                                            )}
                                                        </div>
                                                        <h2 className="mt-1.5 text-[18px] leading-snug font-semibold sm:text-[19px]">
                                                            <button
                                                                type="button"
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    handleOpenJob(job.id);
                                                                }}
                                                                className={`cursor-pointer text-left underline-offset-4 transition-colors hover:text-[#6D28D9] hover:underline ${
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
                                                            job.is_bookmarked ? `Hapus ${job.judul} dari tersimpan` : `Simpan lowongan ${job.judul}`
                                                        }
                                                        aria-pressed={job.is_bookmarked}
                                                        className={`flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors disabled:opacity-50 ${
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
                                                <p className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-[#5A6270]">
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
                                                    className={`line-clamp-3 pt-0.5 text-[13.5px] leading-relaxed ${
                                                        isViewed ? 'text-[#5A6270]' : 'text-[#1F2937]'
                                                    }`}
                                                >
                                                    {job.deskripsi}
                                                </p>

                                                {/* Soft Category Pills */}
                                                <div className="flex flex-wrap items-center gap-2 pt-1">
                                                    <span className="rounded-full bg-[#F3F4F6] px-2.5 py-1 text-[11px] font-medium text-[#374151]">
                                                        {job.kategori_nama}
                                                    </span>
                                                    <span className="rounded-full bg-[#F3F4F6] px-2.5 py-1 text-[11px] font-medium text-[#5A6270]">
                                                        {job.mode}
                                                    </span>
                                                </div>

                                                {/* Quiet Trust & Location Footer (No Competing Bold CTAs) */}
                                                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-1.5 text-xs text-[#5A6270]">
                                                    {job.klien_profile_id ? (
                                                        <Link
                                                            href={`/profil/klien/${job.klien_profile_id}`}
                                                            onClick={(e) => e.stopPropagation()}
                                                            className="inline-flex items-center gap-1 font-medium text-[#374151] underline-offset-2 transition-colors hover:text-[#6D28D9] hover:underline"
                                                        >
                                                            <span className="material-symbols-outlined text-[14px] text-[#7C3AED]">business</span>
                                                            {job.klien_nama}
                                                        </Link>
                                                    ) : (
                                                        <span className="inline-flex items-center gap-1">
                                                            <span className="material-symbols-outlined text-[14px] text-[#7C3AED]">business</span>
                                                            {job.klien_nama}
                                                        </span>
                                                    )}

                                                    {job.klien_rating_avg !== null && job.klien_rating_avg !== undefined ? (
                                                        <span className="inline-flex items-center gap-1 tabular-nums">
                                                            <span className="material-symbols-outlined text-[14px] text-amber-500">star</span>
                                                            <span className="font-medium text-[#374151]">{job.klien_rating_avg.toFixed(1)}</span>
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
                                                        <span className="material-symbols-outlined text-[14px]">location_on</span>
                                                        <span className="max-w-[200px] truncate">{job.klien_alamat?.trim() || 'Indonesia'}</span>
                                                    </span>
                                                </div>
                                            </article>
                                        );
                                    })}
                                </div>
                            )}

                            {lowonganFeed.length > 0 && (
                                <div className="flex justify-center pt-5">
                                    <Link
                                        href="/lowongan"
                                        className="inline-flex items-center gap-2 rounded-full border border-[#E5E7EB] px-5 py-2.5 text-sm font-semibold text-[#0F1115] transition-colors hover:border-[#0F1115]"
                                    >
                                        <span>Lihat Semua Lowongan di Direktori</span>
                                        <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                                    </Link>
                                </div>
                            )}
                        </section>
                    </main>

                    {/* Right Contextual Rail (Airy & Borderless like Upwork) */}
                    <aside className="flex w-full shrink-0 flex-col gap-4 lg:w-[288px]">
                        {/* Card 1: Profile Summary & Completeness */}
                        <section className="flex flex-col gap-4 rounded-2xl bg-[#F9F9FB] p-5">
                            <div className="flex items-center gap-3">
                                {renderAvatar('w-11 h-11', 'text-sm')}
                                <div className="min-w-0 flex-1">
                                    <Link
                                        href="/profil/freelancer/edit"
                                        className="block truncate text-sm font-bold text-[#0F1115] underline underline-offset-4 hover:text-[#6D28D9]"
                                    >
                                        {userName}
                                    </Link>
                                    <p className="mt-0.5 truncate text-xs text-[#5A6270]">
                                        {summary?.bio?.trim() || `Freelancer · ${tingkatPengalaman}`}
                                    </p>
                                </div>
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <div className="flex items-center justify-between text-xs">
                                    <Link
                                        href="/profil/freelancer/edit"
                                        className="font-medium text-[#0F1115] underline underline-offset-4 hover:text-[#6D28D9]"
                                    >
                                        Kelengkapan profil
                                    </Link>
                                    <span className="font-semibold text-[#0F1115] tabular-nums">{kelengkapanProfil}%</span>
                                </div>
                                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E5E7EB]">
                                    <div
                                        className="h-full rounded-full bg-[#7C3AED] transition-all duration-300"
                                        style={{ width: `${Math.min(100, Math.max(0, kelengkapanProfil))}%` }}
                                    />
                                </div>
                            </div>

                            <div className="flex items-center justify-between border-t border-[#E5E7EB]/70 pt-1 text-[11px] text-[#5A6270]">
                                <Link href="/profil/freelancer/pendidikan-pengalaman" className="hover:text-[#6D28D9]">
                                    {pendidikanCount} Pend. · {pengalamanCount} Peng.
                                </Link>
                                <Link href="/profil/freelancer/portofolio" className="font-medium text-[#0F1115] hover:text-[#6D28D9]">
                                    {portofolioCount} Portofolio
                                </Link>
                            </div>
                        </section>

                        {/* Card 2: Identity Verification */}
                        <section className="flex flex-col gap-2.5 rounded-2xl bg-[#F9F9FB] p-5">
                            <div className="flex items-center gap-2">
                                <span className="material-symbols-outlined text-[18px] text-[#0F1115]">badge</span>
                                <h2 className="text-[13px] font-bold text-[#0F1115]">Verifikasi Identitas</h2>
                            </div>

                            <span
                                className={`self-start rounded-full px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap ${
                                    isTerverifikasi
                                        ? 'bg-emerald-100 text-emerald-800'
                                        : isMenungguVerifikasi
                                          ? 'bg-amber-100 text-amber-800'
                                          : 'border border-[#E5E7EB] bg-white text-[#5A6270]'
                                }`}
                            >
                                {statusVerifikasi}
                            </span>

                            <p className="text-xs leading-relaxed text-[#5A6270]">
                                {isTerverifikasi
                                    ? 'Lencana terverifikasi aktif di profil Anda.'
                                    : 'Tingkatkan kepercayaan klien UMKM melalui verifikasi dokumen.'}
                            </p>

                            <Link
                                href="/verifikasi"
                                className="self-start text-xs font-semibold text-[#6D28D9] underline underline-offset-4 hover:text-[#5B21B6]"
                            >
                                {isTerverifikasi ? 'Lihat detail' : 'Ajukan verifikasi'}
                            </Link>
                        </section>

                        {/* Card 3: Quota & Activity Summary */}
                        <section className="flex flex-col gap-3 rounded-2xl bg-[#F9F9FB] p-5">
                            <h2 className="text-xs font-bold text-[#0F1115]">Kuota &amp; Aktivitas</h2>

                            <div className="flex flex-col gap-2 text-xs">
                                <div className="flex items-center justify-between">
                                    <span className="text-[#5A6270]">Tingkat</span>
                                    <span className="font-semibold text-[#0F1115]">{tingkatPengalaman}</span>
                                </div>

                                <div className="flex items-center justify-between">
                                    <span className="text-[#5A6270]">Kuota Hari Ini</span>
                                    <span className="font-semibold text-[#0F1115] tabular-nums">
                                        {kuota && kuota.batas !== null && kuota.tersisa !== null ? `${kuota.tersisa} / ${kuota.batas}` : 'Menunggu'}
                                    </span>
                                </div>

                                <div className="my-0.5 h-px bg-[#E5E7EB]/70" />

                                <Link href="/lamaran" className="flex items-center justify-between py-0.5 transition-colors hover:text-[#6D28D9]">
                                    <span className="text-[#5A6270]">Lamaran Saya</span>
                                    <span className="flex items-center gap-0.5 font-semibold text-[#0F1115] tabular-nums">
                                        {lamaranCount}
                                        <span className="material-symbols-outlined text-[15px] text-[#5A6270]">chevron_right</span>
                                    </span>
                                </Link>

                                <Link href="/proyek" className="flex items-center justify-between py-0.5 transition-colors hover:text-[#6D28D9]">
                                    <span className="text-[#5A6270]">Proyek Berjalan</span>
                                    <span className="flex items-center gap-0.5 font-semibold text-[#0F1115] tabular-nums">
                                        {proyekAktifCount}
                                        <span className="material-symbols-outlined text-[15px] text-[#5A6270]">chevron_right</span>
                                    </span>
                                </Link>
                            </div>
                        </section>

                        {/* Card 4: Statistik Saya (My Stats) */}
                        <section className="flex flex-col gap-3 rounded-2xl bg-[#F9F9FB] p-5">
                            <div className="flex items-center justify-between">
                                <h2 className="text-xs font-bold text-[#0F1115]">Statistik Saya</h2>
                                <span className="text-[11px] font-medium text-[#5A6270]">Ringkasan</span>
                            </div>

                            <div className="grid grid-cols-2 gap-2.5">
                                <div className="rounded-xl border border-[#E5E7EB]/80 bg-white p-3">
                                    <p className="text-[11px] text-[#5A6270]">Rating</p>
                                    <p className="mt-1 flex items-center gap-1 text-sm font-bold text-[#0F1115] tabular-nums">
                                        <span className="material-symbols-outlined text-[15px] text-amber-500">star</span>
                                        {summary?.my_stats?.rating_avg !== null && summary?.my_stats?.rating_avg !== undefined
                                            ? summary.my_stats.rating_avg.toFixed(1)
                                            : '-'}
                                    </p>
                                    <p className="mt-0.5 text-[10px] text-[#5A6270] tabular-nums">{summary?.my_stats?.rating_count ?? 0} ulasan</p>
                                </div>

                                <div className="rounded-xl border border-[#E5E7EB]/80 bg-white p-3">
                                    <p className="text-[11px] text-[#5A6270]">Rasio Diterima</p>
                                    <p className="mt-1 text-sm font-bold text-[#0F1115] tabular-nums">{summary?.my_stats?.rasio_diterima ?? 0}%</p>
                                    <p className="mt-0.5 text-[10px] text-[#5A6270] tabular-nums">
                                        {summary?.my_stats?.lamaran_diterima_count ?? 0} dari {lamaranCount}
                                    </p>
                                </div>

                                <div className="rounded-xl border border-[#E5E7EB]/80 bg-white p-3">
                                    <p className="text-[11px] text-[#5A6270]">Proyek Selesai</p>
                                    <p className="mt-1 text-sm font-bold text-[#0F1115] tabular-nums">
                                        {summary?.my_stats?.proyek_selesai_count ?? 0}
                                    </p>
                                    <p className="mt-0.5 text-[10px] text-[#5A6270]">Kolaborasi tuntas</p>
                                </div>

                                <div className="rounded-xl border border-[#E5E7EB]/80 bg-white p-3">
                                    <p className="text-[11px] text-[#5A6270]">Nilai Selesai</p>
                                    <p className="mt-1 truncate text-sm font-bold text-[#0F1115] tabular-nums">
                                        {(summary?.my_stats?.total_nilai_proyek_selesai ?? 0) > 0
                                            ? formatRupiahRingkas(summary?.my_stats?.total_nilai_proyek_selesai ?? 0)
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
                <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-labelledby="job-drawer-title">
                    <div className="fixed inset-0 bg-[#0F1115]/40 backdrop-blur-[1px]" onClick={() => setSelectedJobId(null)} aria-hidden="true" />

                    <div className="relative z-10 flex h-full w-full max-w-[920px] flex-col overflow-y-auto bg-white shadow-2xl">
                        {/* Sticky Top Drawer Bar */}
                        <div className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-[#E5E7EB] bg-white/95 px-5 py-3.5 backdrop-blur-md sm:px-7">
                            <button
                                type="button"
                                onClick={() => setSelectedJobId(null)}
                                aria-label="Tutup rincian lowongan"
                                className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-medium text-[#0F1115] transition-colors hover:text-[#6D28D9]"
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
                        <div className="grid flex-1 grid-cols-1 md:grid-cols-12">
                            {/* Left Main Detail Column */}
                            <div className="divide-y divide-[#E5E7EB] border-[#E5E7EB] md:col-span-8 md:border-r">
                                {/* Title & Meta */}
                                <div className="flex flex-col gap-3 p-6 sm:p-7">
                                    <h2 id="job-drawer-title" className="text-xl leading-snug font-bold text-[#0F1115] sm:text-2xl">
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
                                <div className="flex flex-col gap-3 p-6 sm:p-7">
                                    <h3 className="text-xs font-bold tracking-wider text-[#5A6270] uppercase">Ringkasan Pekerjaan</h3>
                                    <p className="text-sm leading-relaxed whitespace-pre-line text-[#1F2937]">{selectedJob.deskripsi}</p>
                                </div>

                                {/* Key Specs Row */}
                                <div className="grid grid-cols-1 gap-4 p-6 sm:grid-cols-3 sm:p-7">
                                    <div className="flex items-start gap-2.5">
                                        <span className="material-symbols-outlined mt-0.5 text-[19px] text-[#7C3AED]">payments</span>
                                        <div>
                                            <p className="text-sm font-semibold text-[#0F1115]">
                                                {formatRentangAnggaran(selectedJob.anggaran_min, selectedJob.anggaran_maks)}
                                            </p>
                                            <p className="text-xs text-[#5A6270]">Estimasi Anggaran</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-2.5">
                                        <span className="material-symbols-outlined mt-0.5 text-[19px] text-[#7C3AED]">work_outline</span>
                                        <div>
                                            <p className="text-sm font-semibold text-[#0F1115]">Mode {selectedJob.mode}</p>
                                            <p className="text-xs text-[#5A6270]">Skema Kerja</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-2.5">
                                        <span className="material-symbols-outlined mt-0.5 text-[19px] text-[#7C3AED]">event</span>
                                        <div>
                                            <p className="text-sm font-semibold text-[#0F1115]">{selectedJob.tenggat || 'Fleksibel'}</p>
                                            <p className="text-xs text-[#5A6270]">Batas Lamaran</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Category & Skills */}
                                <div className="flex flex-col gap-3 p-6 sm:p-7">
                                    <h3 className="text-sm font-bold text-[#0F1115]">Kategori &amp; Bidang</h3>
                                    <div className="flex flex-wrap gap-2">
                                        <span className="rounded-full bg-[#F6F6F9] px-3 py-1 text-xs font-medium text-[#0F1115]">
                                            {selectedJob.kategori_nama}
                                        </span>
                                        <span className="rounded-full bg-[#F6F6F9] px-3 py-1 text-xs font-medium text-[#5A6270]">
                                            Mode {selectedJob.mode}
                                        </span>
                                    </div>
                                </div>

                                {/* Activity on this job */}
                                <div className="flex flex-col gap-3 p-6 sm:p-7">
                                    <h3 className="text-sm font-bold text-[#0F1115]">Aktivitas Lowongan Ini</h3>
                                    <div className="flex flex-col gap-2 text-xs">
                                        <div className="flex max-w-xs items-center justify-between">
                                            <span className="text-[#5A6270]">Total pelamar</span>
                                            <span className="font-semibold text-[#0F1115] tabular-nums">{selectedJob.lamaran_count}</span>
                                        </div>
                                        <div className="flex max-w-xs items-center justify-between">
                                            <span className="text-[#5A6270]">Sedang ditinjau klien</span>
                                            <span className="font-semibold text-[#0F1115] tabular-nums">
                                                {selectedJob.lamaran_under_review_count ?? 0}
                                            </span>
                                        </div>
                                        <div className="flex max-w-xs items-center justify-between">
                                            <span className="text-[#5A6270]">Pelamar diterima</span>
                                            <span className="font-semibold text-[#0F1115] tabular-nums">
                                                {selectedJob.lamaran_accepted_count ?? 0}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Client Recent History (Reviews) */}
                                <div className="flex flex-col gap-3.5 p-6 sm:p-7">
                                    <h3 className="text-sm font-bold text-[#0F1115]">Riwayat Ulasan Klien ({selectedJob.klien_rating_count ?? 0})</h3>

                                    {(selectedJob.klien_ulasan_terbaru?.length ?? 0) === 0 ? (
                                        <p className="text-xs text-[#5A6270]">Klien ini belum memiliki riwayat ulasan proyek selesai di JobMate.</p>
                                    ) : (
                                        <div className="flex flex-col gap-3">
                                            {selectedJob.klien_ulasan_terbaru?.map((ulasan) => (
                                                <div key={ulasan.id} className="flex flex-col gap-1.5 rounded-xl bg-[#F6F6F9] p-4">
                                                    <div className="flex items-center justify-between gap-2 text-xs">
                                                        <span className="inline-flex items-center gap-1 font-semibold text-[#0F1115]">
                                                            <span className="material-symbols-outlined text-[15px] text-amber-500">star</span>
                                                            {ulasan.rating}.0 · {ulasan.pemberi_nama}
                                                        </span>
                                                        <span className="text-[#5A6270]">{ulasan.tanggal}</span>
                                                    </div>
                                                    <p className="text-xs leading-relaxed text-[#374151]">{ulasan.komentar}</p>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Right Action & Client Info Column */}
                            <div className="flex flex-col gap-6 bg-[#FAFAFC] p-6 md:col-span-4">
                                {/* Action Buttons + Daily Quota */}
                                <div className="flex flex-col gap-2.5">
                                    <Link
                                        href={`/lamaran/create?lowongan_id=${selectedJob.id}`}
                                        className="flex h-10 w-full items-center justify-center rounded-full bg-[#7C3AED] text-sm font-semibold text-white transition-colors hover:bg-[#6D28D9]"
                                    >
                                        Lamar Lowongan
                                    </Link>

                                    <button
                                        type="button"
                                        disabled={bookmarkBusyId === selectedJob.id}
                                        onClick={() => handleToggleBookmark(selectedJob.id)}
                                        className={`flex h-10 w-full cursor-pointer items-center justify-center gap-1.5 rounded-full border text-sm font-semibold transition-colors disabled:opacity-50 ${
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

                                    <div className="mt-1 flex flex-col gap-1 rounded-xl border border-[#E5E7EB] bg-white p-3 text-xs text-[#5A6270]">
                                        <div className="flex items-center justify-between">
                                            <span>Kuota lamaran hari ini</span>
                                            <span className="font-semibold text-[#0F1115] tabular-nums">
                                                {kuota && kuota.batas !== null && kuota.tersisa !== null
                                                    ? `${kuota.tersisa} / ${kuota.batas}`
                                                    : 'Belum ditetapkan'}
                                            </span>
                                        </div>
                                        <span className="text-[11px]">Tingkat {tingkatPengalaman} · 1 kuota per lamaran</span>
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
                                                className="inline-flex items-center gap-1 self-start text-sm font-semibold text-[#0F1115] underline-offset-2 transition-colors hover:text-[#6D28D9] hover:underline"
                                            >
                                                <span>{selectedJob.klien_nama}</span>
                                                <span className="material-symbols-outlined text-[15px]">open_in_new</span>
                                            </Link>
                                        ) : (
                                            <p className="text-sm font-semibold text-[#0F1115]">{selectedJob.klien_nama}</p>
                                        )}
                                        <p className="text-xs text-[#5A6270]">{selectedJob.klien_jenis}</p>
                                    </div>

                                    {selectedJob.klien_rating_avg !== null && selectedJob.klien_rating_avg !== undefined ? (
                                        <div className="flex items-center gap-1.5 text-xs">
                                            <span className="material-symbols-outlined text-[16px] text-amber-500">star</span>
                                            <span className="font-bold text-[#0F1115] tabular-nums">{selectedJob.klien_rating_avg.toFixed(1)}</span>
                                            <span className="text-[#5A6270]">dari {selectedJob.klien_rating_count ?? 0} ulasan</span>
                                        </div>
                                    ) : (
                                        <p className="text-xs text-[#5A6270]">Belum ada ulasan proyek</p>
                                    )}

                                    <div className="flex flex-col gap-2.5 text-xs text-[#0F1115]">
                                        <div>
                                            <p className="font-semibold">{selectedJob.klien_alamat?.trim() || 'Indonesia'}</p>
                                            <p className="text-[#5A6270]">Lokasi organisasi</p>
                                        </div>

                                        <div>
                                            <p className="font-semibold tabular-nums">{selectedJob.klien_lowongan_count ?? 1} lowongan diposting</p>
                                            <p className="text-[#5A6270] tabular-nums">
                                                {selectedJob.klien_lowongan_aktif_count ?? 1} lowongan sedang aktif
                                            </p>
                                        </div>

                                        <div>
                                            <p className="font-semibold tabular-nums">{selectedJob.klien_proyek_selesai_count ?? 0} proyek selesai</p>
                                            <p className="text-[#5A6270] tabular-nums">
                                                Total nilai proyek: {formatRupiahRingkas(selectedJob.klien_total_nilai_proyek ?? 0)}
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
    userName,
}: {
    adminSummary: AdminSummary | null;
    pengumuman: PengumumanItem[];
    userName: string;
}) {
    const totalUsers = adminSummary?.total_users ?? 0;
    const totalFreelancer = adminSummary?.total_freelancer ?? 0;
    const totalKlien = adminSummary?.total_klien ?? 0;
    const pendaftar30Hari = adminSummary?.pendaftar_30_hari_count ?? 0;
    const verifikasiPending = adminSummary?.verifikasi_pending_count ?? 0;
    const verifikasiAkademik = adminSummary?.verifikasi_akademik_count ?? 0;
    const verifikasiProfesional = adminSummary?.verifikasi_profesional_count ?? 0;
    const verifikasiHariIni = adminSummary?.verifikasi_hari_ini_count ?? 0;
    const antreanVerifikasi = adminSummary?.antrean_verifikasi ?? [];
    const proyekBerjalan = adminSummary?.proyek_berjalan_count ?? 0;
    const escrowTotal = adminSummary?.escrow_perputaran_total ?? 0;
    const kendalaTerbuka = adminSummary?.kendala_terbuka_count ?? 0;
    const kendalaTerbaru = adminSummary?.kendala_terbaru ?? null;
    const retensiHari = adminSummary?.retensi_dokumen_hari;
    const batasSetoranJam = adminSummary?.batas_setoran_escrow_jam;
    const auditTerakhir = adminSummary?.audit_terakhir;
    const userInitials = userName
        .trim()
        .split(/\s+/)
        .map((part) => part[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();

    return (
        <>
            <header className="border-b border-[#E4E4E7] bg-white">
                <div className="mx-auto flex min-h-[72px] w-full max-w-[1280px] items-center justify-between gap-4 px-5 sm:px-8">
                    <Link
                        href="/dashboard"
                        aria-label="JobMate, Dashboard Admin"
                        className="inline-flex min-h-[44px] items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9]"
                    >
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#7C3AED] text-xs font-extrabold text-white">JM</span>
                        <span className="text-lg font-extrabold tracking-tight text-[#0F1115]">JobMate</span>
                    </Link>

                    <nav aria-label="Navigasi Admin" className="hidden items-center gap-5 lg:flex">
                        <Link
                            href="/dashboard"
                            aria-current="page"
                            className="inline-flex min-h-[44px] items-center border-b-2 border-[#7C3AED] px-1 text-sm font-semibold text-[#0F1115] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9]"
                        >
                            Dashboard
                        </Link>
                        <Link
                            href="/admin/verifikasi"
                            className="inline-flex min-h-[44px] items-center px-1 text-sm font-medium text-[#52525B] hover:text-[#6D28D9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9]"
                        >
                            Verifikasi
                        </Link>
                        <Link
                            href="/admin/pengguna"
                            className="inline-flex min-h-[44px] items-center px-1 text-sm font-medium text-[#52525B] hover:text-[#6D28D9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9]"
                        >
                            Pengguna
                        </Link>
                        <Link
                            href="/admin/pengumuman"
                            className="inline-flex min-h-[44px] items-center px-1 text-sm font-medium text-[#52525B] hover:text-[#6D28D9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9]"
                        >
                            Pengumuman
                        </Link>
                        <Link
                            href="/admin/konfigurasi"
                            className="inline-flex min-h-[44px] items-center px-1 text-sm font-medium text-[#52525B] hover:text-[#6D28D9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9]"
                        >
                            Konfigurasi
                        </Link>
                    </nav>

                    <Link
                        href="/settings/profile"
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#E4E4E7] bg-white py-1 pr-3 pl-1 text-xs font-semibold text-[#0F1115] hover:bg-[#F6F6F9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9]"
                    >
                        <span
                            aria-hidden="true"
                            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F3EEFF] text-xs font-bold text-[#6D28D9]"
                        >
                            {userInitials || 'A'}
                        </span>
                        <span className="hidden max-w-40 truncate sm:inline">{userName}</span>
                        <span className="sr-only">Buka pengaturan akun</span>
                    </Link>
                </div>
            </header>

            <main className="mx-auto flex w-full max-w-[1280px] flex-1 flex-col gap-7 px-5 py-8 sm:px-8">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div>
                        <p className="text-sm font-semibold text-[#6D28D9]">Ruang Admin</p>
                        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#0F1115] sm:text-3xl">Ringkasan platform</h1>
                        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#52525B]">
                            Pantau pengguna, pengajuan verifikasi, proyek, kendala, dan pengumuman yang sedang tayang.
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <Link
                            href="/admin/verifikasi"
                            className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#7C3AED] px-4 text-sm font-semibold text-white hover:bg-[#6D28D9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9]"
                        >
                            Tinjau Verifikasi
                        </Link>
                        <Link
                            href="/admin/pengumuman"
                            className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#D4D4D8] bg-white px-4 text-sm font-semibold text-[#0F1115] hover:bg-[#F6F6F9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9]"
                        >
                            Kelola Pengumuman
                        </Link>
                    </div>
                </div>

                <section aria-label="Metrik platform" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <article className="rounded-2xl border border-[#E4E4E7] bg-white p-5">
                        <p className="text-sm font-semibold text-[#52525B]">Total pengguna</p>
                        <p className="mt-2 text-3xl font-extrabold text-[#0F1115] tabular-nums">{totalUsers.toLocaleString('id-ID')}</p>
                        <p className="mt-2 text-xs leading-relaxed text-[#52525B]">
                            {totalFreelancer.toLocaleString('id-ID')} Freelancer · {totalKlien.toLocaleString('id-ID')} Klien
                        </p>
                        <p className="mt-1 text-xs text-[#52525B]">{pendaftar30Hari.toLocaleString('id-ID')} mendaftar dalam 30 hari</p>
                    </article>

                    <article className="rounded-2xl border border-[#E4E4E7] bg-white p-5">
                        <p className="text-sm font-semibold text-[#52525B]">Antrean verifikasi</p>
                        <p className="mt-2 text-3xl font-extrabold text-[#0F1115] tabular-nums">{verifikasiPending.toLocaleString('id-ID')}</p>
                        <p className="mt-2 text-xs leading-relaxed text-[#52525B]">
                            {verifikasiAkademik} akademik · {verifikasiProfesional} profesional
                        </p>
                        <p className="mt-1 text-xs text-[#52525B]">{verifikasiHariIni} pengajuan masuk hari ini</p>
                    </article>

                    <article className="rounded-2xl border border-[#E4E4E7] bg-white p-5">
                        <p className="text-sm font-semibold text-[#52525B]">Proyek berjalan</p>
                        <p className="mt-2 text-3xl font-extrabold text-[#0F1115] tabular-nums">{proyekBerjalan.toLocaleString('id-ID')}</p>
                        <p className="mt-2 text-xs leading-relaxed text-[#52525B]">Perputaran escrow simulasi</p>
                        <p className="mt-1 text-xs font-semibold text-[#6D28D9] tabular-nums">{formatRupiahRingkas(escrowTotal)}</p>
                    </article>

                    <article className="rounded-2xl border border-[#E4E4E7] bg-white p-5">
                        <p className="text-sm font-semibold text-[#52525B]">Laporan kendala terbuka</p>
                        <p className="mt-2 text-3xl font-extrabold text-[#0F1115] tabular-nums">{kendalaTerbuka.toLocaleString('id-ID')}</p>
                        <p className="mt-2 text-xs leading-relaxed text-[#52525B]">
                            {kendalaTerbuka > 0 ? 'Perlu ditinjau oleh Admin.' : 'Tidak ada laporan terbuka.'}
                        </p>
                        <Link
                            href="/admin/laporan"
                            className="mt-3 inline-flex min-h-[40px] items-center text-sm font-semibold text-[#6D28D9] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9]"
                        >
                            Buka daftar laporan
                        </Link>
                    </article>
                </section>

                <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
                    <section className="rounded-2xl border border-[#E4E4E7] bg-white p-5 sm:p-6 lg:col-span-8">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <h2 className="text-lg font-bold text-[#0F1115]">Pengajuan verifikasi terbaru</h2>
                                <p className="mt-1 text-sm text-[#52525B]">Pengajuan Pending yang menunggu pemeriksaan.</p>
                            </div>
                            <Link
                                href="/admin/verifikasi"
                                className="inline-flex min-h-[44px] items-center rounded-full px-3 text-sm font-semibold text-[#6D28D9] hover:bg-[#F3EEFF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9]"
                            >
                                Lihat semua
                            </Link>
                        </div>

                        {antreanVerifikasi.length === 0 ? (
                            <p className="mt-5 rounded-xl bg-[#F6F6F9] px-4 py-6 text-center text-sm text-[#52525B]">
                                Tidak ada pengajuan verifikasi yang menunggu.
                            </p>
                        ) : (
                            <div className="mt-5 overflow-x-auto">
                                <table className="w-full min-w-[650px] text-left text-sm">
                                    <thead>
                                        <tr className="border-b border-[#E4E4E7] text-xs font-semibold text-[#52525B]">
                                            <th scope="col" className="px-3 py-3">
                                                Freelancer
                                            </th>
                                            <th scope="col" className="px-3 py-3">
                                                Jalur
                                            </th>
                                            <th scope="col" className="px-3 py-3">
                                                Berkas
                                            </th>
                                            <th scope="col" className="px-3 py-3">
                                                Masuk
                                            </th>
                                            <th scope="col" className="px-3 py-3 text-right">
                                                Aksi
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-[#E4E4E7]">
                                        {antreanVerifikasi.map((item) => (
                                            <tr key={item.id}>
                                                <td className="px-3 py-3">
                                                    <p className="font-semibold text-[#0F1115]">{item.nama}</p>
                                                    <p className="mt-0.5 text-xs text-[#52525B]">{item.tingkat}</p>
                                                </td>
                                                <td className="px-3 py-3 text-[#52525B] capitalize">{item.jalur}</td>
                                                <td className="px-3 py-3 text-[#52525B] tabular-nums">{item.dokumen_count}</td>
                                                <td className="px-3 py-3 text-[#52525B]">{item.waktu_masuk}</td>
                                                <td className="px-3 py-3 text-right">
                                                    <Link
                                                        href={`/admin/verifikasi/${item.id}`}
                                                        className="inline-flex min-h-[40px] items-center justify-center rounded-full bg-[#F3EEFF] px-3.5 text-xs font-semibold text-[#6D28D9] hover:bg-[#EDE4FF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9]"
                                                    >
                                                        Tinjau
                                                    </Link>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </section>

                    <div className="flex flex-col gap-6 lg:col-span-4">
                        <section className="rounded-2xl border border-[#E4E4E7] bg-white p-5 sm:p-6">
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <h2 className="text-lg font-bold text-[#0F1115]">Laporan kendala</h2>
                                    <p className="mt-1 text-sm text-[#52525B]">Kasus terbuka yang perlu ditinjau.</p>
                                </div>
                                <span className="rounded-full bg-[#FEF3C7] px-2.5 py-1 text-xs font-semibold text-[#7C4A03]">
                                    {kendalaTerbuka} terbuka
                                </span>
                            </div>
                            {kendalaTerbaru ? (
                                <div className="mt-4 rounded-xl border border-[#E4E4E7] bg-[#FAFAFC] p-4">
                                    <div className="flex items-start justify-between gap-3">
                                        <h3 className="text-sm font-semibold text-[#0F1115]">{kendalaTerbaru.kategori}</h3>
                                        <span className="text-xs font-semibold text-[#7C4A03]">{kendalaTerbaru.status}</span>
                                    </div>
                                    {kendalaTerbaru.deskripsi && (
                                        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[#52525B]">{kendalaTerbaru.deskripsi}</p>
                                    )}
                                    <Link
                                        href="/admin/laporan"
                                        className="mt-3 inline-flex min-h-[40px] items-center text-sm font-semibold text-[#6D28D9] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9]"
                                    >
                                        Lihat laporan #{kendalaTerbaru.id}
                                    </Link>
                                </div>
                            ) : (
                                <p className="mt-4 rounded-xl border border-dashed border-[#D4D4D8] bg-[#FAFAFC] p-4 text-center text-sm text-[#52525B]">
                                    Tidak ada laporan kendala terbuka.
                                </p>
                            )}
                        </section>

                        <section className="rounded-2xl border border-[#E4E4E7] bg-white p-5 sm:p-6">
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <h2 className="text-lg font-bold text-[#0F1115]">Pengumuman aktif</h2>
                                    <p className="mt-1 text-sm text-[#52525B]">Pengumuman yang sedang tayang.</p>
                                </div>
                                <Link
                                    href="/admin/pengumuman"
                                    className="inline-flex min-h-[40px] items-center rounded-full px-3 text-sm font-semibold text-[#6D28D9] hover:bg-[#F3EEFF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9]"
                                >
                                    Kelola
                                </Link>
                            </div>
                            {pengumuman.length === 0 ? (
                                <p className="mt-4 rounded-xl border border-dashed border-[#D4D4D8] bg-[#FAFAFC] p-4 text-center text-sm text-[#52525B]">
                                    Belum ada pengumuman aktif.
                                </p>
                            ) : (
                                <ul className="mt-4 flex flex-col gap-3">
                                    {pengumuman.slice(0, 3).map((item) => (
                                        <li key={item.id} className="rounded-xl border border-[#E4E4E7] bg-[#FAFAFC] p-4">
                                            <p className="text-xs font-semibold text-[#6D28D9]">{item.target}</p>
                                            <h3 className="mt-1 text-sm font-semibold text-[#0F1115]">{item.judul}</h3>
                                            <p className="mt-1 text-xs text-[#52525B]">
                                                {item.tanggal_mulai} s.d. {item.tanggal_selesai}
                                            </p>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </section>

                        <section className="rounded-2xl border border-[#E4E4E7] bg-white p-5 sm:p-6">
                            <h2 className="text-lg font-bold text-[#0F1115]">Konfigurasi dan aktivitas</h2>
                            <dl className="mt-4 flex flex-col divide-y divide-[#E4E4E7] text-sm">
                                <div className="flex items-start justify-between gap-3 py-3 first:pt-0">
                                    <dt className="text-[#52525B]">Retensi dokumen</dt>
                                    <dd className="text-right font-semibold text-[#0F1115]">
                                        {retensiHari !== null && retensiHari !== undefined ? `${retensiHari} hari` : 'Belum dikonfigurasi'}
                                    </dd>
                                </div>
                                <div className="flex items-start justify-between gap-3 py-3">
                                    <dt className="text-[#52525B]">Batas setoran escrow</dt>
                                    <dd className="text-right font-semibold text-[#0F1115]">
                                        {batasSetoranJam !== null && batasSetoranJam !== undefined ? `${batasSetoranJam} jam` : 'Belum dikonfigurasi'}
                                    </dd>
                                </div>
                                <div className="flex flex-col gap-1 py-3 last:pb-0">
                                    <dt className="text-[#52525B]">Aktivitas terakhir</dt>
                                    <dd className="font-semibold text-[#0F1115]">
                                        {auditTerakhir ? `${auditTerakhir.aksi} · ${auditTerakhir.waktu}` : 'Belum ada catatan'}
                                    </dd>
                                    {auditTerakhir && <dd className="text-xs text-[#52525B]">Oleh {auditTerakhir.aktor}</dd>}
                                </div>
                            </dl>
                            <Link
                                href="/admin/konfigurasi"
                                className="mt-3 inline-flex min-h-[40px] items-center text-sm font-semibold text-[#6D28D9] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9]"
                            >
                                Buka konfigurasi
                            </Link>
                        </section>
                    </div>
                </div>
            </main>

            <footer className="mt-auto border-t border-[#E4E4E7] bg-white py-5">
                <p className="mx-auto max-w-[1280px] px-5 text-xs text-[#52525B] sm:px-8">© {new Date().getFullYear()} JobMate</p>
            </footer>
        </>
    );
}
