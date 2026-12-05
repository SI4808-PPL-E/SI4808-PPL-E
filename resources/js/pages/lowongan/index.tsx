import DynamicIslandNav from '@/components/dynamic-island-nav';
import { Head, Link, router, usePage } from '@inertiajs/react';
import React, { useEffect, useMemo, useRef, useState } from 'react';

interface KategoriItem {
    id: number;
    nama: string;
}

interface LowonganItem {
    id: number;
    judul: string;
    deskripsi: string;
    mode: string;
    status: string;
    anggaran_min: number;
    anggaran_maks: number;
    tenggat: string | null;
    tenggat_formatted: string;
    is_bookmarked: boolean;
    kategori: KategoriItem | null;
    klien: {
        id?: number | null;
        nama_organisasi: string;
        jenis: string;
        alamat: string;
        nama_kontak: string;
    } | null;
    pelamar_count: number;
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface PaginatedLowongan {
    data: LowonganItem[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    links: PaginationLink[];
}

interface IndexProps {
    lowonganList?: PaginatedLowongan;
    kategori?: KategoriItem[];
    filters?: {
        q?: string;
        mode?: string;
        kategori_id?: string | number;
        min_anggaran?: string | number;
        max_anggaran?: string | number;
        sort?: string;
    };
}

export default function IndexLowongan({
    lowonganList = {
        data: [],
        current_page: 1,
        last_page: 1,
        per_page: 10,
        total: 0,
        links: [],
    },
    kategori = [],
    filters = {},
}: IndexProps) {
    const { auth, flash } = usePage().props as {
        auth?: {
            user?: {
                id: number;
                name: string;
                email: string;
                role?: string;
            };
        };
        flash?: {
            success?: string | null;
            error?: string | null;
        };
    };

    const userName = auth?.user?.name ?? 'Pengguna';
    const userEmail = auth?.user?.email ?? '';
    const userRole = auth?.user?.role ?? 'Freelancer';
    const isFreelancer = userRole === 'Freelancer';

    const [toastMessage, setToastMessage] = useState<string | null>(null);

    useEffect(() => {
        if (flash?.success) {
            setToastMessage(flash.success);
            const t = window.setTimeout(() => setToastMessage(null), 3200);
            return () => window.clearTimeout(t);
        }
    }, [flash?.success]);

    const modalInputRef = useRef<HTMLInputElement>(null);

    const safeLowonganList = lowonganList || {
        data: [],
        current_page: 1,
        last_page: 1,
        per_page: 10,
        total: 0,
        links: [],
    };

    const safeData: LowonganItem[] = useMemo(() => {
        return Array.isArray(safeLowonganList?.data) ? safeLowonganList.data : [];
    }, [safeLowonganList?.data]);

    const safeKategori: KategoriItem[] = Array.isArray(kategori) ? kategori : [];
    const safeFilters = filters || {};

    // Filter states
    const [searchQuery, setSearchQuery] = useState<string>(safeFilters?.q || '');
    const [selectedMode, setSelectedMode] = useState<string>(safeFilters?.mode || '');
    const [selectedKategori, setSelectedKategori] = useState<string>(safeFilters?.kategori_id ? String(safeFilters.kategori_id) : '');
    const [minAnggaran, setMinAnggaran] = useState<string | number>(safeFilters?.min_anggaran || '');
    const [maxAnggaran, setMaxAnggaran] = useState<string | number>(safeFilters?.max_anggaran || '');
    const [sortBy, setSortBy] = useState<string>(safeFilters?.sort || 'terbaru');
    const [showBudgetFilter, setShowBudgetFilter] = useState<boolean>(false);

    // Upwork-style Quick Search Command Overlay
    const [searchModalOpen, setSearchModalOpen] = useState<boolean>(false);

    // Visited jobs persistence (shared with Dashboard)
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

    const markJobViewed = (jobId: number) => {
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

    // Selected job for right-hand detail preview
    const [selectedJobId, setSelectedJobId] = useState<number | null>(() => {
        return safeData.length > 0 ? safeData[0].id : null;
    });
    const [bookmarkingId, setBookmarkingId] = useState<number | null>(null);

    useEffect(() => {
        if (safeData.length > 0) {
            if (!selectedJobId || !safeData.some((j) => j.id === selectedJobId)) {
                setSelectedJobId(safeData[0].id);
            }
        } else {
            setSelectedJobId(null);
        }
    }, [safeData, selectedJobId]);

    const selectedJob: LowonganItem | null = useMemo(() => {
        if (!selectedJobId || safeData.length === 0) return safeData[0] || null;
        return safeData.find((j) => j.id === selectedJobId) || safeData[0] || null;
    }, [selectedJobId, safeData]);

    // Ctrl+K / Cmd+K opens the Upwork-style Quick Search Overlay
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                setSearchModalOpen(true);
            } else if (e.key === 'Escape' && searchModalOpen) {
                setSearchModalOpen(false);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [searchModalOpen]);

    useEffect(() => {
        if (searchModalOpen) {
            window.setTimeout(() => modalInputRef.current?.focus(), 20);
        }
    }, [searchModalOpen]);

    const formatRupiah = (val: number | string | null | undefined): string => {
        const num = Number(val) || 0;
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            maximumFractionDigits: 0,
        }).format(num);
    };

