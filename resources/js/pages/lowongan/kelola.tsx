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

        // Hapus param kosong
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
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
                        Aktif
                    </span>
                );
            case 'draf':
                return (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-100 px-2.5 py-1 text-xs font-semibold text-zinc-700">
                        <span className="h-1.5 w-1.5 rounded-full bg-zinc-400" />
                        Draf
                    </span>
                );
            case 'ditutup':
                return (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800">
                        <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                        Ditutup
                    </span>
                );
            case 'dibatalkan':
                return (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700">
                        <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                        Dibatalkan
                    </span>
                );
        }
    };

    return (
        <JobMateProyekShell activeNav="lowongan">
            <Head title="Kelola Lowongan - JobMate" />

            <div className="mx-auto w-full max-w-[1280px] flex-1 px-5 pt-6 pb-20 sm:px-8 lg:pr-12 lg:pl-16">
                {/* Header Section */}
                <div className="flex flex-col justify-between gap-4 border-b border-[#E4E4E7] pb-8 sm:flex-row sm:items-center">
                    <div>
                        <div className="mb-1 flex items-center gap-2">
                            <span className="text-xs font-bold tracking-wider text-[#006a62] uppercase">Portal Klien UMKM</span>
                            <span className="text-[#A1A1AA]">•</span>
                            <span className="text-xs font-medium text-[#71717A]">Manajemen &amp; Penggandaan</span>
                        </div>
                        <h1 className="text-2xl font-extrabold tracking-tight text-[#0F1115] sm:text-3xl">Kelola Lowongan Kerja</h1>
                        <p className="mt-1 max-w-2xl text-sm text-[#52525B]">
                            Pantau status lowongan, kelola pelamar, perbarui detail lowongan draf/aktif sebelum ada pelamar, atau gandakan lowongan
                            yang pernah terbit.
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        <Link
                            href="/lowongan"
                            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E4E4E7] bg-white px-4 py-2.5 text-sm font-semibold text-[#0F1115] shadow-xs transition-colors hover:bg-neutral-50"
                        >
                            <Search className="h-4 w-4 text-[#71717A]" />
                            Lihat Direktori Publik
                        </Link>
                        <Link
                            href="/lowongan/buat"
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#006a62] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#005049]"
                        >
                            <Plus className="h-4 w-4" />
                            Buat Lowongan Baru
                        </Link>
                    </div>
                </div>

                {/* KPI Metric Summary Cards */}
                <div className="my-6 grid grid-cols-2 gap-4 md:grid-cols-4">
                    <div className="rounded-2xl border border-[#E4E4E7] bg-white p-4 shadow-xs">
                        <div className="mb-2 flex items-center justify-between text-[#71717A]">
                            <span className="text-xs font-semibold">Total Lowongan</span>
                            <Briefcase className="h-4 w-4 text-[#006a62]" />
                        </div>
                        <div className="text-2xl font-extrabold text-[#0F1115]">{stats.total}</div>
                        <span className="mt-0.5 block text-[11px] text-[#71717A]">Semua riwayat draf &amp; terbit</span>
                    </div>

                    <div className="rounded-2xl border border-[#E4E4E7] bg-white p-4 shadow-xs">
                        <div className="mb-2 flex items-center justify-between text-[#71717A]">
                            <span className="text-xs font-semibold">Sedang Aktif</span>
                            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        </div>
                        <div className="text-2xl font-extrabold text-emerald-700">{stats.total_aktif}</div>
                        <span className="mt-0.5 block text-[11px] text-[#71717A]">Dapat dilamar talenta</span>
                    </div>

                    <div className="rounded-2xl border border-[#E4E4E7] bg-white p-4 shadow-xs">
                        <div className="mb-2 flex items-center justify-between text-[#71717A]">
                            <span className="text-xs font-semibold">Draf Disimpan</span>
                            <FileText className="h-4 w-4 text-zinc-600" />
                        </div>
                        <div className="text-2xl font-extrabold text-zinc-700">{stats.total_draf}</div>
                        <span className="mt-0.5 block text-[11px] text-[#71717A]">Belum dipublikasikan</span>
                    </div>

                    <div className="rounded-2xl border border-[#E4E4E7] bg-white p-4 shadow-xs">
                        <div className="mb-2 flex items-center justify-between text-[#71717A]">
                            <span className="text-xs font-semibold">Ditutup / Batal</span>
                            <Archive className="h-4 w-4 text-amber-600" />
                        </div>
                        <div className="text-2xl font-extrabold text-[#0F1115]">{stats.total_ditutup + stats.total_dibatalkan}</div>
                        <span className="mt-0.5 block text-[11px] text-[#71717A]">
                            {stats.total_ditutup} ditutup, {stats.total_dibatalkan} batal
                        </span>
                    </div>
                </div>

                {/* Status Tabs Filter */}
                <div className="mb-6 flex items-center gap-2 overflow-x-auto border-b border-[#E4E4E7] pb-3">
                    {statusTabs.map((tab) => {
                        const isActive = selectedStatus === tab.key;
                        return (
                            <button
                                key={tab.key}
                                type="button"
                                onClick={() => handleStatusTabChange(tab.key)}
                                className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-all ${
                                    isActive
                                        ? 'bg-[#003739] text-white shadow-xs'
                                        : 'border border-[#E4E4E7] bg-white text-[#52525B] hover:bg-neutral-100 hover:text-[#0F1115]'
                                }`}
                            >
                                {tab.label}
                                <span
                                    className={`py-0.2 rounded-full px-1.5 text-[10px] font-bold ${
                                        isActive ? 'bg-white/20 text-white' : 'bg-neutral-100 text-[#71717A]'
                                    }`}
                                >
                                    {tab.count}
                                </span>
                            </button>
                        );
                    })}
                </div>

                {/* Search & Mode Toolbar */}
                <div className="mb-6 flex flex-col items-center justify-between gap-3 rounded-2xl border border-[#E4E4E7] bg-white p-3 shadow-xs sm:p-4 md:flex-row">
                    <form onSubmit={handleSearchSubmit} className="relative w-full md:w-96">
                        <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#A1A1AA]" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Cari judul atau kata kunci..."
                            className="w-full rounded-xl border border-[#E4E4E7] bg-[#FAFAFC] py-2 pr-4 pl-9 text-sm text-[#0F1115] placeholder:text-[#A1A1AA] focus:bg-white focus:ring-2 focus:ring-[#006a62]/30 focus:outline-hidden"
                        />
                    </form>

                    <div className="flex w-full items-center justify-end gap-3 md:w-auto">
                        <div className="flex shrink-0 items-center gap-1.5 text-xs text-[#71717A]">
                            <Filter className="h-3.5 w-3.5" />
                            <span>Mode:</span>
                        </div>
                        <select
                            value={selectedMode}
                            onChange={(e) => handleModeChange(e.target.value)}
                            aria-label="Filter berdasarkan mode lowongan"
                            className="rounded-xl border border-[#E4E4E7] bg-white px-3 py-1.5 text-xs font-semibold text-[#0F1115] focus:ring-2 focus:ring-[#006a62]/30"
                        >
                            <option value="">Semua Mode</option>
                            <option value="Freelance">Freelance (Escrow)</option>
                            <option value="Karier">Karier (Perekrutan)</option>
                        </select>

                        <select
                            value={selectedSort}
                            onChange={(e) => handleSortChange(e.target.value)}
                            aria-label="Urutkan daftar lowongan"
                            className="rounded-xl border border-[#E4E4E7] bg-white px-3 py-1.5 text-xs font-semibold text-[#0F1115] focus:ring-2 focus:ring-[#006a62]/30"
                        >
                            <option value="terbaru">Terbaru Dibuat</option>
                            <option value="terlama">Terlama</option>
                            <option value="tenggat">Tenggat Terdekat</option>
                            <option value="budget_tinggi">Anggaran Tertinggi</option>
                        </select>
                    </div>
                </div>

                {/* Job List Container */}
                {lowonganList.data.length === 0 ? (
                    <div className="rounded-2xl border border-[#E4E4E7] bg-white p-12 text-center shadow-xs">
                        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-neutral-100 text-[#71717A]">
                            <Briefcase className="h-6 w-6" />
                        </div>
                        <h3 className="text-base font-bold text-[#0F1115]">Belum ada lowongan yang sesuai</h3>
                        <p className="mx-auto mt-1 mb-5 max-w-md text-xs text-[#52525B]">
                            {searchQuery || selectedStatus || selectedMode
                                ? 'Tidak ada lowongan yang cocok dengan filter aktif Anda. Coba reset filter atau ubah kata kunci pencarian.'
                                : 'Anda belum membuat lowongan pekerjaan. Mulai buat lowongan baru untuk menemukan talenta mahasiswa dan fresh graduate terbaik.'}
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
                                className="rounded-xl bg-neutral-100 px-4 py-2 text-xs font-semibold text-[#0F1115] transition-colors hover:bg-neutral-200"
                            >
                                Reset Semua Filter
                            </button>
                        ) : (
                            <Link
                                href="/lowongan/buat"
                                className="inline-flex items-center gap-2 rounded-xl bg-[#006a62] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#005049]"
                            >
                                <Plus className="h-4 w-4" /> Buat Lowongan Pertama
                            </Link>
                        )}
                    </div>
                ) : (
                    <div className="space-y-4">
                        {lowonganList.data.map((job) => (
                            <div
                                key={job.id}
                                className="flex flex-col justify-between gap-5 rounded-2xl border border-[#E4E4E7] bg-white p-5 shadow-xs transition-all hover:border-[#006a62]/40 md:flex-row md:items-center"
                            >
                                <div className="min-w-0 flex-1 space-y-2">
                                    <div className="flex flex-wrap items-center gap-2">
                                        {getStatusBadge(job.status)}
                                        <span className="rounded-full border border-cyan-200 bg-cyan-50 px-2.5 py-0.5 text-[11px] font-semibold text-cyan-800">
                                            {job.mode === 'Freelance' ? 'Mode Freelance' : 'Mode Karier'}
                                        </span>
                                        {job.kategori && (
                                            <span className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-[11px] font-medium text-[#52525B]">
                                                {job.kategori.nama}
                                            </span>
                                        )}
                                        {job.is_menjadi_proyek && (
                                            <span className="inline-flex items-center gap-1 rounded-full border border-purple-200 bg-purple-50 px-2.5 py-0.5 text-[11px] font-bold text-purple-700">
                                                <CheckCircle2 className="h-3 w-3" /> Sudah Menjadi Proyek
                                            </span>
                                        )}
                                    </div>

                                    <div>
                                        <h2 className="line-clamp-1 text-base font-bold text-[#0F1115] transition-colors hover:text-[#006a62]">
                                            {job.judul}
                                        </h2>
                                        <p className="mt-0.5 line-clamp-2 text-xs text-[#52525B]">{job.deskripsi}</p>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-x-5 gap-y-1 pt-1 text-xs text-[#71717A]">
                                        <div className="font-semibold text-[#0F1115]">
                                            {formatRupiah(job.anggaran_min)} &ndash; {formatRupiah(job.anggaran_maks)}
                                        </div>
                                        <div className="flex items-center gap-1.5">
                                            <Calendar className="h-3.5 w-3.5 text-[#A1A1AA]" />
                                            <span>
                                                Tenggat: <strong className="text-[#0F1115]">{job.tenggat_formatted}</strong>
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-1.5">
                                            <Users className="h-3.5 w-3.5 text-[#006a62]" />
                                            <span className="font-semibold text-[#006a62]">{job.pelamar_count} Pelamar Terdaftar</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Action Toolbar Buttons */}
                                <div className="flex shrink-0 flex-wrap items-center gap-2 border-t border-neutral-100 pt-3 md:border-t-0 md:pt-0">
                                    {/* Tombol Edit: hanya sebelum ada pelamar */}
                                    {job.can_edit ? (
                                        <Link
                                            href={`/lowongan/${job.id}/edit`}
                                            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E4E4E7] bg-white px-3 py-1.5 text-xs font-semibold text-[#0F1115] transition-colors hover:bg-neutral-50"
                                            title="Ubah detail lowongan (belum ada pelamar)"
                                        >
                                            <Edit3 className="h-3.5 w-3.5 text-[#006a62]" />
                                            Ubah
                                        </Link>
                                    ) : (
                                        <button
                                            type="button"
                                            disabled
                                            className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-xl border border-neutral-200 bg-neutral-100 px-3 py-1.5 text-xs font-semibold text-neutral-400"
                                            title="Detail lowongan terkunci karena sudah ada pelamar yang mendaftar"
                                        >
                                            <Edit3 className="h-3.5 w-3.5" />
                                            Terkunci
                                        </button>
                                    )}

                                    {/* Tombol Gandakan: berlaku jika pernah terbit (bukan draf) */}
                                    {job.can_duplicate && (
                                        <button
                                            type="button"
                                            onClick={() => openConfirmModal('gandakan', job)}
                                            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E4E4E7] bg-white px-3 py-1.5 text-xs font-semibold text-[#0F1115] transition-colors hover:bg-neutral-50"
                                            title="Salin lowongan menjadi draf baru tanpa pelamar/proyek"
                                        >
                                            <Copy className="h-3.5 w-3.5 text-[#006a62]" />
                                            Gandakan
                                        </button>
                                    )}

                                    {/* Tombol Tutup Lowongan: jika sedang aktif */}
                                    {job.can_close && (
                                        <button
                                            type="button"
                                            onClick={() => openConfirmModal('tutup', job)}
                                            className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 transition-colors hover:bg-amber-100"
                                            title="Tutup pendaftaran lowongan ini"
                                        >
                                            <Archive className="h-3.5 w-3.5" />
                                            Tutup
                                        </button>
                                    )}

                                    {/* Tombol Batalkan Lowongan: jika belum dibatalkan */}
                                    {job.can_cancel && (
                                        <button
                                            type="button"
                                            onClick={() => openConfirmModal('batalkan', job)}
                                            className="inline-flex items-center gap-1.5 rounded-xl border border-neutral-200 bg-white px-3 py-1.5 text-xs font-semibold text-neutral-700 transition-colors hover:bg-neutral-50"
                                            title="Batalkan lowongan kerja"
                                        >
                                            <Ban className="h-3.5 w-3.5 text-neutral-500" />
                                            Batal
                                        </button>
                                    )}

                                    {/* Tombol Hapus (Soft Delete): ditolak jika sudah jadi proyek */}
                                    {job.can_delete ? (
                                        <button
                                            type="button"
                                            onClick={() => openConfirmModal('hapus', job)}
                                            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3 py-1.5 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-50"
                                            title="Hapus lowongan dengan soft delete"
                                        >
                                            <Trash2 className="h-3.5 w-3.5" />
                                            Hapus
                                        </button>
                                    ) : (
                                        <button
                                            type="button"
                                            disabled
                                            className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-xl border border-neutral-200 bg-neutral-100 px-3 py-1.5 text-xs font-semibold text-neutral-400"
                                            title="Tidak dapat dihapus karena sudah berlanjut menjadi proyek"
                                        >
                                            <Trash2 className="h-3.5 w-3.5" />
                                            Hapus
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Pagination */}
                {lowonganList.last_page > 1 && (
                    <div className="mt-6 flex items-center justify-between border-t border-[#E4E4E7] pt-6">
                        <span className="text-xs text-[#71717A]">
                            Menampilkan halaman <strong className="text-[#0F1115]">{lowonganList.current_page}</strong> dari{' '}
                            <strong className="text-[#0F1115]">{lowonganList.last_page}</strong> ({lowonganList.total} total)
                        </span>
                        <div className="flex items-center gap-1">
                            {lowonganList.links.map((link, idx) => {
                                if (!link.url) {
                                    return (
                                        <span
                                            key={idx}
                                            className="rounded-lg bg-neutral-100 px-3 py-1.5 text-xs text-neutral-400"
                                            dangerouslySetInnerHTML={{ __html: link.label }}
                                        />
                                    );
                                }
                                return (
                                    <Link
                                        key={idx}
                                        href={link.url}
                                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                                            link.active
                                                ? 'bg-[#003739] text-white'
                                                : 'border border-[#E4E4E7] bg-white text-[#0F1115] hover:bg-neutral-50'
                                        }`}
                                        dangerouslySetInnerHTML={{ __html: link.label }}
                                    />
                                );
                            })}
                        </div>
                    </div>
                )}
            </div>

            {/* Modal Dialog Konfirmasi Aksi */}
            {modalAction && targetJob && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
                    <div className="w-full max-w-md space-y-4 rounded-2xl border border-[#E4E4E7] bg-white p-6 shadow-xl">
                        <div className="flex items-center gap-3">
                            <div
                                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                                    modalAction === 'hapus'
                                        ? 'bg-rose-100 text-rose-600'
                                        : modalAction === 'gandakan'
                                          ? 'bg-teal-100 text-teal-700'
                                          : modalAction === 'tutup'
                                            ? 'bg-amber-100 text-amber-700'
                                            : 'bg-neutral-100 text-neutral-700'
                                }`}
                            >
                                {modalAction === 'hapus' && <Trash2 className="h-5 w-5" />}
                                {modalAction === 'gandakan' && <Copy className="h-5 w-5" />}
                                {modalAction === 'tutup' && <Archive className="h-5 w-5" />}
                                {modalAction === 'batalkan' && <Ban className="h-5 w-5" />}
                            </div>
                            <div>
                                <h3 className="text-base font-bold text-[#0F1115]">
                                    {modalAction === 'hapus' && 'Konfirmasi Hapus Lowongan'}
                                    {modalAction === 'gandakan' && 'Gandakan ke Draf Baru'}
                                    {modalAction === 'tutup' && 'Konfirmasi Tutup Lowongan'}
                                    {modalAction === 'batalkan' && 'Batalkan Lowongan'}
                                </h3>
                                <p className="mt-0.5 text-xs text-[#71717A]">Lowongan: &ldquo;{targetJob.judul}&rdquo;</p>
                            </div>
                        </div>

                        <div className="rounded-xl border border-[#E4E4E7] bg-[#FAFAFC] p-3.5 text-xs leading-relaxed text-[#52525B]">
                            {modalAction === 'hapus' && (
                                <span>
                                    Lowongan ini akan dihapus secara <strong>Soft Delete</strong>. Lowongan yang sudah menjadi proyek tidak dapat
                                    dihapus. Tindakan ini dicatat dalam log audit sistem.
                                </span>
                            )}
                            {modalAction === 'gandakan' && (
                                <span>
                                    Sistem akan menyalin informasi judul, deskripsi, kategori, mode, dan rentang anggaran ke{' '}
                                    <strong>draf baru</strong>. Tenggat waktu akan dikosongkan dan data pelamar/proyek sebelumnya tidak ikut disalin.
                                    Anda akan langsung diarahkan ke form edit draf baru.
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
                            <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-[11px] text-amber-800">
                                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                                <span>
                                    Perhatian: Sudah terdapat <strong>{targetJob.pelamar_count} pelamar</strong> pada lowongan ini. Menghapus lowongan
                                    akan membatalkan interaksi pendaftaran aktif.
                                </span>
                            </div>
                        )}

                        <div className="flex items-center justify-end gap-3 pt-2">
                            <button
                                type="button"
                                onClick={closeConfirmModal}
                                disabled={isSubmitting}
                                className="rounded-xl border border-[#E4E4E7] bg-white px-4 py-2 text-xs font-semibold text-[#0F1115] transition-colors hover:bg-neutral-50"
                            >
                                Batal
                            </button>
                            <button
                                type="button"
                                onClick={executeModalAction}
                                disabled={isSubmitting}
                                className={`rounded-xl px-4 py-2 text-xs font-semibold text-white transition-colors ${
                                    modalAction === 'hapus'
                                        ? 'bg-rose-600 hover:bg-rose-700'
                                        : modalAction === 'gandakan'
                                          ? 'bg-[#006a62] hover:bg-[#005049]'
                                          : modalAction === 'tutup'
                                            ? 'bg-amber-600 hover:bg-amber-700'
                                            : 'bg-neutral-800 hover:bg-neutral-900'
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
