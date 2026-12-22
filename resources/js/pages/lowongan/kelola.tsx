import JobMateProyekShell from '@/components/proyek/jobmate-proyek-shell';
import { Head, Link, router } from '@inertiajs/react';
import {
    AlertCircle,
    Archive,
    Ban,
    Briefcase,
    Calendar,
    CheckCircle2,
    Copy,
    Edit3,
    FileText,
    Filter,
    LayoutGrid,
    List,
    Lock,
    Plus,
    Search,
    Trash2,
    Users,
} from 'lucide-react';
import React, { useState } from 'react';

interface LowonganItem {
    id: number;
    judul: string;
    deskripsi: string;
    mode: 'Freelance' | 'Karier';
    status: 'aktif' | 'draf' | 'ditutup' | 'dibatalkan';
    anggaran_min: number;
    anggaran_maks: number;
    tenggat: string | null;
    tenggat_formatted: string;
    waktu_terbit: string | null;
    created_at: string;
    kategori: {
        id: number;
        nama: string;
    } | null;
    pelamar_count: number;
    is_menjadi_proyek: boolean;
    can_edit: boolean;
    can_delete: boolean;
    can_duplicate: boolean;
    can_close: boolean;
    can_cancel: boolean;
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface LowonganListProp {
    data: LowonganItem[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    links: PaginationLink[];
    stats: {
        total: number;
        total_aktif: number;
        total_draf: number;
        total_ditutup: number;
        total_dibatalkan: number;
    };
}

interface KelolaProps {
    lowonganList: LowonganListProp;
    filters: {
        status?: string;
        mode?: string;
        q?: string;
        sort?: string;
    };
}

export default function KelolaLowongan({ lowonganList, filters }: KelolaProps) {
    const [searchQuery, setSearchQuery] = useState(filters.q || '');
    const [selectedStatus, setSelectedStatus] = useState(filters.status || '');
    const [selectedMode, setSelectedMode] = useState(filters.mode || '');
    const [selectedSort, setSelectedSort] = useState(filters.sort || 'terbaru');
    const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');

    // Dialog State
    const [modalAction, setModalAction] = useState<'tutup' | 'batalkan' | 'hapus' | 'gandakan' | null>(null);
    const [targetJob, setTargetJob] = useState<LowonganItem | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const formatRupiah = (val: number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            maximumFractionDigits: 0,
        }).format(val);
    };

