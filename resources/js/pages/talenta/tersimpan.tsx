import JobMateProyekShell from '@/components/proyek/jobmate-proyek-shell';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Head, Link, router } from '@inertiajs/react';
import { AlertTriangle, ArrowLeft, Bookmark, CheckCircle2, Edit3, ExternalLink, Search, Send, Star, Trash2, Users } from 'lucide-react';
import React, { useState } from 'react';

interface KeahlianItem {
    id: number;
    nama: string;
}

interface ShortlistTalenta {
    id: number;
    user_id: number;
    nama: string;
    foto_url: string | null;
    bio: string;
    status_verifikasi: string;
    is_terverifikasi: boolean;
    total_bulan_pengalaman: number;
    tingkat_pengalaman: { id: number; nama: string } | null;
    keahlian: KeahlianItem[];
    rata_rata_rating: number;
    jumlah_ulasan: number;
    profil_url: string;
    undang_url: string | null;
}

interface ShortlistItem {
    id: number;
    freelancer_profile_id: number;
    catatan: string;
    disimpan_pada: string;
    is_akun_aktif: boolean;
    status_akun: string;
    talenta: ShortlistTalenta | null;
}

interface TersimpanProps {
    shortlist: ShortlistItem[];
    totalShortlist?: number;
    filters: {
        q?: string;
    };
}

function getInitials(nama: string): string {
    return (
        nama
            .split(/\s+/)
            .filter(Boolean)
            .slice(0, 2)
            .map((p) => p[0]?.toUpperCase() ?? '')
            .join('') || 'TL'
    );
}

