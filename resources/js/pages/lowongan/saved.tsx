import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import {
    AlertTriangle,
    Bookmark,
    CheckCircle2,
    Edit3,
    ExternalLink,
    FileText,
    MapPin,
    Search,
    ShieldCheck,
    Sparkles,
    Trash2,
} from 'lucide-react';
import React, { useEffect, useMemo, useRef, useState } from 'react';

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
    kategori: {
        id: number;
        nama: string;
    } | null;
    klien: {
        nama_organisasi: string;
        jenis: string;
        alamat: string;
        nama_kontak: string;
    } | null;
    pelamar_count: number;
}

interface SavedJobItem {
    id: number;
    lowongan_id: number;
    catatan: string;
    disimpan_pada: string;
    created_at: string;
    sudah_dilamar: boolean;
    mendekati_tenggat: boolean;
    sisa_hari_tenggat: number;
    is_aktif: boolean;
    lowongan: LowonganItem | null;
}

interface QuotaStats {
    kuota_harian: number;
    terpakai: number;
    sisa: number;
    tier_nama: string;
}

interface SavedProps {
    savedJobs?: SavedJobItem[];
    quotaStats?: QuotaStats;
    filters?: {
        q?: string;
        filter?: string;
        sort?: string;
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
    {
        title: 'Lowongan',
        href: '/lowongan',
    },
    {
        title: 'Lowongan Tersimpan',
        href: '/lowongan/tersimpan',
    },
];

export default function SavedJobs({
    savedJobs = [],
    quotaStats = {
        kuota_harian: 10,
        terpakai: 0,
        sisa: 10,
        tier_nama: 'Pemula',
    },
}: SavedProps) {
    const searchInputRef = useRef<HTMLInputElement>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [activeFilter, setActiveFilter] = useState<'all' | 'deadline' | 'notes' | 'applied'>('all');
    const [sortOption, setSortOption] = useState<'recent' | 'deadline' | 'budget' | 'freelance'>('recent');

    // State for editable notes per card
    const [editingNoteId, setEditingNoteId] = useState<number | null>(null);
    const [noteDrafts, setNoteDrafts] = useState<Record<number, string>>({});
    const [saveStatus, setSaveStatus] = useState<Record<number, boolean>>({});
    const [isSavingNote, setIsSavingNote] = useState<Record<number, boolean>>({});

    // Defensive list
    const safeSavedJobs = useMemo(() => (Array.isArray(savedJobs) ? savedJobs : []), [savedJobs]);

    // Keyboard shortcut (Ctrl+K or Cmd+K)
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

    // Format currency to IDR
    const formatRupiah = (val: number | string | null | undefined): string => {
        const num = Number(val) || 0;
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            maximumFractionDigits: 0,
        }).format(num);
    };

    // Filter and Sort saved jobs
    const filteredAndSortedJobs = useMemo(() => {
        let result = [...safeSavedJobs];

        // 1. Text Search Filter
        if (searchQuery.trim() !== '') {
            const q = searchQuery.toLowerCase().trim();
            result = result.filter((item) => {
                const title = item.lowongan?.judul.toLowerCase() || '';
                const client = item.lowongan?.klien?.nama_organisasi?.toLowerCase() || '';
                const notes = (noteDrafts[item.id] ?? item.catatan ?? '').toLowerCase();
                const category = item.lowongan?.kategori?.nama.toLowerCase() || '';
                return title.includes(q) || client.includes(q) || notes.includes(q) || category.includes(q);
            });
        }

        // 2. Category Tab Filter
        if (activeFilter === 'deadline') {
            result = result.filter((item) => item.mendekati_tenggat);
        } else if (activeFilter === 'notes') {
            result = result.filter((item) => {
                const note = noteDrafts[item.id] ?? item.catatan ?? '';
                return note.trim().length > 0;
            });
        } else if (activeFilter === 'applied') {
            result = result.filter((item) => item.sudah_dilamar);
        }

        // 3. Sorting
        result.sort((a, b) => {
            if (sortOption === 'deadline') {
                const dateA = a.lowongan?.tenggat ? new Date(a.lowongan.tenggat).getTime() : Infinity;
                const dateB = b.lowongan?.tenggat ? new Date(b.lowongan.tenggat).getTime() : Infinity;
                return dateA - dateB;
            }
            if (sortOption === 'budget') {
                const budgetA = a.lowongan?.anggaran_maks || 0;
                const budgetB = b.lowongan?.anggaran_maks || 0;
                return budgetB - budgetA;
            }
            if (sortOption === 'freelance') {
                const isFreelanceA = a.lowongan?.mode === 'Freelance' ? 1 : 0;
                const isFreelanceB = b.lowongan?.mode === 'Freelance' ? 1 : 0;
                return isFreelanceB - isFreelanceA;
            }
            // 'recent' by default
            return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        });

        return result;
    }, [safeSavedJobs, searchQuery, activeFilter, sortOption, noteDrafts]);

    // Counts for tabs
    const tabCounts = useMemo(() => {
        return {
            all: safeSavedJobs.length,
            deadline: safeSavedJobs.filter((i) => i.mendekati_tenggat).length,
            notes: safeSavedJobs.filter((i) => (i.catatan || '').trim().length > 0).length,
            applied: safeSavedJobs.filter((i) => i.sudah_dilamar).length,
        };
    }, [safeSavedJobs]);

    // Handle single bookmark deletion
    const handleRemoveBookmark = (item: SavedJobItem) => {
        if (confirm(`Hapus lowongan "${item.lowongan?.judul || 'ini'}" dari daftar tersimpan?`)) {
            router.delete(`/lowongan/tersimpan/${item.id}`, {
                preserveScroll: true,
            });
        }
    };

    // Handle remove all bookmarks
    const handleRemoveAllBookmarks = () => {
        if (safeSavedJobs.length === 0) return;
        if (confirm('Apakah Anda yakin ingin menghapus seluruh lowongan dari daftar tersimpan?')) {
            router.delete('/lowongan/tersimpan', {
                preserveScroll: true,
            });
        }
    };

    // Toggle note edit mode
    const handleToggleEditNote = (item: SavedJobItem) => {
        if (editingNoteId === item.id) {
            // Save note
            const currentDraft = noteDrafts[item.id] !== undefined ? noteDrafts[item.id] : item.catatan;
            setIsSavingNote((prev) => ({ ...prev, [item.id]: true }));

            router.patch(
                `/lowongan/tersimpan/${item.id}/catatan`,
                { catatan: currentDraft },
                {
                    preserveScroll: true,
                    onSuccess: () => {
                        setIsSavingNote((prev) => ({ ...prev, [item.id]: false }));
                        setEditingNoteId(null);
                        setSaveStatus((prev) => ({ ...prev, [item.id]: true }));
                        setTimeout(() => {
                            setSaveStatus((prev) => ({ ...prev, [item.id]: false }));
                        }, 2500);
                    },
                    onError: () => {
                        setIsSavingNote((prev) => ({ ...prev, [item.id]: false }));
                    },
                }
            );
        } else {
            // Enter edit mode
            setEditingNoteId(item.id);
            if (noteDrafts[item.id] === undefined) {
                setNoteDrafts((prev) => ({ ...prev, [item.id]: item.catatan || '' }));
            }
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Lowongan Tersimpan - JobMate" />

            <div className="flex flex-col gap-6 p-6 min-h-screen bg-neutral-950 text-neutral-100">
                {/* Header Banner Zone (Dashboard Style) */}
                <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-teal-600 via-emerald-600 to-teal-700 p-6 text-white shadow-md md:p-8">
                    <div className="relative z-10 max-w-2xl">
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-semibold text-white backdrop-blur-xs">
                                UC-14 • Mode Freelancer
                            </span>
                            <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-semibold text-white backdrop-blur-xs">
                                {safeSavedJobs.length} Tersimpan
                            </span>
                        </div>
                        <h1 className="mt-3 text-2xl font-bold tracking-tight md:text-3xl">
                            Lowongan Tersimpan
                        </h1>
                        <p className="mt-2 text-sm text-teal-50 md:text-base">
                            Pantau tenggat waktu lowongan favorit dan susun catatan strategi penawaran sebelum mengajukan lamaran.
                        </p>

                        <div className="mt-5 flex flex-wrap items-center gap-3">
                            <Link
                                href="/lowongan"
                                className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-xs font-bold text-teal-800 shadow transition hover:bg-teal-50"
                            >
                                <Search className="h-4 w-4" />
                                <span>Jelajahi Lowongan Baru</span>
                            </Link>

                            <button
                                type="button"
                                onClick={handleRemoveAllBookmarks}
                                disabled={safeSavedJobs.length === 0}
                                className="inline-flex items-center gap-1.5 rounded-xl border border-white/30 bg-white/10 px-4 py-2 text-xs font-semibold text-white backdrop-blur-xs transition hover:bg-rose-600/80 hover:border-rose-500 disabled:opacity-40"
                            >
                                <Trash2 className="h-4 w-4" />
                                <span>Hapus Semua</span>
                            </button>
                        </div>
                    </div>

                    <div className="absolute -right-8 -bottom-8 h-48 w-48 rounded-full bg-white/10 blur-2xl" />
                </div>

                {/* Filter & Search Surface */}
                <div className="rounded-2xl border border-neutral-800 bg-neutral-900/90 p-5 shadow-sm">
                    {/* Search & Sort Row */}
                    <div className="flex flex-col gap-3 md:flex-row md:items-center">
                        {/* Search bar with Ctrl+K */}
                        <div className="relative flex-1">
                            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-neutral-500">
                                <Search className="h-4 w-4" />
                            </div>
                            <input
                                ref={searchInputRef}
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Cari judul lowongan, klien, atau catatan pribadi..."
                                className="w-full rounded-xl border border-neutral-700 bg-neutral-950 py-2.5 pl-10 pr-20 text-xs text-white placeholder:text-neutral-500 transition focus:border-teal-500 focus:bg-neutral-900 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                            />
                            <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                                <kbd className="hidden rounded border border-neutral-700 bg-neutral-800 px-2 py-0.5 text-[10px] font-semibold text-neutral-400 sm:inline-block">
                                    Ctrl+K
                                </kbd>
                            </div>
                        </div>

                        {/* Sort Selector */}
                        <div className="flex items-center gap-2">
                            <label htmlFor="sortOption" className="text-xs font-medium text-neutral-400">
                                Urutkan:
                            </label>
                            <select
                                id="sortOption"
                                value={sortOption}
                                onChange={(e) => setSortOption(e.target.value as 'recent' | 'deadline' | 'budget' | 'freelance')}
                                className="rounded-xl border border-neutral-700 bg-neutral-950 px-3 py-2 text-xs font-medium text-neutral-200 focus:border-teal-500 focus:outline-none"
                            >
                                <option value="recent">Terbaru Disimpan</option>
                                <option value="deadline">Tenggat Terdekat</option>
                                <option value="budget">Anggaran Tertinggi</option>
                                <option value="freelance">Mode Freelance Saja</option>
                            </select>
                        </div>
                    </div>

                    {/* Segmented Filter Tabs */}
                    <div className="mt-4 flex items-center gap-2 overflow-x-auto border-t border-neutral-800 pt-4">
                        <button
                            type="button"
                            onClick={() => setActiveFilter('all')}
                            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                                activeFilter === 'all'
                                    ? 'bg-teal-600/20 text-teal-300 border border-teal-500/30'
                                    : 'bg-neutral-950 text-neutral-400 border border-neutral-800 hover:text-white'
                            }`}
                        >
                            Semua ({tabCounts.all})
                        </button>
                        <button
                            type="button"
                            onClick={() => setActiveFilter('deadline')}
                            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                                activeFilter === 'deadline'
                                    ? 'bg-teal-600/20 text-teal-300 border border-teal-500/30'
                                    : 'bg-neutral-950 text-neutral-400 border border-neutral-800 hover:text-white'
                            }`}
                        >
                            Mendekati Tenggat ({tabCounts.deadline})
                        </button>
                        <button
                            type="button"
                            onClick={() => setActiveFilter('notes')}
                            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                                activeFilter === 'notes'
                                    ? 'bg-teal-600/20 text-teal-300 border border-teal-500/30'
                                    : 'bg-neutral-950 text-neutral-400 border border-neutral-800 hover:text-white'
                            }`}
                        >
                            Ada Catatan ({tabCounts.notes})
                        </button>
                        <button
                            type="button"
                            onClick={() => setActiveFilter('applied')}
                            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                                activeFilter === 'applied'
                                    ? 'bg-teal-600/20 text-teal-300 border border-teal-500/30'
                                    : 'bg-neutral-950 text-neutral-400 border border-neutral-800 hover:text-white'
                            }`}
                        >
                            Sudah Dilamar ({tabCounts.applied})
                        </button>
                    </div>
                </div>

                {/* Main 12-Column Responsive Content Grid */}
                <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
                    {/* Primary Content (8 Columns on desktop) */}
                    <div className="space-y-5 lg:col-span-8">
                        {filteredAndSortedJobs.length === 0 ? (
                            /* Empty State */
                            <div className="rounded-2xl border border-dashed border-neutral-800 bg-neutral-900/40 p-12 text-center shadow-sm">
                                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-950/60 text-teal-400 border border-teal-800/40">
                                    <Bookmark className="h-6 w-6" />
                                </div>
                                <h3 className="mt-4 text-base font-semibold text-white">
                                    {searchQuery || activeFilter !== 'all'
                                        ? 'Tidak ada lowongan tersimpan yang cocok dengan filter'
                                        : 'Belum ada lowongan tersimpan'}
                                </h3>
                                <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-neutral-400">
                                    {searchQuery || activeFilter !== 'all'
                                        ? 'Coba ganti filter tab atau kata kunci pencarian Anda.'
                                        : 'Jelajahi lowongan proyek atau karier dan klik ikon bookmark untuk menyimpannya di sini.'}
                                </p>
                                <div className="mt-6 flex justify-center gap-3">
                                    <Link
                                        href="/lowongan"
                                        className="rounded-xl bg-teal-600 px-4 py-2 text-xs font-semibold text-white shadow transition hover:bg-teal-500"
                                    >
                                        Jelajahi Lowongan Sekarang
                                    </Link>
                                </div>
                            </div>
                        ) : (
                            filteredAndSortedJobs.map((item) => {
                                const lowongan = item.lowongan;
                                const isEditing = editingNoteId === item.id;
                                const currentNoteValue =
                                    noteDrafts[item.id] !== undefined
                                        ? noteDrafts[item.id]
                                        : item.catatan || '';
                                const isSavedSuccess = saveStatus[item.id];
                                const isSaving = isSavingNote[item.id];

                                return (
                                    <article
                                        key={item.id}
                                        className="flex flex-col gap-4 rounded-2xl border border-neutral-800 bg-neutral-900/90 p-5 shadow-sm transition-all hover:border-neutral-700 hover:shadow-lg md:p-6"
                                    >
                                        {/* Top Row: Client & Removal */}
                                        <div className="flex items-start justify-between gap-4">
                                            <div className="flex items-center gap-3">
                                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-950/60 border border-teal-800/40 font-bold text-teal-300">
                                                    {lowongan?.klien?.nama_organisasi?.charAt(0).toUpperCase() || 'K'}
                                                </div>
                                                <div>
                                                    <div className="flex items-center gap-1.5">
                                                        <span className="text-sm font-bold text-white">
                                                            {lowongan?.klien?.nama_organisasi || 'Klien UMKM'}
                                                        </span>
                                                        <span className="inline-flex items-center rounded-md bg-emerald-950/50 border border-emerald-800/40 px-1.5 py-0.5 text-[10px] font-medium text-emerald-300">
                                                            <ShieldCheck className="h-3 w-3 mr-0.5" />
                                                            UMKM
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center gap-2 text-xs text-neutral-400">
                                                        <MapPin className="h-3 w-3 text-neutral-500" />
                                                        <span>{lowongan?.klien?.alamat || 'Indonesia'}</span>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Remove Bookmark Button */}
                                            <button
                                                type="button"
                                                onClick={() => handleRemoveBookmark(item)}
                                                className="rounded-xl p-2 text-neutral-400 transition hover:bg-rose-950/40 hover:text-rose-400"
                                                title="Hapus dari Tersimpan"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        </div>

                                        {/* Job Title & Badges */}
                                        <div>
                                            <div className="mb-2 flex flex-wrap items-center gap-2">
                                                <span
                                                    className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold border ${
                                                        lowongan?.mode === 'Freelance'
                                                            ? 'bg-amber-950/50 text-amber-300 border-amber-800/40'
                                                            : 'bg-indigo-950/50 text-indigo-300 border-indigo-800/40'
                                                    }`}
                                                >
                                                    {lowongan?.mode || 'Freelance'}
                                                </span>
                                                {lowongan?.kategori && (
                                                    <span className="inline-flex items-center rounded-md bg-neutral-800 px-2 py-0.5 text-[11px] font-medium text-neutral-300 border border-neutral-700/50">
                                                        {lowongan.kategori.nama}
                                                    </span>
                                                )}
                                                {item.sudah_dilamar && (
                                                    <span className="inline-flex items-center gap-1 rounded-md bg-emerald-950/50 border border-emerald-800/40 px-2 py-0.5 text-[11px] font-semibold text-emerald-300">
                                                        <CheckCircle2 className="h-3 w-3" />
                                                        Sudah Dilamar
                                                    </span>
                                                )}
                                            </div>

                                            <h3 className="text-base font-bold text-white md:text-lg">
                                                <Link
                                                    href={`/lowongan/${lowongan?.id || item.lowongan_id}`}
                                                    className="hover:text-teal-400 transition"
                                                >
                                                    {lowongan?.judul || 'Lowongan Kerja'}
                                                </Link>
                                            </h3>

                                            <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-neutral-400">
                                                {lowongan?.deskripsi || ''}
                                            </p>
                                        </div>

                                        {/* Meta Stats Row */}
                                        <div className="flex flex-wrap items-center justify-between gap-3 border-y border-neutral-800/80 py-3 text-xs text-neutral-400">
                                            <div>
                                                <span className="text-neutral-500 block text-[11px]">Anggaran:</span>
                                                <span className="font-bold text-teal-400">
                                                    {formatRupiah(lowongan?.anggaran_min)} - {formatRupiah(lowongan?.anggaran_maks)}
                                                </span>
                                            </div>
                                            <div>
                                                <span className="text-neutral-500 block text-[11px]">Tenggat Waktu:</span>
                                                <span className="font-semibold text-white">
                                                    {lowongan?.tenggat_formatted || 'Fleksibel'}
                                                </span>
                                            </div>
                                            <div>
                                                <span className="text-neutral-500 block text-[11px]">Disimpan Pada:</span>
                                                <span>{item.disimpan_pada}</span>
                                            </div>
                                        </div>

                                        {/* Warning Alert if Deadline is Near (< 48 jam) */}
                                        {item.mendekati_tenggat && (
                                            <div className="flex items-center gap-2 rounded-xl border border-amber-800/60 bg-amber-950/40 p-3 text-xs text-amber-200">
                                                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />
                                                <span>
                                                    <strong>Perhatian:</strong> Batas pendaftaran berakhir dalam kurun waktu kurang dari 48 jam. Segera kirimkan penawaran Anda!
                                                </span>
                                            </div>
                                        )}

                                        {/* Inline Strategy Note Section */}
                                        <div className="rounded-xl border border-neutral-800 bg-neutral-950/60 p-4">
                                            <div className="flex items-center justify-between mb-2">
                                                <div className="flex items-center gap-1.5 text-xs font-bold text-neutral-300">
                                                    <FileText className="h-3.5 w-3.5 text-teal-400" />
                                                    <span>Catatan Strategi Pribadi</span>
                                                </div>

                                                <button
                                                    type="button"
                                                    onClick={() => handleToggleEditNote(item)}
                                                    disabled={isSaving}
                                                    className="inline-flex items-center gap-1 text-xs font-semibold text-teal-400 hover:text-teal-300 transition"
                                                >
                                                    {isEditing ? (
                                                        <>
                                                            <CheckCircle2 className="h-3.5 w-3.5" />
                                                            <span>{isSaving ? 'Menyimpan...' : 'Simpan Catatan'}</span>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <Edit3 className="h-3.5 w-3.5" />
                                                            <span>{item.catatan ? 'Edit Catatan' : 'Tambah Catatan'}</span>
                                                        </>
                                                    )}
                                                </button>
                                            </div>

                                            {isEditing ? (
                                                <div className="space-y-2">
                                                    <textarea
                                                        value={currentNoteValue}
                                                        onChange={(e) =>
                                                            setNoteDrafts((prev) => ({
                                                                ...prev,
                                                                [item.id]: e.target.value,
                                                            }))
                                                        }
                                                        placeholder="Tulis strategi penawaran Anda (misal: fokus ke portofolio landing page, tawarkan garansi revisi, dll)..."
                                                        rows={3}
                                                        className="w-full rounded-xl border border-neutral-700 bg-neutral-900 p-3 text-xs text-neutral-100 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                                                    />
                                                </div>
                                            ) : (
                                                <div className="text-xs text-neutral-300">
                                                    {item.catatan ? (
                                                        <p className="whitespace-pre-line leading-relaxed">{item.catatan}</p>
                                                    ) : (
                                                        <p className="italic text-neutral-500">
                                                            Belum ada catatan strategi pribadi untuk lowongan ini. Klik &quot;Tambah Catatan&quot; untuk menyusun rencana penawaran.
                                                        </p>
                                                    )}
                                                </div>
                                            )}

                                            {isSavedSuccess && (
                                                <p className="mt-2 text-[11px] font-semibold text-emerald-400 flex items-center gap-1">
                                                    <CheckCircle2 className="h-3.5 w-3.5" />
                                                    <span>Catatan strategi berhasil diperbarui!</span>
                                                </p>
                                            )}
                                        </div>

                                        {/* Bottom Card Actions */}
                                        <div className="flex items-center justify-between pt-2">
                                            <a
                                                href={`/lamaran/buat?lowongan_id=${lowongan?.id || item.lowongan_id}`}
                                                className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-5 py-2.5 text-xs font-semibold text-white shadow transition hover:bg-teal-500 active:scale-[0.99]"
                                            >
                                                <span>Kirim Lamaran</span>
                                                <ExternalLink className="h-3.5 w-3.5" />
                                            </a>

                                            <Link
                                                href={`/lowongan/${lowongan?.id || item.lowongan_id}`}
                                                className="text-xs font-medium text-neutral-400 hover:text-teal-400 transition"
                                            >
                                                Lihat Detail Lowongan &rarr;
                                            </Link>
                                        </div>
                                    </article>
                                );
                            })
                        )}
                    </div>

                    {/* Right Sidebar Widgets (4 Columns on desktop) */}
                    <div className="space-y-6 lg:col-span-4">
                        {/* Widget 1: Quota Stats Card */}
                        <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-5 shadow-sm">
                            <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
                                <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-300">
                                    Pengingat Kuota Harian
                                </h4>
                                <span className="rounded-md bg-teal-950/60 border border-teal-800/40 px-2 py-0.5 text-[11px] font-semibold text-teal-300">
                                    Tier {quotaStats.tier_nama}
                                </span>
                            </div>

                            <div className="mt-4">
                                <div className="flex justify-between text-xs mb-1.5 font-medium">
                                    <span className="text-neutral-400">Sisa Kuota Lamaran:</span>
                                    <span className="font-bold text-teal-400">
                                        {quotaStats.sisa} / {quotaStats.kuota_harian}
                                    </span>
                                </div>

                                {/* Progress Bar */}
                                <div className="h-2 w-full rounded-full bg-neutral-950 overflow-hidden border border-neutral-800">
                                    <div
                                        className="h-full bg-teal-500 rounded-full transition-all"
                                        style={{
                                            width: `${Math.min(100, Math.max(0, (quotaStats.sisa / (quotaStats.kuota_harian || 1)) * 100))}%`,
                                        }}
                                    />
                                </div>
                                <p className="mt-2 text-[11px] text-neutral-500">
                                    Kuota lamaran Anda diperbarui otomatis setiap pukul 00:00 WIB.
                                </p>
                            </div>
                        </div>

                        {/* Widget 2: Strategy Tips */}
                        <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-5 shadow-sm">
                            <div className="flex items-center gap-2 mb-3 text-white font-bold text-xs uppercase tracking-wider">
                                <Sparkles className="h-4 w-4 text-amber-400" />
                                <span>Tips Sukses Menang Proyek</span>
                            </div>
                            <ul className="space-y-2.5 text-xs text-neutral-400">
                                <li className="flex items-start gap-2">
                                    <span className="font-bold text-teal-400">•</span>
                                    <span>Gunakan fitur Catatan Strategi untuk merangkum poin unik yang diminta klien.</span>
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="font-bold text-teal-400">•</span>
                                    <span>Prioritaskan lowongan bertanda mendekati tenggat (&lt; 48 jam) untuk respon cepat.</span>
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="font-bold text-teal-400">•</span>
                                    <span>Sesuaikan tawaran biaya di dalam rentang anggaran klien agar proposal dipertimbangkan.</span>
                                </li>
                            </ul>
                        </div>

                        {/* Widget 3: Escrow & Talent Space Link */}
                        <div className="rounded-2xl border border-teal-800/40 bg-gradient-to-br from-teal-900/60 to-neutral-900 p-5 text-white shadow-sm">
                            <h4 className="text-sm font-bold">Ruang Talenta JobMate</h4>
                            <p className="mt-1 text-xs text-teal-200 leading-relaxed">
                                Seluruh transaksi freelance di JobMate dilindungi rekening penampungan bersama (Escrow) terpercaya.
                            </p>
                            <div className="mt-4 pt-4 border-t border-teal-800/40 flex justify-between items-center text-xs">
                                <span className="text-teal-300">Keamanan Terjamin</span>
                                <Link
                                    href="/dashboard"
                                    className="font-bold text-white hover:underline flex items-center gap-1"
                                >
                                    <span>Buka Dashboard</span>
                                    <ExternalLink className="h-3 w-3" />
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