    const applyFilters = (newParams: Record<string, string>) => {
        const queryParams = {
            status: selectedStatus,
            mode: selectedMode,
            q: searchQuery,
            sort: selectedSort,
            ...newParams,
        };

        const cleanParams = Object.fromEntries(Object.entries(queryParams).filter(([, v]) => v !== '' && v !== undefined));

        router.get('/lowongan/kelola', cleanParams, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        applyFilters({ q: searchQuery });
    };

    const handleStatusTabChange = (status: string) => {
        setSelectedStatus(status);
        applyFilters({ status });
    };

    const handleModeChange = (mode: string) => {
        setSelectedMode(mode);
        applyFilters({ mode });
    };

    const handleSortChange = (sort: string) => {
        setSelectedSort(sort);
        applyFilters({ sort });
    };

    const openConfirmModal = (action: 'tutup' | 'batalkan' | 'hapus' | 'gandakan', job: LowonganItem) => {
        setTargetJob(job);
        setModalAction(action);
    };

    const closeConfirmModal = () => {
        if (!isSubmitting) {
            setModalAction(null);
            setTargetJob(null);
        }
    };

    const executeModalAction = () => {
        if (!targetJob || !modalAction) return;

        setIsSubmitting(true);
        if (modalAction === 'tutup') {
            router.post(
                `/lowongan/${targetJob.id}/tutup`,
                {},
                {
                    onFinish: () => {
                        setIsSubmitting(false);
                        closeConfirmModal();
                    },
                },
            );
        } else if (modalAction === 'batalkan') {
            router.post(
                `/lowongan/${targetJob.id}/batalkan`,
                {},
                {
                    onFinish: () => {
                        setIsSubmitting(false);
                        closeConfirmModal();
                    },
                },
            );
        } else if (modalAction === 'hapus') {
            router.delete(`/lowongan/${targetJob.id}`, {
                onFinish: () => {
                    setIsSubmitting(false);
                    closeConfirmModal();
                },
            });
        } else if (modalAction === 'gandakan') {
            router.post(
                `/lowongan/${targetJob.id}/gandakan`,
                {},
                {
                    onFinish: () => {
                        setIsSubmitting(false);
                        closeConfirmModal();
                    },
                },
            );
        }
    };

    const stats = lowonganList.stats || {
        total: 0,
        total_aktif: 0,
        total_draf: 0,
        total_ditutup: 0,
        total_dibatalkan: 0,
    };

    const statusTabs = [
        { key: '', label: 'Semua Lowongan', count: stats.total },
        { key: 'aktif', label: 'Sedang Aktif', count: stats.total_aktif },
        { key: 'draf', label: 'Draf', count: stats.total_draf },
        { key: 'ditutup', label: 'Ditutup', count: stats.total_ditutup },
        { key: 'dibatalkan', label: 'Dibatalkan', count: stats.total_dibatalkan },
    ];

    const getStatusBadge = (status: LowonganItem['status']) => {
        switch (status) {
            case 'aktif':
                return (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#BAE6FD] bg-[#E0F2FE] px-2.5 py-0.5 text-[11px] font-semibold text-[#0369A1] dark:border-sky-800/50 dark:bg-sky-950/60 dark:text-sky-300">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#0284C7] dark:bg-[#38BDF8]" />
                        Aktif
                    </span>
                );
            case 'draf':
                return (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE8F2] bg-[#F5FAFD] px-2.5 py-0.5 text-[11px] font-semibold text-[#475569] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
                        <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
                        Draf
                    </span>
                );
            case 'ditutup':
                return (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700 dark:border-amber-800/50 dark:bg-amber-950/50 dark:text-amber-300">
                        <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                        Ditutup
                    </span>
                );
            case 'dibatalkan':
                return (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-[11px] font-semibold text-rose-700 dark:border-rose-800/50 dark:bg-rose-950/50 dark:text-rose-300">
                        <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                        Dibatalkan
                    </span>
                );
        }
    };

    return (
        <JobMateProyekShell activeNav="lowongan" themeVariant="arctic">
            <Head title="Kelola Lowongan - JobMate" />

            <div className="mx-auto w-full max-w-[1280px] flex-1 px-5 pt-6 pb-20 sm:px-8 lg:pr-12 lg:pl-16">
                <div className="flex flex-col gap-6">
                    {/* Header Section */}
                    <section className="flex flex-col justify-between gap-4 border-b border-[#D6E6F2] pb-6 sm:flex-row sm:items-center dark:border-slate-800/80">
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight text-[#0F172A] sm:text-[28px] dark:text-slate-100">
                                Kelola Lowongan Kerja
                            </h1>
                            <p className="mt-1 max-w-2xl text-sm text-[#475569] dark:text-slate-400">
                                Pantau status lowongan, kelola pelamar, perbarui detail sebelum ada pelamar, atau gandakan lowongan yang pernah
                                terbit.
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-3 self-start sm:self-auto">
                            <Link
                                href="/lowongan"
                                className="inline-flex items-center justify-center gap-2 rounded-full border border-[#CBDCEB] bg-white px-4 py-2.5 text-sm font-semibold text-[#0F172A] transition-colors hover:border-[#0284C7] hover:bg-[#F0F8FF] hover:text-[#0284C7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7] dark:border-slate-700/80 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:border-sky-500/60 dark:hover:bg-sky-950/50 dark:hover:text-sky-300"
                            >
                                <Search className="h-4 w-4 text-[#475569] dark:text-slate-400" aria-hidden="true" />
                                <span>Lihat Direktori Publik</span>
                            </Link>
                            <Link
                                href="/lowongan/buat"
                                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#0284C7] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0369A1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7] dark:bg-[#0EA5E9] dark:text-slate-950 dark:hover:bg-[#38BDF8]"
                            >
                                <Plus className="h-4 w-4" aria-hidden="true" />
                                <span>Buat Lowongan Baru</span>
                            </Link>
                        </div>
                    </section>

                    {/* KPI Metric Summary Cards */}
                    <section className="grid grid-cols-2 gap-4 md:grid-cols-4">
                        <div className="flex flex-col justify-between rounded-2xl border border-[#D6E6F2] bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)] transition-colors hover:border-[#0284C7]/50 dark:border-slate-800/80 dark:bg-[#0C1427]/85 dark:shadow-[0_4px_24px_rgba(2,6,23,0.45)] dark:backdrop-blur-md dark:hover:border-sky-500/50">
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-medium text-[#475569] dark:text-slate-400">Total Lowongan</span>
                                <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#BAE6FD] bg-[#E0F2FE] text-[#0369A1] dark:border-sky-800/50 dark:bg-sky-950/60 dark:text-sky-300">
                                    <Briefcase className="h-4 w-4" aria-hidden="true" />
                                </span>
                            </div>
                            <div className="mt-2 text-2xl font-extrabold tracking-tight text-[#0F172A] dark:text-slate-100">{stats.total}</div>
                            <span className="mt-1 text-xs text-[#475569] dark:text-slate-400">Semua riwayat draf &amp; terbit</span>
                        </div>

                        <div className="flex flex-col justify-between rounded-2xl border border-[#D6E6F2] bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)] transition-colors hover:border-[#0284C7]/50 dark:border-slate-800/80 dark:bg-[#0C1427]/85 dark:shadow-[0_4px_24px_rgba(2,6,23,0.45)] dark:backdrop-blur-md dark:hover:border-sky-500/50">
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-medium text-[#475569] dark:text-slate-400">Sedang Aktif</span>
                                <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#BAE6FD] bg-[#E0F2FE] text-[#0369A1] dark:border-sky-800/50 dark:bg-sky-950/60 dark:text-sky-300">
                                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                                </span>
                            </div>
                            <div className="mt-2 text-2xl font-extrabold tracking-tight text-[#0284C7] dark:text-[#38BDF8]">{stats.total_aktif}</div>
                            <span className="mt-1 text-xs text-[#475569] dark:text-slate-400">Dapat dilamar talenta</span>
                        </div>

                        <div className="flex flex-col justify-between rounded-2xl border border-[#D6E6F2] bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)] transition-colors hover:border-[#0284C7]/50 dark:border-slate-800/80 dark:bg-[#0C1427]/85 dark:shadow-[0_4px_24px_rgba(2,6,23,0.45)] dark:backdrop-blur-md dark:hover:border-sky-500/50">
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-medium text-[#475569] dark:text-slate-400">Draf Disimpan</span>
                                <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#DCE8F2] bg-[#F5FAFD] text-[#475569] dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
                                    <FileText className="h-4 w-4" aria-hidden="true" />
                                </span>
                            </div>
                            <div className="mt-2 text-2xl font-extrabold tracking-tight text-[#0F172A] dark:text-slate-100">{stats.total_draf}</div>
                            <span className="mt-1 text-xs text-[#475569] dark:text-slate-400">Belum dipublikasikan</span>
                        </div>

                        <div className="flex flex-col justify-between rounded-2xl border border-[#D6E6F2] bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)] transition-colors hover:border-[#0284C7]/50 dark:border-slate-800/80 dark:bg-[#0C1427]/85 dark:shadow-[0_4px_24px_rgba(2,6,23,0.45)] dark:backdrop-blur-md dark:hover:border-sky-500/50">
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-medium text-[#475569] dark:text-slate-400">Ditutup / Batal</span>
                                <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#DCE8F2] bg-[#F5FAFD] text-[#475569] dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
                                    <Archive className="h-4 w-4" aria-hidden="true" />
                                </span>
                            </div>
                            <div className="mt-2 text-2xl font-extrabold tracking-tight text-[#0F172A] dark:text-slate-100">
                                {stats.total_ditutup + stats.total_dibatalkan}
                            </div>
                            <span className="mt-1 text-xs text-[#475569] dark:text-slate-400">
                                {stats.total_ditutup} ditutup · {stats.total_dibatalkan} batal
                            </span>
                        </div>
                    </section>

                    {/* Status Tabs & Search Toolbar */}
                    <section className="space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D6E6F2] pb-4 dark:border-slate-800/80">
                            <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0" role="tablist" aria-label="Filter status lowongan">
                                {statusTabs.map((tab) => {
                                    const isActive = selectedStatus === tab.key;
                                    return (
                                        <button
                                            key={tab.key}
                                            type="button"
                                            role="tab"
                                            aria-selected={isActive}
                                            dusk={`status-tab-${tab.key || 'semua'}`}
                                            onClick={() => handleStatusTabChange(tab.key)}
                                            className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                                                isActive
                                                    ? 'bg-[#0284C7] text-white dark:bg-[#0EA5E9] dark:text-slate-950'
                                                    : 'border border-[#CBDCEB] bg-white text-[#475569] hover:border-[#0284C7] hover:bg-[#F0F8FF] hover:text-[#0284C7] dark:border-slate-700/80 dark:bg-slate-900/80 dark:text-slate-300 dark:hover:border-sky-500/60 dark:hover:bg-sky-950/50 dark:hover:text-sky-300'
                                            }`}
                                        >
                                            <span>{tab.label}</span>
                                            <span
                                                className={`rounded-full px-1.5 py-0.5 text-[10px] leading-none font-bold ${
                                                    isActive
                                                        ? 'bg-white/20 text-white dark:bg-slate-950/20 dark:text-slate-950'
                                                        : 'bg-[#F5FAFD] text-[#475569] dark:bg-slate-800 dark:text-slate-400'
                                                }`}
                                            >
                                                {tab.count}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>

                            <div
                                role="group"
                                aria-label="Mode tampilan daftar lowongan"
                                className="inline-flex items-center gap-1 rounded-full border border-[#DCE8F2] bg-[#F5FAFD] p-1 dark:border-slate-800 dark:bg-slate-900/80"
                            >
                                <button
                                    type="button"
                                    onClick={() => setViewMode('list')}
                                    aria-pressed={viewMode === 'list'}
                                    aria-label="Tampilan daftar"
                                    className={`inline-flex h-8 w-10 cursor-pointer items-center justify-center rounded-full transition-colors ${
                                        viewMode === 'list'
                                            ? 'bg-white text-[#0F172A] shadow-xs dark:bg-slate-800 dark:text-slate-100'
                                            : 'text-[#475569] hover:text-[#0F172A] dark:text-slate-400 dark:hover:text-slate-200'
                                    }`}
                                >
                                    <List className="h-4 w-4" aria-hidden="true" />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setViewMode('grid')}
                                    aria-pressed={viewMode === 'grid'}
                                    aria-label="Tampilan kartu"
                                    className={`inline-flex h-8 w-10 cursor-pointer items-center justify-center rounded-full transition-colors ${
                                        viewMode === 'grid'
                                            ? 'bg-white text-[#0F172A] shadow-xs dark:bg-slate-800 dark:text-slate-100'
                                            : 'text-[#475569] hover:text-[#0F172A] dark:text-slate-400 dark:hover:text-slate-200'
                                    }`}
                                >
                                    <LayoutGrid className="h-4 w-4" aria-hidden="true" />
                                </button>
                            </div>
                        </div>

                        {/* Search & Filter Row */}
                        <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-[#D6E6F2] bg-white p-4 shadow-[0_2px_10px_rgba(15,23,42,0.03)] md:flex-row dark:border-slate-800/80 dark:bg-[#0C1427]/85 dark:backdrop-blur-md">
                            <form onSubmit={handleSearchSubmit} className="relative w-full md:w-96">
                                <Search
                                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500"
                                    aria-hidden="true"
                                />
                                <input
                                    type="text"
                                    dusk="kelola-search-input"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Cari judul atau kata kunci..."
                                    aria-label="Cari judul atau kata kunci lowongan"
                                    className="w-full rounded-xl border border-[#DCE8F2] bg-[#F5FAFD] py-2.5 pr-4 pl-10 text-sm text-[#0F172A] placeholder-slate-400 transition-colors focus:border-[#0284C7] focus:bg-white focus:ring-2 focus:ring-[#0284C7]/15 focus:outline-none dark:border-slate-800 dark:bg-[#080E1E]/90 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-[#38BDF8]"
                                />
                            </form>

                            <div className="flex w-full flex-wrap items-center justify-end gap-3 md:w-auto">
                                <div className="flex shrink-0 items-center gap-1.5 text-xs font-medium text-[#475569] dark:text-slate-400">
                                    <Filter className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>Filter:</span>
                                </div>
                                <select
                                    dusk="kelola-mode-select"
                                    value={selectedMode}
                                    onChange={(e) => handleModeChange(e.target.value)}
                                    aria-label="Filter berdasarkan mode lowongan"
                                    className="rounded-xl border border-[#DCE8F2] bg-[#F5FAFD] px-3.5 py-2.5 text-xs font-semibold text-[#0F172A] transition-colors focus:border-[#0284C7] focus:bg-white focus:ring-2 focus:ring-[#0284C7]/15 focus:outline-none dark:border-slate-800 dark:bg-[#080E1E]/90 dark:text-slate-100 dark:focus:border-[#38BDF8]"
                                >
                                    <option value="">Semua Mode</option>
                                    <option value="Freelance">Freelance (Escrow)</option>
                                    <option value="Karier">Karier (Perekrutan)</option>
                                </select>

                                <select
                                    dusk="kelola-sort-select"
                                    value={selectedSort}
                                    onChange={(e) => handleSortChange(e.target.value)}
                                    aria-label="Urutkan daftar lowongan"
                                    className="rounded-xl border border-[#DCE8F2] bg-[#F5FAFD] px-3.5 py-2.5 text-xs font-semibold text-[#0F172A] transition-colors focus:border-[#0284C7] focus:bg-white focus:ring-2 focus:ring-[#0284C7]/15 focus:outline-none dark:border-slate-800 dark:bg-[#080E1E]/90 dark:text-slate-100 dark:focus:border-[#38BDF8]"
                                >
                                    <option value="terbaru">Terbaru Dibuat</option>
                                    <option value="terlama">Terlama</option>
                                    <option value="tenggat">Tenggat Terdekat</option>
                                    <option value="budget_tinggi">Anggaran Tertinggi</option>
                                </select>
                            </div>
                        </div>
                    </section>

                    {/* Job List / Grid Container */}
                    {lowonganList.data.length === 0 ? (
                        <div className="rounded-2xl border border-[#D6E6F2] bg-white p-12 text-center shadow-[0_2px_10px_rgba(15,23,42,0.03)] dark:border-slate-800/80 dark:bg-[#0C1427]/85 dark:backdrop-blur-md">
                            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#BAE6FD] bg-[#E0F2FE] text-[#0369A1] dark:border-sky-800/50 dark:bg-sky-950/60 dark:text-sky-300">
                                <Briefcase className="h-6 w-6" aria-hidden="true" />
                            </div>
                            <h3 className="text-base font-bold text-[#0F172A] dark:text-slate-100">Belum ada lowongan yang sesuai</h3>
                            <p className="mx-auto mt-1 mb-6 max-w-md text-xs leading-relaxed text-[#475569] dark:text-slate-400">
                                {searchQuery || selectedStatus || selectedMode
                                    ? 'Tidak ada lowongan yang cocok dengan filter aktif Anda. Coba reset filter atau ubah kata kunci pencarian.'
                                    : 'Anda belum membuat lowongan pekerjaan. Mulai buat lowongan baru untuk menemukan talenta mahasiswa dan lulusan baru terbaik.'}
                            </p>
                            {searchQuery || selectedStatus || selectedMode ? (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSearchQuery('');
                                        setSelectedStatus('');
                                        setSelectedMode('');
                                        applyFilters({ q: '', status: '', mode: '' });
                                    }}
                                    className="inline-flex cursor-pointer items-center justify-center rounded-full border border-[#CBDCEB] bg-white px-5 py-2 text-xs font-semibold text-[#0F172A] transition-colors hover:border-[#0284C7] hover:bg-[#F0F8FF] hover:text-[#0284C7] dark:border-slate-700/80 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:border-sky-500/60 dark:hover:text-sky-300"
                                >
                                    Reset Semua Filter
                                </button>
                            ) : (
                                <Link
                                    href="/lowongan/buat"
                                    className="inline-flex items-center gap-2 rounded-full bg-[#0284C7] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#0369A1] dark:bg-[#0EA5E9] dark:text-slate-950 dark:hover:bg-[#38BDF8]"
                                >
                                    <Plus className="h-4 w-4" aria-hidden="true" />
                                    <span>Buat Lowongan Pertama</span>
                                </Link>
                            )}
                        </div>
                    ) : (
                        <div className={viewMode === 'grid' ? 'grid grid-cols-1 gap-5 md:grid-cols-2' : 'flex flex-col gap-4'}>
                            {lowonganList.data.map((job) => (
                                <article
                                    key={job.id}
                                    dusk={`lowongan-card-${job.id}`}
                                    className={`flex justify-between gap-5 rounded-2xl border border-[#D6E6F2] bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)] transition-colors hover:border-[#0284C7]/50 dark:border-slate-800/80 dark:bg-[#0C1427]/85 dark:shadow-[0_4px_24px_rgba(2,6,23,0.45)] dark:backdrop-blur-md dark:hover:border-sky-500/50 ${
                                        viewMode === 'grid' ? 'flex-col' : 'flex-col lg:flex-row lg:items-center'
                                    }`}
                                >
                                    <div className="min-w-0 flex-1 space-y-2.5">
                                        <div className="flex flex-wrap items-center gap-2">
                                            {getStatusBadge(job.status)}
                                            <span
                                                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                                                    job.mode === 'Freelance'
                                                        ? 'border-[#BAE6FD] bg-[#E0F2FE] text-[#0369A1] dark:border-sky-800/50 dark:bg-sky-950/60 dark:text-sky-300'
                                                        : 'border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-800/50 dark:bg-indigo-950/50 dark:text-indigo-300'
                                                }`}
                                            >
                                                {job.mode === 'Freelance' ? 'Mode Freelance' : 'Mode Karier'}
                                            </span>
                                            {job.kategori && (
                                                <span className="rounded-full border border-[#DCE8F2] bg-[#F5FAFD] px-2.5 py-0.5 text-[11px] font-medium text-[#475569] dark:border-slate-800 dark:bg-[#080E1E]/90 dark:text-slate-400">
                                                    {job.kategori.nama}
                                                </span>
                                            )}
                                            {job.is_menjadi_proyek && (
                                                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:border-emerald-800/50 dark:bg-emerald-950/50 dark:text-emerald-300">
                                                    <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                                                    <span>Sudah Menjadi Proyek</span>
                                                </span>
                                            )}
                                        </div>

                                        <div>
                                            <h2 className="line-clamp-1 text-base font-bold text-[#0F172A] dark:text-slate-100">{job.judul}</h2>
                                            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#475569] dark:text-slate-400">
                                                {job.deskripsi}
                                            </p>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 pt-1 text-xs text-[#475569] dark:text-slate-400">
                                            <div className="font-semibold text-[#0F172A] dark:text-slate-100">
                                                {formatRupiah(job.anggaran_min)} &ndash; {formatRupiah(job.anggaran_maks)}
                                            </div>
                                            <div className="flex items-center gap-1.5">
                                                <Calendar className="h-3.5 w-3.5 text-[#475569] dark:text-slate-400" aria-hidden="true" />
                                                <span>
                                                    Tenggat:{' '}
                                                    <strong className="font-semibold text-[#0F172A] dark:text-slate-100">
                                                        {job.tenggat_formatted}
                                                    </strong>
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-1.5">
                                                <Users className="h-3.5 w-3.5 text-[#0284C7] dark:text-[#38BDF8]" aria-hidden="true" />
                                                <Link
                                                    href={route('lamaran.pelamar.index', job.id)}
                                                    className="font-semibold text-[#0369A1] hover:underline dark:text-sky-300"
                                                >
                                                    {job.pelamar_count} Pelamar Terdaftar
                                                </Link>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Action Toolbar Buttons */}
                                    <div
                                        className={`flex shrink-0 flex-wrap items-center gap-2 border-t border-[#D6E6F2] pt-4 dark:border-slate-800/80 ${
                                            viewMode === 'grid' ? '' : 'lg:border-t-0 lg:pt-0'
                                        }`}
                                    >
                                        {/* Tombol Edit: hanya sebelum ada pelamar */}
                                        {job.can_edit ? (
                                            <Link
                                                href={`/lowongan/${job.id}/edit`}
                                                dusk={`btn-ubah-${job.id}`}
                                                className="inline-flex items-center gap-1.5 rounded-full border border-[#0284C7] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0284C7] transition-colors hover:bg-[#F0F8FF] dark:border-[#38BDF8]/70 dark:bg-slate-900/80 dark:text-sky-300 dark:hover:bg-sky-950/60"
                                                title="Ubah detail lowongan (belum ada pelamar)"
                                            >
                                                <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                                                <span>Ubah</span>
                                            </Link>
                                        ) : (
                                            <button
                                                type="button"
                                                disabled
                                                className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-full border border-[#DCE8F2] bg-[#F5FAFD] px-3.5 py-1.5 text-xs font-semibold text-slate-400 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-500"
                                                title="Detail lowongan terkunci karena sudah ada pelamar yang mendaftar"
                                            >
                                                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                                                <span>Terkunci</span>
                                            </button>
                                        )}

                                        {/* Tombol Gandakan: berlaku jika pernah terbit (bukan draf) */}
                                        {job.can_duplicate && (
                                            <button
                                                type="button"
                                                dusk={`btn-gandakan-${job.id}`}
                                                onClick={() => openConfirmModal('gandakan', job)}
                                                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#BAE6FD] bg-[#E0F2FE] px-3.5 py-1.5 text-xs font-semibold text-[#0369A1] transition-colors hover:bg-[#BAE6FD]/60 dark:border-sky-800/50 dark:bg-sky-950/60 dark:text-sky-300 dark:hover:bg-sky-900/60"
                                                title="Salin lowongan menjadi draf baru tanpa pelamar/proyek"
                                            >
                                                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                                                <span>Gandakan</span>
                                            </button>
                                        )}

                                        {/* Tombol Tutup Lowongan: jika sedang aktif */}
                                        {job.can_close && (
                                            <button
                                                type="button"
                                                dusk={`btn-tutup-${job.id}`}
                                                onClick={() => openConfirmModal('tutup', job)}
                                                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#CBDCEB] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#475569] transition-colors hover:border-[#0284C7] hover:bg-[#F0F8FF] hover:text-[#0284C7] dark:border-slate-700/80 dark:bg-slate-900/80 dark:text-slate-300 dark:hover:border-sky-500/60 dark:hover:text-sky-300"
                                                title="Tutup pendaftaran lowongan ini"
                                            >
                                                <Archive className="h-3.5 w-3.5" aria-hidden="true" />
                                                <span>Tutup</span>
                                            </button>
                                        )}

                                        {/* Tombol Batalkan Lowongan: jika belum dibatalkan */}
                                        {job.can_cancel && (
                                            <button
                                                type="button"
                                                dusk={`btn-batalkan-${job.id}`}
                                                onClick={() => openConfirmModal('batalkan', job)}
                                                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#CBDCEB] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#475569] transition-colors hover:border-[#0284C7] hover:bg-[#F0F8FF] hover:text-[#0284C7] dark:border-slate-700/80 dark:bg-slate-900/80 dark:text-slate-300 dark:hover:border-sky-500/60 dark:hover:text-sky-300"
                                                title="Batalkan lowongan kerja"
                                            >
                                                <Ban className="h-3.5 w-3.5" aria-hidden="true" />
                                                <span>Batal</span>
                                            </button>
                                        )}

                                        {/* Tombol Hapus (Soft Delete): ditolak jika sudah jadi proyek */}
                                        {job.can_delete ? (
                                            <button
                                                type="button"
                                                dusk={`btn-hapus-${job.id}`}
                                                onClick={() => openConfirmModal('hapus', job)}
                                                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-3.5 py-1.5 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100 dark:border-rose-800/50 dark:bg-rose-950/50 dark:text-rose-300 dark:hover:bg-rose-950/80"
                                                title="Hapus lowongan dengan soft delete"
                                            >
                                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                                <span>Hapus</span>
                                            </button>
                                        ) : (
                                            <button
                                                type="button"
                                                disabled
                                                className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-full border border-[#DCE8F2] bg-[#F5FAFD] px-3.5 py-1.5 text-xs font-semibold text-slate-400 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-500"
                                                title="Tidak dapat dihapus karena sudah berlanjut menjadi proyek"
                                            >
                                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                                <span>Hapus</span>
                                            </button>
                                        )}
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}

                    {/* Pagination */}
                    {lowonganList.last_page > 1 && (
                        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#D6E6F2] pt-6 dark:border-slate-800/80">
                            <span className="text-xs text-[#475569] dark:text-slate-400">
                                Menampilkan halaman{' '}
                                <strong className="font-semibold text-[#0F172A] dark:text-slate-100">{lowonganList.current_page}</strong> dari{' '}
                                <strong className="font-semibold text-[#0F172A] dark:text-slate-100">{lowonganList.last_page}</strong> (
                                {lowonganList.total} total)
                            </span>
                            <div className="flex items-center gap-1.5">
                                {lowonganList.links.map((link, idx) => {
                                    if (!link.url) {
                                        return (
                                            <span
                                                key={idx}
                                                className="rounded-full bg-[#F5FAFD] px-3.5 py-1.5 text-xs font-medium text-slate-400 dark:bg-slate-900/60 dark:text-slate-600"
                                                dangerouslySetInnerHTML={{ __html: link.label }}
                                            />
                                        );
                                    }
                                    return (
                                        <Link
                                            key={idx}
                                            href={link.url}
                                            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                                                link.active
                                                    ? 'bg-[#0284C7] text-white dark:bg-[#0EA5E9] dark:text-slate-950'
                                                    : 'border border-[#CBDCEB] bg-white text-[#0F172A] hover:border-[#0284C7] hover:bg-[#F0F8FF] hover:text-[#0284C7] dark:border-slate-700/80 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:border-sky-500/60 dark:hover:bg-sky-950/50 dark:hover:text-sky-300'
                                            }`}
                                            dangerouslySetInnerHTML={{ __html: link.label }}
                                        />
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Modal Dialog Konfirmasi Aksi */}
            {modalAction && targetJob && (
                <div
                    role="dialog"
                    aria-modal="true"
                    className="fixed inset-0 z-50 flex items-center justify-center bg-[#060B19]/65 p-4 backdrop-blur-xs"
                >
                    <div className="w-full max-w-md space-y-4 rounded-2xl border border-[#D6E6F2] bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-[#0C1427]">
                        <div className="flex items-center gap-3">
                            <div
                                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border ${
                                    modalAction === 'hapus'
                                        ? 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800/50 dark:bg-rose-950/50 dark:text-rose-300'
                                        : modalAction === 'gandakan'
                                          ? 'border-[#BAE6FD] bg-[#E0F2FE] text-[#0369A1] dark:border-sky-800/50 dark:bg-sky-950/60 dark:text-sky-300'
                                          : modalAction === 'tutup'
                                            ? 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800/50 dark:bg-amber-950/50 dark:text-amber-300'
                                            : 'border-[#DCE8F2] bg-[#F5FAFD] text-[#475569] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                                }`}
                            >
                                {modalAction === 'hapus' && <Trash2 className="h-5 w-5" aria-hidden="true" />}
                                {modalAction === 'gandakan' && <Copy className="h-5 w-5" aria-hidden="true" />}
                                {modalAction === 'tutup' && <Archive className="h-5 w-5" aria-hidden="true" />}
                                {modalAction === 'batalkan' && <Ban className="h-5 w-5" aria-hidden="true" />}
                            </div>
                            <div className="min-w-0">
                                <h3 className="text-base font-bold text-[#0F172A] dark:text-slate-100">
                                    {modalAction === 'hapus' && 'Konfirmasi Hapus Lowongan'}
                                    {modalAction === 'gandakan' && 'Gandakan ke Draf Baru'}
                                    {modalAction === 'tutup' && 'Konfirmasi Tutup Lowongan'}
                                    {modalAction === 'batalkan' && 'Batalkan Lowongan'}
                                </h3>
                                <p className="mt-0.5 truncate text-xs text-[#475569] dark:text-slate-400">
                                    Lowongan: &ldquo;{targetJob.judul}&rdquo;
                                </p>
                            </div>
                        </div>

                        <div className="rounded-xl border border-[#DCE8F2] bg-[#F5FAFD] p-3.5 text-xs leading-relaxed text-[#475569] dark:border-slate-800 dark:bg-[#080E1E]/90 dark:text-slate-400">
                            {modalAction === 'hapus' && (
                                <span>
                                    Lowongan ini akan dihapus secara <strong className="text-[#0F172A] dark:text-slate-100">Soft Delete</strong>.
                                    Lowongan yang sudah menjadi proyek tidak dapat dihapus. Tindakan ini dicatat dalam log audit sistem.
                                </span>
                            )}
                            {modalAction === 'gandakan' && (
                                <span>
                                    Sistem akan menyalin informasi judul, deskripsi, kategori, mode, dan rentang anggaran ke{' '}
                                    <strong className="text-[#0F172A] dark:text-slate-100">draf baru</strong>. Tenggat waktu akan dikosongkan dan data
                                    pelamar/proyek sebelumnya tidak ikut disalin. Anda akan langsung diarahkan ke form edit draf baru.
                                </span>
                            )}
                            {modalAction === 'tutup' && (
                                <span>
                                    Setelah lowongan ditutup, sistem tidak akan menerima lamaran baru dari talenta. Anda masih dapat meninjau pelamar
                                    yang telah masuk sebelumnya.
                                </span>
                            )}
                            {modalAction === 'batalkan' && (
                                <span>
                                    Status lowongan akan diubah menjadi dibatalkan. Lowongan tidak akan lagi tampil di direktori pencarian publik
                                    talenta.
                                </span>
                            )}
                        </div>

                        {modalAction === 'hapus' && targetJob.pelamar_count > 0 && !targetJob.is_menjadi_proyek && (
                            <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-[11px] text-amber-700 dark:border-amber-800/50 dark:bg-amber-950/50 dark:text-amber-300">
                                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                                <span>
                                    Perhatian: Sudah terdapat <strong>{targetJob.pelamar_count} pelamar</strong> pada lowongan ini. Menghapus lowongan
                                    akan membatalkan interaksi pendaftaran aktif.
                                </span>
                            </div>
                        )}

                        <div className="flex items-center justify-end gap-2.5 pt-2">
                            <button
                                type="button"
                                dusk="modal-cancel-action"
                                onClick={closeConfirmModal}
                                disabled={isSubmitting}
                                className="cursor-pointer rounded-full border border-[#CBDCEB] bg-white px-4 py-2 text-xs font-semibold text-[#475569] transition-colors hover:bg-[#F0F8FF] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                            >
                                Batal
                            </button>
                            <button
                                type="button"
                                dusk="modal-confirm-action"
                                onClick={executeModalAction}
                                disabled={isSubmitting}
                                className={`cursor-pointer rounded-full px-5 py-2 text-xs font-semibold text-white transition-colors disabled:opacity-50 ${
                                    modalAction === 'hapus'
                                        ? 'bg-rose-600 hover:bg-rose-700'
                                        : 'bg-[#0284C7] hover:bg-[#0369A1] dark:bg-[#0EA5E9] dark:text-slate-950 dark:hover:bg-[#38BDF8]'
                                }`}
                            >
                                {isSubmitting ? 'Memproses...' : 'Ya, Lanjutkan'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </JobMateProyekShell>
    );
}
