import JobMateProyekShell from '@/components/proyek/jobmate-proyek-shell';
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

export default function TalentaTersimpan({ shortlist = [], filters = {} }: TersimpanProps) {
    const [searchQuery, setSearchQuery] = useState(filters.q || '');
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
        <JobMateProyekShell activeNav="lowongan">
            <Head title="Talenta Tersimpan (Shortlist) - JobMate" />

            <div className="mx-auto w-full max-w-[1280px] flex-1 px-5 pt-6 pb-20 sm:px-8 lg:pr-12 lg:pl-16">
                <div className="flex flex-col gap-8">
                    {/* Header */}
                    <section className="flex flex-col justify-between gap-4 border-b border-[#E5E7EB] pb-6 sm:flex-row sm:items-end">
                        <div>
                            <Link
                                href="/talenta"
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5A6270] transition-colors hover:text-[#6D28D9]"
                            >
                                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Kembali ke Penelusuran Talenta</span>
                            </Link>
                            <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#0F1115] sm:text-[30px]">Talenta Tersimpan (Shortlist)</h1>
                            <p className="mt-1 max-w-2xl text-sm text-[#5A6270]">
                                Bandingkan kandidat potensial dan simpan catatan evaluasi pribadi Anda sebelum mengundang ke lowongan.
                            </p>
                        </div>

                        <Link
                            href="/talenta"
                            className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-full bg-[#7C3AED] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#6D28D9] sm:self-auto"
                        >
                            <Search className="h-4 w-4" aria-hidden="true" />
                            <span>Cari Talenta Lainnya</span>
                        </Link>
                    </section>

                    {/* Search Toolbar */}
                    <section className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-[#E5E7EB] bg-white p-4 sm:flex-row">
                        <form onSubmit={handleSearchSubmit} className="relative w-full sm:max-w-md">
                            <Search
                                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]"
                                aria-hidden="true"
                            />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Cari nama talenta atau isi catatan shortlist..."
                                aria-label="Cari di daftar talenta tersimpan"
                                className="w-full rounded-xl border border-[#E5E7EB] bg-[#F9F9FB] py-2.5 pr-4 pl-10 text-sm text-[#0F1115] placeholder-[#9CA3AF] transition-colors focus:border-[#7C3AED] focus:bg-white focus:ring-2 focus:ring-[#7C3AED]/15 focus:outline-none"
                            />
                        </form>

                        <span className="inline-flex items-center gap-2 rounded-full bg-[#F5F3FF] px-3.5 py-1.5 text-xs font-semibold text-[#6D28D9]">
                            <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{shortlist.length} Talenta di Shortlist</span>
                        </span>
                    </section>

                    {/* Shortlist List */}
                    {shortlist.length === 0 ? (
                        <div className="rounded-2xl border border-[#E5E7EB] bg-white p-12 text-center">
                            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F5F3FF] text-[#7C3AED]">
                                <Users className="h-6 w-6" aria-hidden="true" />
                            </div>
                            <h2 className="text-base font-bold text-[#0F1115]">Daftar shortlist masih kosong</h2>
                            <p className="mx-auto mt-1 mb-6 max-w-md text-xs leading-relaxed text-[#5A6270]">
                                {searchQuery
                                    ? 'Tidak ada talenta tersimpan yang cocok dengan kata kunci pencarian Anda.'
                                    : 'Telusuri direktori talenta terverifikasi lalu simpan kandidat potensial ke shortlist untuk dibandingkan.'}
                            </p>
                            <Link
                                href="/talenta"
                                className="inline-flex items-center gap-2 rounded-full bg-[#7C3AED] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#6D28D9]"
                            >
                                <Search className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Telusuri Talenta</span>
                            </Link>
                        </div>
                    ) : (
                        <div className="flex flex-col gap-4">
                            {shortlist.map((item) => {
                                const talenta = item.talenta;
                                const isEditing = editingId === item.id;

                                return (
                                    <article
                                        key={item.id}
                                        className="rounded-2xl border border-[#E5E7EB] bg-white p-6 transition-colors hover:border-[#C4B5FD]"
                                    >
                                        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-start">
                                            {/* Left: Talent Info */}
                                            <div className="min-w-0 flex-1 space-y-3">
                                                <div className="flex flex-wrap items-center gap-3">
                                                    {talenta?.foto_url ? (
                                                        <img
                                                            src={talenta.foto_url}
                                                            alt={talenta.nama}
                                                            className="h-12 w-12 shrink-0 rounded-full border border-[#E5E7EB] object-cover"
                                                        />
                                                    ) : (
                                                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#F5F3FF] text-sm font-bold text-[#6D28D9]">
                                                            {getInitials(talenta?.nama || 'Talenta')}
                                                        </div>
                                                    )}

                                                    <div className="min-w-0">
                                                        <div className="flex flex-wrap items-center gap-2">
                                                            <h2 className="text-base font-bold text-[#0F1115]">
                                                                {talenta?.nama || 'Profil Talenta'}
                                                            </h2>
                                                            {!item.is_akun_aktif ? (
                                                                <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-[11px] font-semibold text-rose-700">
                                                                    <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                                                                    <span>Akun Tidak Aktif</span>
                                                                </span>
                                                            ) : (
                                                                talenta?.is_terverifikasi && (
                                                                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                                                                        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                                                                        <span>Terverifikasi</span>
                                                                    </span>
                                                                )
                                                            )}
                                                            {talenta?.tingkat_pengalaman && (
                                                                <span className="rounded-full bg-[#F5F3FF] px-2.5 py-0.5 text-[11px] font-semibold text-[#6D28D9]">
                                                                    {talenta.tingkat_pengalaman.nama}
                                                                </span>
                                                            )}
                                                        </div>

                                                        <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-[#5A6270]">
                                                            {talenta && (
                                                                <span className="inline-flex items-center gap-1 font-semibold text-[#0F1115]">
                                                                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                                                                    <span>
                                                                        {talenta.rata_rata_rating > 0 ? talenta.rata_rata_rating.toFixed(1) : '0.0'}
                                                                    </span>
                                                                    <span className="font-normal text-[#5A6270]">
                                                                        ({talenta.jumlah_ulasan} ulasan)
                                                                    </span>
                                                                </span>
                                                            )}
                                                            <span>•</span>
                                                            <span>Disimpan {item.disimpan_pada}</span>
                                                        </div>
                                                    </div>
                                                </div>

                                                {talenta?.bio && <p className="text-xs leading-relaxed text-[#5A6270]">{talenta.bio}</p>}

                                                {talenta && talenta.keahlian.length > 0 && (
                                                    <div className="flex flex-wrap items-center gap-1.5">
                                                        {talenta.keahlian.map((skill) => (
                                                            <span
                                                                key={skill.id}
                                                                className="rounded-full bg-[#F6F6F9] px-2.5 py-0.5 text-[11px] font-medium text-[#5A6270]"
                                                            >
                                                                {skill.nama}
                                                            </span>
                                                        ))}
                                                    </div>
                                                )}

                                                {/* Catatan Pribadi Section */}
                                                <div className="rounded-xl border border-[#E5E7EB] bg-[#F9F9FB] p-4">
                                                    <div className="flex items-center justify-between gap-2">
                                                        <span className="text-xs font-semibold text-[#0F1115]">Catatan Pribadi (Privat Klien)</span>
                                                        {!isEditing && (
                                                            <button
                                                                type="button"
                                                                onClick={() => startEditCatatan(item)}
                                                                className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#6D28D9] hover:text-[#5B21B6]"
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
                                                                maxLength={1000}
                                                                value={catatanDraft}
                                                                onChange={(e) => setCatatanDraft(e.target.value)}
                                                                placeholder="Tulis catatan evaluasi pribadi untuk kandidat ini (maks. 1000 karakter)..."
                                                                className="w-full rounded-xl border border-[#E5E7EB] bg-white p-3 text-xs leading-relaxed text-[#0F1115] placeholder-[#9CA3AF] focus:border-[#7C3AED] focus:ring-2 focus:ring-[#7C3AED]/15 focus:outline-none"
                                                            />
                                                            {catatanError && <p className="text-xs font-medium text-rose-600">{catatanError}</p>}
                                                            <div className="flex items-center justify-between">
                                                                <span className="text-[11px] text-[#5A6270]">
                                                                    {catatanDraft.length} / 1000 karakter
                                                                </span>
                                                                <div className="flex items-center gap-2">
                                                                    <button
                                                                        type="button"
                                                                        onClick={cancelEditCatatan}
                                                                        disabled={isSavingNote}
                                                                        className="cursor-pointer rounded-full border border-[#E5E7EB] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#5A6270] hover:bg-[#F6F6F9]"
                                                                    >
                                                                        Batal
                                                                    </button>
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => saveCatatan(item.id)}
                                                                        disabled={isSavingNote}
                                                                        className="cursor-pointer rounded-full bg-[#7C3AED] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#6D28D9] disabled:opacity-50"
                                                                    >
                                                                        {isSavingNote ? 'Menyimpan...' : 'Simpan Catatan'}
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <p className="mt-1.5 text-xs leading-relaxed text-[#5A6270]">
                                                            {item.catatan ? item.catatan : 'Belum ada catatan pribadi untuk talenta ini.'}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Right: Action Buttons */}
                                            <div className="flex shrink-0 flex-wrap items-center gap-2 border-t border-[#E5E7EB] pt-4 lg:flex-col lg:items-stretch lg:border-t-0 lg:pt-0">
                                                {talenta && (
                                                    <Link
                                                        href={talenta.profil_url}
                                                        className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white px-4 py-2 text-xs font-semibold text-[#0F1115] transition-colors hover:border-[#C4B5FD] hover:bg-[#F5F3FF] hover:text-[#6D28D9]"
                                                    >
                                                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                                                        <span>Lihat Profil Publik</span>
                                                    </Link>
                                                )}

                                                {talenta?.undang_url ? (
                                                    <Link
                                                        href={talenta.undang_url}
                                                        className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#7C3AED] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#6D28D9]"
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
                                                        className="inline-flex cursor-not-allowed items-center justify-center gap-1.5 rounded-full border border-[#E5E7EB] bg-[#F6F6F9] px-4 py-2 text-xs font-semibold text-[#9CA3AF]"
                                                    >
                                                        <Send className="h-3.5 w-3.5" aria-hidden="true" />
                                                        <span>Undang ke Lowongan</span>
                                                    </button>
                                                )}

                                                <button
                                                    type="button"
                                                    onClick={() => setDeleteTarget(item)}
                                                    className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full border border-rose-200 bg-rose-50/70 px-4 py-2 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100"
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
                <div
                    role="dialog"
                    aria-modal="true"
                    className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F1115]/45 p-4 backdrop-blur-xs"
                >
                    <div className="w-full max-w-md space-y-4 rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-xl">
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-rose-50 text-rose-700">
                                <Trash2 className="h-5 w-5" aria-hidden="true" />
                            </div>
                            <div className="min-w-0">
                                <h3 className="text-base font-bold text-[#0F1115]">Hapus dari Shortlist</h3>
                                <p className="mt-0.5 truncate text-xs text-[#5A6270]">Talenta: {deleteTarget.talenta?.nama || 'Profil Talenta'}</p>
                            </div>
                        </div>

                        <p className="rounded-xl border border-[#E5E7EB] bg-[#F9F9FB] p-3.5 text-xs leading-relaxed text-[#5A6270]">
                            Talenta beserta catatan pribadi Anda pada shortlist ini akan dihapus. Anda dapat menyimpannya kembali kapan saja dari
                            halaman Penelusuran Talenta.
                        </p>

                        <div className="flex items-center justify-end gap-2.5 pt-2">
                            <button
                                type="button"
                                onClick={() => setDeleteTarget(null)}
                                disabled={isDeleting}
                                className="cursor-pointer rounded-full border border-[#E5E7EB] bg-white px-4 py-2 text-xs font-semibold text-[#5A6270] hover:bg-[#F6F6F9]"
                            >
                                Batal
                            </button>
                            <button
                                type="button"
                                onClick={confirmDelete}
                                disabled={isDeleting}
                                className="cursor-pointer rounded-full bg-rose-600 px-5 py-2 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
                            >
                                {isDeleting ? 'Menghapus...' : 'Ya, Hapus'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </JobMateProyekShell>
    );
}
