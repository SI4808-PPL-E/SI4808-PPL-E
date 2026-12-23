import JobMateProyekShell from '@/components/proyek/jobmate-proyek-shell';
import { Head, Link, router } from '@inertiajs/react';
import { useEffect, useMemo, useRef, useState } from 'react';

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
    kuota_harian: number | null;
    terpakai: number;
    sisa: number | null;
    tier_nama: string | null;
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

export default function SavedJobs({ savedJobs = [], quotaStats }: SavedProps) {
    const searchInputRef = useRef<HTMLInputElement>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [activeFilter, setActiveFilter] = useState<'all' | 'deadline' | 'notes' | 'applied'>('all');
    const [sortOption, setSortOption] = useState<'recent' | 'deadline' | 'budget' | 'freelance'>('recent');

    const [editingNoteId, setEditingNoteId] = useState<number | null>(null);
    const [noteDrafts, setNoteDrafts] = useState<Record<number, string>>({});
    const [saveStatus, setSaveStatus] = useState<Record<number, boolean>>({});
    const [isSavingNote, setIsSavingNote] = useState<Record<number, boolean>>({});

    const safeSavedJobs = useMemo(() => (Array.isArray(savedJobs) ? savedJobs : []), [savedJobs]);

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

    const filteredAndSortedJobs = useMemo(() => {
        let result = [...safeSavedJobs];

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
            return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        });

        return result;
    }, [safeSavedJobs, searchQuery, activeFilter, sortOption, noteDrafts]);

    const tabCounts = useMemo(
        () => ({
            all: safeSavedJobs.length,
            deadline: safeSavedJobs.filter((i) => i.mendekati_tenggat).length,
            notes: safeSavedJobs.filter((i) => (i.catatan || '').trim().length > 0).length,
            applied: safeSavedJobs.filter((i) => i.sudah_dilamar).length,
        }),
        [safeSavedJobs],
    );

    const handleRemoveBookmark = (item: SavedJobItem) => {
        if (confirm(`Hapus lowongan "${item.lowongan?.judul || 'ini'}" dari daftar tersimpan?`)) {
            router.delete(`/lowongan/tersimpan/${item.id}`, {
                preserveScroll: true,
            });
        }
    };

    const handleRemoveAllBookmarks = () => {
        if (safeSavedJobs.length === 0) return;
        if (confirm('Apakah Anda yakin ingin menghapus seluruh lowongan dari daftar tersimpan?')) {
            router.delete('/lowongan/tersimpan', {
                preserveScroll: true,
            });
        }
    };

    const handleToggleEditNote = (item: SavedJobItem) => {
        if (editingNoteId === item.id) {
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
                },
            );
        } else {
            setEditingNoteId(item.id);
            if (noteDrafts[item.id] === undefined) {
                setNoteDrafts((prev) => ({ ...prev, [item.id]: item.catatan || '' }));
            }
        }
    };

    const batas = quotaStats?.kuota_harian ?? null;
    const sisa = quotaStats?.sisa ?? null;
    const quotaPercent = batas !== null && batas > 0 && sisa !== null ? Math.min(100, Math.max(0, Math.round((sisa / batas) * 100))) : 0;

    return (
        <JobMateProyekShell activeNav="lowongan" themeVariant="arctic">
            <Head title="Lowongan Tersimpan - JobMate" />

            <div className="mx-auto w-full max-w-[1280px] flex-1 px-5 pt-6 pb-16 sm:px-8 lg:pr-12 lg:pl-16">
                <div className="flex flex-col items-start gap-8 lg:flex-row lg:gap-10">
                    {/* Main Column */}
                    <div className="flex w-full min-w-0 flex-1 flex-col gap-6">
                        {/* Clean Minimal Header */}
                        <div className="flex flex-col justify-between gap-4 border-b border-[#D6E6F2] pb-6 sm:flex-row sm:items-end dark:border-slate-800/80">
                            <div>
                                <div className="flex items-center gap-2.5">
                                    <h1 className="text-2xl font-bold tracking-tight text-[#0F172A] sm:text-[28px] dark:text-slate-100">
                                        Lowongan Tersimpan
                                    </h1>
                                    <span className="rounded-full border border-[#BAE6FD] bg-[#E0F2FE] px-2.5 py-0.5 text-xs font-semibold text-[#0369A1] tabular-nums dark:border-sky-800/50 dark:bg-sky-950/60 dark:text-sky-300">
                                        {safeSavedJobs.length} tersimpan
                                    </span>
                                </div>
                                <p className="mt-1 text-sm text-[#475569] dark:text-slate-400">
                                    Pantau tenggat waktu lowongan favorit dan susun catatan strategi sebelum melamar.
                                </p>
                            </div>

                            <div className="flex shrink-0 items-center gap-2">
                                <Link
                                    href="/lowongan"
                                    className="inline-flex items-center gap-1.5 rounded-full bg-[#0284C7] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0369A1] dark:bg-[#0EA5E9] dark:text-slate-950 dark:hover:bg-[#38BDF8]"
                                >
                                    <span className="material-symbols-outlined text-[16px]">search</span>
                                    <span>Jelajahi Lowongan</span>
                                </Link>

                                {safeSavedJobs.length > 0 && (
                                    <button
                                        type="button"
                                        onClick={handleRemoveAllBookmarks}
                                        className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100 dark:border-rose-800/50 dark:bg-rose-950/50 dark:text-rose-300 dark:hover:bg-rose-950/80"
                                    >
                                        <span className="material-symbols-outlined text-[15px]">delete_sweep</span>
                                        <span>Hapus Semua</span>
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Search & Tabs */}
                        <div className="flex flex-col gap-3.5">
                            <div className="relative">
                                <span className="material-symbols-outlined pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[19px] text-slate-400 dark:text-slate-500">
                                    search
                                </span>
                                <input
                                    ref={searchInputRef}
                                    type="search"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Cari judul lowongan, klien, atau catatan pribadi..."
                                    aria-label="Cari lowongan tersimpan"
                                    className="h-10 w-full rounded-xl border border-[#DCE8F2] bg-white pr-16 pl-10 text-sm text-[#0F172A] shadow-[0_2px_10px_rgba(15,23,42,0.03)] transition-all placeholder:text-slate-400 focus:border-[#0284C7] focus:ring-2 focus:ring-[#0284C7]/15 focus:outline-none dark:border-slate-800 dark:bg-[#0C1427]/85 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-[#38BDF8]"
                                />
                                <kbd className="pointer-events-none absolute top-1/2 right-3 hidden -translate-y-1/2 items-center rounded-md border border-[#DCE8F2] bg-[#F5FAFD] px-2 py-0.5 text-[10px] font-medium text-[#475569] sm:inline-flex dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
                                    Ctrl+K
                                </kbd>
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#D6E6F2] dark:border-slate-800/80">
                                <div className="flex items-center gap-5 overflow-x-auto" role="tablist" aria-label="Filter tersimpan">
                                    {(
                                        [
                                            { id: 'all', label: `Semua (${tabCounts.all})` },
                                            { id: 'deadline', label: `Mendekati Tenggat (${tabCounts.deadline})` },
                                            { id: 'notes', label: `Ada Catatan (${tabCounts.notes})` },
                                            { id: 'applied', label: `Sudah Dilamar (${tabCounts.applied})` },
                                        ] as const
                                    ).map((tab) => {
                                        const active = activeFilter === tab.id;
                                        return (
                                            <button
                                                key={tab.id}
                                                type="button"
                                                role="tab"
                                                aria-selected={active}
                                                onClick={() => setActiveFilter(tab.id)}
                                                className={`cursor-pointer border-b-2 pb-3 text-xs whitespace-nowrap transition-colors sm:text-sm ${
                                                    active
                                                        ? 'border-[#0284C7] font-semibold text-[#0F172A] dark:border-[#38BDF8] dark:text-slate-100'
                                                        : 'border-transparent font-medium text-[#475569] hover:text-[#0F172A] dark:text-slate-400 dark:hover:text-slate-200'
                                                }`}
                                            >
                                                {tab.label}
                                            </button>
                                        );
                                    })}
                                </div>

                                <div className="pb-2">
                                    <select
                                        value={sortOption}
                                        onChange={(e) => setSortOption(e.target.value as typeof sortOption)}
                                        aria-label="Urutkan lowongan tersimpan"
                                        className="h-8 cursor-pointer rounded-lg border border-[#DCE8F2] bg-white px-2.5 text-xs font-medium text-[#0F172A] focus:border-[#0284C7] focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-[#38BDF8]"
                                    >
                                        <option value="recent">Terbaru Disimpan</option>
                                        <option value="deadline">Tenggat Terdekat</option>
                                        <option value="budget">Anggaran Tertinggi</option>
                                        <option value="freelance">Prioritas Freelance</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        {/* Saved Jobs List / Empty State */}
                        {filteredAndSortedJobs.length === 0 ? (
                            <div className="flex flex-col items-center gap-3 rounded-2xl border border-[#D6E6F2] bg-white px-6 py-16 text-center shadow-[0_2px_10px_rgba(15,23,42,0.03)] dark:border-slate-800/80 dark:bg-[#0C1427]/85">
                                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#BAE6FD] bg-[#E0F2FE] text-[#0369A1] dark:border-sky-800/50 dark:bg-sky-950/60 dark:text-sky-300">
                                    <span className="material-symbols-outlined text-[24px]">bookmark_border</span>
                                </div>
                                <h2 className="text-base font-semibold text-[#0F172A] dark:text-slate-100">
                                    {safeSavedJobs.length === 0 ? 'Belum ada lowongan tersimpan' : 'Tidak ada lowongan yang cocok dengan filter'}
                                </h2>
                                <p className="max-w-md text-sm text-[#475569] dark:text-slate-400">
                                    {safeSavedJobs.length === 0
                                        ? 'Jelajahi lowongan proyek atau karier dan klik ikon markah untuk menyimpannya di sini.'
                                        : 'Coba ubah kata kunci pencarian atau pilih tab Semua.'}
                                </p>
                                <div className="mt-1 flex items-center gap-2.5">
                                    {safeSavedJobs.length > 0 ? (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setSearchQuery('');
                                                setActiveFilter('all');
                                            }}
                                            className="cursor-pointer rounded-full border border-[#CBDCEB] bg-white px-4 py-2 text-xs font-semibold text-[#0F172A] hover:border-[#0284C7] hover:bg-[#F0F8FF] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-sky-500"
                                        >
                                            Reset Filter
                                        </button>
                                    ) : (
                                        <Link
                                            href="/lowongan"
                                            className="rounded-full bg-[#0284C7] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#0369A1] dark:bg-[#0EA5E9] dark:text-slate-950 dark:hover:bg-[#38BDF8]"
                                        >
                                            Jelajahi Lowongan Sekarang
                                        </Link>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <div className="flex flex-col gap-4">
                                {filteredAndSortedJobs.map((item) => {
                                    const job = item.lowongan;
                                    if (!job) return null;
                                    const isEditing = editingNoteId === item.id;
                                    const noteValue = noteDrafts[item.id] !== undefined ? noteDrafts[item.id] : item.catatan || '';

                                    return (
                                        <article
                                            key={item.id}
                                            className="flex flex-col gap-3 rounded-2xl border border-[#D6E6F2] bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)] transition-colors hover:border-[#0284C7]/50 dark:border-slate-800/80 dark:bg-[#0C1427]/85 dark:shadow-[0_4px_24px_rgba(2,6,23,0.45)] dark:backdrop-blur-md dark:hover:border-sky-500/50"
                                        >
                                            {/* Top Meta + Remove */}
                                            <div className="flex items-start justify-between gap-4">
                                                <div className="min-w-0">
                                                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#475569] dark:text-slate-400">
                                                        <span>Disimpan {item.disimpan_pada}</span>
                                                        <span>·</span>
                                                        <span>Mode {job.mode}</span>
                                                        {item.sudah_dilamar && (
                                                            <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:border-emerald-800/50 dark:bg-emerald-950/50 dark:text-emerald-300">
                                                                Sudah Dilamar
                                                            </span>
                                                        )}
                                                        {item.mendekati_tenggat && (
                                                            <span className="rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700 dark:border-amber-800/50 dark:bg-amber-950/50 dark:text-amber-300">
                                                                Tenggat {item.sisa_hari_tenggat} hari lagi
                                                            </span>
                                                        )}
                                                        {!item.is_aktif && (
                                                            <span className="rounded-full border border-rose-200 bg-rose-50 px-2 py-0.5 text-[10px] font-semibold text-rose-700 dark:border-rose-800/50 dark:bg-rose-950/50 dark:text-rose-300">
                                                                Ditutup
                                                            </span>
                                                        )}
                                                    </div>

                                                    <h2 className="mt-1 text-lg leading-snug font-semibold text-[#0F172A] dark:text-slate-100">
                                                        <Link
                                                            href={`/lowongan/${job.id}`}
                                                            className="underline-offset-4 transition-colors hover:text-[#0284C7] hover:underline dark:hover:text-sky-300"
                                                        >
                                                            {job.judul}
                                                        </Link>
                                                    </h2>
                                                </div>

                                                <button
                                                    type="button"
                                                    onClick={() => handleRemoveBookmark(item)}
                                                    aria-label={`Hapus ${job.judul} dari tersimpan`}
                                                    title="Hapus dari tersimpan"
                                                    className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#475569] transition-colors hover:bg-rose-50 hover:text-rose-700 dark:text-slate-400 dark:hover:bg-rose-950/50 dark:hover:text-rose-300"
                                                >
                                                    <span className="material-symbols-outlined text-[18px]">delete</span>
                                                </button>
                                            </div>

                                            {/* Specs & Client */}
                                            <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#475569] dark:text-slate-400">
                                                <span className="font-semibold text-[#0284C7] dark:text-sky-400">
                                                    {formatRentang(job.anggaran_min, job.anggaran_maks)}
                                                </span>
                                                {job.tenggat_formatted && (
                                                    <>
                                                        <span>·</span>
                                                        <span>Tenggat {job.tenggat_formatted}</span>
                                                    </>
                                                )}
                                                <span>·</span>
                                                <span>{job.klien?.nama_organisasi || 'Klien JobMate'}</span>
                                                {job.klien?.alamat && (
                                                    <>
                                                        <span>·</span>
                                                        <span>{job.klien.alamat}</span>
                                                    </>
                                                )}
                                            </p>

                                            {/* Strategy Note Box */}
                                            <div className="flex flex-col gap-2 rounded-xl border border-[#DCE8F2] bg-[#F5FAFD] p-4 dark:border-slate-800 dark:bg-[#080E1E]/90">
                                                <div className="flex items-center justify-between gap-2">
                                                    <span className="flex items-center gap-1.5 text-[11px] font-semibold text-[#0F172A] dark:text-slate-200">
                                                        <span className="material-symbols-outlined text-[15px] text-[#0284C7] dark:text-[#38BDF8]">
                                                            edit_note
                                                        </span>
                                                        Catatan Strategi Pribadi
                                                    </span>
                                                    <div className="flex items-center gap-2">
                                                        {saveStatus[item.id] && (
                                                            <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                                                                Tersimpan
                                                            </span>
                                                        )}
                                                        <button
                                                            type="button"
                                                            disabled={Boolean(isSavingNote[item.id])}
                                                            onClick={() => handleToggleEditNote(item)}
                                                            className="cursor-pointer text-xs font-semibold text-[#0284C7] hover:text-[#0369A1] disabled:opacity-50 dark:text-sky-400 dark:hover:text-sky-300"
                                                        >
                                                            {isSavingNote[item.id]
                                                                ? 'Menyimpan...'
                                                                : isEditing
                                                                  ? 'Simpan Catatan'
                                                                  : noteValue.trim()
                                                                    ? 'Sunting'
                                                                    : '+ Tambah Catatan'}
                                                        </button>
                                                    </div>
                                                </div>

                                                {isEditing ? (
                                                    <textarea
                                                        rows={3}
                                                        value={noteValue}
                                                        onChange={(e) => setNoteDrafts((prev) => ({ ...prev, [item.id]: e.target.value }))}
                                                        placeholder="Tulis poin keunggulan portofolio atau estimasi harga yang akan diajukan..."
                                                        className="w-full rounded-lg border border-[#DCE8F2] bg-white p-2.5 text-xs text-[#0F172A] placeholder:text-slate-400 focus:border-[#0284C7] focus:outline-none dark:border-slate-700 dark:bg-[#0C1427] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-[#38BDF8]"
                                                    />
                                                ) : noteValue.trim() ? (
                                                    <p className="text-xs leading-relaxed whitespace-pre-line text-[#475569] dark:text-slate-300">
                                                        {noteValue}
                                                    </p>
                                                ) : (
                                                    <p className="text-xs text-slate-400 dark:text-slate-500">
                                                        Belum ada catatan strategi untuk lowongan ini.
                                                    </p>
                                                )}
                                            </div>

                                            {/* Actions Row */}
                                            <div className="flex flex-wrap items-center gap-2.5 pt-1">
                                                {item.is_aktif && !item.sudah_dilamar && (
                                                    <Link
                                                        href={`/lamaran/create?lowongan_id=${job.id}`}
                                                        className="inline-flex items-center gap-1.5 rounded-full bg-[#0284C7] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0369A1] dark:bg-[#0EA5E9] dark:text-slate-950 dark:hover:bg-[#38BDF8]"
                                                    >
                                                        <span>Lamar Sekarang</span>
                                                        <span className="material-symbols-outlined text-[15px]">arrow_forward</span>
                                                    </Link>
                                                )}

                                                <Link
                                                    href={`/lowongan/${job.id}`}
                                                    className="inline-flex items-center gap-1 rounded-full border border-[#CBDCEB] bg-white px-4 py-2 text-xs font-semibold text-[#0F172A] transition-colors hover:border-[#0284C7] hover:bg-[#F0F8FF] hover:text-[#0284C7] dark:border-slate-700/80 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:border-sky-500/60 dark:hover:text-sky-300"
                                                >
                                                    <span>Lihat Detail</span>
                                                    <span className="material-symbols-outlined text-[14px]">open_in_new</span>
                                                </Link>
                                            </div>
                                        </article>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {/* Right Contextual Rail */}
                    <aside className="flex w-full shrink-0 flex-col gap-4 lg:sticky lg:top-20 lg:w-[288px]">
                        {batas !== null && sisa !== null ? (
                            <section className="flex flex-col gap-3 rounded-2xl border border-[#D6E6F2] bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)] dark:border-slate-800/80 dark:bg-[#0C1427]/85 dark:backdrop-blur-md">
                                <div className="flex items-center justify-between gap-2">
                                    <h2 className="text-xs font-bold text-[#0F172A] dark:text-slate-100">Kuota Lamaran Harian</h2>
                                    <span className="rounded-full border border-[#BAE6FD] bg-[#E0F2FE] px-2 py-0.5 text-[11px] font-semibold text-[#0369A1] dark:border-sky-800/50 dark:bg-sky-950/60 dark:text-sky-300">
                                        {quotaStats?.tier_nama ?? 'Aktif'}
                                    </span>
                                </div>

                                <div className="flex items-baseline justify-between text-xs">
                                    <span className="text-[#475569] dark:text-slate-400">Sisa hari ini</span>
                                    <span className="text-sm font-bold text-[#0F172A] tabular-nums dark:text-slate-100">
                                        {sisa} / {batas}
                                    </span>
                                </div>

                                <div aria-hidden="true" className="h-1.5 w-full overflow-hidden rounded-full bg-[#DCE8F2] dark:bg-slate-800">
                                    <div
                                        className="h-full rounded-full bg-[#0284C7] transition-all duration-300 dark:bg-[#0EA5E9]"
                                        style={{ width: `${quotaPercent}%` }}
                                    />
                                </div>
                                <p className="text-[11px] leading-relaxed text-[#475569] dark:text-slate-400">
                                    Kuota diperbarui otomatis setiap pukul 00:00 WIB sesuai tingkat pengalaman Anda.
                                </p>
                            </section>
                        ) : (
                            <section className="flex flex-col gap-3 rounded-2xl border border-[#D6E6F2] bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)] dark:border-slate-800/80 dark:bg-[#0C1427]/85 dark:backdrop-blur-md">
                                <div className="flex items-center justify-between gap-2">
                                    <h2 className="text-xs font-bold text-[#0F172A] dark:text-slate-100">Ringkasan Tersimpan</h2>
                                    <span className="rounded-full border border-[#BAE6FD] bg-[#E0F2FE] px-2 py-0.5 text-[11px] font-semibold text-[#0369A1] tabular-nums dark:border-sky-800/50 dark:bg-sky-950/60 dark:text-sky-300">
                                        {safeSavedJobs.length} total
                                    </span>
                                </div>

                                <div className="grid grid-cols-2 gap-2.5 text-xs">
                                    <div className="rounded-xl border border-[#DCE8F2] bg-[#F5FAFD] p-2.5 dark:border-slate-800 dark:bg-[#080E1E]/90">
                                        <span className="block text-[11px] text-[#475569] dark:text-slate-400">Siap Dilamar</span>
                                        <span className="mt-0.5 block text-base font-bold text-[#0F172A] tabular-nums dark:text-slate-100">
                                            {safeSavedJobs.filter((i) => i.is_aktif && !i.sudah_dilamar).length}
                                        </span>
                                    </div>
                                    <div className="rounded-xl border border-[#DCE8F2] bg-[#F5FAFD] p-2.5 dark:border-slate-800 dark:bg-[#080E1E]/90">
                                        <span className="block text-[11px] text-[#475569] dark:text-slate-400">Sudah Dilamar</span>
                                        <span className="mt-0.5 block text-base font-bold text-emerald-700 tabular-nums dark:text-emerald-300">
                                            {tabCounts.applied}
                                        </span>
                                    </div>
                                    <div className="rounded-xl border border-[#DCE8F2] bg-[#F5FAFD] p-2.5 dark:border-slate-800 dark:bg-[#080E1E]/90">
                                        <span className="block text-[11px] text-[#475569] dark:text-slate-400">Segera Tutup</span>
                                        <span className="mt-0.5 block text-base font-bold text-amber-700 tabular-nums dark:text-amber-300">
                                            {tabCounts.deadline}
                                        </span>
                                    </div>
                                    <div className="rounded-xl border border-[#DCE8F2] bg-[#F5FAFD] p-2.5 dark:border-slate-800 dark:bg-[#080E1E]/90">
                                        <span className="block text-[11px] text-[#475569] dark:text-slate-400">Dengan Catatan</span>
                                        <span className="mt-0.5 block text-base font-bold text-[#0284C7] tabular-nums dark:text-[#38BDF8]">
                                            {tabCounts.notes}
                                        </span>
                                    </div>
                                </div>
                            </section>
                        )}

                        <section className="flex flex-col gap-2.5 rounded-2xl border border-[#D6E6F2] bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)] dark:border-slate-800/80 dark:bg-[#0C1427]/85 dark:backdrop-blur-md">
                            <div className="flex items-center gap-1.5">
                                <span className="material-symbols-outlined text-[17px] text-[#0284C7] dark:text-[#38BDF8]">lightbulb</span>
                                <h2 className="text-xs font-bold text-[#0F172A] dark:text-slate-100">Tips Strategi Lamaran</h2>
                            </div>
                            <ul className="list-disc space-y-2 pl-4 text-xs leading-relaxed text-[#475569] dark:text-slate-400">
                                <li>Catat poin relevan portofolio Anda di setiap lowongan sebelum mengirim lamaran.</li>
                                <li>Prioritaskan lowongan yang mendekati tenggat agar tidak terlewat.</li>
                            </ul>
                        </section>
                    </aside>
                </div>
            </div>
        </JobMateProyekShell>
    );
}
