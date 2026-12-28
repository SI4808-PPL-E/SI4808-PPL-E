import KlienDashboard, { type KlienSummaryData } from '@/components/dashboard/klien-dashboard';
import type { AdminSummary } from '@/components/dashboard/spatial-admin';
import JobMateProyekShell from '@/components/proyek/jobmate-proyek-shell';
import { Dialog, DialogClose, DialogContent, DialogTitle } from '@/components/ui/dialog';
import type { SharedData } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { lazy, Suspense, useEffect, useMemo, useState } from 'react';

const SpatialAdminDashboard = lazy(() => import('@/components/dashboard/spatial-admin'));
const SpatialShowcase = import.meta.env.DEV ? lazy(() => import('@/components/dashboard/spatial-showcase')) : null;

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
    is_terverifikasi?: boolean;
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

interface Props {
    role: 'Freelancer' | 'Klien' | 'Admin';
    summary: FreelancerSummary | KlienSummaryData | AdminSummary | Record<string, unknown>;
    pengumuman?: PengumumanItem[];
    lowongan_feed?: LowonganFeedItem[];
}

export default function Dashboard({ role, summary, pengumuman = [], lowongan_feed = [] }: Props) {
    const {
        props: { auth, flash },
        url,
    } = usePage<SharedData>();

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
        <div className={`flex min-h-screen flex-col font-sans text-[#0F1115] antialiased ${role === 'Admin' ? 'bg-ws-tint' : 'bg-white'}`}>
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

            {role === 'Klien' && <KlienDashboard userName={userName} klienSummary={klienSummary} pengumuman={pengumuman} />}

            {role === 'Admin' && (
                <Suspense
                    fallback={
                        <main className="p-6" role="status">
                            Memuat dashboard Admin...
                        </main>
                    }
                >
                    {SpatialShowcase && new URLSearchParams(url.split('?')[1]).get('showcase') === 'spatial' ? (
                        <SpatialShowcase />
                    ) : (
                        <SpatialAdminDashboard summary={adminSummary ?? {}} announcements={pengumuman} />
                    )}
                </Suspense>
            )}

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

    const tingkatPengalaman = summary?.tingkat_pengalaman ?? 'Pemula';
    const statusVerifikasi = summary?.status_verifikasi ?? 'Belum Terverifikasi';
    const isTerverifikasi = Boolean(summary?.is_terverifikasi);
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
                className={`${sizeClass} border-ws-edge shrink-0 rounded-full border object-cover`}
            />
        ) : (
            <div className={`${sizeClass} rounded-full bg-[#105B80] font-bold text-white ${textClass} flex shrink-0 items-center justify-center`}>
                {userInitial}
            </div>
        );

    return (
        <JobMateProyekShell activeNav="dashboard" themeVariant="glass">
            <div className="jm-home">
                <div className="flex flex-col items-start gap-8 xl:flex-row xl:gap-10">
                    {/* Main Center Feed */}
                    <div className="flex w-full min-w-0 flex-1 flex-col gap-5">
                        {/* Dark Highlight Banner (Closewise #0F1115 + #105B80) */}
                        {!bannerDismissed && (
                            <section className="relative overflow-hidden rounded-2xl bg-[#103953] p-5 text-white sm:p-6">
                                <div className="pointer-events-none absolute -top-20 -right-16 h-56 w-56 rounded-full bg-[#105B80]/25 blur-3xl" />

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
                                            <span className="rounded-full bg-[#105B80] px-2.5 py-0.5 font-semibold text-white">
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
                                                className="text-ws-ink hover:bg-ws-tint inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold transition-colors"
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
                                            <p className="text-[11px] font-semibold tracking-wider text-[#91C3D8] uppercase">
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
                                            className="text-ws-ink hover:bg-ws-tint inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold transition-colors"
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
                            <span className="material-symbols-outlined text-ws-soft pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[19px]">
                                search
                            </span>
                            <input
                                type="search"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Cari lowongan berdasarkan judul, kategori, atau klien..."
                                aria-label="Cari lowongan"
                                className="border-ws-edge text-ws-ink placeholder:text-ws-soft h-10 w-full rounded-xl border bg-white pr-4 pl-10 text-sm transition-all focus:border-[#105B80] focus:ring-2 focus:ring-[#105B80]/15 focus:outline-none"
                            />
                        </form>

                        {/* Feed Section Header & Upwork-style Underline Tabs */}
                        <section aria-label="Daftar lowongan untuk Anda">
                            <div className="border-ws-edge flex items-center justify-between gap-4 border-b">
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
                                                        ? 'text-ws-ink border-[#105B80] font-semibold'
                                                        : 'text-ws-soft hover:text-ws-ink border-transparent font-medium'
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
                                    className="border-ws-edge text-ws-ink hover:text-ws-action mb-2 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors hover:border-[#105B80]"
                                >
                                    <span className="material-symbols-outlined text-[18px]">tune</span>
                                </Link>
                            </div>

                            {/* Job Feed List */}
                            {filteredJobs.length === 0 ? (
                                <div className="border-ws-edge border-b px-4 py-12 text-center">
                                    <div className="bg-ws-tint text-ws-soft mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl">
                                        <span className="material-symbols-outlined text-[24px]">work_outline</span>
                                    </div>
                                    <h2 className="text-ws-ink text-base font-semibold">
                                        {activeTab === 'tersimpan'
                                            ? 'Belum ada lowongan tersimpan'
                                            : searchQuery.trim()
                                              ? 'Tidak ada lowongan yang cocok'
                                              : 'Belum ada lowongan aktif saat ini'}
                                    </h2>
                                    <p className="text-ws-soft mx-auto mt-1 max-w-md text-sm">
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
                                                className="border-ws-edge text-ws-ink hover:bg-ws-tint cursor-pointer rounded-full border px-4 py-2 text-sm font-medium"
                                            >
                                                Reset Filter
                                            </button>
                                        )}
                                        <Link
                                            href="/lowongan"
                                            className="bg-ws-brand hover:bg-ws-brand-deep rounded-full px-4 py-2 text-sm font-semibold text-white"
                                        >
                                            Buka Direktori Lowongan
                                        </Link>
                                    </div>
                                </div>
                            ) : (
                                <div className="divide-ws-edge divide-y">
                                    {filteredJobs.map((job) => {
                                        const isViewed = viewedJobIds.includes(job.id);

                                        return (
                                            <article
                                                key={job.id}
                                                onClick={() => handleOpenJob(job.id)}
                                                className={`flex cursor-pointer flex-col gap-2.5 rounded-xl px-4 py-5 transition-colors ${
                                                    isViewed ? 'border-ws-action bg-ws-tint hover:bg-ws-tint border-l-2 pl-3.5' : 'hover:bg-ws-tint'
                                                }`}
                                            >
                                                {/* Top Meta + Visited Badge + Bookmark */}
                                                <div className="flex items-start justify-between gap-4">
                                                    <div className="min-w-0">
                                                        <div className="text-ws-soft flex flex-wrap items-center gap-2 text-[11px]">
                                                            <span>
                                                                Diposting {job.waktu_terbit_label} · {job.lamaran_count} pelamar
                                                            </span>
                                                            {isViewed && (
                                                                <span className="text-ws-action bg-ws-tint inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[10px] font-semibold">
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
                                                                className={`hover:text-ws-action cursor-pointer text-left underline-offset-4 transition-colors hover:underline ${
                                                                    isViewed ? 'text-ws-soft' : 'text-ws-ink'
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
                                                                ? 'text-ws-action bg-ws-tint'
                                                                : 'text-ws-soft hover:text-ws-action hover:bg-ws-tint'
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
                                                <p className="text-ws-soft flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs">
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
                                                        isViewed ? 'text-ws-soft' : 'text-ws-ink'
                                                    }`}
                                                >
                                                    {job.deskripsi}
                                                </p>

                                                {/* Soft Category Pills */}
                                                <div className="flex flex-wrap items-center gap-2 pt-1">
                                                    <span className="text-ws-soft bg-ws-tint rounded-full px-2.5 py-1 text-[11px] font-medium">
                                                        {job.kategori_nama}
                                                    </span>
                                                    <span className="text-ws-soft bg-ws-tint rounded-full px-2.5 py-1 text-[11px] font-medium">
                                                        {job.mode}
                                                    </span>
                                                </div>

                                                {/* Quiet Trust & Location Footer (No Competing Bold CTAs) */}
                                                <div className="text-ws-soft flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-1.5 text-xs">
                                                    {job.klien_profile_id ? (
                                                        <Link
                                                            href={`/profil/klien/${job.klien_profile_id}`}
                                                            onClick={(e) => e.stopPropagation()}
                                                            className="text-ws-soft hover:text-ws-action inline-flex items-center gap-1 font-medium underline-offset-2 transition-colors hover:underline"
                                                        >
                                                            <span className="material-symbols-outlined text-ws-action text-[14px]">business</span>
                                                            {job.klien_nama}
                                                        </Link>
                                                    ) : (
                                                        <span className="inline-flex items-center gap-1">
                                                            <span className="material-symbols-outlined text-ws-action text-[14px]">business</span>
                                                            {job.klien_nama}
                                                        </span>
                                                    )}

                                                    {job.klien_rating_avg !== null && job.klien_rating_avg !== undefined ? (
                                                        <span className="inline-flex items-center gap-1 tabular-nums">
                                                            <span className="material-symbols-outlined text-[14px] text-amber-500">star</span>
                                                            <span className="text-ws-soft font-medium">{job.klien_rating_avg.toFixed(1)}</span>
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
                                        className="border-ws-edge text-ws-ink hover:border-ws-action inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-sm font-semibold transition-colors"
                                    >
                                        <span>Lihat Semua Lowongan di Direktori</span>
                                        <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                                    </Link>
                                </div>
                            )}
                        </section>
                    </div>

                    {/* Right Contextual Rail (Airy & Borderless like Upwork) */}
                    <aside className="flex w-full shrink-0 flex-col gap-4 xl:w-[288px]">
                        {/* Card 1: Profile Summary & Completeness */}
                        <section className="flex flex-col gap-4 rounded-2xl bg-[#F0FAFF]/90 p-5">
                            <div className="flex items-center gap-3">
                                {renderAvatar('w-11 h-11', 'text-sm')}
                                <div className="min-w-0 flex-1">
                                    <Link
                                        href="/profil/freelancer/edit"
                                        className="text-ws-ink hover:text-ws-action block truncate text-sm font-bold underline underline-offset-4"
                                    >
                                        {userName}
                                    </Link>
                                    <p className="text-ws-soft mt-0.5 truncate text-xs">
                                        {summary?.bio?.trim() || `Freelancer · ${tingkatPengalaman}`}
                                    </p>
                                </div>
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <div className="flex items-center justify-between text-xs">
                                    <Link
                                        href="/profil/freelancer/edit"
                                        className="text-ws-ink hover:text-ws-action font-medium underline underline-offset-4"
                                    >
                                        Kelengkapan profil
                                    </Link>
                                    <span className="text-ws-ink font-semibold tabular-nums">{kelengkapanProfil}%</span>
                                </div>
                                <div className="bg-ws-edge h-1.5 w-full overflow-hidden rounded-full">
                                    <div
                                        className="h-full rounded-full bg-[#105B80] transition-all duration-300"
                                        style={{ width: `${Math.min(100, Math.max(0, kelengkapanProfil))}%` }}
                                    />
                                </div>
                            </div>

                            <div className="border-ws-edge/70 text-ws-soft flex items-center justify-between border-t pt-1 text-[11px]">
                                <Link href="/profil/freelancer/pendidikan-pengalaman" className="hover:text-ws-action">
                                    {pendidikanCount} Pend. · {pengalamanCount} Peng.
                                </Link>
                                <Link href="/profil/freelancer/portofolio" className="text-ws-ink hover:text-ws-action font-medium">
                                    {portofolioCount} Portofolio
                                </Link>
                            </div>
                        </section>

                        {/* Card 2: Identity Verification */}
                        <section className="flex flex-col gap-2.5 rounded-2xl bg-[#F0FAFF]/90 p-5">
                            <div className="flex items-center gap-2">
                                <span className="material-symbols-outlined text-ws-ink text-[18px]">badge</span>
                                <h2 className="text-ws-ink text-[13px] font-bold">Verifikasi Identitas</h2>
                            </div>

                            <span
                                className={`self-start rounded-full px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap ${
                                    isTerverifikasi
                                        ? 'bg-emerald-100 text-emerald-800'
                                        : isMenungguVerifikasi
                                          ? 'bg-amber-100 text-amber-800'
                                          : 'border-ws-edge text-ws-soft border bg-white'
                                }`}
                            >
                                {statusVerifikasi}
                            </span>

                            <p className="text-ws-soft text-xs leading-relaxed">
                                {isTerverifikasi
                                    ? 'Lencana terverifikasi aktif di profil Anda.'
                                    : 'Tingkatkan kepercayaan klien UMKM melalui verifikasi dokumen.'}
                            </p>

                            <Link
                                href="/verifikasi"
                                className="text-ws-action hover:text-ws-ink self-start text-xs font-semibold underline underline-offset-4"
                            >
                                {isTerverifikasi ? 'Lihat detail' : 'Ajukan verifikasi'}
                            </Link>
                        </section>

                        {/* Card 3: Quota & Activity Summary */}
                        <section className="flex flex-col gap-3 rounded-2xl bg-[#F0FAFF]/90 p-5">
                            <h2 className="text-ws-ink text-xs font-bold">Kuota &amp; Aktivitas</h2>

                            <div className="flex flex-col gap-2 text-xs">
                                <div className="flex items-center justify-between">
                                    <span className="text-ws-soft">Tingkat</span>
                                    <span className="text-ws-ink font-semibold">{tingkatPengalaman}</span>
                                </div>

                                <div className="flex items-center justify-between">
                                    <span className="text-ws-soft">Kuota Hari Ini</span>
                                    <span className="text-ws-ink font-semibold tabular-nums">
                                        {kuota && kuota.batas !== null && kuota.tersisa !== null ? `${kuota.tersisa} / ${kuota.batas}` : 'Menunggu'}
                                    </span>
                                </div>

                                <div className="bg-ws-edge my-0.5 h-px" />

                                <Link href="/lamaran" className="hover:text-ws-action flex items-center justify-between py-0.5 transition-colors">
                                    <span className="text-ws-soft">Lamaran Saya</span>
                                    <span className="text-ws-ink flex items-center gap-0.5 font-semibold tabular-nums">
                                        {lamaranCount}
                                        <span className="material-symbols-outlined text-ws-soft text-[15px]">chevron_right</span>
                                    </span>
                                </Link>

                                <Link href="/proyek" className="hover:text-ws-action flex items-center justify-between py-0.5 transition-colors">
                                    <span className="text-ws-soft">Proyek Berjalan</span>
                                    <span className="text-ws-ink flex items-center gap-0.5 font-semibold tabular-nums">
                                        {proyekAktifCount}
                                        <span className="material-symbols-outlined text-ws-soft text-[15px]">chevron_right</span>
                                    </span>
                                </Link>
                            </div>
                        </section>

                        {/* Card 4: Statistik Saya (My Stats) */}
                        <section className="flex flex-col gap-3 rounded-2xl bg-[#F0FAFF]/90 p-5">
                            <div className="flex items-center justify-between">
                                <h2 className="text-ws-ink text-xs font-bold">Statistik Saya</h2>
                                <span className="text-ws-soft text-[11px] font-medium">Ringkasan</span>
                            </div>

                            <div className="grid grid-cols-2 gap-2.5">
                                <div className="border-ws-edge/80 rounded-xl border bg-white p-3">
                                    <p className="text-ws-soft text-[11px]">Rating</p>
                                    <p className="text-ws-ink mt-1 flex items-center gap-1 text-sm font-bold tabular-nums">
                                        <span className="material-symbols-outlined text-[15px] text-amber-500">star</span>
                                        {summary?.my_stats?.rating_avg !== null && summary?.my_stats?.rating_avg !== undefined
                                            ? summary.my_stats.rating_avg.toFixed(1)
                                            : '-'}
                                    </p>
                                    <p className="text-ws-soft mt-0.5 text-[10px] tabular-nums">{summary?.my_stats?.rating_count ?? 0} ulasan</p>
                                </div>

                                <div className="border-ws-edge/80 rounded-xl border bg-white p-3">
                                    <p className="text-ws-soft text-[11px]">Rasio Diterima</p>
                                    <p className="text-ws-ink mt-1 text-sm font-bold tabular-nums">{summary?.my_stats?.rasio_diterima ?? 0}%</p>
                                    <p className="text-ws-soft mt-0.5 text-[10px] tabular-nums">
                                        {summary?.my_stats?.lamaran_diterima_count ?? 0} dari {lamaranCount}
                                    </p>
                                </div>

                                <div className="border-ws-edge/80 col-span-2 rounded-xl border bg-white p-3">
                                    <p className="text-ws-soft text-[11px]">Proyek Selesai</p>
                                    <p className="text-ws-ink mt-1 text-sm font-bold tabular-nums">{summary?.my_stats?.proyek_selesai_count ?? 0}</p>
                                    <p className="text-ws-soft mt-0.5 text-[10px]">Kolaborasi tuntas</p>
                                </div>

                                <div className="border-ws-edge/80 col-span-2 rounded-xl border bg-white p-3">
                                    <p className="text-ws-soft text-[11px]">Nilai Selesai</p>
                                    <p className="text-ws-ink mt-1 truncate text-sm font-bold tabular-nums">
                                        {(summary?.my_stats?.total_nilai_proyek_selesai ?? 0) > 0
                                            ? formatRupiahRingkas(summary?.my_stats?.total_nilai_proyek_selesai ?? 0)
                                            : 'Rp 0'}
                                    </p>
                                    <p className="text-ws-soft mt-0.5 text-[10px]">Total proyek</p>
                                </div>
                            </div>
                        </section>
                    </aside>
                </div>
            </div>

            {/* Rincian lowongan */}
            {selectedJob && (
                <Dialog open onOpenChange={(open) => !open && setSelectedJobId(null)}>
                    <DialogContent aria-describedby={undefined} className="jm-rinci block max-w-[920px] p-0">
                        {/* Sticky Top Drawer Bar */}
                        <div className="border-ws-edge bg-ws-paper sticky top-0 z-20 flex min-h-16 items-center justify-between border-b pr-3 pl-5 sm:pl-7">
                            <Link
                                href={`/lowongan/${selectedJob.id}`}
                                className="text-ws-action hover:text-ws-ink inline-flex items-center gap-1.5 text-xs font-semibold"
                            >
                                <span>Buka di halaman penuh</span>
                                <span className="material-symbols-outlined text-[16px]">open_in_new</span>
                            </Link>
                            <DialogClose
                                aria-label="Tutup rincian lowongan"
                                className="text-ws-soft hover:bg-ws-tint hover:text-ws-ink grid size-10 cursor-pointer place-items-center rounded-full"
                            >
                                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                                    close
                                </span>
                            </DialogClose>
                        </div>

                        {/* Drawer 2-Column Content */}
                        <div className="grid flex-1 grid-cols-1 md:grid-cols-12">
                            {/* Left Main Detail Column */}
                            <div className="divide-ws-edge border-ws-edge divide-y md:col-span-8 md:border-r">
                                {/* Title & Meta */}
                                <div className="flex flex-col gap-3 p-6 sm:p-7">
                                    <DialogTitle className="text-ws-ink leading-snug font-bold">{selectedJob.judul}</DialogTitle>
                                    <div className="text-ws-soft flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs">
                                        <span>Diposting {selectedJob.waktu_terbit_label}</span>
                                        <span className="inline-flex items-center gap-1">
                                            <span className="material-symbols-outlined text-[15px]">location_on</span>
                                            {selectedJob.klien_alamat?.trim() || 'Indonesia'}
                                        </span>
                                    </div>
                                </div>

                                {/* Full Description */}
                                <div className="flex flex-col gap-3 p-6 sm:p-7">
                                    <h3 className="text-ws-soft text-xs font-bold tracking-wider uppercase">Ringkasan Pekerjaan</h3>
                                    <p className="text-ws-ink text-sm leading-relaxed whitespace-pre-line">{selectedJob.deskripsi}</p>
                                </div>

                                {/* Key Specs Row */}
                                <div className="grid grid-cols-1 gap-4 p-6 sm:grid-cols-3 sm:p-7">
                                    <div className="flex items-start gap-2.5">
                                        <span className="material-symbols-outlined text-ws-action mt-0.5 text-[19px]">payments</span>
                                        <div>
                                            <p className="text-ws-ink text-sm font-semibold">
                                                {formatRentangAnggaran(selectedJob.anggaran_min, selectedJob.anggaran_maks)}
                                            </p>
                                            <p className="text-ws-soft text-xs">Estimasi Anggaran</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-2.5">
                                        <span className="material-symbols-outlined text-ws-action mt-0.5 text-[19px]">work_outline</span>
                                        <div>
                                            <p className="text-ws-ink text-sm font-semibold">Mode {selectedJob.mode}</p>
                                            <p className="text-ws-soft text-xs">Skema Kerja</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-2.5">
                                        <span className="material-symbols-outlined text-ws-action mt-0.5 text-[19px]">event</span>
                                        <div>
                                            <p className="text-ws-ink text-sm font-semibold">{selectedJob.tenggat || 'Fleksibel'}</p>
                                            <p className="text-ws-soft text-xs">Batas Lamaran</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Category & Skills */}
                                <div className="flex flex-col gap-3 p-6 sm:p-7">
                                    <h3 className="text-ws-ink text-sm font-bold">Kategori &amp; Bidang</h3>
                                    <div className="flex flex-wrap gap-2">
                                        <span className="bg-ws-tint text-ws-ink rounded-full px-3 py-1 text-xs font-medium">
                                            {selectedJob.kategori_nama}
                                        </span>
                                        <span className="bg-ws-tint text-ws-soft rounded-full px-3 py-1 text-xs font-medium">
                                            Mode {selectedJob.mode}
                                        </span>
                                    </div>
                                </div>

                                {/* Activity on this job */}
                                <div className="flex flex-col gap-3 p-6 sm:p-7">
                                    <h3 className="text-ws-ink text-sm font-bold">Aktivitas Lowongan Ini</h3>
                                    <div className="flex flex-col gap-2 text-xs">
                                        <div className="flex max-w-xs items-center justify-between">
                                            <span className="text-ws-soft">Total pelamar</span>
                                            <span className="text-ws-ink font-semibold tabular-nums">{selectedJob.lamaran_count}</span>
                                        </div>
                                        <div className="flex max-w-xs items-center justify-between">
                                            <span className="text-ws-soft">Sedang ditinjau klien</span>
                                            <span className="text-ws-ink font-semibold tabular-nums">
                                                {selectedJob.lamaran_under_review_count ?? 0}
                                            </span>
                                        </div>
                                        <div className="flex max-w-xs items-center justify-between">
                                            <span className="text-ws-soft">Pelamar diterima</span>
                                            <span className="text-ws-ink font-semibold tabular-nums">{selectedJob.lamaran_accepted_count ?? 0}</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Client Recent History (Reviews) */}
                                <div className="flex flex-col gap-3.5 p-6 sm:p-7">
                                    <h3 className="text-ws-ink text-sm font-bold">Riwayat Ulasan Klien ({selectedJob.klien_rating_count ?? 0})</h3>

                                    {(selectedJob.klien_ulasan_terbaru?.length ?? 0) === 0 ? (
                                        <p className="text-ws-soft text-xs">Klien ini belum memiliki riwayat ulasan proyek selesai di JobMate.</p>
                                    ) : (
                                        <div className="flex flex-col gap-3">
                                            {selectedJob.klien_ulasan_terbaru?.map((ulasan) => (
                                                <div key={ulasan.id} className="bg-ws-tint flex flex-col gap-1.5 rounded-xl p-4">
                                                    <div className="flex items-center justify-between gap-2 text-xs">
                                                        <span className="text-ws-ink inline-flex items-center gap-1 font-semibold">
                                                            <span className="material-symbols-outlined text-[15px] text-amber-500">star</span>
                                                            {ulasan.rating}.0 · {ulasan.pemberi_nama}
                                                        </span>
                                                        <span className="text-ws-soft">{ulasan.tanggal}</span>
                                                    </div>
                                                    <p className="text-ws-soft text-xs leading-relaxed">{ulasan.komentar}</p>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Right Action & Client Info Column */}
                            <div className="bg-ws-tint flex flex-col gap-6 p-6 md:col-span-4">
                                {/* Action Buttons + Daily Quota */}
                                <div className="flex flex-col gap-2.5">
                                    <Link
                                        href={`/lamaran/create?lowongan_id=${selectedJob.id}`}
                                        className="bg-ws-brand hover:bg-ws-brand-deep flex h-10 w-full items-center justify-center rounded-full text-sm font-semibold text-white transition-colors"
                                    >
                                        Lamar Lowongan
                                    </Link>

                                    <button
                                        type="button"
                                        disabled={bookmarkBusyId === selectedJob.id}
                                        onClick={() => handleToggleBookmark(selectedJob.id)}
                                        className={`flex h-10 w-full cursor-pointer items-center justify-center gap-1.5 rounded-full border text-sm font-semibold transition-colors disabled:opacity-50 ${
                                            selectedJob.is_bookmarked
                                                ? 'border-ws-action bg-ws-tint text-ws-action'
                                                : 'border-ws-edge bg-ws-paper text-ws-ink hover:bg-ws-tint'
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

                                    <div className="border-ws-edge bg-ws-paper text-ws-soft mt-1 flex flex-col gap-1 rounded-xl border p-3 text-xs">
                                        <div className="flex items-center justify-between">
                                            <span>Kuota lamaran hari ini</span>
                                            <span className="text-ws-ink font-semibold tabular-nums">
                                                {kuota && kuota.batas !== null && kuota.tersisa !== null
                                                    ? `${kuota.tersisa} / ${kuota.batas}`
                                                    : 'Belum ditetapkan'}
                                            </span>
                                        </div>
                                        <span className="text-[11px]">Tingkat {tingkatPengalaman} · 1 kuota per lamaran</span>
                                    </div>
                                </div>

                                <div className="bg-ws-edge h-px" />

                                {/* About the Client */}
                                <div className="flex flex-col gap-3.5">
                                    <h3 className="text-ws-ink text-sm font-bold">Tentang Klien</h3>

                                    <div className="flex flex-col gap-1">
                                        {selectedJob.klien_profile_id ? (
                                            <Link
                                                href={`/profil/klien/${selectedJob.klien_profile_id}`}
                                                className="text-ws-ink hover:text-ws-action inline-flex items-center gap-1 self-start text-sm font-semibold underline-offset-2 transition-colors hover:underline"
                                            >
                                                <span>{selectedJob.klien_nama}</span>
                                                <span className="material-symbols-outlined text-[15px]">open_in_new</span>
                                            </Link>
                                        ) : (
                                            <p className="text-ws-ink text-sm font-semibold">{selectedJob.klien_nama}</p>
                                        )}
                                        <p className="text-ws-soft text-xs">{selectedJob.klien_jenis}</p>
                                    </div>

                                    {selectedJob.klien_rating_avg !== null && selectedJob.klien_rating_avg !== undefined ? (
                                        <div className="flex items-center gap-1.5 text-xs">
                                            <span className="material-symbols-outlined text-[16px] text-amber-500">star</span>
                                            <span className="text-ws-ink font-bold tabular-nums">{selectedJob.klien_rating_avg.toFixed(1)}</span>
                                            <span className="text-ws-soft">dari {selectedJob.klien_rating_count ?? 0} ulasan</span>
                                        </div>
                                    ) : (
                                        <p className="text-ws-soft text-xs">Belum ada ulasan proyek</p>
                                    )}

                                    <div className="text-ws-ink flex flex-col gap-2.5 text-xs">
                                        <div>
                                            <p className="font-semibold">{selectedJob.klien_alamat?.trim() || 'Indonesia'}</p>
                                            <p className="text-ws-soft">Lokasi organisasi</p>
                                        </div>

                                        <div>
                                            <p className="font-semibold tabular-nums">{selectedJob.klien_lowongan_count ?? 1} lowongan diposting</p>
                                            <p className="text-ws-soft tabular-nums">
                                                {selectedJob.klien_lowongan_aktif_count ?? 1} lowongan sedang aktif
                                            </p>
                                        </div>

                                        <div>
                                            <p className="font-semibold tabular-nums">{selectedJob.klien_proyek_selesai_count ?? 0} proyek selesai</p>
                                            <p className="text-ws-soft tabular-nums">
                                                Total nilai proyek: {formatRupiahRingkas(selectedJob.klien_total_nilai_proyek ?? 0)}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </DialogContent>
                </Dialog>
            )}
        </JobMateProyekShell>
    );
}
