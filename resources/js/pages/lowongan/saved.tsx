import JobMateDashboardLayout from '@/layouts/JobMateDashboardLayout';
import { Link, router } from '@inertiajs/react';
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
        <JobMateDashboardLayout title="Lowongan Tersimpan - JobMate" activeNav="tersimpan">
            <div className="max-w-[1280px] mx-auto w-full px-4 lg:px-8 flex flex-col gap-6">
                {/* Header Banner Zone (Dashboard Hero Style) */}
                <div className="relative overflow-hidden rounded-2xl bg-[#003739] p-6 text-white shadow-xl md:p-8">
                    <div className="absolute -right-20 -top-24 w-96 h-96 rounded-full bg-[#7bf7e8]/10 blur-3xl pointer-events-none" />
                    <div className="relative z-10 max-w-2xl">
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-[#7bf7e8] text-xs font-semibold tracking-wide">
                                <Bookmark className="h-3.5 w-3.5" />
                                UC-14 • Mode Freelancer
                            </span>
                            <span className="inline-flex items-center px-3 py-1 rounded-full bg-white/10 text-[#86bfc2] text-xs font-medium">
                                {safeSavedJobs.length} Tersimpan
                            </span>
                        </div>
                        <h1 className="mt-3 text-2xl font-bold tracking-tight text-white md:text-3xl">
                            Lowongan Tersimpan &amp; Catatan Strategi
                        </h1>
                        <p className="mt-2 text-xs text-[#86bfc2] md:text-sm">
                            Pantau tenggat waktu lowongan favorit dan susun catatan strategi penawaran sebelum mengajukan lamaran.
                        </p>

                        <div className="mt-5 flex flex-wrap items-center gap-3">
                            <Link
                                href="/lowongan"
                                className="inline-flex items-center gap-2 rounded-full bg-[#7bf7e8] hover:bg-[#5cdacc] px-4 py-2 text-xs font-bold text-[#007168] shadow transition cursor-pointer"
                            >
                                <Search className="h-4 w-4" />
                                <span>Jelajahi Lowongan Baru</span>
                            </Link>

                            <button
                                type="button"
                                onClick={handleRemoveAllBookmarks}
                                disabled={safeSavedJobs.length === 0}
                                className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-white transition hover:bg-rose-600 hover:border-rose-500 disabled:opacity-40 cursor-pointer"
                            >
                                <Trash2 className="h-4 w-4" />
                                <span>Hapus Semua</span>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Filter & Search Surface */}
                <div className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-xs">
                    {/* Search & Sort Row */}
                    <div className="flex flex-col gap-3 md:flex-row md:items-center">
                        {/* Search bar with Ctrl+K */}
                        <div className="relative flex-1">
                            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-gray-400">
                                <Search className="h-4 w-4" />
                            </div>
                            <input
                                ref={searchInputRef}
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Cari judul lowongan, klien, atau catatan pribadi..."
                                className="w-full rounded-xl border border-gray-300 bg-white py-2.5 pl-10 pr-20 text-xs text-[#181c1d] placeholder:text-gray-400 transition focus:border-[#006a62] focus:outline-none focus:ring-2 focus:ring-[#006a62]/20"
                            />
                            <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                                <kbd className="hidden rounded border border-gray-200 bg-gray-100 px-2 py-0.5 text-[10px] font-semibold text-gray-500 sm:inline-block">
                                    Ctrl+K
                                </kbd>
                            </div>
                        </div>

                        {/* Sort Selector */}
                        <div className="flex items-center gap-2">
                            <label htmlFor="sortOption" className="text-xs font-medium text-[#404849]">
                                Urutkan:
                            </label>
                            <select
                                id="sortOption"
                                value={sortOption}
                                onChange={(e) => setSortOption(e.target.value as 'recent' | 'deadline' | 'budget' | 'freelance')}
                                className="rounded-xl border border-gray-300 bg-white px-3 py-2 text-xs font-medium text-[#181c1d] focus:border-[#006a62] focus:outline-none"
                            >
                                <option value="recent">Terbaru Disimpan</option>
                                <option value="deadline">Tenggat Terdekat</option>
                                <option value="budget">Anggaran Tertinggi</option>
                                <option value="freelance">Mode Freelance Saja</option>
                            </select>
                        </div>
                    </div>

                    {/* Segmented Filter Tabs */}
                    <div className="mt-4 flex items-center gap-2 overflow-x-auto border-t border-gray-100 pt-4">
                        <button
                            type="button"
                            onClick={() => setActiveFilter('all')}
                            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                                activeFilter === 'all'
                                    ? 'bg-[#003739] text-white shadow-xs'
                                    : 'bg-[#f1f4f4] text-[#404849] hover:text-[#181c1d]'
                            }`}
                        >
                            Semua ({tabCounts.all})
                        </button>
                        <button
                            type="button"
                            onClick={() => setActiveFilter('deadline')}
                            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                                activeFilter === 'deadline'
                                    ? 'bg-[#003739] text-white shadow-xs'
                                    : 'bg-[#f1f4f4] text-[#404849] hover:text-[#181c1d]'
                            }`}
                        >
                            Mendekati Tenggat ({tabCounts.deadline})
                        </button>
                        <button
                            type="button"
                            onClick={() => setActiveFilter('notes')}
                            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                                activeFilter === 'notes'
                                    ? 'bg-[#003739] text-white shadow-xs'
                                    : 'bg-[#f1f4f4] text-[#404849] hover:text-[#181c1d]'
                            }`}
                        >
                            Ada Catatan ({tabCounts.notes})
                        </button>
                        <button
                            type="button"
                            onClick={() => setActiveFilter('applied')}
                            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                                activeFilter === 'applied'
                                    ? 'bg-[#003739] text-white shadow-xs'
                                    : 'bg-[#f1f4f4] text-[#404849] hover:text-[#181c1d]'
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
                            <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-12 text-center shadow-xs">
                                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0b4f52]/10 text-[#006a62]">
                                    <Bookmark className="h-6 w-6" />
                                </div>
                                <h3 className="mt-4 text-base font-semibold text-[#181c1d]">
                                    {searchQuery || activeFilter !== 'all'
                                        ? 'Tidak ada lowongan tersimpan yang cocok dengan filter'
                                        : 'Belum ada lowongan tersimpan'}
                                </h3>
                                <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-[#404849]">
                                    {searchQuery || activeFilter !== 'all'
                                        ? 'Coba ganti filter tab atau kata kunci pencarian Anda.'
                                        : 'Jelajahi lowongan proyek atau karier dan klik ikon bookmark untuk menyimpannya di sini.'}
                                </p>
                                <div className="mt-6 flex justify-center gap-3">
                                    <Link
                                        href="/lowongan"
                                        className="rounded-xl bg-[#006a62] px-4 py-2 text-xs font-semibold text-white shadow hover:bg-[#005049] transition"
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
                                        className="flex flex-col gap-4 rounded-2xl border border-gray-200/80 bg-white p-5 shadow-xs transition-all hover:border-gray-300 hover:shadow-md md:p-6"
                                    >
                                        {/* Top Row: Client & Removal */}
                                        <div className="flex items-start justify-between gap-4">
                                            <div className="flex items-center gap-3">
                                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#7bf7e8]/30 font-bold text-[#003739]">
                                                    {lowongan?.klien?.nama_organisasi?.charAt(0).toUpperCase() || 'K'}
                                                </div>
                                                <div>
                                                    <div className="flex items-center gap-1.5">
                                                        <span className="text-sm font-bold text-[#181c1d]">
                                                            {lowongan?.klien?.nama_organisasi || 'Klien UMKM'}
                                                        </span>
                                                        <span className="inline-flex items-center rounded-md bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 text-[10px] font-medium text-emerald-700">
                                                            <ShieldCheck className="h-3 w-3 mr-0.5" />
                                                            UMKM
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center gap-2 text-xs text-[#404849]">
                                                        <MapPin className="h-3 w-3 text-gray-400" />
                                                        <span>{lowongan?.klien?.alamat || 'Indonesia'}</span>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Remove Bookmark Button */}
                                            <button
                                                type="button"
                                                onClick={() => handleRemoveBookmark(item)}
                                                className="rounded-xl p-2 text-gray-400 transition hover:bg-red-50 hover:text-[#ba1a1a]"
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
                                                            ? 'bg-amber-50 text-amber-800 border-amber-200'
                                                            : 'bg-indigo-50 text-indigo-800 border-indigo-200'
                                                    }`}
                                                >
                                                    {lowongan?.mode || 'Freelance'}
                                                </span>
                                                {lowongan?.kategori && (
                                                    <span className="inline-flex items-center rounded-md bg-gray-100 px-2 py-0.5 text-[11px] font-medium text-gray-700">
                                                        {lowongan.kategori.nama}
                                                    </span>
                                                )}
                                                {item.sudah_dilamar && (
                                                    <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                                                        <CheckCircle2 className="h-3 w-3" />
                                                        Sudah Dilamar
                                                    </span>
                                                )}
                                            </div>

                                            <h3 className="text-base font-bold text-[#181c1d] md:text-lg">
                                                <Link
                                                    href={`/lowongan/${lowongan?.id || item.lowongan_id}`}
                                                    className="hover:text-[#006a62] transition"
                                                >
                                                    {lowongan?.judul || 'Lowongan Kerja'}
                                                </Link>
                                            </h3>

                                            <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#404849]">
                                                {lowongan?.deskripsi || ''}
                                            </p>
                                        </div>

                                        {/* Meta Stats Row */}
                                        <div className="flex flex-wrap items-center justify-between gap-3 border-y border-gray-100 py-3 text-xs text-[#404849]">
                                            <div>
                                                <span className="text-gray-400 block text-[11px]">Anggaran:</span>
                                                <span className="font-bold text-[#006a62]">
                                                    {formatRupiah(lowongan?.anggaran_min)} - {formatRupiah(lowongan?.anggaran_maks)}
                                                </span>
                                            </div>
                                            <div>
                                                <span className="text-gray-400 block text-[11px]">Tenggat Waktu:</span>
                                                <span className="font-semibold text-[#181c1d]">
                                                    {lowongan?.tenggat_formatted || 'Fleksibel'}
                                                </span>
                                            </div>
                                            <div>
                                                <span className="text-gray-400 block text-[11px]">Disimpan Pada:</span>
                                                <span>{item.disimpan_pada}</span>
                                            </div>
                                        </div>

                                        {/* Warning Alert if Deadline is Near (< 48 jam) */}
                                        {item.mendekati_tenggat && (
                                            <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                                                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-500" />
                                                <span>
                                                    <strong>Perhatian:</strong> Batas pendaftaran berakhir dalam kurun waktu kurang dari 48 jam. Segera kirimkan penawaran Anda!
                                                </span>
                                            </div>
                                        )}

                                        {/* Inline Strategy Note Section */}
                                        <div className="rounded-xl border border-gray-200 bg-[#f7fafa] p-4">
                                            <div className="flex items-center justify-between mb-2">
                                                <div className="flex items-center gap-1.5 text-xs font-bold text-[#181c1d]">
                                                    <FileText className="h-3.5 w-3.5 text-[#006a62]" />
                                                    <span>Catatan Strategi Pribadi</span>
                                                </div>

                                                <button
                                                    type="button"
                                                    onClick={() => handleToggleEditNote(item)}
                                                    disabled={isSaving}
                                                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#006a62] hover:underline transition cursor-pointer"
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
                                                        className="w-full rounded-xl border border-gray-300 bg-white p-3 text-xs text-[#181c1d] focus:border-[#006a62] focus:outline-none focus:ring-2 focus:ring-[#006a62]/20"
                                                    />
                                                </div>
                                            ) : (
                                                <div className="text-xs text-[#404849]">
                                                    {item.catatan ? (
                                                        <p className="whitespace-pre-line leading-relaxed text-[#181c1d]">{item.catatan}</p>
                                                    ) : (
                                                        <p className="italic text-gray-400">
                                                            Belum ada catatan strategi pribadi untuk lowongan ini. Klik &quot;Tambah Catatan&quot; untuk menyusun rencana penawaran.
                                                        </p>
                                                    )}
                                                </div>
                                            )}

                                            {isSavedSuccess && (
                                                <p className="mt-2 text-[11px] font-semibold text-emerald-600 flex items-center gap-1">
                                                    <CheckCircle2 className="h-3.5 w-3.5" />
                                                    <span>Catatan strategi berhasil diperbarui!</span>
                                                </p>
                                            )}
                                        </div>

                                        {/* Bottom Card Actions */}
                                        <div className="flex items-center justify-between pt-2">
                                            <a
                                                href={`/lamaran/buat?lowongan_id=${lowongan?.id || item.lowongan_id}`}
                                                className="inline-flex items-center gap-1.5 rounded-xl bg-[#006a62] hover:bg-[#005049] px-5 py-2.5 text-xs font-semibold text-white shadow transition cursor-pointer"
                                            >
                                                <span>Kirim Lamaran</span>
                                                <ExternalLink className="h-3.5 w-3.5" />
                                            </a>

                                            <Link
                                                href={`/lowongan/${lowongan?.id || item.lowongan_id}`}
                                                className="text-xs font-medium text-[#404849] hover:text-[#006a62] transition"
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
                        <div className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-xs">
                            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                                <h4 className="text-xs font-bold uppercase tracking-wider text-[#181c1d]">
                                    Pengingat Kuota Harian
                                </h4>
                                <span className="rounded-md bg-[#0b4f52]/10 px-2 py-0.5 text-[11px] font-semibold text-[#0b4f52]">
                                    Tier {quotaStats.tier_nama}
                                </span>
                            </div>

                            <div className="mt-4">
                                <div className="flex justify-between text-xs mb-1.5 font-medium">
                                    <span className="text-[#404849]">Sisa Kuota Lamaran:</span>
                                    <span className="font-bold text-[#006a62]">
                                        {quotaStats.sisa} / {quotaStats.kuota_harian}
                                    </span>
                                </div>

                                {/* Progress Bar */}
                                <div className="h-2 w-full rounded-full bg-gray-100 overflow-hidden border border-gray-200">
                                    <div
                                        className="h-full bg-[#006a62] rounded-full transition-all"
                                        style={{
                                            width: `${Math.min(100, Math.max(0, (quotaStats.sisa / (quotaStats.kuota_harian || 1)) * 100))}%`,
                                        }}
                                    />
                                </div>
                                <p className="mt-2 text-[11px] text-[#404849]">
                                    Kuota lamaran Anda diperbarui otomatis setiap pukul 00:00 WIB.
                                </p>
                            </div>
                        </div>

                        {/* Widget 2: Strategy Tips */}
                        <div className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-xs">
                            <div className="flex items-center gap-2 mb-3 text-[#181c1d] font-bold text-xs uppercase tracking-wider">
                                <Sparkles className="h-4 w-4 text-amber-500" />
                                <span>Tips Sukses Menang Proyek</span>
                            </div>
                            <ul className="space-y-2.5 text-xs text-[#404849]">
                                <li className="flex items-start gap-2">
                                    <span className="font-bold text-[#006a62]">•</span>
                                    <span>Gunakan fitur Catatan Strategi untuk merangkum poin unik yang diminta klien.</span>
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="font-bold text-[#006a62]">•</span>
                                    <span>Prioritaskan lowongan bertanda mendekati tenggat (&lt; 48 jam) untuk respon cepat.</span>
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="font-bold text-[#006a62]">•</span>
                                    <span>Sesuaikan tawaran biaya di dalam rentang anggaran klien agar proposal dipertimbangkan.</span>
                                </li>
                            </ul>
                        </div>

                        {/* Widget 3: Escrow & Talent Space Link */}
                        <div className="rounded-2xl bg-[#003739] p-5 text-white shadow-sm">
                            <h4 className="text-sm font-bold">Ruang Talenta JobMate</h4>
                            <p className="mt-1 text-xs text-[#86bfc2] leading-relaxed">
                                Seluruh transaksi freelance di JobMate dilindungi rekening penampungan bersama (Escrow) terpercaya.
                            </p>
                            <div className="mt-4 pt-4 border-t border-white/10 flex justify-between items-center text-xs">
                                <span className="text-[#7bf7e8]">Keamanan Terjamin</span>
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
        </JobMateDashboardLayout>
    );
}