    const formatRentang = (min: number, maks: number): string => {
        if (min > 0 && maks > 0 && min !== maks) {
            return `${formatRupiah(min)} - ${formatRupiah(maks)}`;
        }
        if (min > 0) return formatRupiah(min);
        if (maks > 0) return formatRupiah(maks);
        return 'Anggaran didiskusikan';
    };

    const applyFilters = (newParams: Record<string, unknown> = {}) => {
        const params: Record<string, unknown> = {
            q: searchQuery || undefined,
            mode: selectedMode || undefined,
            kategori_id: selectedKategori || undefined,
            min_anggaran: minAnggaran || undefined,
            max_anggaran: maxAnggaran || undefined,
            sort: sortBy || undefined,
            ...newParams,
        };

        const cleanParams = Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== ''));

        router.get('/lowongan', cleanParams, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setSearchModalOpen(false);
        applyFilters();
    };

    const handleModeChange = (mode: string) => {
        setSelectedMode(mode);
        applyFilters({ mode: mode || undefined });
    };

    const handleKategoriChange = (val: string) => {
        setSelectedKategori(val);
        setSearchModalOpen(false);
        applyFilters({ kategori_id: val || undefined });
    };

    const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const val = e.target.value;
        setSortBy(val);
        applyFilters({ sort: val || undefined });
    };

    const handleResetFilters = () => {
        setSearchQuery('');
        setSelectedMode('');
        setSelectedKategori('');
        setMinAnggaran('');
        setMaxAnggaran('');
        setSortBy('terbaru');
        setShowBudgetFilter(false);
        router.get('/lowongan', {}, { preserveState: true });
    };

    const handleToggleBookmark = (jobId: number, e?: React.MouseEvent) => {
        if (e) e.stopPropagation();
        if (bookmarkingId === jobId) return;
        setBookmarkingId(jobId);

        router.post(
            `/lowongan/${jobId}/bookmark`,
            {},
            {
                preserveState: true,
                preserveScroll: true,
                onFinish: () => setBookmarkingId(null),
            },
        );
    };

    const handleSelectJob = (jobId: number) => {
        setSelectedJobId(jobId);
        markJobViewed(jobId);
    };

    const hasActiveFilters = Boolean(
        searchQuery || selectedMode || selectedKategori || minAnggaran || maxAnggaran || (sortBy && sortBy !== 'terbaru'),
    );

    const bookmarkedInPage = safeData.filter((j) => j.is_bookmarked).length;

    return (
        <div className="min-h-screen bg-white font-sans text-[#0F1115] antialiased">
            <Head title="Cari Lowongan - JobMate" />

            {/* Unified Top-Left Radial Navigation */}
            {isFreelancer || userRole === 'Klien' ? (
                <DynamicIslandNav
                    activeSection="peluang"
                    userName={userName}
                    userEmail={userEmail}
                    tingkatPengalaman={isFreelancer ? 'Freelancer' : 'Klien'}
                    statusVerifikasi="Aktif"
                    isTerverifikasi={true}
                    hasFoto={false}
                    bookmarkCount={bookmarkedInPage}
                    lamaranCount={0}
                    proyekAktifCount={0}
                    portofolioCount={0}
                />
            ) : (
                <header className="sticky top-0 z-40 h-14 border-b border-[#E5E7EB] bg-white/95 backdrop-blur-md">
                    <div className="mx-auto flex h-full max-w-[1280px] items-center justify-between px-5 sm:px-8 lg:px-12">
                        <Link href="/dashboard" className="flex items-center gap-2">
                            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#7C3AED] text-[11px] font-extrabold text-white">
                                JM
                            </span>
                            <span className="text-sm font-bold tracking-tight text-[#0F1115]">JobMate</span>
                        </Link>
                        <div className="flex items-center gap-4 text-xs font-medium">
                            <Link href="/dashboard" className="text-[#5A6270] hover:text-[#0F1115]">
                                Beranda
                            </Link>
                            <Link href="/lowongan" className="font-semibold text-[#0F1115]">
                                Lowongan
                            </Link>
                            {userRole === 'Klien' && (
                                <Link
                                    href="/lowongan/buat"
                                    className="rounded-full bg-[#0F1115] px-3.5 py-1.5 font-semibold text-white hover:bg-[#1F242D]"
                                >
                                    Buat Lowongan
                                </Link>
                            )}
                        </div>
                    </div>
                </header>
            )}

            {/* Main Wide Container (Matches Dashboard Width & Left Orb Safe Lane) */}
            <main
                className={`mx-auto max-w-[1280px] px-5 pb-16 sm:px-8 lg:pr-12 ${isFreelancer || userRole === 'Klien' ? 'pt-10 sm:pt-12 lg:pl-16' : 'pt-8 lg:pl-12'}`}
            >
                <div className="flex flex-col gap-6">
                    {/* Clean Minimal Header */}
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                        <div>
                            <div className="flex items-center gap-2.5">
                                <h1 className="text-2xl font-bold tracking-tight text-[#0F1115] sm:text-[26px]">Cari Lowongan</h1>
                                <span className="rounded-full bg-[#F6F6F9] px-2.5 py-0.5 text-xs font-semibold text-[#5A6270] tabular-nums">
                                    {safeLowonganList.total} aktif
                                </span>
                            </div>
                            <p className="mt-1 text-sm text-[#5A6270]">
                                Jelajahi proyek UMKM dan peluang karier terbaru yang sesuai dengan keahlian Anda.
                            </p>
                        </div>

                        {isFreelancer && (
                            <Link
                                href="/lowongan/tersimpan"
                                className="inline-flex items-center gap-1.5 self-start rounded-full border border-[#E5E7EB] px-4 py-2 text-xs font-semibold text-[#0F1115] transition-colors hover:border-[#7C3AED] hover:text-[#6D28D9] sm:self-auto"
                            >
                                <span className="material-symbols-outlined text-[16px]">bookmark</span>
                                <span>Lowongan Tersimpan</span>
                            </Link>
                        )}
                    </div>

                    {/* Search Bar Trigger (Opens Upwork-style Quick Search Modal) + Filter Controls */}
                    <div className="flex flex-col gap-3.5">
                        <div className="flex flex-col items-stretch gap-2.5 sm:flex-row sm:items-center">
                            <button
                                type="button"
                                onClick={() => setSearchModalOpen(true)}
                                className="flex h-11 flex-1 cursor-text items-center justify-between gap-3 rounded-xl border border-[#E5E7EB] bg-white px-4 text-left transition-colors hover:border-[#9CA3AF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C3AED]"
                            >
                                <span className="flex min-w-0 items-center gap-2.5">
                                    <span className="material-symbols-outlined shrink-0 text-[19px] text-[#5A6270]">search</span>
                                    <span className={`truncate text-sm ${searchQuery ? 'font-medium text-[#0F1115]' : 'text-[#5A6270]'}`}>
                                        {searchQuery || 'Cari lowongan berdasarkan judul, kategori, atau nama klien...'}
                                    </span>
                                </span>
                                <kbd className="hidden shrink-0 items-center rounded-md border border-[#E5E7EB] bg-[#F6F6F9] px-2 py-0.5 text-[11px] font-medium text-[#5A6270] sm:inline-flex">
                                    Ctrl+K
                                </kbd>
                            </button>

                            <div className="flex shrink-0 items-center gap-2">
                                <select
                                    value={selectedKategori}
                                    onChange={(e) => handleKategoriChange(e.target.value)}
                                    aria-label="Filter kategori keahlian"
                                    className="h-11 cursor-pointer rounded-xl border border-[#E5E7EB] bg-white px-3.5 text-xs text-[#0F1115] focus:border-[#7C3AED] focus:outline-none sm:text-sm"
                                >
                                    <option value="">Semua Kategori</option>
                                    {safeKategori.map((kat) => (
                                        <option key={kat.id} value={kat.id}>
                                            {kat.nama}
                                        </option>
                                    ))}
                                </select>

                                <button
                                    type="button"
                                    onClick={() => setShowBudgetFilter((v) => !v)}
                                    aria-expanded={showBudgetFilter}
                                    className={`inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-xl border px-3.5 text-xs font-medium transition-colors sm:text-sm ${
                                        showBudgetFilter || minAnggaran || maxAnggaran
                                            ? 'border-[#7C3AED] bg-[#F5F3FF] text-[#6D28D9]'
                                            : 'border-[#E5E7EB] bg-white text-[#0F1115] hover:bg-[#F9F9FB]'
                                    }`}
                                >
                                    <span className="material-symbols-outlined text-[18px]">tune</span>
                                    <span className="hidden sm:inline">Anggaran</span>
                                </button>
                            </div>
                        </div>

                        {/* Collapsible Budget Filter Row */}
                        {showBudgetFilter && (
                            <form
                                onSubmit={handleSearchSubmit}
                                className="flex flex-wrap items-end gap-3 rounded-xl border border-[#E5E7EB] bg-[#F9F9FB] p-4"
                            >
                                <div className="flex flex-col gap-1">
                                    <label htmlFor="min_anggaran" className="text-[11px] font-semibold text-[#5A6270]">
                                        Anggaran Minimal (Rp)
                                    </label>
                                    <input
                                        id="min_anggaran"
                                        type="number"
                                        min="0"
                                        step="50000"
                                        value={minAnggaran}
                                        onChange={(e) => setMinAnggaran(e.target.value)}
                                        placeholder="Contoh: 500000"
                                        className="h-9 w-44 rounded-lg border border-[#E5E7EB] bg-white px-3 text-xs text-[#0F1115] focus:border-[#7C3AED] focus:outline-none"
                                    />
                                </div>
                                <div className="flex flex-col gap-1">
                                    <label htmlFor="max_anggaran" className="text-[11px] font-semibold text-[#5A6270]">
                                        Anggaran Maksimal (Rp)
                                    </label>
                                    <input
                                        id="max_anggaran"
                                        type="number"
                                        min="0"
                                        step="50000"
                                        value={maxAnggaran}
                                        onChange={(e) => setMaxAnggaran(e.target.value)}
                                        placeholder="Contoh: 5000000"
                                        className="h-9 w-44 rounded-lg border border-[#E5E7EB] bg-white px-3 text-xs text-[#0F1115] focus:border-[#7C3AED] focus:outline-none"
                                    />
                                </div>
                                <button
                                    type="submit"
                                    className="h-9 cursor-pointer rounded-lg bg-[#0F1115] px-4 text-xs font-semibold text-white hover:bg-[#1F242D]"
                                >
                                    Terapkan
                                </button>
                            </form>
                        )}

                        {/* Mode Underline Tabs + Sort */}
                        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E7EB]">
                            <div className="flex items-center gap-6 overflow-x-auto" role="tablist" aria-label="Mode lowongan">
                                {[
                                    { value: '', label: 'Semua Mode' },
                                    { value: 'Freelance', label: 'Mode Freelance' },
                                    { value: 'Karier', label: 'Mode Karier' },
                                ].map((tab) => {
                                    const active = selectedMode === tab.value;
                                    return (
                                        <button
                                            key={tab.label}
                                            type="button"
                                            role="tab"
                                            aria-selected={active}
                                            onClick={() => handleModeChange(tab.value)}
                                            className={`cursor-pointer border-b-2 pb-3 text-sm whitespace-nowrap transition-colors ${
                                                active
                                                    ? 'border-[#7C3AED] font-semibold text-[#0F1115]'
                                                    : 'border-transparent font-medium text-[#5A6270] hover:text-[#0F1115]'
                                            }`}
                                        >
                                            {tab.label}
                                        </button>
                                    );
                                })}
                            </div>

                            <div className="flex items-center gap-3 pb-2">
                                {hasActiveFilters && (
                                    <button
                                        type="button"
                                        onClick={handleResetFilters}
                                        className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#6D28D9] hover:text-[#5B21B6]"
                                    >
                                        <span className="material-symbols-outlined text-[15px]">restart_alt</span>
                                        <span>Reset</span>
                                    </button>
                                )}

                                <select
                                    value={sortBy}
                                    onChange={handleSortChange}
                                    aria-label="Urutkan lowongan"
                                    className="h-8 cursor-pointer rounded-lg border border-[#E5E7EB] bg-[#F9F9FB] px-2.5 text-xs font-medium text-[#0F1115] focus:border-[#7C3AED] focus:outline-none"
                                >
                                    <option value="terbaru">Terbaru</option>
                                    <option value="anggaran_tertinggi">Anggaran Tertinggi</option>
                                    <option value="anggaran_terendah">Anggaran Terendah</option>
                                    <option value="tenggat_terdekat">Tenggat Terdekat</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Results Meta */}
                    <div className="flex items-center justify-between text-xs text-[#5A6270]">
                        <span>
                            Menampilkan <strong className="text-[#0F1115]">{safeData.length}</strong> dari{' '}
                            <strong className="text-[#0F1115]">{safeLowonganList.total}</strong> lowongan aktif
                        </span>
                        <span>
                            Halaman {safeLowonganList.current_page} dari {safeLowonganList.last_page}
                        </span>
                    </div>

                    {/* Master-Detail Split View */}
                    {safeData.length === 0 ? (
                        <div className="flex flex-col items-center gap-3 rounded-2xl bg-[#F9F9FB] px-6 py-16 text-center">
                            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#E5E7EB] bg-white text-[#5A6270]">
                                <span className="material-symbols-outlined text-[24px]">search_off</span>
                            </div>
                            <h2 className="text-base font-semibold text-[#0F1115]">Tidak ada lowongan yang sesuai</h2>
                            <p className="max-w-md text-sm text-[#5A6270]">
                                Coba ubah kata kunci pencarian, kategori, atau rentang anggaran untuk menemukan peluang lainnya.
                            </p>
                            {hasActiveFilters && (
                                <button
                                    type="button"
                                    onClick={handleResetFilters}
                                    className="mt-1 cursor-pointer rounded-full bg-[#0F1115] px-5 py-2 text-xs font-semibold text-white hover:bg-[#1F242D]"
                                >
                                    Reset Semua Filter
                                </button>
                            )}
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
                            {/* Left List Column */}
                            <div className="flex flex-col divide-y divide-[#E5E7EB] lg:col-span-5">
                                {safeData.map((job) => {
                                    const isSelected = selectedJob?.id === job.id;
                                    const isViewed = viewedJobIds.includes(job.id);

                                    return (
                                        <article
                                            key={job.id}
                                            onClick={() => handleSelectJob(job.id)}
                                            className={`flex cursor-pointer flex-col gap-2 rounded-xl px-4 py-5 transition-colors ${
                                                isSelected
                                                    ? 'bg-[#F5F3FF]/80 ring-1 ring-[#7C3AED]/40'
                                                    : isViewed
                                                      ? 'border-l-2 border-[#C4B5FD] bg-[#FAFAFC] pl-3.5 hover:bg-[#F4F4F8]'
                                                      : 'hover:bg-[#FAFAFC]'
                                            }`}
                                        >
                                            <div className="flex items-start justify-between gap-3">
                                                <div className="min-w-0">
                                                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#5A6270]">
                                                        <span>Mode {job.mode}</span>
                                                        <span>·</span>
                                                        <span>{job.pelamar_count} pelamar</span>
                                                        {isViewed && (
                                                            <span className="inline-flex items-center gap-0.5 rounded-full bg-[#F5F3FF] px-1.5 py-0.5 text-[10px] font-semibold text-[#6D28D9]">
                                                                <span className="material-symbols-outlined text-[11px]">visibility</span>
                                                                Dilihat
                                                            </span>
                                                        )}
                                                    </div>
                                                    <h2
                                                        className={`mt-1 text-base leading-snug font-semibold ${
                                                            isViewed && !isSelected ? 'text-[#4B5563]' : 'text-[#0F1115]'
                                                        }`}
                                                    >
                                                        {job.judul}
                                                    </h2>
                                                </div>

                                                {isFreelancer && (
                                                    <button
                                                        type="button"
                                                        disabled={bookmarkingId === job.id}
                                                        onClick={(e) => handleToggleBookmark(job.id, e)}
                                                        aria-label={job.is_bookmarked ? 'Hapus dari tersimpan' : 'Simpan lowongan'}
                                                        aria-pressed={job.is_bookmarked}
                                                        className={`flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors disabled:opacity-50 ${
                                                            job.is_bookmarked
                                                                ? 'bg-[#F5F3FF] text-[#6D28D9]'
                                                                : 'text-[#5A6270] hover:bg-[#F3F4F6] hover:text-[#6D28D9]'
                                                        }`}
                                                    >
                                                        <span
                                                            className="material-symbols-outlined text-[18px]"
                                                            style={{
                                                                fontVariationSettings: job.is_bookmarked ? "'FILL' 1" : "'FILL' 0",
                                                            }}
                                                        >
                                                            bookmark
                                                        </span>
                                                    </button>
                                                )}
                                            </div>

                                            <p className="text-xs text-[#5A6270]">
                                                {formatRentang(job.anggaran_min, job.anggaran_maks)}
                                                {job.tenggat_formatted ? ` · Tenggat ${job.tenggat_formatted}` : ''}
                                            </p>

                                            <p className="line-clamp-2 text-xs leading-relaxed text-[#374151]">{job.deskripsi}</p>

                                            <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] text-[#5A6270]">
                                                {job.kategori && (
                                                    <span className="rounded-full bg-[#F3F4F6] px-2 py-0.5 font-medium text-[#374151]">
                                                        {job.kategori.nama}
                                                    </span>
                                                )}
                                                {job.klien?.id ? (
                                                    <Link
                                                        href={`/profil/klien/${job.klien.id}`}
                                                        onClick={(e) => e.stopPropagation()}
                                                        className="inline-flex items-center gap-1 truncate font-medium text-[#374151] underline-offset-2 transition-colors hover:text-[#6D28D9] hover:underline"
                                                    >
                                                        <span className="material-symbols-outlined text-[13px] text-[#7C3AED]">business</span>
                                                        {job.klien.nama_organisasi || 'Klien JobMate'}
                                                    </Link>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1 truncate">
                                                        <span className="material-symbols-outlined text-[13px] text-[#7C3AED]">business</span>
                                                        {job.klien?.nama_organisasi || 'Klien JobMate'}
                                                    </span>
                                                )}
                                                <span className="inline-flex items-center gap-0.5 truncate">
                                                    <span className="material-symbols-outlined text-[13px]">location_on</span>
                                                    {job.klien?.alamat || 'Indonesia'}
                                                </span>
                                            </div>
                                        </article>
                                    );
                                })}
                            </div>

                            {/* Right Sticky Preview Panel */}
                            {selectedJob && (
                                <aside className="flex flex-col gap-6 rounded-2xl bg-[#F9F9FB] p-6 sm:p-7 lg:sticky lg:top-16 lg:col-span-7">
                                    <div className="flex items-start justify-between gap-4">
                                        <div className="min-w-0">
                                            <div className="flex flex-wrap items-center gap-2 text-xs">
                                                <span className="rounded-full bg-white px-2.5 py-0.5 font-semibold text-[#0F1115]">
                                                    Mode {selectedJob.mode}
                                                </span>
                                                {selectedJob.kategori && (
                                                    <span className="rounded-full bg-[#EDE9FE] px-2.5 py-0.5 font-medium text-[#6D28D9]">
                                                        {selectedJob.kategori.nama}
                                                    </span>
                                                )}
                                            </div>
                                            <h2 className="mt-2.5 text-xl leading-snug font-bold text-[#0F1115] sm:text-2xl">{selectedJob.judul}</h2>
                                            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#5A6270]">
                                                {selectedJob.klien?.id ? (
                                                    <Link
                                                        href={`/profil/klien/${selectedJob.klien.id}`}
                                                        className="inline-flex items-center gap-1 font-medium text-[#0F1115] underline-offset-2 transition-colors hover:text-[#6D28D9] hover:underline"
                                                    >
                                                        <span className="material-symbols-outlined text-[15px] text-[#7C3AED]">business</span>
                                                        <span>{selectedJob.klien.nama_organisasi || 'Klien JobMate'}</span>
                                                        <span className="material-symbols-outlined text-[14px]">open_in_new</span>
                                                    </Link>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1 font-medium text-[#0F1115]">
                                                        <span className="material-symbols-outlined text-[15px] text-[#7C3AED]">business</span>
                                                        {selectedJob.klien?.nama_organisasi || 'Klien JobMate'}
                                                    </span>
                                                )}
                                                {selectedJob.klien?.jenis && (
                                                    <>
                                                        <span>·</span>
                                                        <span>{selectedJob.klien.jenis}</span>
                                                    </>
                                                )}
                                                <span>·</span>
                                                <span className="inline-flex items-center gap-1">
                                                    <span className="material-symbols-outlined text-[14px]">location_on</span>
                                                    {selectedJob.klien?.alamat || 'Indonesia'}
                                                </span>
                                            </div>
                                        </div>

                                        <Link
                                            href={`/lowongan/${selectedJob.id}`}
                                            aria-label="Buka halaman penuh lowongan"
                                            title="Buka halaman penuh"
                                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-[#5A6270] transition-colors hover:text-[#6D28D9]"
                                        >
                                            <span className="material-symbols-outlined text-[18px]">open_in_new</span>
                                        </Link>
                                    </div>

                                    {/* Key Specs Strip */}
                                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                                        <div className="rounded-xl bg-white p-3.5">
                                            <p className="text-[11px] text-[#5A6270]">Rentang Anggaran</p>
                                            <p className="mt-1 text-sm font-bold text-[#0F1115] tabular-nums">
                                                {formatRentang(selectedJob.anggaran_min, selectedJob.anggaran_maks)}
                                            </p>
                                        </div>
                                        <div className="rounded-xl bg-white p-3.5">
                                            <p className="text-[11px] text-[#5A6270]">Batas Tenggat</p>
                                            <p className="mt-1 text-sm font-bold text-[#0F1115]">{selectedJob.tenggat_formatted || 'Fleksibel'}</p>
                                        </div>
                                        <div className="rounded-xl bg-white p-3.5">
                                            <p className="text-[11px] text-[#5A6270]">Total Pelamar</p>
                                            <p className="mt-1 text-sm font-bold text-[#0F1115] tabular-nums">{selectedJob.pelamar_count} pelamar</p>
                                        </div>
                                    </div>

                                    {/* Description */}
                                    <div className="flex flex-col gap-2">
                                        <h3 className="text-xs font-bold tracking-wider text-[#5A6270] uppercase">Deskripsi Pekerjaan</h3>
                                        <p className="text-sm leading-relaxed whitespace-pre-line text-[#1F2937]">{selectedJob.deskripsi}</p>
                                    </div>

                                    {/* Actions */}
                                    <div className="flex flex-wrap items-center gap-3 border-t border-[#E5E7EB] pt-2">
                                        {isFreelancer && (
                                            <>
                                                <Link
                                                    href={`/lamaran/create?lowongan_id=${selectedJob.id}`}
                                                    className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-[#7C3AED] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#6D28D9]"
                                                >
                                                    <span>Lamar Lowongan</span>
                                                    <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                                                </Link>

                                                <button
                                                    type="button"
                                                    disabled={bookmarkingId === selectedJob.id}
                                                    onClick={() => handleToggleBookmark(selectedJob.id)}
                                                    className={`inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-full border px-5 text-sm font-semibold transition-colors disabled:opacity-50 ${
                                                        selectedJob.is_bookmarked
                                                            ? 'border-[#7C3AED] bg-[#F5F3FF] text-[#6D28D9]'
                                                            : 'border-[#0F1115] bg-white text-[#0F1115] hover:bg-[#F3F4F6]'
                                                    }`}
                                                >
                                                    <span
                                                        className="material-symbols-outlined text-[17px]"
                                                        style={{
                                                            fontVariationSettings: selectedJob.is_bookmarked ? "'FILL' 1" : "'FILL' 0",
                                                        }}
                                                    >
                                                        bookmark
                                                    </span>
                                                    <span>{selectedJob.is_bookmarked ? 'Tersimpan' : 'Simpan'}</span>
                                                </button>
                                            </>
                                        )}

                                        <Link
                                            href={`/lowongan/${selectedJob.id}`}
                                            className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-[#5A6270] hover:text-[#0F1115]"
                                        >
                                            <span>Lihat Halaman Penuh</span>
                                            <span className="material-symbols-outlined text-[15px]">open_in_new</span>
                                        </Link>
                                    </div>
                                </aside>
                            )}
                        </div>
                    )}

                    {/* Pagination */}
                    {safeLowonganList.last_page > 1 && (
                        <nav className="flex flex-wrap items-center justify-center gap-1.5 pt-4" aria-label="Navigasi halaman">
                            {safeLowonganList.links.map((link, idx) => {
                                const cleanLabel = link.label.replace(/&laquo;/g, '«').replace(/&raquo;/g, '»');

                                if (!link.url) {
                                    return (
                                        <span key={idx} className="rounded-lg px-3 py-1.5 text-xs text-[#9CA3AF] select-none">
                                            {cleanLabel}
                                        </span>
                                    );
                                }

                                return (
                                    <Link
                                        key={idx}
                                        href={link.url}
                                        preserveScroll
                                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                                            link.active
                                                ? 'bg-[#0F1115] text-white'
                                                : 'bg-[#F9F9FB] text-[#0F1115] hover:bg-[#EDE9FE] hover:text-[#6D28D9]'
                                        }`}
                                    >
                                        {cleanLabel}
                                    </Link>
                                );
                            })}
                        </nav>
                    )}
                </div>
            </main>

            {/* Upwork-Style Quick Search Command Overlay (Ctrl+K) */}
            {searchModalOpen && (
                <div
                    className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-16 sm:pt-24"
                    role="dialog"
                    aria-modal="true"
                    aria-label="Pencarian cepat lowongan"
                >
                    <div className="fixed inset-0 bg-[#0F1115]/35 backdrop-blur-[2px]" onClick={() => setSearchModalOpen(false)} aria-hidden="true" />

                    <div className="relative z-10 w-full max-w-2xl overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white shadow-[0_24px_64px_rgba(15,17,21,0.2)]">
                        <form onSubmit={handleSearchSubmit} className="flex items-center border-b border-[#E5E7EB] px-4">
                            <span className="material-symbols-outlined shrink-0 text-[20px] text-[#5A6270]">search</span>
                            <input
                                ref={modalInputRef}
                                type="search"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Cari lowongan, proyek UMKM, atau nama klien..."
                                className="h-14 flex-1 bg-transparent px-3 text-sm text-[#0F1115] placeholder:text-[#5A6270] focus:outline-none"
                            />
                            <select
                                value={selectedMode}
                                onChange={(e) => setSelectedMode(e.target.value)}
                                aria-label="Pilih mode pencarian"
                                className="h-8 cursor-pointer rounded-lg bg-[#F6F6F9] px-2.5 text-xs font-semibold text-[#0F1115] focus:outline-none"
                            >
                                <option value="">Semua</option>
                                <option value="Freelance">Freelance</option>
                                <option value="Karier">Karier</option>
                            </select>
                            <button
                                type="submit"
                                className="ml-2 h-8 cursor-pointer rounded-lg bg-[#7C3AED] px-3.5 text-xs font-semibold text-white hover:bg-[#6D28D9]"
                            >
                                Cari
                            </button>
                        </form>

                        <div className="flex flex-col gap-2 p-4">
                            <p className="flex items-center gap-1.5 px-2 text-[11px] font-medium text-[#5A6270]">
                                <span className="material-symbols-outlined text-[15px]">lightbulb</span>
                                <span>Coba cari berdasarkan kategori</span>
                            </p>

                            <div className="flex flex-col">
                                {safeKategori.slice(0, 6).map((kat) => (
                                    <button
                                        key={kat.id}
                                        type="button"
                                        onClick={() => handleKategoriChange(String(kat.id))}
                                        className="flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm text-[#0F1115] transition-colors hover:bg-[#F6F6F9] hover:text-[#6D28D9]"
                                    >
                                        <span>{kat.nama}</span>
                                        <span className="material-symbols-outlined text-[16px] text-[#9CA3AF]">north_west</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Flash Toast Feedback */}
            {toastMessage && (
                <div className="fixed right-6 bottom-6 z-50">
                    <div className="flex items-center gap-2.5 rounded-full border border-white/10 bg-[#0F1115] px-5 py-3 text-white shadow-2xl">
                        <span className="material-symbols-outlined text-[18px] text-[#A78BFA]">check_circle</span>
                        <span className="text-xs font-semibold sm:text-sm">{toastMessage}</span>
                    </div>
                </div>
            )}
        </div>
    );
}
