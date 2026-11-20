import JobMateDashboardLayout from '@/layouts/JobMateDashboardLayout';
import { Link, router } from '@inertiajs/react';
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
        <JobMateDashboardLayout title="Cari & Temukan Lowongan - JobMate" activeNav="lowongan">
            <div className="max-w-[1280px] mx-auto w-full px-4 lg:px-8 flex flex-col gap-6">
                {/* Welcome & Discovery Banner (Dashboard Hero Style) */}
                <div className="relative overflow-hidden rounded-2xl bg-[#003739] p-6 text-white shadow-xl md:p-8">
                    <div className="absolute -right-20 -top-24 w-96 h-96 rounded-full bg-[#7bf7e8]/10 blur-3xl pointer-events-none" />
                    <div className="relative z-10 max-w-2xl">
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-[#7bf7e8] text-xs font-semibold tracking-wide">
                                <span className="material-symbols-outlined text-[15px]">search</span>
                                UC-13 Penelusuran Lowongan
                            </span>
                            <span className="inline-flex items-center px-3 py-1 rounded-full bg-white/10 text-[#86bfc2] text-xs font-medium">
                                {safeLowonganList?.total ?? 0} Lowongan Aktif
                            </span>
                        </div>
                        <h1 className="mt-3 text-2xl font-bold tracking-tight text-white md:text-3xl">
                            Eksplorasi Lowongan Proyek & Karier
                        </h1>
                        <p className="mt-2 text-xs text-[#86bfc2] md:text-sm">
                            Temukan peluang freelance dan karier terpercaya dari mitra klien UMKM terverifikasi di seluruh Indonesia dengan jaminan Escrow 100%.
                        </p>

                        <div className="mt-5 flex flex-wrap items-center gap-3">
                            <Link
                                href="/lowongan/tersimpan"
                                className="inline-flex items-center gap-2 rounded-full bg-[#7bf7e8] hover:bg-[#5cdacc] px-4 py-2 text-xs font-bold text-[#007168] shadow transition cursor-pointer"
                            >
                                <Bookmark className="h-4 w-4 fill-[#007168] text-[#007168]" />
                                <span>Buka Lowongan Tersimpan</span>
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Search & Filter Controls Surface */}
                <div className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-xs">
                    {/* Search Bar */}
                    <form onSubmit={handleSearchSubmit} className="flex flex-col gap-3 md:flex-row md:items-center">
                        <div className="relative flex-1">
                            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-gray-400">
                                <Search className="h-5 w-5" />
                            </div>
                            <input
                                ref={searchInputRef}
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Cari lowongan berdasarkan judul, deskripsi, atau nama klien..."
                                className="w-full rounded-xl border border-gray-300 bg-white py-3 pl-11 pr-24 text-sm text-[#181c1d] placeholder:text-gray-400 transition focus:border-[#006a62] focus:outline-none focus:ring-2 focus:ring-[#006a62]/20"
                            />
                            <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                                <kbd className="hidden rounded border border-gray-200 bg-gray-100 px-2 py-0.5 text-[11px] font-semibold text-gray-500 sm:inline-block">
                                    Ctrl+K
                                </kbd>
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#006a62] hover:bg-[#005049] px-6 py-3 text-sm font-semibold text-white shadow transition cursor-pointer"
                        >
                            <Search className="h-4 w-4" />
                            <span>Cari</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => setShowFilterDrawer(!showFilterDrawer)}
                            className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm font-semibold text-[#404849] shadow-xs transition hover:bg-gray-50 md:hidden"
                        >
                            <Filter className="h-4 w-4" />
                            <span>Filter</span>
                        </button>
                    </form>

                    {/* Filter Toolbar */}
                    <div className={`mt-4 pt-4 border-t border-gray-100 flex-wrap items-center justify-between gap-4 ${showFilterDrawer ? 'flex' : 'hidden md:flex'}`}>
                        {/* Segmented Mode Control Pills */}
                        <div className="flex items-center gap-1.5 rounded-xl bg-[#f1f4f4] p-1 border border-gray-200">
                            <button
                                type="button"
                                onClick={() => handleModeChange('')}
                                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                                    selectedMode === ''
                                        ? 'bg-white text-[#003739] shadow-xs'
                                        : 'text-[#404849] hover:text-[#181c1d]'
                                }`}
                            >
                                Semua Mode
                            </button>
                            <button
                                type="button"
                                onClick={() => handleModeChange('Freelance')}
                                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                                    selectedMode === 'Freelance'
                                        ? 'bg-white text-[#003739] shadow-xs'
                                        : 'text-[#404849] hover:text-[#181c1d]'
                                }`}
                            >
                                Mode Freelance
                            </button>
                            <button
                                type="button"
                                onClick={() => handleModeChange('Karier')}
                                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                                    selectedMode === 'Karier'
                                        ? 'bg-white text-[#003739] shadow-xs'
                                        : 'text-[#404849] hover:text-[#181c1d]'
                                }`}
                            >
                                Mode Karier
                            </button>
                        </div>

                        {/* Dropdowns: Kategori & Sort */}
                        <div className="flex flex-wrap items-center gap-3">
                            {/* Kategori Dropdown */}
                            <div className="flex items-center gap-2">
                                <label htmlFor="kategori-select" className="text-xs font-medium text-[#404849]">
                                    Keahlian:
                                </label>
                                <select
                                    id="kategori-select"
                                    value={selectedKategori}
                                    onChange={handleKategoriChange}
                                    className="rounded-xl border border-gray-300 bg-white px-3 py-2 text-xs font-medium text-[#181c1d] focus:border-[#006a62] focus:outline-none"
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
                                <label htmlFor="sort-select" className="text-xs font-medium text-[#404849]">
                                    Urutkan:
                                </label>
                                <select
                                    id="sort-select"
                                    value={sortBy}
                                    onChange={handleSortChange}
                                    className="rounded-xl border border-gray-300 bg-white px-3 py-2 text-xs font-medium text-[#181c1d] focus:border-[#006a62] focus:outline-none"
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
                                    className="inline-flex items-center gap-1 text-xs font-medium text-[#ba1a1a] hover:underline transition"
                                >
                                    <RotateCcw className="h-3 w-3" />
                                    <span>Reset Filter</span>
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                {/* Result Status Indicator */}
                <div className="flex items-center justify-between text-xs text-[#404849]">
                    <span>
                        Menampilkan <strong className="text-[#181c1d]">{safeData.length}</strong> dari{' '}
                        <strong className="text-[#181c1d]">{safeLowonganList?.total ?? 0}</strong> lowongan aktif
                    </span>
                    <span>
                        Halaman {safeLowonganList?.current_page ?? 1} dari {safeLowonganList?.last_page || 1}
                    </span>
                </div>

                {/* Main Content Area: 2 Columns */}
                {safeData.length === 0 ? (
                    /* Empty State */
                    <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-12 text-center shadow-xs">
                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0b4f52]/10 text-[#006a62]">
                            <Search className="h-7 w-7" />
                        </div>
                        <h3 className="mt-4 text-base font-semibold text-[#181c1d]">
                            Belum ada lowongan yang sesuai
                        </h3>
                        <p className="mt-2 text-sm text-[#404849] max-w-md mx-auto leading-relaxed">
                            Coba sesuaikan kata kunci pencarian, ubah filter kategori keahlian, atau periksa kembali nanti untuk lowongan terbaru.
                        </p>
                        <div className="mt-6 flex justify-center gap-3">
                            {hasActiveFilters ? (
                                <button
                                    onClick={handleResetFilters}
                                    className="rounded-xl bg-[#006a62] px-4 py-2 text-xs font-semibold text-white shadow hover:bg-[#005049] transition"
                                >
                                    Reset Semua Filter
                                </button>
                            ) : (
                                <Link
                                    href="/dashboard"
                                    className="rounded-xl bg-[#006a62] px-4 py-2 text-xs font-semibold text-white shadow hover:bg-[#005049] transition"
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
                                                ? 'border-[#006a62] bg-white shadow-md ring-2 ring-[#006a62]/20'
                                                : 'border-gray-200/80 bg-white hover:border-gray-300 shadow-xs'
                                        }`}
                                    >
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-2 mb-2 flex-wrap">
                                                    <span
                                                        className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold border ${
                                                            job.mode === 'Freelance'
                                                                ? 'bg-amber-50 text-amber-800 border-amber-200'
                                                                : 'bg-indigo-50 text-indigo-800 border-indigo-200'
                                                        }`}
                                                    >
                                                        {job.mode}
                                                    </span>
                                                    {job.kategori && (
                                                        <span className="inline-flex items-center rounded-md bg-gray-100 px-2 py-0.5 text-[11px] font-medium text-gray-700">
                                                            {job.kategori.nama}
                                                        </span>
                                                    )}
                                                </div>

                                                <h3 className="font-bold text-[#181c1d] line-clamp-2 hover:text-[#006a62] transition">
                                                    {job.judul}
                                                </h3>

                                                <div className="mt-1.5 flex items-center gap-1.5 text-xs text-[#404849]">
                                                    <Building2 className="h-3.5 w-3.5 flex-shrink-0 text-gray-400" />
                                                    <span className="truncate">
                                                        {job.klien?.nama_organisasi || 'Klien UMKM'}
                                                    </span>
                                                    <span>•</span>
                                                    <MapPin className="h-3.5 w-3.5 flex-shrink-0 text-gray-400" />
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
                                                        ? 'text-amber-500 bg-amber-50 border border-amber-200'
                                                        : 'text-gray-400 hover:bg-gray-100 hover:text-gray-700'
                                                }`}
                                            >
                                                <Bookmark
                                                    className={`h-5 w-5 ${job.is_bookmarked ? 'fill-amber-500 text-amber-500' : ''}`}
                                                />
                                            </button>
                                        </div>

                                        {/* Excerpt */}
                                        <p className="mt-3 text-xs leading-relaxed text-[#404849] line-clamp-2">
                                            {job.deskripsi}
                                        </p>

                                        {/* Meta Footer */}
                                        <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3 text-xs text-[#404849]">
                                            <span className="font-bold text-[#006a62]">
                                                {formatRupiah(job.anggaran_min)} - {formatRupiah(job.anggaran_maks)}
                                            </span>
                                            <div className="flex items-center gap-3">
                                                {job.tenggat_formatted && (
                                                    <span className="flex items-center gap-1 text-[#404849]">
                                                        <Calendar className="h-3.5 w-3.5" />
                                                        {job.tenggat_formatted}
                                                    </span>
                                                )}
                                                <span className="flex items-center gap-1 text-[#404849]">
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
                                                    ? 'bg-[#006a62] text-white shadow-xs'
                                                    : link.url
                                                    ? 'bg-white text-[#404849] hover:bg-gray-100 border border-gray-200'
                                                    : 'cursor-not-allowed text-gray-400'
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
                                <div className="sticky top-24 rounded-2xl border border-gray-200/80 bg-white p-6 shadow-xs">
                                    {/* Top Meta & Badges */}
                                    <div className="flex items-start justify-between gap-4">
                                        <div>
                                            <div className="flex items-center gap-2 mb-2 flex-wrap">
                                                <span
                                                    className={`inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-semibold border ${
                                                        selectedJob.mode === 'Freelance'
                                                            ? 'bg-amber-50 text-amber-800 border-amber-200'
                                                            : 'bg-indigo-50 text-indigo-800 border-indigo-200'
                                                    }`}
                                                >
                                                    Mode {selectedJob.mode}
                                                </span>
                                                {selectedJob.kategori && (
                                                    <span className="inline-flex items-center rounded-md bg-[#0b4f52]/10 px-2.5 py-0.5 text-xs font-medium text-[#0b4f52]">
                                                        {selectedJob.kategori.nama}
                                                    </span>
                                                )}
                                                <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 border border-emerald-200">
                                                    <ShieldCheck className="h-3.5 w-3.5" />
                                                    <span>Klien Terverifikasi</span>
                                                </span>
                                            </div>

                                            <h2 className="text-xl font-bold text-[#181c1d] md:text-2xl">
                                                {selectedJob.judul}
                                            </h2>

                                            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#404849]">
                                                <span className="font-semibold text-[#181c1d]">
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
                                                    ? 'border-amber-200 bg-amber-50 text-amber-800'
                                                    : 'border-gray-300 bg-white text-[#404849] hover:bg-gray-50'
                                            }`}
                                        >
                                            <Bookmark
                                                className={`h-4 w-4 ${selectedJob.is_bookmarked ? 'fill-amber-500 text-amber-500' : ''}`}
                                            />
                                            <span>{selectedJob.is_bookmarked ? 'Tersimpan' : 'Simpan'}</span>
                                        </button>
                                    </div>

                                    {/* Key Stats Bar */}
                                    <div className="mt-6 grid grid-cols-2 gap-4 rounded-xl border border-gray-200 bg-[#f1f4f4] p-4 sm:grid-cols-3">
                                        <div>
                                            <span className="text-[11px] font-medium text-[#404849] uppercase tracking-wider">
                                                Rentang Anggaran
                                            </span>
                                            <p className="mt-1 text-sm font-bold text-[#006a62]">
                                                {formatRupiah(selectedJob.anggaran_min)} - {formatRupiah(selectedJob.anggaran_maks)}
                                            </p>
                                        </div>

                                        <div>
                                            <span className="text-[11px] font-medium text-[#404849] uppercase tracking-wider">
                                                Batas Tenggat
                                            </span>
                                            <p className="mt-1 text-sm font-semibold text-[#181c1d]">
                                                {selectedJob.tenggat_formatted || 'Fleksibel'}
                                            </p>
                                        </div>

                                        <div>
                                            <span className="text-[11px] font-medium text-[#404849] uppercase tracking-wider">
                                                Total Pelamar
                                            </span>
                                            <p className="mt-1 text-sm font-semibold text-[#181c1d]">
                                                {selectedJob.pelamar_count} Freelancer
                                            </p>
                                        </div>
                                    </div>

                                    {/* Action Bar (Apply & Bookmark Link) */}
                                    <div className="mt-6 flex items-center gap-3">
                                        <a
                                            href={`/lamaran/buat?lowongan_id=${selectedJob.id}`}
                                            className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#006a62] hover:bg-[#005049] px-6 py-3 text-sm font-bold text-white shadow transition cursor-pointer"
                                        >
                                            <span>Kirim Lamaran Sekarang</span>
                                            <ExternalLink className="h-4 w-4" />
                                        </a>

                                        <Link
                                            href="/lowongan/tersimpan"
                                            className="inline-flex items-center justify-center rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm font-semibold text-[#404849] shadow-xs transition hover:bg-gray-50"
                                        >
                                            Catatan Bookmark
                                        </Link>
                                    </div>

                                    {/* Job Description */}
                                    <div className="mt-8 border-t border-gray-100 pt-6">
                                        <h3 className="text-sm font-bold uppercase tracking-wider text-[#181c1d]">
                                            Deskripsi & Kebutuhan Pekerjaan
                                        </h3>
                                        <div className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#404849]">
                                            {selectedJob.deskripsi}
                                        </div>
                                    </div>

                                    {/* Client Overview Card */}
                                    <div className="mt-8 rounded-xl border border-gray-200 bg-[#f7fafa] p-4">
                                        <h4 className="text-xs font-bold uppercase tracking-wider text-[#181c1d]">
                                            Tentang Klien Pemberi Kerja
                                        </h4>
                                        <div className="mt-3 space-y-2 text-xs text-[#404849]">
                                            <div className="flex justify-between">
                                                <span className="text-gray-500">Nama Usaha / Mitra:</span>
                                                <span className="font-semibold text-[#181c1d]">
                                                    {selectedJob.klien?.nama_organisasi || 'Klien UMKM'}
                                                </span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-gray-500">Kategori Bisnis:</span>
                                                <span>{selectedJob.klien?.jenis || 'UMKM'}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-gray-500">Lokasi:</span>
                                                <span>{selectedJob.klien?.alamat || 'Indonesia'}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-gray-500">Kontak Person:</span>
                                                <span>{selectedJob.klien?.nama_kontak || 'Klien'}</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Escrow Tips */}
                                    <div className="mt-6 flex items-start gap-3 rounded-xl border border-[#0b4f52]/15 bg-[#0b4f52]/5 p-4 text-xs text-[#003739]">
                                        <ShieldCheck className="h-5 w-5 flex-shrink-0 text-[#006a62]" />
                                        <p className="leading-relaxed">
                                            <strong>Jaminan Pembayaran Escrow JobMate:</strong> Pembayaran proyek freelance Anda diamankan dalam rekening penampungan bersama (escrow) sebelum Anda mulai bekerja.
                                        </p>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex h-96 items-center justify-center rounded-2xl border border-dashed border-gray-300 bg-white p-8 text-center text-sm text-[#404849]">
                                    Pilih salah satu kartu lowongan untuk melihat rincian lengkapnya.
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </JobMateDashboardLayout>
    );
}
