import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import {
    Bookmark,
    Building2,
    Calendar,
    ExternalLink,
    Filter,
    MapPin,
    RotateCcw,
    Search,
    ShieldCheck,
    Users,
} from 'lucide-react';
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

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
    {
        title: 'Cari Lowongan',
        href: '/lowongan',
    },
];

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
    const searchInputRef = useRef<HTMLInputElement>(null);

    // Defensive guards on props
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
    const [selectedKategori, setSelectedKategori] = useState<string>(
        safeFilters?.kategori_id ? String(safeFilters.kategori_id) : ''
    );
    const [minAnggaran, setMinAnggaran] = useState<string | number>(safeFilters?.min_anggaran || '');
    const [maxAnggaran, setMaxAnggaran] = useState<string | number>(safeFilters?.max_anggaran || '');
    const [sortBy, setSortBy] = useState<string>(safeFilters?.sort || 'terbaru');
    const [showFilterDrawer, setShowFilterDrawer] = useState<boolean>(false);

    // Selected job for detail preview
    const [selectedJobId, setSelectedJobId] = useState<number | null>(() => {
        return safeData.length > 0 ? safeData[0].id : null;
    });

    // Bookmark animation state
    const [bookmarkingId, setBookmarkingId] = useState<number | null>(null);

    // Sync selectedJobId if safeData changes
    useEffect(() => {
        if (safeData.length > 0) {
            if (!selectedJobId || !safeData.some((j) => j.id === selectedJobId)) {
                setSelectedJobId(safeData[0].id);
            }
        } else {
            setSelectedJobId(null);
        }
    }, [safeData, selectedJobId]);

    // Active selected job
    const selectedJob: LowonganItem | null = useMemo(() => {
        if (!selectedJobId || safeData.length === 0) return safeData[0] || null;
        return safeData.find((j) => j.id === selectedJobId) || safeData[0] || null;
    }, [selectedJobId, safeData]);

    // Keyboard shortcut Ctrl+K / Cmd+K
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                searchInputRef.current?.focus();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    // Format currency IDR
    const formatRupiah = (val: number | string | null | undefined): string => {
        const num = Number(val) || 0;
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            maximumFractionDigits: 0,
        }).format(num);
    };

    // Apply filters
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

        const cleanParams = Object.fromEntries(
            Object.entries(params).filter(([, v]) => v !== undefined && v !== '')
        );

        router.get('/lowongan', cleanParams, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        applyFilters();
    };

    const handleModeChange = (mode: string) => {
        setSelectedMode(mode);
        applyFilters({ mode: mode || undefined });
    };

    const handleKategoriChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const val = e.target.value;
        setSelectedKategori(val);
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
        router.get('/lowongan', {}, { preserveState: true });
    };

    // Toggle bookmark
    const handleToggleBookmark = (jobId: number, e?: React.MouseEvent) => {
        if (e) e.stopPropagation();
        setBookmarkingId(jobId);

        router.post(
            `/lowongan/${jobId}/bookmark`,
            {},
            {
                preserveScroll: true,
                onFinish: () => setBookmarkingId(null),
            }
        );
    };

    const hasActiveFilters = Boolean(
        searchQuery ||
        selectedMode ||
        selectedKategori ||
        minAnggaran ||
        maxAnggaran ||
        (sortBy && sortBy !== 'terbaru')
    );

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Cari & Temukan Lowongan - JobMate" />

            <div className="flex flex-col gap-6 p-6 min-h-screen bg-neutral-950 text-neutral-100">
                {/* Welcome & Discovery Banner (Dashboard Style) */}
                <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-teal-600 via-emerald-600 to-teal-700 p-6 text-white shadow-md md:p-8">
                    <div className="relative z-10 max-w-2xl">
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-semibold text-white backdrop-blur-xs">
                                UC-13 Discovery
                            </span>
                            <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-semibold text-white backdrop-blur-xs">
                                {safeLowonganList?.total ?? 0} Lowongan Aktif
                            </span>
                        </div>
                        <h1 className="mt-3 text-2xl font-bold tracking-tight md:text-3xl">
                            Eksplorasi Lowongan Proyek & Karier
                        </h1>
                        <p className="mt-2 text-sm text-teal-50 md:text-base">
                            Temukan peluang freelance dan karier terpercaya dari mitra klien UMKM terverifikasi di seluruh Indonesia.
                        </p>

                        <div className="mt-5 flex flex-wrap items-center gap-3">
                            <Link
                                href="/lowongan/tersimpan"
                                className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-xs font-bold text-teal-800 shadow transition hover:bg-teal-50"
                            >
                                <Bookmark className="h-4 w-4 fill-amber-500 text-amber-500" />
                                <span>Buka Lowongan Tersimpan</span>
                            </Link>
                        </div>
                    </div>

                    <div className="absolute -right-8 -bottom-8 h-48 w-48 rounded-full bg-white/10 blur-2xl" />
                </div>

                {/* Search & Filter Controls Surface */}
                <div className="rounded-2xl border border-neutral-800 bg-neutral-900/90 p-5 shadow-sm">
                    {/* Search Bar */}
                    <form onSubmit={handleSearchSubmit} className="flex flex-col gap-3 md:flex-row md:items-center">
                        <div className="relative flex-1">
                            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-neutral-500">
                                <Search className="h-5 w-5" />
                            </div>
                            <input
                                ref={searchInputRef}
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Cari lowongan berdasarkan judul, deskripsi, atau nama klien..."
                                className="w-full rounded-xl border border-neutral-700 bg-neutral-950 py-3 pl-11 pr-24 text-sm text-white placeholder:text-neutral-500 transition focus:border-teal-500 focus:bg-neutral-900 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                            />
                            <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                                <kbd className="hidden rounded border border-neutral-700 bg-neutral-800 px-2 py-0.5 text-[11px] font-semibold text-neutral-400 sm:inline-block">
                                    Ctrl+K
                                </kbd>
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-600 px-6 py-3 text-sm font-semibold text-white shadow transition hover:bg-teal-500 active:scale-[0.99]"
                        >
                            <Search className="h-4 w-4" />
                            <span>Cari</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => setShowFilterDrawer(!showFilterDrawer)}
                            className="inline-flex items-center justify-center gap-2 rounded-xl border border-neutral-700 bg-neutral-800 px-4 py-3 text-sm font-semibold text-neutral-200 shadow transition hover:bg-neutral-700 md:hidden"
                        >
                            <Filter className="h-4 w-4" />
                            <span>Filter</span>
                        </button>
                    </form>

                    {/* Filter Toolbar */}
                    <div className={`mt-4 pt-4 border-t border-neutral-800 flex-wrap items-center justify-between gap-4 ${showFilterDrawer ? 'flex' : 'hidden md:flex'}`}>
                        {/* Segmented Mode Control Pills */}
                        <div className="flex items-center gap-1.5 rounded-xl bg-neutral-950 p-1 border border-neutral-800">
                            <button
                                type="button"
                                onClick={() => handleModeChange('')}
                                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                                    selectedMode === ''
                                        ? 'bg-teal-600/20 text-teal-300 border border-teal-500/30'
                                        : 'text-neutral-400 hover:text-white'
                                }`}
                            >
                                Semua Mode
                            </button>
                            <button
                                type="button"
                                onClick={() => handleModeChange('Freelance')}
                                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                                    selectedMode === 'Freelance'
                                        ? 'bg-teal-600/20 text-teal-300 border border-teal-500/30'
                                        : 'text-neutral-400 hover:text-white'
                                }`}
                            >
                                Mode Freelance
                            </button>
                            <button
                                type="button"
                                onClick={() => handleModeChange('Karier')}
                                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                                    selectedMode === 'Karier'
                                        ? 'bg-teal-600/20 text-teal-300 border border-teal-500/30'
                                        : 'text-neutral-400 hover:text-white'
                                }`}
                            >
                                Mode Karier
                            </button>
                        </div>

                        {/* Dropdowns: Kategori & Sort */}
                        <div className="flex flex-wrap items-center gap-3">
                            {/* Kategori Dropdown */}
                            <div className="flex items-center gap-2">
                                <label htmlFor="kategori-select" className="text-xs font-medium text-neutral-400">
                                    Keahlian:
                                </label>
                                <select
                                    id="kategori-select"
                                    value={selectedKategori}
                                    onChange={handleKategoriChange}
                                    className="rounded-xl border border-neutral-700 bg-neutral-950 px-3 py-2 text-xs font-medium text-neutral-200 focus:border-teal-500 focus:outline-none"
                                >
                                    <option value="">Semua Kategori</option>
                                    {safeKategori.map((k) => (
                                        <option key={k.id} value={k.id}>
                                            {k.nama}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Sort Dropdown */}
                            <div className="flex items-center gap-2">
                                <label htmlFor="sort-select" className="text-xs font-medium text-neutral-400">
                                    Urutkan:
                                </label>
                                <select
                                    id="sort-select"
                                    value={sortBy}
                                    onChange={handleSortChange}
                                    className="rounded-xl border border-neutral-700 bg-neutral-950 px-3 py-2 text-xs font-medium text-neutral-200 focus:border-teal-500 focus:outline-none"
                                >
                                    <option value="terbaru">Terbaru Diterbitkan</option>
                                    <option value="tenggat">Tenggat Terdekat</option>
                                    <option value="budget_tinggi">Anggaran Tertinggi</option>
                                    <option value="relevan">Paling Relevan</option>
                                </select>
                            </div>

                            {hasActiveFilters && (
                                <button
                                    type="button"
                                    onClick={handleResetFilters}
                                    className="inline-flex items-center gap-1 text-xs font-medium text-rose-400 hover:text-rose-300 transition"
                                >
                                    <RotateCcw className="h-3 w-3" />
                                    <span>Reset Filter</span>
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                {/* Result Status Indicator */}
                <div className="flex items-center justify-between text-xs text-neutral-400">
                    <span>
                        Menampilkan <strong className="text-white">{safeData.length}</strong> dari{' '}
                        <strong className="text-white">{safeLowonganList?.total ?? 0}</strong> lowongan aktif
                    </span>
                    <span>
                        Halaman {safeLowonganList?.current_page ?? 1} dari {safeLowonganList?.last_page || 1}
                    </span>
                </div>

                {/* Main Content Area: 2 Columns */}
                {safeData.length === 0 ? (
                    /* Empty State */
                    <div className="rounded-2xl border border-dashed border-neutral-800 bg-neutral-900/40 p-12 text-center shadow-sm">
                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-950/60 text-teal-400 border border-teal-800/40">
                            <Search className="h-7 w-7" />
                        </div>
                        <h3 className="mt-4 text-base font-semibold text-white">
                            Belum ada lowongan yang sesuai
                        </h3>
                        <p className="mt-2 text-sm text-neutral-400 max-w-md mx-auto leading-relaxed">
                            Coba sesuaikan kata kunci pencarian, ubah filter kategori keahlian, atau periksa kembali nanti untuk lowongan terbaru.
                        </p>
                        <div className="mt-6 flex justify-center gap-3">
                            {hasActiveFilters ? (
                                <button
                                    onClick={handleResetFilters}
                                    className="rounded-xl bg-teal-600 px-4 py-2 text-xs font-semibold text-white shadow hover:bg-teal-500 transition"
                                >
                                    Reset Semua Filter
                                </button>
                            ) : (
                                <Link
                                    href="/dashboard"
                                    className="rounded-xl bg-teal-600 px-4 py-2 text-xs font-semibold text-white shadow hover:bg-teal-500 transition"
                                >
                                    Kembali ke Dashboard
                                </Link>
                            )}
                        </div>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
                        {/* Column 1: Job Cards List (5 Cols on large screen) */}
                        <div className="space-y-4 lg:col-span-5">
                            {safeData.map((job) => {
                                const isSelected = selectedJob?.id === job.id;

                                return (
                                    <div
                                        key={job.id}
                                        onClick={() => setSelectedJobId(job.id)}
                                        className={`cursor-pointer rounded-2xl border p-5 transition-all duration-200 ${
                                            isSelected
                                                ? 'border-teal-500/80 bg-neutral-900 shadow-md ring-2 ring-teal-500/20'
                                                : 'border-neutral-800 bg-neutral-900/80 hover:border-neutral-700 hover:bg-neutral-900'
                                        }`}
                                    >
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-2 mb-2 flex-wrap">
                                                    <span
                                                        className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold border ${
                                                            job.mode === 'Freelance'
                                                                ? 'bg-amber-950/50 text-amber-300 border-amber-800/40'
                                                                : 'bg-indigo-950/50 text-indigo-300 border-indigo-800/40'
                                                        }`}
                                                    >
                                                        {job.mode}
                                                    </span>
                                                    {job.kategori && (
                                                        <span className="inline-flex items-center rounded-md bg-neutral-800 px-2 py-0.5 text-[11px] font-medium text-neutral-300 border border-neutral-700/50">
                                                            {job.kategori.nama}
                                                        </span>
                                                    )}
                                                </div>

                                                <h3 className="font-bold text-white line-clamp-2 hover:text-teal-400 transition">
                                                    {job.judul}
                                                </h3>

                                                <div className="mt-1.5 flex items-center gap-1.5 text-xs text-neutral-400">
                                                    <Building2 className="h-3.5 w-3.5 flex-shrink-0 text-neutral-500" />
                                                    <span className="truncate">
                                                        {job.klien?.nama_organisasi || 'Klien UMKM'}
                                                    </span>
                                                    <span>•</span>
                                                    <MapPin className="h-3.5 w-3.5 flex-shrink-0 text-neutral-500" />
                                                    <span className="truncate">
                                                        {job.klien?.alamat || 'Indonesia'}
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Bookmark Toggle Button */}
                                            <button
                                                type="button"
                                                title={job.is_bookmarked ? 'Hapus dari tersimpan' : 'Simpan lowongan ini'}
                                                disabled={bookmarkingId === job.id}
                                                onClick={(e) => handleToggleBookmark(job.id, e)}
                                                className={`rounded-xl p-2 transition ${
                                                    job.is_bookmarked
                                                        ? 'text-amber-400 bg-amber-950/40 border border-amber-800/40'
                                                        : 'text-neutral-500 hover:bg-neutral-800 hover:text-neutral-200'
                                                }`}
                                            >
                                                <Bookmark
                                                    className={`h-5 w-5 ${job.is_bookmarked ? 'fill-amber-400 text-amber-400' : ''}`}
                                                />
                                            </button>
                                        </div>

                                        {/* Excerpt */}
                                        <p className="mt-3 text-xs leading-relaxed text-neutral-400 line-clamp-2">
                                            {job.deskripsi}
                                        </p>

                                        {/* Meta Footer */}
                                        <div className="mt-4 flex items-center justify-between border-t border-neutral-800/80 pt-3 text-xs text-neutral-400">
                                            <span className="font-bold text-teal-400">
                                                {formatRupiah(job.anggaran_min)} - {formatRupiah(job.anggaran_maks)}
                                            </span>
                                            <div className="flex items-center gap-3">
                                                {job.tenggat_formatted && (
                                                    <span className="flex items-center gap-1 text-neutral-400">
                                                        <Calendar className="h-3.5 w-3.5" />
                                                        {job.tenggat_formatted}
                                                    </span>
                                                )}
                                                <span className="flex items-center gap-1 text-neutral-400">
                                                    <Users className="h-3.5 w-3.5" />
                                                    {job.pelamar_count}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}

                            {/* Pagination Links */}
                            {safeLowonganList?.links && safeLowonganList.links.length > 3 && (
                                <div className="flex flex-wrap items-center justify-center gap-1.5 pt-4">
                                    {safeLowonganList.links.map((link, idx) => (
                                        <button
                                            key={idx}
                                            disabled={!link.url}
                                            onClick={() => {
                                                if (link.url) router.visit(link.url, { preserveScroll: true });
                                            }}
                                            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                                                link.active
                                                    ? 'bg-teal-600 text-white shadow'
                                                    : link.url
                                                    ? 'bg-neutral-900 text-neutral-300 hover:bg-neutral-800 border border-neutral-800'
                                                    : 'cursor-not-allowed text-neutral-600'
                                            }`}
                                            dangerouslySetInnerHTML={{ __html: link.label || '' }}
                                        />
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Column 2: Sticky Job Detail Panel (7 Cols on large screen) */}
                        <div className="lg:col-span-7">
                            {selectedJob ? (
                                <div className="sticky top-6 rounded-2xl border border-neutral-800 bg-neutral-900 p-6 shadow-sm">
                                    {/* Top Meta & Badges */}
                                    <div className="flex items-start justify-between gap-4">
                                        <div>
                                            <div className="flex items-center gap-2 mb-2 flex-wrap">
                                                <span
                                                    className={`inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-semibold border ${
                                                        selectedJob.mode === 'Freelance'
                                                            ? 'bg-amber-950/50 text-amber-300 border-amber-800/40'
                                                            : 'bg-indigo-950/50 text-indigo-300 border-indigo-800/40'
                                                    }`}
                                                >
                                                    Mode {selectedJob.mode}
                                                </span>
                                                {selectedJob.kategori && (
                                                    <span className="inline-flex items-center rounded-md bg-teal-950/50 border border-teal-800/40 px-2.5 py-0.5 text-xs font-medium text-teal-300">
                                                        {selectedJob.kategori.nama}
                                                    </span>
                                                )}
                                                <span className="inline-flex items-center gap-1 rounded-md bg-emerald-950/50 border border-emerald-800/40 px-2.5 py-0.5 text-xs font-medium text-emerald-300">
                                                    <ShieldCheck className="h-3.5 w-3.5" />
                                                    <span>Klien Terverifikasi</span>
                                                </span>
                                            </div>

                                            <h2 className="text-xl font-bold text-white md:text-2xl">
                                                {selectedJob.judul}
                                            </h2>

                                            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-neutral-400">
                                                <span className="font-semibold text-neutral-200">
                                                    {selectedJob.klien?.nama_organisasi || 'Klien UMKM'}
                                                </span>
                                                <span>•</span>
                                                <span>{selectedJob.klien?.jenis || 'UMKM'}</span>
                                                <span>•</span>
                                                <span>{selectedJob.klien?.alamat || 'Indonesia'}</span>
                                            </div>
                                        </div>

                                        {/* Action Bookmark */}
                                        <button
                                            type="button"
                                            onClick={() => handleToggleBookmark(selectedJob.id)}
                                            className={`flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                                                selectedJob.is_bookmarked
                                                    ? 'border-amber-800/60 bg-amber-950/50 text-amber-300'
                                                    : 'border-neutral-700 bg-neutral-800 text-neutral-300 hover:bg-neutral-700'
                                            }`}
                                        >
                                            <Bookmark
                                                className={`h-4 w-4 ${selectedJob.is_bookmarked ? 'fill-amber-400 text-amber-400' : ''}`}
                                            />
                                            <span>{selectedJob.is_bookmarked ? 'Tersimpan' : 'Simpan'}</span>
                                        </button>
                                    </div>

                                    {/* Key Stats Bar */}
                                    <div className="mt-6 grid grid-cols-2 gap-4 rounded-xl border border-neutral-800 bg-neutral-950 p-4 sm:grid-cols-3">
                                        <div>
                                            <span className="text-[11px] font-medium text-neutral-400 uppercase tracking-wider">
                                                Rentang Anggaran
                                            </span>
                                            <p className="mt-1 text-sm font-bold text-teal-400">
                                                {formatRupiah(selectedJob.anggaran_min)} - {formatRupiah(selectedJob.anggaran_maks)}
                                            </p>
                                        </div>

                                        <div>
                                            <span className="text-[11px] font-medium text-neutral-400 uppercase tracking-wider">
                                                Batas Tenggat
                                            </span>
                                            <p className="mt-1 text-sm font-semibold text-white">
                                                {selectedJob.tenggat_formatted || 'Fleksibel'}
                                            </p>
                                        </div>

                                        <div>
                                            <span className="text-[11px] font-medium text-neutral-400 uppercase tracking-wider">
                                                Total Pelamar
                                            </span>
                                            <p className="mt-1 text-sm font-semibold text-white">
                                                {selectedJob.pelamar_count} Freelancer
                                            </p>
                                        </div>
                                    </div>

                                    {/* Action Bar (Apply & Bookmark Link) */}
                                    <div className="mt-6 flex items-center gap-3">
                                        <a
                                            href={`/lamaran/buat?lowongan_id=${selectedJob.id}`}
                                            className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-teal-600 px-6 py-3 text-sm font-bold text-white shadow transition hover:bg-teal-500 active:scale-[0.99]"
                                        >
                                            <span>Kirim Lamaran Sekarang</span>
                                            <ExternalLink className="h-4 w-4" />
                                        </a>

                                        <Link
                                            href="/lowongan/tersimpan"
                                            className="inline-flex items-center justify-center rounded-xl border border-neutral-700 bg-neutral-800 px-4 py-3 text-sm font-semibold text-neutral-200 shadow transition hover:bg-neutral-700"
                                        >
                                            Catatan Bookmark
                                        </Link>
                                    </div>

                                    {/* Job Description */}
                                    <div className="mt-8 border-t border-neutral-800 pt-6">
                                        <h3 className="text-sm font-bold uppercase tracking-wider text-white">
                                            Deskripsi & Kebutuhan Pekerjaan
                                        </h3>
                                        <div className="mt-3 whitespace-pre-line text-sm leading-relaxed text-neutral-300">
                                            {selectedJob.deskripsi}
                                        </div>
                                    </div>

                                    {/* Client Overview Card */}
                                    <div className="mt-8 rounded-xl border border-neutral-800 bg-neutral-950/60 p-4">
                                        <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-300">
                                            Tentang Klien Pemberi Kerja
                                        </h4>
                                        <div className="mt-3 space-y-2 text-xs text-neutral-400">
                                            <div className="flex justify-between">
                                                <span className="text-neutral-500">Nama Usaha / Mitra:</span>
                                                <span className="font-semibold text-neutral-200">
                                                    {selectedJob.klien?.nama_organisasi || 'Klien UMKM'}
                                                </span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-neutral-500">Kategori Bisnis:</span>
                                                <span>{selectedJob.klien?.jenis || 'UMKM'}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-neutral-500">Lokasi:</span>
                                                <span>{selectedJob.klien?.alamat || 'Indonesia'}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-neutral-500">Kontak Person:</span>
                                                <span>{selectedJob.klien?.nama_kontak || 'Klien'}</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Escrow Tips */}
                                    <div className="mt-6 flex items-start gap-3 rounded-xl border border-teal-800/40 bg-teal-950/30 p-4 text-xs text-teal-200">
                                        <ShieldCheck className="h-5 w-5 flex-shrink-0 text-teal-400" />
                                        <p className="leading-relaxed">
                                            <strong>Jaminan Pembayaran Escrow JobMate:</strong> Pembayaran proyek freelance Anda diamankan dalam rekening penampungan bersama (escrow) sebelum Anda mulai bekerja.
                                        </p>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex h-96 items-center justify-center rounded-2xl border border-dashed border-neutral-800 bg-neutral-900/40 p-8 text-center text-sm text-neutral-500">
                                    Pilih salah satu kartu lowongan untuk melihat rincian lengkapnya.
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
