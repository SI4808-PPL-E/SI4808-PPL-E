import DynamicIslandNav from '@/components/dynamic-island-nav';
import { Head, Link, router, usePage } from '@inertiajs/react';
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
    const { auth } = usePage().props as {
        auth?: {
            user?: {
                id: number;
                name: string;
                email: string;
            };
        };
    };

    const userName = auth?.user?.name ?? 'Pengguna';
    const userEmail = auth?.user?.email ?? '';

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

    const quotaPercent = quotaStats.kuota_harian > 0 ? Math.min(100, Math.max(0, Math.round((quotaStats.sisa / quotaStats.kuota_harian) * 100))) : 0;

    return (
        <div className="min-h-screen bg-white font-sans text-[#0F1115] antialiased">
            <Head title="Lowongan Tersimpan - JobMate" />

            <DynamicIslandNav
                activeSection="peluang"
                userName={userName}
                userEmail={userEmail}
                tingkatPengalaman={quotaStats.tier_nama || 'Freelancer'}
                statusVerifikasi="Aktif"
                isTerverifikasi={true}
                hasFoto={false}
                bookmarkCount={safeSavedJobs.length}
                lamaranCount={0}
                proyekAktifCount={0}
                portofolioCount={0}
            />

            <main className="mx-auto max-w-[1280px] px-5 pt-10 pb-16 sm:px-8 sm:pt-12 lg:pr-12 lg:pl-16">
                <div className="flex flex-col items-start gap-8 lg:flex-row lg:gap-10">
                    {/* Main Column */}
                    <div className="flex w-full min-w-0 flex-1 flex-col gap-6">
                        {/* Clean Minimal Header */}
                        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                            <div>
                                <div className="flex items-center gap-2.5">
                                    <h1 className="text-2xl font-bold tracking-tight text-[#0F1115] sm:text-[26px]">Lowongan Tersimpan</h1>
                                    <span className="rounded-full bg-[#F6F6F9] px-2.5 py-0.5 text-xs font-semibold text-[#5A6270] tabular-nums">
                                        {safeSavedJobs.length} tersimpan
                                    </span>
                                </div>
                                <p className="mt-1 text-sm text-[#5A6270]">
                                    Pantau tenggat waktu lowongan favorit dan susun catatan strategi sebelum melamar.
                                </p>
                            </div>

                            <div className="flex shrink-0 items-center gap-2">
                                <Link
                                    href="/lowongan"
                                    className="inline-flex items-center gap-1.5 rounded-full bg-[#0F1115] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1F242D]"
                                >
                                    <span className="material-symbols-outlined text-[16px]">search</span>
                                    <span>Jelajahi Lowongan</span>
                                </Link>

                                {safeSavedJobs.length > 0 && (
                                    <button
                                        type="button"
                                        onClick={handleRemoveAllBookmarks}
                                        className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#E5E7EB] px-3.5 py-2 text-xs font-semibold text-[#B91C1C] transition-colors hover:border-red-200 hover:bg-red-50"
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
                                <span className="material-symbols-outlined pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[19px] text-[#5A6270]">
                                    search
                                </span>
                                <input
                                    ref={searchInputRef}
                                    type="search"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Cari judul lowongan, klien, atau catatan pribadi..."
                                    aria-label="Cari lowongan tersimpan"
                                    className="h-10 w-full rounded-xl border border-[#E5E7EB] bg-white pr-16 pl-10 text-sm text-[#0F1115] transition-all placeholder:text-[#5A6270] focus:border-[#7C3AED] focus:ring-2 focus:ring-[#7C3AED]/15 focus:outline-none"
                                />
                                <kbd className="pointer-events-none absolute top-1/2 right-3 hidden -translate-y-1/2 items-center rounded-md border border-[#E5E7EB] bg-[#F6F6F9] px-2 py-0.5 text-[10px] font-medium text-[#5A6270] sm:inline-flex">
                                    Ctrl+K
                                </kbd>
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E7EB]">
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
                                                        ? 'border-[#7C3AED] font-semibold text-[#0F1115]'
                                                        : 'border-transparent font-medium text-[#5A6270] hover:text-[#0F1115]'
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
                                        className="h-8 cursor-pointer rounded-lg border border-[#E5E7EB] bg-[#F9F9FB] px-2.5 text-xs font-medium text-[#0F1115] focus:border-[#7C3AED] focus:outline-none"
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
                            <div className="flex flex-col items-center gap-3 rounded-2xl bg-[#F9F9FB] px-6 py-16 text-center">
                                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#E5E7EB] bg-white text-[#5A6270]">
                                    <span className="material-symbols-outlined text-[24px]">bookmark_border</span>
                                </div>
                                <h2 className="text-base font-semibold text-[#0F1115]">
                                    {safeSavedJobs.length === 0 ? 'Belum ada lowongan tersimpan' : 'Tidak ada lowongan yang cocok dengan filter'}
                                </h2>
                                <p className="max-w-md text-sm text-[#5A6270]">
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
                                            className="cursor-pointer rounded-full border border-[#E5E7EB] bg-white px-4 py-2 text-xs font-semibold text-[#0F1115] hover:bg-[#F3F4F6]"
                                        >
                                            Reset Filter
                                        </button>
                                    ) : (
                                        <Link
                                            href="/lowongan"
                                            className="rounded-full bg-[#7C3AED] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#6D28D9]"
                                        >
                                            Jelajahi Lowongan Sekarang
                                        </Link>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <div className="divide-y divide-[#E5E7EB]">
                                {filteredAndSortedJobs.map((item) => {
                                    const job = item.lowongan;
                                    if (!job) return null;
                                    const isEditing = editingNoteId === item.id;
                                    const noteValue = noteDrafts[item.id] !== undefined ? noteDrafts[item.id] : item.catatan || '';

                                    return (
                                        <article key={item.id} className="flex flex-col gap-3 py-6">
                                            {/* Top Meta + Remove */}
                                            <div className="flex items-start justify-between gap-4">
                                                <div className="min-w-0">
                                                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#5A6270]">
                                                        <span>Disimpan {item.disimpan_pada}</span>
                                                        <span>·</span>
                                                        <span>Mode {job.mode}</span>
                                                        {item.sudah_dilamar && (
                                                            <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
                                                                Sudah Dilamar
                                                            </span>
                                                        )}
                                                        {item.mendekati_tenggat && (
                                                            <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                                                                Tenggat {item.sisa_hari_tenggat} hari lagi
                                                            </span>
                                                        )}
                                                        {!item.is_aktif && (
                                                            <span className="rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-semibold text-red-700">
                                                                Ditutup
                                                            </span>
                                                        )}
                                                    </div>

                                                    <h2 className="mt-1 text-lg leading-snug font-semibold text-[#0F1115]">
                                                        <Link
                                                            href={`/lowongan/${job.id}`}
                                                            className="underline-offset-4 transition-colors hover:text-[#6D28D9] hover:underline"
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
                                                    className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#5A6270] transition-colors hover:bg-red-50 hover:text-[#B91C1C]"
                                                >
                                                    <span className="material-symbols-outlined text-[18px]">delete</span>
                                                </button>
                                            </div>

                                            {/* Specs & Client */}
                                            <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#5A6270]">
                                                <span>{formatRentang(job.anggaran_min, job.anggaran_maks)}</span>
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
                                            <div className="flex flex-col gap-2 rounded-xl bg-[#F9F9FB] p-4">
                                                <div className="flex items-center justify-between gap-2">
                                                    <span className="flex items-center gap-1.5 text-[11px] font-semibold text-[#5A6270]">
                                                        <span className="material-symbols-outlined text-[15px] text-[#7C3AED]">edit_note</span>
                                                        Catatan Strategi Pribadi
                                                    </span>
                                                    <div className="flex items-center gap-2">
                                                        {saveStatus[item.id] && (
                                                            <span className="text-[11px] font-semibold text-emerald-700">Tersimpan</span>
                                                        )}
                                                        <button
                                                            type="button"
                                                            disabled={Boolean(isSavingNote[item.id])}
                                                            onClick={() => handleToggleEditNote(item)}
                                                            className="cursor-pointer text-xs font-semibold text-[#6D28D9] hover:text-[#5B21B6] disabled:opacity-50"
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
                                                        className="w-full rounded-lg border border-[#E5E7EB] bg-white p-2.5 text-xs text-[#0F1115] placeholder:text-[#9CA3AF] focus:border-[#7C3AED] focus:outline-none"
                                                    />
                                                ) : noteValue.trim() ? (
                                                    <p className="text-xs leading-relaxed whitespace-pre-line text-[#374151]">{noteValue}</p>
                                                ) : (
                                                    <p className="text-xs text-[#9CA3AF]">Belum ada catatan strategi untuk lowongan ini.</p>
                                                )}
                                            </div>

                                            {/* Actions Row */}
                                            <div className="flex flex-wrap items-center gap-2.5 pt-1">
                                                {item.is_aktif && !item.sudah_dilamar && (
                                                    <Link
                                                        href={`/lamaran/create?lowongan_id=${job.id}`}
                                                        className="inline-flex items-center gap-1.5 rounded-full bg-[#7C3AED] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#6D28D9]"
                                                    >
                                                        <span>Lamar Sekarang</span>
                                                        <span className="material-symbols-outlined text-[15px]">arrow_forward</span>
                                                    </Link>
                                                )}

                                                <Link
                                                    href={`/lowongan/${job.id}`}
                                                    className="inline-flex items-center gap-1 rounded-full border border-[#E5E7EB] px-4 py-2 text-xs font-semibold text-[#0F1115] transition-colors hover:border-[#0F1115]"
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

                    {/* Right Contextual Rail (Matches Dashboard Rail) */}
                    <aside className="flex w-full shrink-0 flex-col gap-4 lg:sticky lg:top-20 lg:w-[288px]">
                        <section className="flex flex-col gap-3 rounded-2xl bg-[#F9F9FB] p-5">
                            <div className="flex items-center justify-between gap-2">
                                <h2 className="text-xs font-bold text-[#0F1115]">Kuota Lamaran Harian</h2>
                                <span className="rounded-full bg-[#EDE9FE] px-2 py-0.5 text-[11px] font-semibold text-[#6D28D9]">
                                    {quotaStats.tier_nama}
                                </span>
                            </div>

                            <div className="flex items-baseline justify-between text-xs">
                                <span className="text-[#5A6270]">Sisa hari ini</span>
                                <span className="text-sm font-bold text-[#0F1115] tabular-nums">
                                    {quotaStats.sisa} / {quotaStats.kuota_harian}
                                </span>
                            </div>

                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E5E7EB]">
                                <div className="h-full rounded-full bg-[#7C3AED] transition-all duration-300" style={{ width: `${quotaPercent}%` }} />
                            </div>

                            <p className="text-[11px] leading-relaxed text-[#5A6270]">
                                Kuota diperbarui otomatis setiap pukul 00:00 WIB sesuai tingkat pengalaman Anda.
                            </p>
                        </section>

                        <section className="flex flex-col gap-2.5 rounded-2xl bg-[#F9F9FB] p-5">
                            <div className="flex items-center gap-1.5">
                                <span className="material-symbols-outlined text-[17px] text-[#7C3AED]">lightbulb</span>
                                <h2 className="text-xs font-bold text-[#0F1115]">Tips Strategi Lamaran</h2>
                            </div>
                            <ul className="list-disc space-y-2 pl-4 text-xs leading-relaxed text-[#5A6270]">
                                <li>Catat poin relevan portofolio Anda di setiap lowongan sebelum mengirim lamaran.</li>
                                <li>Prioritaskan lowongan yang mendekati tenggat agar tidak terlewat.</li>
                            </ul>
                        </section>
                    </aside>
                </div>
            </main>
        </div>
    );
}
