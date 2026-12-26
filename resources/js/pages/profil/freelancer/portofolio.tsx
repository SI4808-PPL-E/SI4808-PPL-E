import InputError from '@/components/input-error';
import ProfilSubnav from '@/components/profil/profil-subnav';
import JobMateProyekShell from '@/components/proyek/jobmate-proyek-shell';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { FormEventHandler, useMemo, useState } from 'react';

interface FreelancerProfileData {
    id: number;
    user_id: number;
    name: string;
    email: string;
    bio: string | null;
    foto_path: string | null;
    status_verifikasi: string;
    is_terverifikasi?: boolean;
    total_bulan_pengalaman: number;
    tingkat_pengalaman: string | null;
}

interface PortofolioItem {
    id: number;
    judul: string;
    deskripsi: string | null;
    file_path: string | null;
    tautan: string | null;
    is_image?: boolean;
    file_extension?: string | null;
    file_url?: string | null;
}

interface Props {
    profile: FreelancerProfileData;
    portofolio: PortofolioItem[];
}

const inputCls =
    'h-11 w-full rounded-xl border border-[var(--fp-line)] bg-[var(--fp-panel)] px-3.5 text-sm text-[var(--fp-text)] placeholder:text-[var(--fp-muted)] focus:border-[var(--fp-outline)] focus:outline-none focus:ring-2 focus:ring-[var(--fp-brand)]/15';

