import KonfirmasiDialog from '@/components/konfirmasi-dialog';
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
    const [targetHapus, setTargetHapus] = useState<SavedJobItem | 'semua' | null>(null);
    const [dialogHapus, setDialogHapus] = useState(false);
    const [menghapus, setMenghapus] = useState(false);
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

    const hapusTersimpan = () => {
        if (!targetHapus) return;
        router.delete(targetHapus === 'semua' ? '/lowongan/tersimpan' : `/lowongan/tersimpan/${targetHapus.id}`, {
            preserveScroll: true,
            onStart: () => setMenghapus(true),
            onFinish: () => {
                setMenghapus(false);
                setDialogHapus(false);
            },
        });
    };

    const mintaHapus = (target: SavedJobItem | 'semua') => {
        setTargetHapus(target);
        setDialogHapus(true);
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
        <JobMateProyekShell activeNav="lowongan">
            <Head title="Lowongan Tersimpan - JobMate" />

            <div className="jm-home jm-page flex-1">
                <div className="flex flex-col items-start gap-8 xl:flex-row xl:gap-10">
                    {/* Main Column */}
                    <div className="flex w-full min-w-0 flex-1 flex-col gap-6">
                        {/* Clean Minimal Header */}
                        <div className="border-ws-edge flex flex-col justify-between gap-5 border-b pb-6 2xl:flex-row 2xl:items-end">
                            <div>
                                <div className="flex flex-wrap items-center gap-2.5">
                                    <h1 className="text-ws-ink text-2xl font-bold tracking-tight sm:text-[28px]">Lowongan Tersimpan</h1>
                                    <span className="border-ws-edge bg-ws-tint text-ws-action rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap tabular-nums">
                                        {safeSavedJobs.length} tersimpan
                                    </span>
                                </div>
                                <p className="text-ws-soft mt-1 text-sm">
                                    Pantau tenggat waktu lowongan favorit dan susun catatan strategi sebelum melamar.
                                </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-2.5">
                                <Link
                                    href="/lowongan"
                                    className="bg-ws-brand hover:bg-ws-brand-deep inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-white transition-colors"
                                >
                                    <span className="material-symbols-outlined text-[16px]">search</span>
                                    <span>Jelajahi Lowongan</span>
                                </Link>

                                {safeSavedJobs.length > 0 && (
                                    <button
                                        type="button"
                                        onClick={() => mintaHapus('semua')}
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
                                    className="border-ws-edge bg-ws-paper text-ws-ink focus:border-ws-action focus:ring-ws-action/15 placeholder:text-ws-soft h-10 w-full rounded-xl border pr-16 pl-10 text-sm shadow-[0_2px_10px_rgba(15,23,42,0.03)] transition-all focus:ring-2 focus:outline-none"
                                />
                                <kbd className="border-ws-edge bg-ws-tint text-ws-soft pointer-events-none absolute top-1/2 right-3 hidden -translate-y-1/2 items-center rounded-md border px-2 py-0.5 text-[10px] font-medium sm:inline-flex">
                                    Ctrl+K
                                </kbd>
                            </div>

                            <div className="border-ws-edge flex flex-wrap items-center justify-between gap-4 border-b">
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
                                                        ? 'border-ws-action text-ws-ink font-semibold'
                                                        : 'text-ws-soft hover:text-ws-ink border-transparent font-medium'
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
                                        className="border-ws-edge bg-ws-paper text-ws-ink focus:border-ws-action h-8 cursor-pointer rounded-lg border px-2.5 text-xs font-medium focus:outline-none"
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
                            <div className="border-ws-edge bg-ws-paper flex flex-col items-center gap-3 rounded-2xl border px-6 py-16 text-center shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
                                <div className="border-ws-edge bg-ws-tint text-ws-action flex h-12 w-12 items-center justify-center rounded-2xl border">
                                    <span className="material-symbols-outlined text-[24px]">bookmark_border</span>
                                </div>
                                <h2 className="text-ws-ink text-base font-semibold">
                                    {safeSavedJobs.length === 0 ? 'Belum ada lowongan tersimpan' : 'Tidak ada lowongan yang cocok dengan filter'}
                                </h2>
                                <p className="text-ws-soft max-w-md text-sm">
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
                                            className="border-ws-edge bg-ws-paper text-ws-ink hover:border-ws-action hover:bg-ws-tint cursor-pointer rounded-full border px-4 py-2 text-xs font-semibold"
                                        >
                                            Reset Filter
                                        </button>
                                    ) : (
                                        <Link
                                            href="/lowongan"
                                            className="bg-ws-brand hover:bg-ws-brand-deep rounded-full px-5 py-2.5 text-xs font-semibold text-white transition-colors"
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
                                            className="border-ws-edge bg-ws-paper hover:border-ws-action/50 flex flex-col gap-3 rounded-2xl border p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)] transition-colors dark:shadow-[0_4px_24px_rgba(2,6,23,0.45)] dark:backdrop-blur-md"
                                        >
                                            {/* Top Meta + Remove */}
                                            <div className="flex items-start justify-between gap-4">
                                                <div className="min-w-0">
                                                    <div className="text-ws-soft flex flex-wrap items-center gap-2 text-[11px]">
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

                                                    <h2 className="text-ws-ink mt-1 text-lg leading-snug font-semibold">
                                                        <Link
                                                            href={`/lowongan/${job.id}`}
                                                            className="hover:text-ws-action underline-offset-4 transition-colors hover:underline"
                                                        >
                                                            {job.judul}
                                                        </Link>
                                                    </h2>
                                                </div>

                                                <button
                                                    type="button"
                                                    onClick={() => mintaHapus(item)}
                                                    aria-label={`Hapus ${job.judul} dari tersimpan`}
                                                    title="Hapus dari tersimpan"
                                                    className="text-ws-soft flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-rose-50 hover:text-rose-700 dark:hover:bg-rose-950/50 dark:hover:text-rose-300"
                                                >
                                                    <span className="material-symbols-outlined text-[18px]">delete</span>
                                                </button>
                                            </div>

                                            {/* Specs & Client */}
                                            <p className="text-ws-soft flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                                                <span className="text-ws-action font-semibold">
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
                                            <div className="border-ws-edge bg-ws-tint flex flex-col gap-2 rounded-xl border p-4">
                                                <div className="flex items-center justify-between gap-2">
                                                    <span className="text-ws-ink flex items-center gap-1.5 text-[11px] font-semibold">
                                                        <span className="material-symbols-outlined text-ws-action text-[15px]">edit_note</span>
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
                                                            className="text-ws-action hover:text-ws-ink shrink-0 cursor-pointer text-xs font-semibold whitespace-nowrap disabled:opacity-50"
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
                                                        className="border-ws-edge bg-ws-paper text-ws-ink focus:border-ws-action placeholder:text-ws-soft w-full rounded-lg border p-2.5 text-xs focus:outline-none"
                                                    />
                                                ) : noteValue.trim() ? (
                                                    <p className="text-ws-soft text-xs leading-relaxed whitespace-pre-line">{noteValue}</p>
                                                ) : (
                                                    <p className="text-ws-soft text-xs">Belum ada catatan strategi untuk lowongan ini.</p>
                                                )}
                                            </div>

                                            {/* Actions Row */}
                                            <div className="flex flex-wrap items-center gap-2.5 pt-1">
                                                {item.is_aktif && !item.sudah_dilamar && (
                                                    <Link
                                                        href={`/lamaran/create?lowongan_id=${job.id}`}
                                                        className="bg-ws-brand hover:bg-ws-brand-deep inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-white transition-colors"
                                                    >
                                                        <span>Lamar Sekarang</span>
                                                        <span className="material-symbols-outlined text-[15px]">arrow_forward</span>
                                                    </Link>
                                                )}

                                                <Link
                                                    href={`/lowongan/${job.id}`}
                                                    className="border-ws-edge bg-ws-paper text-ws-ink hover:border-ws-action hover:bg-ws-tint hover:text-ws-action inline-flex items-center gap-1 rounded-full border px-4 py-2 text-xs font-semibold transition-colors"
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
                    <aside className="flex w-full shrink-0 flex-col gap-4 lg:sticky lg:top-20 xl:w-[288px]">
                        {batas !== null && sisa !== null ? (
                            <section className="border-ws-edge bg-ws-paper flex flex-col gap-3 rounded-2xl border p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)] dark:backdrop-blur-md">
                                <div className="flex items-center justify-between gap-2">
                                    <h2 className="text-ws-ink text-xs font-bold">Kuota Lamaran Harian</h2>
                                    <span className="border-ws-edge bg-ws-tint text-ws-action rounded-full border px-2 py-0.5 text-[11px] font-semibold">
                                        {quotaStats?.tier_nama ?? 'Aktif'}
                                    </span>
                                </div>

                                <div className="flex items-baseline justify-between text-xs">
                                    <span className="text-ws-soft">Sisa hari ini</span>
                                    <span className="text-ws-ink text-sm font-bold tabular-nums">
                                        {sisa} / {batas}
                                    </span>
                                </div>

                                <div aria-hidden="true" className="bg-ws-edge h-1.5 w-full overflow-hidden rounded-full">
                                    <div
                                        className="bg-ws-brand h-full rounded-full transition-all duration-300"
                                        style={{ width: `${quotaPercent}%` }}
                                    />
                                </div>
                                <p className="text-ws-soft text-[11px] leading-relaxed">
                                    Kuota diperbarui otomatis setiap pukul 00:00 WIB sesuai tingkat pengalaman Anda.
                                </p>
                            </section>
                        ) : (
                            <section className="border-ws-edge bg-ws-paper flex flex-col gap-3 rounded-2xl border p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)] dark:backdrop-blur-md">
                                <div className="flex items-center justify-between gap-2">
                                    <h2 className="text-ws-ink text-xs font-bold">Ringkasan Tersimpan</h2>
                                    <span className="border-ws-edge bg-ws-tint text-ws-action rounded-full border px-2 py-0.5 text-[11px] font-semibold tabular-nums">
                                        {safeSavedJobs.length} total
                                    </span>
                                </div>

                                <div className="grid grid-cols-2 gap-2.5 text-xs">
                                    <div className="border-ws-edge bg-ws-tint rounded-xl border p-2.5">
                                        <span className="text-ws-soft block text-[11px]">Siap Dilamar</span>
                                        <span className="text-ws-ink mt-0.5 block text-base font-bold tabular-nums">
                                            {safeSavedJobs.filter((i) => i.is_aktif && !i.sudah_dilamar).length}
                                        </span>
                                    </div>
                                    <div className="border-ws-edge bg-ws-tint rounded-xl border p-2.5">
                                        <span className="text-ws-soft block text-[11px]">Sudah Dilamar</span>
                                        <span className="mt-0.5 block text-base font-bold text-emerald-700 tabular-nums dark:text-emerald-300">
                                            {tabCounts.applied}
                                        </span>
                                    </div>
                                    <div className="border-ws-edge bg-ws-tint rounded-xl border p-2.5">
                                        <span className="text-ws-soft block text-[11px]">Segera Tutup</span>
                                        <span className="mt-0.5 block text-base font-bold text-amber-700 tabular-nums dark:text-amber-300">
                                            {tabCounts.deadline}
                                        </span>
                                    </div>
                                    <div className="border-ws-edge bg-ws-tint rounded-xl border p-2.5">
                                        <span className="text-ws-soft block text-[11px]">Dengan Catatan</span>
                                        <span className="text-ws-action mt-0.5 block text-base font-bold tabular-nums">{tabCounts.notes}</span>
                                    </div>
                                </div>
                            </section>
                        )}

                        <section className="border-ws-edge bg-ws-paper flex flex-col gap-2.5 rounded-2xl border p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)] dark:backdrop-blur-md">
                            <div className="flex items-center gap-1.5">
                                <span className="material-symbols-outlined text-ws-action text-[17px]">lightbulb</span>
                                <h2 className="text-ws-ink text-xs font-bold">Tips Strategi Lamaran</h2>
                            </div>
                            <ul className="text-ws-soft list-disc space-y-2 pl-4 text-xs leading-relaxed">
                                <li>Catat poin relevan portofolio Anda di setiap lowongan sebelum mengirim lamaran.</li>
                                <li>Prioritaskan lowongan yang mendekati tenggat agar tidak terlewat.</li>
                            </ul>
                        </section>
                    </aside>
                </div>
            </div>

            <KonfirmasiDialog
                open={dialogHapus}
                judul={targetHapus === 'semua' ? 'Hapus semua lowongan tersimpan?' : 'Hapus dari lowongan tersimpan?'}
                deskripsi={
                    targetHapus === 'semua'
                        ? 'Seluruh lowongan dan catatan strategi Anda akan dihapus dari daftar ini.'
                        : `"${targetHapus?.lowongan?.judul ?? 'Lowongan ini'}" dan catatan strateginya akan dihapus dari daftar ini.`
                }
                labelAksi={targetHapus === 'semua' ? 'Ya, hapus semua' : 'Ya, hapus'}
                memproses={menghapus}
                onKonfirmasi={hapusTersimpan}
                onTutup={() => setDialogHapus(false)}
            />
        </JobMateProyekShell>
    );
}