export default function TalentaTersimpan({ shortlist = [], totalShortlist, filters = {} }: TersimpanProps) {
    const [searchQuery, setSearchQuery] = useState(filters.q || '');
    const totalCount = totalShortlist ?? shortlist.length;
    const activeSearch = (filters.q || '').trim();
    const [editingId, setEditingId] = useState<number | null>(null);
    const [catatanDraft, setCatatanDraft] = useState('');
    const [catatanError, setCatatanError] = useState<string | null>(null);
    const [isSavingNote, setIsSavingNote] = useState(false);

    const [deleteTarget, setDeleteTarget] = useState<ShortlistItem | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const trimmed = searchQuery.trim();
        router.get('/talenta/tersimpan', trimmed ? { q: trimmed } : {}, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const startEditCatatan = (item: ShortlistItem) => {
        setEditingId(item.id);
        setCatatanDraft(item.catatan || '');
        setCatatanError(null);
    };

    const cancelEditCatatan = () => {
        setEditingId(null);
        setCatatanDraft('');
        setCatatanError(null);
    };

    const saveCatatan = (itemId: number) => {
        if (catatanDraft.length > 1000) {
            setCatatanError('Catatan shortlist maksimal 1000 karakter.');
            return;
        }

        setIsSavingNote(true);
        setCatatanError(null);

        router.patch(
            `/talenta/tersimpan/${itemId}`,
            { catatan: catatanDraft },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setEditingId(null);
                    setCatatanDraft('');
                },
                onError: (errors) => {
                    setCatatanError(errors.catatan || 'Gagal menyimpan catatan shortlist.');
                },
                onFinish: () => setIsSavingNote(false),
            },
        );
    };

    const confirmDelete = () => {
        if (!deleteTarget) return;
        setIsDeleting(true);
        router.delete(`/talenta/tersimpan/${deleteTarget.id}`, {
            preserveScroll: true,
            onFinish: () => {
                setIsDeleting(false);
                setDeleteTarget(null);
            },
        });
    };

    return (
        <JobMateProyekShell activeNav="lowongan" themeVariant="glass">
            <Head title="Talenta Tersimpan (Shortlist) - JobMate" />
            <div className="jm-recruit jm-talent jm-talent-saved">
                <div className="flex flex-col gap-6">
                    {/* Header */}
                    <section className="flex flex-col justify-between gap-4 border-b border-[#D6E6F2] pb-6 sm:flex-row sm:items-end dark:border-slate-800/80">
                        <div>
                            <Link
                                href="/talenta"
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#475569] transition-colors hover:text-[#105B80] dark:text-slate-400 dark:hover:text-sky-300"
                            >
                                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Kembali ke Cari Talenta</span>
                            </Link>
                            <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#0F172A] sm:text-[28px] dark:text-slate-100">
                                Talenta Tersimpan (Shortlist)
                            </h1>
                            <p className="mt-1 max-w-2xl text-sm text-[#475569] dark:text-slate-400">
                                Bandingkan kandidat potensial dan simpan catatan evaluasi pribadi Anda sebelum mengundang ke lowongan.
                            </p>
                        </div>

                        <Link
                            href="/talenta"
                            className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-full bg-[#105B80] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#09496D] sm:self-auto dark:bg-[#0EA5E9] dark:text-slate-950 dark:hover:bg-[#38BDF8]"
                        >
                            <Search className="h-4 w-4" aria-hidden="true" />
                            <span>Cari Talenta Lainnya</span>
                        </Link>
                    </section>

                    {/* Search Toolbar */}
                    <section className="jm-toolbar flex flex-col items-center justify-between gap-3 rounded-2xl border border-[#D6E6F2] bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)] sm:flex-row dark:border-slate-800/80 dark:bg-[#0C1427]/85 dark:shadow-[0_4px_24px_rgba(2,6,23,0.45)] dark:backdrop-blur-md">
                        <form onSubmit={handleSearchSubmit} className="relative w-full sm:max-w-md">
                            <Search
                                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500"
                                aria-hidden="true"
                            />
                            <input
                                type="text"
                                dusk="shortlist-search-input"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Cari nama talenta atau isi catatan shortlist..."
                                aria-label="Cari di daftar talenta tersimpan"
                                className="w-full rounded-xl border border-[#DCE8F2] bg-[#F5FAFD] py-2.5 pr-4 pl-10 text-sm text-[#0F172A] placeholder-slate-400 transition-colors focus:border-[#105B80] focus:bg-white focus:ring-2 focus:ring-[#105B80]/15 focus:outline-none dark:border-slate-800 dark:bg-[#080E1E]/90 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-[#38BDF8]"
                            />
                        </form>

                        <div className="flex flex-wrap items-center gap-2.5">
                            {activeSearch !== '' && (
                                <>
                                    <span className="text-xs text-[#475569] dark:text-slate-400">
                                        Menampilkan <strong className="font-semibold text-[#0F172A] dark:text-slate-100">{shortlist.length}</strong>{' '}
                                        dari <strong className="font-semibold text-[#0F172A] dark:text-slate-100">{totalCount}</strong> talenta
                                        tersimpan
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setSearchQuery('');
                                            router.get('/talenta/tersimpan', {}, { preserveState: true, preserveScroll: true });
                                        }}
                                        className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#CBDCEB] bg-white px-3 py-1 text-xs font-semibold text-[#475569] transition-colors hover:border-[#105B80] hover:bg-[#F0F8FF] hover:text-[#105B80] dark:border-slate-700/80 dark:bg-slate-900/80 dark:text-slate-300 dark:hover:border-sky-500/60 dark:hover:text-sky-300"
                                    >
                                        Reset
                                    </button>
                                </>
                            )}

                            <span className="inline-flex items-center gap-2 rounded-full border border-[#BAE6FD] bg-[#E0F2FE] px-3.5 py-1.5 text-xs font-semibold text-[#09496D] dark:border-sky-800/50 dark:bg-sky-950/60 dark:text-sky-300">
                                <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>{totalCount} Talenta di Shortlist</span>
                            </span>
                        </div>
                    </section>

                    {/* Shortlist List */}
                    {shortlist.length === 0 ? (
                        <div className="rounded-2xl border border-[#D6E6F2] bg-white p-12 text-center shadow-[0_2px_10px_rgba(15,23,42,0.03)] dark:border-slate-800/80 dark:bg-[#0C1427]/85 dark:backdrop-blur-md">
                            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#BAE6FD] bg-[#E0F2FE] text-[#09496D] dark:border-sky-800/50 dark:bg-sky-950/60 dark:text-sky-300">
                                <Users className="h-6 w-6" aria-hidden="true" />
                            </div>
                            <h2 className="text-base font-bold text-[#0F172A] dark:text-slate-100">
                                {activeSearch !== '' ? 'Tidak ada hasil pencarian' : 'Daftar shortlist masih kosong'}
                            </h2>
                            <p className="mx-auto mt-1 mb-6 max-w-md text-xs leading-relaxed text-[#475569] dark:text-slate-400">
                                {activeSearch !== ''
                                    ? 'Tidak ada talenta tersimpan yang cocok dengan kata kunci pencarian Anda.'
                                    : 'Telusuri direktori talenta terverifikasi lalu simpan kandidat potensial ke shortlist untuk dibandingkan.'}
                            </p>
                            {activeSearch !== '' ? (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSearchQuery('');
                                        router.get('/talenta/tersimpan', {}, { preserveState: true, preserveScroll: true });
                                    }}
                                    className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#105B80] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#09496D] dark:bg-[#0EA5E9] dark:text-slate-950 dark:hover:bg-[#38BDF8]"
                                >
                                    <span>Reset Pencarian</span>
                                </button>
                            ) : (
                                <Link
                                    href="/talenta"
                                    className="inline-flex items-center gap-2 rounded-full bg-[#105B80] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#09496D] dark:bg-[#0EA5E9] dark:text-slate-950 dark:hover:bg-[#38BDF8]"
                                >
                                    <Search className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>Telusuri Talenta</span>
                                </Link>
                            )}
                        </div>
                    ) : (
                        <div className="flex flex-col gap-4">
                            {shortlist.map((item) => {
                                const talenta = item.talenta;
                                const isEditing = editingId === item.id;

                                return (
                                    <article
                                        key={item.id}
                                        dusk={`shortlist-card-${item.id}`}
                                        className="rounded-2xl border border-[#D6E6F2] bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)] transition-colors hover:border-[#105B80]/50 dark:border-slate-800/80 dark:bg-[#0C1427]/85 dark:shadow-[0_4px_24px_rgba(2,6,23,0.45)] dark:backdrop-blur-md dark:hover:border-sky-500/50"
                                    >
                                        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-start">
                                            {/* Left: Talent Info */}
                                            <div className="min-w-0 flex-1 space-y-3">
                                                <div className="flex flex-wrap items-center gap-3">
                                                    {talenta?.foto_url ? (
                                                        <img
                                                            src={talenta.foto_url}
                                                            alt={talenta.nama}
                                                            className="jm-avatar h-12 w-12 shrink-0 rounded-full border border-[#D6E6F2] object-cover dark:border-slate-700"
                                                        />
                                                    ) : (
                                                        <div className="jm-avatar flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#BAE6FD] bg-[#E0F2FE] text-sm font-bold text-[#09496D] dark:border-sky-800/50 dark:bg-sky-950/60 dark:text-sky-300">
                                                            {getInitials(talenta?.nama || 'Talenta')}
                                                        </div>
                                                    )}

                                                    <div className="min-w-0">
                                                        <div className="flex flex-wrap items-center gap-2">
                                                            <h2 className="text-base font-bold text-[#0F172A] dark:text-slate-100">
                                                                {talenta?.nama || 'Profil Talenta'}
                                                            </h2>
                                                            {!item.is_akun_aktif ? (
                                                                <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-700 dark:border-rose-800/50 dark:bg-rose-950/50 dark:text-rose-300">
                                                                    <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                                                                    <span>Akun Tidak Aktif</span>
                                                                </span>
                                                            ) : (
                                                                talenta?.is_terverifikasi && (
                                                                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:border-emerald-800/50 dark:bg-emerald-950/50 dark:text-emerald-300">
                                                                        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                                                                        <span>Terverifikasi</span>
                                                                    </span>
                                                                )
                                                            )}
                                                            {talenta?.tingkat_pengalaman && (
                                                                <span className="rounded-full border border-[#BAE6FD] bg-[#E0F2FE] px-2.5 py-0.5 text-xs font-semibold text-[#09496D] dark:border-sky-800/50 dark:bg-sky-950/60 dark:text-sky-300">
                                                                    {talenta.tingkat_pengalaman.nama}
                                                                </span>
                                                            )}
                                                        </div>

                                                        <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-[#475569] dark:text-slate-400">
                                                            {talenta && (
                                                                <span className="inline-flex items-center gap-1 font-semibold text-[#0F172A] dark:text-slate-100">
                                                                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                                                                    {talenta.jumlah_ulasan > 0 && <span>{talenta.rata_rata_rating.toFixed(1)}</span>}
                                                                    <span className="font-normal text-[#475569] dark:text-slate-400">
                                                                        {talenta.jumlah_ulasan > 0
                                                                            ? `(${talenta.jumlah_ulasan} ulasan)`
                                                                            : 'Belum ada ulasan'}
                                                                    </span>
                                                                </span>
                                                            )}
                                                            <span aria-hidden="true">•</span>
                                                            <span>Disimpan {item.disimpan_pada}</span>
                                                        </div>
                                                    </div>
                                                </div>

                                                {talenta?.bio && (
                                                    <p className="text-sm leading-relaxed text-[#475569] dark:text-slate-400">{talenta.bio}</p>
                                                )}

                                                {talenta && talenta.keahlian.length > 0 && (
                                                    <div className="flex flex-wrap items-center gap-1.5">
                                                        {talenta.keahlian.map((skill) => (
                                                            <span
                                                                key={skill.id}
                                                                className="rounded-full border border-[#DCE8F2] bg-[#F5FAFD] px-2.5 py-0.5 text-xs font-medium text-[#475569] dark:border-slate-800 dark:bg-[#080E1E]/90 dark:text-slate-300"
                                                            >
                                                                {skill.nama}
                                                            </span>
                                                        ))}
                                                    </div>
                                                )}

                                                {/* Catatan Pribadi Section */}
                                                <div className="jm-note rounded-xl border border-[#DCE8F2] bg-[#F5FAFD] p-4 dark:border-slate-800 dark:bg-[#080E1E]/90">
                                                    <div className="flex items-center justify-between gap-2">
                                                        <span className="text-xs font-semibold text-[#0F172A] dark:text-slate-100">
                                                            Catatan Pribadi (Privat Klien)
                                                        </span>
                                                        {!isEditing && (
                                                            <button
                                                                type="button"
                                                                dusk={`btn-edit-catatan-${item.id}`}
                                                                onClick={() => startEditCatatan(item)}
                                                                className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#105B80] hover:text-[#09496D] dark:text-sky-400 dark:hover:text-sky-300"
                                                            >
                                                                <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                                                                <span>{item.catatan ? 'Ubah Catatan' : 'Tambah Catatan'}</span>
                                                            </button>
                                                        )}
                                                    </div>

                                                    {isEditing ? (
                                                        <div className="mt-2 space-y-2">
                                                            <textarea
                                                                rows={3}
                                                                dusk={`input-catatan-${item.id}`}
                                                                aria-label={`Catatan pribadi untuk ${talenta?.nama || 'talenta'}`}
                                                                aria-invalid={Boolean(catatanError)}
                                                                maxLength={1000}
                                                                value={catatanDraft}
                                                                onChange={(e) => setCatatanDraft(e.target.value)}
                                                                placeholder="Tulis catatan evaluasi pribadi untuk kandidat ini (maks. 1000 karakter)..."
                                                                className="w-full rounded-xl border border-[#DCE8F2] bg-white p-3 text-xs leading-relaxed text-[#0F172A] placeholder-slate-400 focus:border-[#105B80] focus:ring-2 focus:ring-[#105B80]/15 focus:outline-none dark:border-slate-700 dark:bg-[#0C1427] dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-[#38BDF8]"
                                                            />
                                                            {catatanError && (
                                                                <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
                                                                    {catatanError}
                                                                </p>
                                                            )}
                                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                                <span className="text-xs text-[#475569] dark:text-slate-400">
                                                                    {catatanDraft.length} / 1000 karakter
                                                                </span>
                                                                <div className="flex items-center gap-2">
                                                                    <button
                                                                        type="button"
                                                                        onClick={cancelEditCatatan}
                                                                        disabled={isSavingNote}
                                                                        className="cursor-pointer rounded-full border border-[#CBDCEB] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#475569] hover:bg-[#F0F8FF] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                                                                    >
                                                                        Batal
                                                                    </button>
                                                                    <button
                                                                        type="button"
                                                                        dusk={`btn-simpan-catatan-${item.id}`}
                                                                        onClick={() => saveCatatan(item.id)}
                                                                        disabled={isSavingNote}
                                                                        className="cursor-pointer rounded-full bg-[#105B80] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#09496D] disabled:opacity-50 dark:bg-[#0EA5E9] dark:text-slate-950 dark:hover:bg-[#38BDF8]"
                                                                    >
                                                                        {isSavingNote ? 'Menyimpan...' : 'Simpan Catatan'}
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <p className="mt-1.5 text-sm leading-relaxed whitespace-pre-line text-[#475569] dark:text-slate-400">
                                                            {item.catatan ? item.catatan : 'Belum ada catatan pribadi untuk talenta ini.'}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Right: Action Buttons */}
                                            <div className="jm-talent-actions flex shrink-0 flex-wrap items-center gap-2 border-t border-[#D6E6F2] pt-4 lg:flex-col lg:items-stretch lg:border-t-0 lg:pt-0 dark:border-slate-800/80">
                                                {talenta && (
                                                    <Link
                                                        href={talenta.profil_url}
                                                        className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#CBDCEB] bg-white px-4 py-2 text-xs font-semibold text-[#0F172A] transition-colors hover:border-[#105B80] hover:bg-[#F0F8FF] hover:text-[#105B80] dark:border-slate-700/80 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:border-sky-500/60 dark:hover:bg-sky-950/50 dark:hover:text-sky-300"
                                                    >
                                                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                                                        <span>Lihat Profil Publik</span>
                                                    </Link>
                                                )}

                                                {talenta?.undang_url ? (
                                                    <Link
                                                        href={talenta.undang_url}
                                                        className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#105B80] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#09496D] dark:bg-[#0EA5E9] dark:text-slate-950 dark:hover:bg-[#38BDF8]"
                                                    >
                                                        <Send className="h-3.5 w-3.5" aria-hidden="true" />
                                                        <span>Undang ke Lowongan</span>
                                                    </Link>
                                                ) : (
                                                    <button
                                                        type="button"
                                                        disabled
                                                        title={
                                                            !item.is_akun_aktif
                                                                ? 'Akun talenta sedang dinonaktifkan'
                                                                : 'Tautan undangan lowongan tidak tersedia'
                                                        }
                                                        className="inline-flex cursor-not-allowed items-center justify-center gap-1.5 rounded-full border border-[#DCE8F2] bg-[#F5FAFD] px-4 py-2 text-xs font-semibold text-slate-400 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-500"
                                                    >
                                                        <Send className="h-3.5 w-3.5" aria-hidden="true" />
                                                        <span>Undang ke Lowongan</span>
                                                    </button>
                                                )}

                                                <button
                                                    type="button"
                                                    dusk={`btn-hapus-shortlist-${item.id}`}
                                                    onClick={() => setDeleteTarget(item)}
                                                    className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100 dark:border-rose-800/50 dark:bg-rose-950/50 dark:text-rose-300 dark:hover:bg-rose-950/80"
                                                >
                                                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                                    <span>Hapus dari Shortlist</span>
                                                </button>
                                            </div>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
            {/* Delete Confirmation Modal */}
            {deleteTarget && (
                <Dialog
                    open
                    onOpenChange={(open) => {
                        if (!open && !isDeleting) setDeleteTarget(null);
                    }}
                >
                    <DialogContent className="max-w-md">
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800/50 dark:bg-rose-950/50 dark:text-rose-300">
                                <Trash2 className="h-5 w-5" aria-hidden="true" />
                            </div>
                            <div className="min-w-0">
                                <DialogTitle className="text-ws-ink text-base font-bold">Hapus dari Talenta Tersimpan?</DialogTitle>
                                <p className="text-ws-soft mt-0.5 text-xs break-words">Talenta: {deleteTarget.talenta?.nama || 'Profil Talenta'}</p>
                            </div>
                        </div>

                        <DialogDescription>Talenta dan catatan pribadi Anda akan dihapus dari daftar tersimpan.</DialogDescription>

                        <div className="flex items-center justify-end gap-2.5 pt-2">
                            <button
                                type="button"
                                onClick={() => setDeleteTarget(null)}
                                disabled={isDeleting}
                                className="border-ws-edge bg-ws-paper text-ws-ink hover:bg-ws-tint cursor-pointer rounded-full border px-4 py-2 text-xs font-semibold"
                            >
                                Batal
                            </button>
                            <button
                                type="button"
                                dusk="modal-confirm-delete-shortlist"
                                onClick={confirmDelete}
                                disabled={isDeleting}
                                className="cursor-pointer rounded-full bg-rose-600 px-5 py-2 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
                            >
                                {isDeleting ? 'Menghapus...' : 'Ya, Hapus'}
                            </button>
                        </div>
                    </DialogContent>
                </Dialog>
            )}{' '}
        </JobMateProyekShell>
    );
}