export default function PortofolioPage({ profile, portofolio = [] }: Props) {
    const [activeFilter, setActiveFilter] = useState<'all' | 'tautan' | 'berkas'>('all');
    const [sortBy, setSortBy] = useState<'newest' | 'alpha'>('newest');

    const [showModal, setShowModal] = useState(false);
    const [editingItem, setEditingItem] = useState<PortofolioItem | null>(null);

    const form = useForm({
        judul: '',
        deskripsi: '',
        tautan: '',
        berkas: null as File | null,
        remove_berkas: false as boolean,
        _method: 'post',
    });

    const openAddModal = () => {
        setEditingItem(null);
        form.clearErrors();
        form.setData({
            judul: '',
            deskripsi: '',
            tautan: '',
            berkas: null,
            remove_berkas: false,
            _method: 'post',
        });
        setShowModal(true);
    };

    const openEditModal = (item: PortofolioItem) => {
        setEditingItem(item);
        form.clearErrors();
        form.setData({
            judul: item.judul,
            deskripsi: item.deskripsi ?? '',
            tautan: item.tautan ?? '',
            berkas: null,
            remove_berkas: false,
            _method: 'put',
        });
        setShowModal(true);
    };

    const handleSubmit: FormEventHandler = (e) => {
        e.preventDefault();
        const target = editingItem ? route('portofolio.update', editingItem.id) : route('portofolio.store');
        form.post(target, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                setShowModal(false);
                form.reset();
            },
        });
    };

    const [deletingItem, setDeletingItem] = useState<PortofolioItem | null>(null);

    const confirmDelete = () => {
        if (!deletingItem) return;
        router.delete(route('portofolio.destroy', deletingItem.id), {
            preserveScroll: true,
            onSuccess: () => setDeletingItem(null),
        });
    };

    const filteredItems = useMemo(() => {
        let list = [...portofolio];
        if (activeFilter === 'tautan') {
            list = list.filter((p) => Boolean(p.tautan));
        } else if (activeFilter === 'berkas') {
            list = list.filter((p) => Boolean(p.file_path));
        }

        if (sortBy === 'alpha') {
            list.sort((a, b) => a.judul.localeCompare(b.judul));
        }
        return list;
    }, [portofolio, activeFilter, sortBy]);

    return (
        <JobMateProyekShell activeNav="profil">
            <Head title="Portofolio & Karya Unggulan - JobMate" />

            <div className="freelancer-arctic-content jm-home jm-page flex-1">
                <ProfilSubnav active="portofolio" userId={profile.user_id} isTerverifikasi={Boolean(profile.is_terverifikasi)} />

                {/* Header Summary */}
                <section className="mb-6 flex flex-col justify-between gap-6 rounded-2xl border border-[var(--fp-line)] bg-[var(--fp-panel)] p-6 sm:p-8 lg:flex-row lg:items-center">
                    <div className="flex flex-col gap-1.5">
                        <span className="inline-flex w-fit items-center rounded-full bg-[var(--fp-tint)] px-3 py-1 text-[11px] font-semibold text-[var(--fp-link)]">
                            Etalase Karya Publik
                        </span>
                        <h1 className="text-2xl font-extrabold tracking-tight text-[var(--fp-text)]">Portofolio &amp; Karya Unggulan</h1>
                        <p className="max-w-2xl text-sm text-[var(--fp-muted)]">
                            Unggah karya terbaik Anda dalam bentuk tautan web/repositori atau berkas (PDF, JPG, PNG maks. 5 MB). Portofolio ini
                            terpisah dari dokumen pengajuan verifikasi.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <div className="rounded-2xl border border-[var(--fp-line)] bg-[var(--fp-panel)] px-5 py-3 text-center">
                            <p className="text-[11px] font-semibold text-[var(--fp-muted)]">Total Karya</p>
                            <p className="text-xl font-extrabold text-[var(--fp-text)] tabular-nums">{portofolio.length}</p>
                        </div>
                        <Button
                            type="button"
                            onClick={openAddModal}
                            className="min-h-[44px] cursor-pointer rounded-full bg-[var(--fp-brand)] px-5 text-xs font-semibold text-white hover:bg-[var(--fp-brand-hover)]"
                        >
                            <span className="material-symbols-outlined mr-1.5 text-[16px]">add</span>
                            Tambah Karya Baru
                        </Button>
                    </div>
                </section>

                {/* Filter & Grid Card Container */}
                <div className="overflow-hidden rounded-2xl border border-[var(--fp-line)] bg-[var(--fp-panel)]">
                    <div className="flex flex-col justify-between gap-3 border-b border-[var(--fp-line)] px-6 py-4 sm:flex-row sm:items-center">
                        <div className="flex flex-wrap items-center gap-2">
                            {(
                                [
                                    { key: 'all', label: `Semua (${portofolio.length})` },
                                    { key: 'tautan', label: 'Memiliki Tautan' },
                                    { key: 'berkas', label: 'Memiliki Berkas' },
                                ] as const
                            ).map((chip) => (
                                <button
                                    key={chip.key}
                                    type="button"
                                    onClick={() => setActiveFilter(chip.key)}
                                    className={`inline-flex min-h-[44px] cursor-pointer items-center rounded-full px-4 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--fp-focus)] ${
                                        activeFilter === chip.key
                                            ? 'bg-[var(--fp-brand)] text-white'
                                            : 'bg-[var(--fp-panel)] text-[var(--fp-muted)] hover:text-[var(--fp-text)]'
                                    }`}
                                >
                                    {chip.label}
                                </button>
                            ))}
                        </div>

                        <div className="flex items-center gap-2">
                            <label htmlFor="sort-portofolio" className="text-xs font-semibold text-[var(--fp-muted)]">
                                Urutkan:
                            </label>
                            <select
                                id="sort-portofolio"
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value as 'newest' | 'alpha')}
                                className="min-h-[44px] rounded-full border border-[var(--fp-line)] bg-[var(--fp-panel)] px-4 text-xs font-semibold text-[var(--fp-text)] focus:border-[var(--fp-outline)] focus:outline-none"
                            >
                                <option value="newest">Terbaru</option>
                                <option value="alpha">Judul (A-Z)</option>
                            </select>
                        </div>
                    </div>

                    <div className="p-6">
                        {filteredItems.length === 0 ? (
                            <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-[var(--fp-line)] bg-[var(--fp-base)] p-10 text-center">
                                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--fp-tint)] text-[var(--fp-link)]">
                                    <span className="material-symbols-outlined text-2xl">folder_open</span>
                                </div>
                                <h2 className="text-base font-bold text-[var(--fp-text)]">
                                    {portofolio.length === 0 ? 'Belum ada karya portofolio' : 'Tidak ada karya sesuai filter ini'}
                                </h2>
                                <p className="max-w-md text-xs leading-relaxed text-[var(--fp-muted)]">
                                    {portofolio.length === 0
                                        ? 'Mulai unggah studi kasus, tangkapan layar aplikasi, atau tautan demo proyek terbaik Anda untuk ditinjau Klien.'
                                        : 'Ubah filter tampilan atau tambahkan karya baru ke etalase profil Anda.'}
                                </p>
                                <Button
                                    type="button"
                                    onClick={openAddModal}
                                    className="mt-1 min-h-[44px] cursor-pointer rounded-full bg-[var(--fp-brand)] px-5 text-xs font-semibold text-white hover:bg-[var(--fp-brand-hover)]"
                                >
                                    Tambah Portofolio
                                </Button>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                                {filteredItems.map((item) => (
                                    <article
                                        key={item.id}
                                        className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[var(--fp-line)] bg-[var(--fp-base)]"
                                    >
                                        <div>
                                            {item.is_image && item.file_url ? (
                                                <div className="h-44 w-full overflow-hidden border-b border-[var(--fp-line)] bg-[var(--fp-panel)]">
                                                    <img src={item.file_url} alt={item.judul} className="h-full w-full object-cover" />
                                                </div>
                                            ) : item.file_path ? (
                                                <div className="flex h-36 w-full flex-col items-center justify-center gap-2 border-b border-[var(--fp-line)] bg-[var(--fp-tint)]/60 text-[var(--fp-link)]">
                                                    <span className="material-symbols-outlined text-3xl">picture_as_pdf</span>
                                                    <span className="rounded-full bg-[var(--fp-panel)] px-3 py-0.5 text-[11px] font-bold uppercase">
                                                        Berkas {item.file_extension ?? 'PDF'}
                                                    </span>
                                                </div>
                                            ) : (
                                                <div className="flex h-36 w-full flex-col items-center justify-center gap-2 border-b border-[var(--fp-line)] bg-[var(--fp-panel)] text-[var(--fp-muted)]">
                                                    <span className="material-symbols-outlined text-3xl">language</span>
                                                    <span className="text-[11px] font-semibold">Tautan Demo Eksternal</span>
                                                </div>
                                            )}

                                            <div className="flex flex-col gap-2 p-5">
                                                <h2 className="line-clamp-2 text-base font-bold text-[var(--fp-text)]">{item.judul}</h2>
                                                {item.deskripsi && (
                                                    <p className="line-clamp-3 text-xs leading-relaxed text-[var(--fp-muted)]">{item.deskripsi}</p>
                                                )}
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-between gap-2 border-t border-[var(--fp-line)] bg-[var(--fp-panel)] px-5 py-3">
                                            <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
                                                {item.tautan && (
                                                    <a
                                                        href={item.tautan}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="inline-flex min-h-[36px] items-center gap-1 text-[var(--fp-link)] hover:underline"
                                                    >
                                                        <span>Tautan</span>
                                                        <span className="material-symbols-outlined text-[14px]">open_in_new</span>
                                                    </a>
                                                )}
                                                {item.file_path && (
                                                    <a
                                                        href={item.file_url ?? route('portofolio.file', item.id)}
                                                        className="inline-flex min-h-[36px] items-center gap-1 text-[var(--fp-text)] hover:text-[var(--fp-link)] hover:underline"
                                                    >
                                                        <span className="material-symbols-outlined text-[15px]">download</span>
                                                        <span>Unduh</span>
                                                    </a>
                                                )}
                                            </div>

                                            <div className="flex items-center gap-1">
                                                <button
                                                    type="button"
                                                    onClick={() => openEditModal(item)}
                                                    aria-label={`Sunting ${item.judul}`}
                                                    className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-full text-[var(--fp-muted)] transition-colors hover:bg-[var(--fp-panel)] hover:text-[var(--fp-link)]"
                                                >
                                                    <span className="material-symbols-outlined text-[17px]">edit</span>
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => setDeletingItem(item)}
                                                    aria-label={`Hapus ${item.judul}`}
                                                    className="hover:bg-ws-danger-soft hover:text-ws-danger inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-full text-[var(--fp-muted)] transition-colors"
                                                >
                                                    <span className="material-symbols-outlined text-[17px]">delete</span>
                                                </button>
                                            </div>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Public Profile Callout */}
                <div className="mt-6 flex flex-col items-center justify-between gap-4 rounded-2xl border border-[var(--fp-line)] bg-[var(--fp-panel)] p-6 sm:flex-row">
                    <div className="flex flex-col gap-1 text-center sm:text-left">
                        <h3 className="text-sm font-bold text-[var(--fp-text)]">Pratinjau Etalase Publik Anda</h3>
                        <p className="text-xs text-[var(--fp-muted)]">
                            Pastikan karya, pengalaman, dan biodata terlihat meyakinkan di mata Klien UMKM sebelum melamar lowongan.
                        </p>
                    </div>
                    <Link
                        href={route('freelancer-profile.show', profile.user_id)}
                        className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full border border-[var(--fp-text)] px-5 text-xs font-semibold text-[var(--fp-text)] transition-colors hover:bg-[var(--fp-panel)]"
                    >
                        <span className="material-symbols-outlined text-[16px]">visibility</span>
                        <span>Lihat Sebagai Klien</span>
                    </Link>
                </div>
            </div>

            {/* Modal Tambah / Edit Portofolio */}
            <Dialog open={showModal} onOpenChange={setShowModal}>
                <DialogContent className="freelancer-arctic-dialog max-h-[90vh] overflow-y-auto rounded-2xl sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle className="text-base font-bold text-[var(--fp-text)]">
                            {editingItem ? 'Sunting Karya Portofolio' : 'Tambah Karya Portofolio'}
                        </DialogTitle>
                        <DialogDescription className="text-xs text-[var(--fp-muted)]">
                            Sertakan minimal satu tautan URL (http/https) atau unggah berkas PDF/JPG/PNG (maks. 5 MB).
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
                        <div className="grid gap-1.5">
                            <Label htmlFor="porto-page-judul" className="text-xs font-semibold">
                                Judul Karya
                            </Label>
                            <input
                                id="porto-page-judul"
                                type="text"
                                required
                                value={form.data.judul}
                                onChange={(e) => form.setData('judul', e.target.value)}
                                placeholder="Contoh: Website Katalog UMKM Kopi Nusantara"
                                className={inputCls}
                            />
                            <InputError message={form.errors.judul} />
                        </div>

                        <div className="grid gap-1.5">
                            <Label htmlFor="porto-page-deskripsi" className="text-xs font-semibold">
                                Deskripsi Singkat
                            </Label>
                            <textarea
                                id="porto-page-deskripsi"
                                rows={3}
                                maxLength={5000}
                                value={form.data.deskripsi}
                                onChange={(e) => form.setData('deskripsi', e.target.value)}
                                placeholder="Jelaskan peran Anda, proses pengerjaan, dan hasil yang dicapai..."
                                className="w-full rounded-xl border border-[var(--fp-line)] bg-[var(--fp-panel)] p-3 text-sm text-[var(--fp-text)] placeholder:text-[var(--fp-muted)] focus:border-[var(--fp-outline)] focus:ring-2 focus:ring-[var(--fp-brand)]/15 focus:outline-none"
                            />
                            <InputError message={form.errors.deskripsi} />
                        </div>

                        <div className="grid gap-1.5">
                            <Label htmlFor="porto-page-tautan" className="text-xs font-semibold">
                                Tautan Demo / Repositori (http/https)
                            </Label>
                            <input
                                id="porto-page-tautan"
                                type="url"
                                value={form.data.tautan}
                                onChange={(e) => form.setData('tautan', e.target.value)}
                                placeholder="https://github.com/..."
                                className={inputCls}
                            />
                            <InputError message={form.errors.tautan} />
                        </div>

                        <div className="grid gap-1.5">
                            <Label htmlFor="porto-page-berkas" className="text-xs font-semibold">
                                Berkas Lampiran (PDF, JPG, PNG maks. 5 MB)
                            </Label>
                            <input
                                id="porto-page-berkas"
                                type="file"
                                accept=".pdf,image/jpeg,image/png"
                                onChange={(e) => form.setData('berkas', e.target.files?.[0] ?? null)}
                                className="text-xs text-[var(--fp-muted)] file:mr-3 file:rounded-full file:border-0 file:bg-[var(--fp-tint)] file:px-4 file:py-2 file:text-xs file:font-semibold file:text-[var(--fp-link)] hover:file:bg-[var(--fp-tint)]"
                            />
                            {editingItem?.file_path && !form.data.berkas && (
                                <label className="mt-1 flex cursor-pointer items-center gap-2 text-xs text-[var(--fp-muted)]">
                                    <input
                                        type="checkbox"
                                        checked={form.data.remove_berkas}
                                        onChange={(e) => form.setData('remove_berkas', e.target.checked)}
                                        className="accent-ws-danger h-4 w-4 rounded-sm"
                                    />
                                    <span>Hapus berkas lampiran saat ini</span>
                                </label>
                            )}
                            <InputError message={form.errors.berkas} />
                        </div>

                        <DialogFooter className="gap-2 pt-2">
                            <Button type="button" variant="outline" onClick={() => setShowModal(false)} className="min-h-[44px] rounded-full text-xs">
                                Batal
                            </Button>
                            <Button
                                type="submit"
                                disabled={form.processing}
                                className="min-h-[44px] rounded-full bg-[var(--fp-brand)] px-5 text-xs text-white hover:bg-[var(--fp-brand-hover)]"
                            >
                                {form.processing ? 'Menyimpan...' : 'Simpan Portofolio'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Modal Konfirmasi Hapus Portofolio */}
            <Dialog open={Boolean(deletingItem)} onOpenChange={(open) => !open && setDeletingItem(null)}>
                <DialogContent className="freelancer-arctic-dialog rounded-2xl sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="text-base font-bold text-[var(--fp-text)]">Hapus Karya Portofolio?</DialogTitle>
                        <DialogDescription className="text-xs leading-relaxed text-[var(--fp-muted)]">
                            Karya <strong>{deletingItem?.judul}</strong> beserta berkas lampirannya di server akan dihapus permanen.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-2 pt-2">
                        <Button type="button" variant="outline" onClick={() => setDeletingItem(null)} className="min-h-[44px] rounded-full text-xs">
                            Batal
                        </Button>
                        <Button
                            type="button"
                            onClick={confirmDelete}
                            className="min-h-[44px] rounded-full bg-rose-600 px-5 text-xs text-white hover:bg-rose-700"
                        >
                            Ya, Hapus Permanen
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </JobMateProyekShell>
    );
}
