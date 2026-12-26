import InputError from '@/components/input-error';
import ProfilSubnav from '@/components/profil/profil-subnav';
import JobMateProyekShell from '@/components/proyek/jobmate-proyek-shell';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Head, router, useForm } from '@inertiajs/react';
import { FormEventHandler, useState } from 'react';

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

interface RiwayatPendidikanItem {
    id: number;
    institusi: string;
    jurusan: string;
    tahun_lulus: number;
    jenis: string;
}

interface PengalamanKerjaItem {
    id: number;
    posisi: string;
    instansi: string;
    tanggal_mulai: string;
    tanggal_selesai: string | null;
}

interface TingkatItem {
    id: number;
    nama: string;
    rentang_bulan_min: number;
    rentang_bulan_max: number | null;
    kuota_lamaran_harian: number;
}

interface Props {
    profile: FreelancerProfileData;
    pendidikan: RiwayatPendidikanItem[];
    pengalaman: PengalamanKerjaItem[];
    daftar_tingkat?: TingkatItem[];
}

const inputCls =
    'h-11 w-full rounded-xl border border-[var(--fp-line)] bg-[var(--fp-panel)] px-3.5 text-sm text-[var(--fp-text)] placeholder:text-[var(--fp-muted)] focus:border-[var(--fp-outline)] focus:outline-none focus:ring-2 focus:ring-[var(--fp-brand)]/15';

function formatBulanPengalaman(totalBulan: number): string {
    if (totalBulan <= 0) return '0 bulan';
    const tahun = Math.floor(totalBulan / 12);
    const bulan = totalBulan % 12;
    if (tahun > 0 && bulan > 0) return `${tahun} thn ${bulan} bln (${totalBulan} bln)`;
    if (tahun > 0) return `${tahun} tahun (${totalBulan} bln)`;
    return `${bulan} bulan`;
}

function formatPeriode(mulai: string, selesai: string | null): string {
    const fmt = (val: string) => {
        const d = new Date(val);
        if (Number.isNaN(d.getTime())) return val;
        return new Intl.DateTimeFormat('id-ID', { month: 'short', year: 'numeric' }).format(d);
    };
    return `${fmt(mulai)} - ${selesai ? fmt(selesai) : 'Sekarang (Aktif)'}`;
}

export default function PendidikanPengalamanPage({ profile, pendidikan = [], pengalaman = [], daftar_tingkat = [] }: Props) {
    const [activeTab, setActiveTab] = useState<'exp' | 'edu'>('exp');

    // Pengalaman Kerja Modal State
    const [showExpModal, setShowExpModal] = useState(false);
    const [editingExp, setEditingExp] = useState<PengalamanKerjaItem | null>(null);
    const [isCurrentlyWorking, setIsCurrentlyWorking] = useState(false);

    const expForm = useForm({
        posisi: '',
        instansi: '',
        tanggal_mulai: '',
        tanggal_selesai: '',
    });

    const openAddExpModal = () => {
        setEditingExp(null);
        setIsCurrentlyWorking(false);
        expForm.clearErrors();
        expForm.reset();
        setShowExpModal(true);
    };

    const openEditExpModal = (item: PengalamanKerjaItem) => {
        setEditingExp(item);
        setIsCurrentlyWorking(!item.tanggal_selesai);
        expForm.clearErrors();
        expForm.setData({
            posisi: item.posisi,
            instansi: item.instansi,
            tanggal_mulai: item.tanggal_mulai ? item.tanggal_mulai.substring(0, 10) : '',
            tanggal_selesai: item.tanggal_selesai ? item.tanggal_selesai.substring(0, 10) : '',
        });
        setShowExpModal(true);
    };

    const submitExpForm: FormEventHandler = (e) => {
        e.preventDefault();
        expForm.transform((data) => ({
            ...data,
            tanggal_selesai: isCurrentlyWorking ? '' : data.tanggal_selesai,
        }));

        if (editingExp) {
            expForm.put(route('pengalaman-kerja.update', editingExp.id), {
                preserveScroll: true,
                onSuccess: () => {
                    setShowExpModal(false);
                    expForm.reset();
                },
            });
        } else {
            expForm.post(route('pengalaman-kerja.store'), {
                preserveScroll: true,
                onSuccess: () => {
                    setShowExpModal(false);
                    expForm.reset();
                },
            });
        }
    };

    // Pendidikan Modal State
    const [showEduModal, setShowEduModal] = useState(false);
    const [editingEdu, setEditingEdu] = useState<RiwayatPendidikanItem | null>(null);

    const eduForm = useForm({
        institusi: '',
        jurusan: '',
        tahun_lulus: String(new Date().getFullYear()),
        jenis: 'S1',
    });

    const openAddEduModal = () => {
        setEditingEdu(null);
        eduForm.clearErrors();
        eduForm.setData({
            institusi: '',
            jurusan: '',
            tahun_lulus: String(new Date().getFullYear()),
            jenis: 'S1',
        });
        setShowEduModal(true);
    };

    const openEditEduModal = (item: RiwayatPendidikanItem) => {
        setEditingEdu(item);
        eduForm.clearErrors();
        eduForm.setData({
            institusi: item.institusi,
            jurusan: item.jurusan,
            tahun_lulus: String(item.tahun_lulus),
            jenis: item.jenis,
        });
        setShowEduModal(true);
    };

    const submitEduForm: FormEventHandler = (e) => {
        e.preventDefault();
        if (editingEdu) {
            eduForm.put(route('riwayat-pendidikan.update', editingEdu.id), {
                preserveScroll: true,
                onSuccess: () => {
                    setShowEduModal(false);
                    eduForm.reset();
                },
            });
        } else {
            eduForm.post(route('riwayat-pendidikan.store'), {
                preserveScroll: true,
                onSuccess: () => {
                    setShowEduModal(false);
                    eduForm.reset();
                },
            });
        }
    };

    // Delete Confirmation Modal State
    const [itemToDelete, setItemToDelete] = useState<{
        type: 'exp' | 'edu';
        id: number;
        title: string;
    } | null>(null);

    const confirmDelete = () => {
        if (!itemToDelete) return;

        const url =
            itemToDelete.type === 'exp' ? route('pengalaman-kerja.destroy', itemToDelete.id) : route('riwayat-pendidikan.destroy', itemToDelete.id);

        router.delete(url, {
            preserveScroll: true,
            onSuccess: () => setItemToDelete(null),
        });
    };

    const totalMonths = profile.total_bulan_pengalaman;
    const tingkatLabel = profile.tingkat_pengalaman ?? 'Belum Ditetapkan';
    const nextTier = daftar_tingkat.find((tier) => tier.rentang_bulan_min > totalMonths) ?? null;
    const progressPercent =
        nextTier && nextTier.rentang_bulan_min > 0 ? Math.min(100, Math.round((totalMonths / nextTier.rentang_bulan_min) * 100)) : 100;

    return (
        <JobMateProyekShell activeNav="profil">
            <Head title="Pendidikan & Pengalaman Kerja - JobMate" />

            <div className="freelancer-arctic-content jm-home jm-page flex-1">
                <ProfilSubnav active="pendidikan-pengalaman" userId={profile.user_id} isTerverifikasi={Boolean(profile.is_terverifikasi)} />

                {/* Header Summary Banner */}
                <section className="mb-6 flex flex-col justify-between gap-6 rounded-2xl border border-[var(--fp-line)] bg-[var(--fp-panel)] p-6 sm:p-8 lg:flex-row lg:items-center">
                    <div className="flex flex-col gap-1.5">
                        <span className="inline-flex w-fit items-center rounded-full bg-[var(--fp-tint)] px-3 py-1 text-[11px] font-semibold text-[var(--fp-link)]">
                            Rekam Jejak &amp; Kualifikasi
                        </span>
                        <h1 className="text-2xl font-extrabold tracking-tight text-[var(--fp-text)]">Riwayat Pendidikan &amp; Pengalaman Kerja</h1>
                        <p className="max-w-2xl text-sm text-[var(--fp-muted)]">
                            Total durasi pengalaman kerja dihitung otomatis menggunakan penggabungan periode agar periode yang tumpang tindih tidak
                            terhitung ganda.
                        </p>
                    </div>

                    <div className="flex flex-col gap-2 rounded-2xl border border-[var(--fp-line)] bg-[var(--fp-panel)] p-4 sm:min-w-[290px]">
                        <div className="flex items-center justify-between gap-4">
                            <span className="text-xs font-semibold text-[var(--fp-muted)]">Total Durasi Tercatat</span>
                            <span className="rounded-full bg-[var(--fp-panel)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--fp-text)]">
                                {tingkatLabel}
                            </span>
                        </div>
                        <p className="text-xl font-extrabold text-[var(--fp-text)] tabular-nums">{formatBulanPengalaman(totalMonths)}</p>
                        {nextTier ? (
                            <>
                                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--fp-line)]">
                                    <div
                                        className="h-full rounded-full bg-[var(--fp-brand)] transition-all duration-300"
                                        style={{ width: `${progressPercent}%` }}
                                    />
                                </div>
                                <p className="text-[11px] text-[var(--fp-muted)]">
                                    {Math.max(0, nextTier.rentang_bulan_min - totalMonths)} bulan lagi menuju tingkat {nextTier.nama}
                                </p>
                            </>
                        ) : (
                            <p className="text-[11px] text-[var(--fp-muted)]">
                                {daftar_tingkat.length > 0
                                    ? 'Sudah memenuhi ambang tingkat tertinggi.'
                                    : 'Data ambang tingkat dibaca dari master admin.'}
                            </p>
                        )}
                    </div>
                </section>

                {/* Tab Switcher + Action Bar */}
                <div className="overflow-hidden rounded-2xl border border-[var(--fp-line)] bg-[var(--fp-panel)]">
                    <div className="flex flex-col justify-between gap-3 border-b border-[var(--fp-line)] px-6 py-4 sm:flex-row sm:items-center">
                        <div className="flex flex-wrap items-center gap-2">
                            <button
                                type="button"
                                onClick={() => setActiveTab('exp')}
                                className={`inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full px-4 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--fp-focus)] ${
                                    activeTab === 'exp'
                                        ? 'bg-[var(--fp-brand)] text-white'
                                        : 'bg-[var(--fp-panel)] text-[var(--fp-muted)] hover:text-[var(--fp-text)]'
                                }`}
                            >
                                <span>Pengalaman Kerja</span>
                                <span className="rounded-full bg-[var(--fp-panel)]/15 px-2 py-0.5 text-[11px] tabular-nums">{pengalaman.length}</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => setActiveTab('edu')}
                                className={`inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full px-4 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--fp-focus)] ${
                                    activeTab === 'edu'
                                        ? 'bg-[var(--fp-brand)] text-white'
                                        : 'bg-[var(--fp-panel)] text-[var(--fp-muted)] hover:text-[var(--fp-text)]'
                                }`}
                            >
                                <span>Pendidikan &amp; Pelatihan</span>
                                <span className="rounded-full bg-[var(--fp-panel)]/15 px-2 py-0.5 text-[11px] tabular-nums">{pendidikan.length}</span>
                            </button>
                        </div>

                        {activeTab === 'exp' ? (
                            <Button
                                type="button"
                                onClick={openAddExpModal}
                                className="min-h-[44px] cursor-pointer rounded-full bg-[var(--fp-brand)] px-5 text-xs font-semibold text-white hover:bg-[var(--fp-brand-hover)]"
                            >
                                <span className="material-symbols-outlined mr-1.5 text-[16px]">add</span>
                                Tambah Pengalaman Kerja
                            </Button>
                        ) : (
                            <Button
                                type="button"
                                onClick={openAddEduModal}
                                className="min-h-[44px] cursor-pointer rounded-full bg-[var(--fp-brand)] px-5 text-xs font-semibold text-white hover:bg-[var(--fp-brand-hover)]"
                            >
                                <span className="material-symbols-outlined mr-1.5 text-[16px]">add</span>
                                Tambah Riwayat Pendidikan
                            </Button>
                        )}
                    </div>

                    <div className="p-6">
                        {activeTab === 'exp' ? (
                            pengalaman.length === 0 ? (
                                <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-[var(--fp-line)] bg-[var(--fp-base)] p-10 text-center">
                                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--fp-tint)] text-[var(--fp-link)]">
                                        <span className="material-symbols-outlined text-2xl">work_history</span>
                                    </div>
                                    <h2 className="text-base font-bold text-[var(--fp-text)]">Belum ada riwayat pengalaman kerja</h2>
                                    <p className="max-w-md text-xs leading-relaxed text-[var(--fp-muted)]">
                                        Tambahkan pengalaman magang, proyek lepas, atau pekerjaan penuh waktu untuk menghitung total pengalaman dan
                                        meningkatkan kredibilitas profil Anda.
                                    </p>
                                    <Button
                                        type="button"
                                        onClick={openAddExpModal}
                                        className="mt-1 min-h-[44px] cursor-pointer rounded-full bg-[var(--fp-brand)] px-5 text-xs font-semibold text-white hover:bg-[var(--fp-brand-hover)]"
                                    >
                                        Tambah Pengalaman Pertama
                                    </Button>
                                </div>
                            ) : (
                                <div className="flex flex-col gap-3">
                                    {pengalaman.map((item) => (
                                        <article
                                            key={item.id}
                                            className="flex flex-col justify-between gap-4 rounded-2xl border border-[var(--fp-line)] bg-[var(--fp-base)] p-5 sm:flex-row sm:items-center"
                                        >
                                            <div className="flex flex-col gap-1">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <h2 className="text-base font-bold text-[var(--fp-text)]">{item.posisi}</h2>
                                                    {!item.tanggal_selesai && (
                                                        <span className="bg-ws-ok-soft text-ws-ok rounded-full px-2.5 py-0.5 text-[11px] font-semibold">
                                                            Aktif Saat Ini
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="text-sm font-medium text-[var(--fp-text)]">{item.instansi}</p>
                                                <p className="text-xs text-[var(--fp-muted)]">
                                                    {formatPeriode(item.tanggal_mulai, item.tanggal_selesai)}
                                                </p>
                                            </div>

                                            <div className="flex shrink-0 items-center gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => openEditExpModal(item)}
                                                    aria-label={`Sunting pengalaman ${item.posisi}`}
                                                    className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-full border border-[var(--fp-line)] bg-[var(--fp-panel)] px-3 text-xs font-semibold text-[var(--fp-text)] transition-colors hover:border-[var(--fp-outline)] hover:text-[var(--fp-link)]"
                                                >
                                                    <span className="material-symbols-outlined text-[16px]">edit</span>
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setItemToDelete({
                                                            type: 'exp',
                                                            id: item.id,
                                                            title: `${item.posisi} di ${item.instansi}`,
                                                        })
                                                    }
                                                    aria-label={`Hapus pengalaman ${item.posisi}`}
                                                    className="hover:border-ws-danger/30 hover:bg-ws-danger-soft hover:text-ws-danger inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-full border border-[var(--fp-line)] bg-[var(--fp-panel)] px-3 text-xs font-semibold text-[var(--fp-muted)] transition-colors"
                                                >
                                                    <span className="material-symbols-outlined text-[16px]">delete</span>
                                                </button>
                                            </div>
                                        </article>
                                    ))}
                                </div>
                            )
                        ) : pendidikan.length === 0 ? (
                            <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-[var(--fp-line)] bg-[var(--fp-base)] p-10 text-center">
                                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--fp-tint)] text-[var(--fp-link)]">
                                    <span className="material-symbols-outlined text-2xl">school</span>
                                </div>
                                <h2 className="text-base font-bold text-[var(--fp-text)]">Belum ada riwayat pendidikan</h2>
                                <p className="max-w-md text-xs leading-relaxed text-[var(--fp-muted)]">
                                    Cantumkan latar belakang pendidikan formal atau pelatihan/bootcamp untuk memperkuat kepercayaan Klien.
                                </p>
                                <Button
                                    type="button"
                                    onClick={openAddEduModal}
                                    className="mt-1 min-h-[44px] cursor-pointer rounded-full bg-[var(--fp-brand)] px-5 text-xs font-semibold text-white hover:bg-[var(--fp-brand-hover)]"
                                >
                                    Tambah Pendidikan Pertama
                                </Button>
                            </div>
                        ) : (
                            <div className="flex flex-col gap-3">
                                {pendidikan.map((item) => (
                                    <article
                                        key={item.id}
                                        className="flex flex-col justify-between gap-4 rounded-2xl border border-[var(--fp-line)] bg-[var(--fp-base)] p-5 sm:flex-row sm:items-center"
                                    >
                                        <div className="flex flex-col gap-1">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <h2 className="text-base font-bold text-[var(--fp-text)]">{item.institusi}</h2>
                                                <span className="rounded-full bg-[var(--fp-tint)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--fp-link)]">
                                                    {item.jenis}
                                                </span>
                                            </div>
                                            <p className="text-sm font-medium text-[var(--fp-text)]">{item.jurusan}</p>
                                            <p className="text-xs text-[var(--fp-muted)]">Tahun Lulus {item.tahun_lulus}</p>
                                        </div>

                                        <div className="flex shrink-0 items-center gap-2">
                                            <button
                                                type="button"
                                                onClick={() => openEditEduModal(item)}
                                                aria-label={`Sunting pendidikan ${item.institusi}`}
                                                className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-full border border-[var(--fp-line)] bg-[var(--fp-panel)] px-3 text-xs font-semibold text-[var(--fp-text)] transition-colors hover:border-[var(--fp-outline)] hover:text-[var(--fp-link)]"
                                            >
                                                <span className="material-symbols-outlined text-[16px]">edit</span>
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setItemToDelete({
                                                        type: 'edu',
                                                        id: item.id,
                                                        title: `${item.jurusan} di ${item.institusi}`,
                                                    })
                                                }
                                                aria-label={`Hapus pendidikan ${item.institusi}`}
                                                className="hover:border-ws-danger/30 hover:bg-ws-danger-soft hover:text-ws-danger inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-full border border-[var(--fp-line)] bg-[var(--fp-panel)] px-3 text-xs font-semibold text-[var(--fp-muted)] transition-colors"
                                            >
                                                <span className="material-symbols-outlined text-[16px]">delete</span>
                                            </button>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Modal Pengalaman Kerja */}
            <Dialog open={showExpModal} onOpenChange={setShowExpModal}>
                <DialogContent className="freelancer-arctic-dialog rounded-2xl sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle className="text-base font-bold text-[var(--fp-text)]">
                            {editingExp ? 'Sunting Pengalaman Kerja' : 'Tambah Pengalaman Kerja'}
                        </DialogTitle>
                        <DialogDescription className="text-xs text-[var(--fp-muted)]">
                            Durasi pengalaman dihitung otomatis menggunakan penggabungan periode aktif.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={submitExpForm} className="flex flex-col gap-3.5">
                        <div className="grid gap-1.5">
                            <Label htmlFor="exp-page-posisi" className="text-xs font-semibold">
                                Posisi / Peran
                            </Label>
                            <input
                                id="exp-page-posisi"
                                type="text"
                                required
                                value={expForm.data.posisi}
                                onChange={(e) => expForm.setData('posisi', e.target.value)}
                                placeholder="Contoh: Frontend Developer Intern"
                                className={inputCls}
                            />
                            <InputError message={expForm.errors.posisi} />
                        </div>

                        <div className="grid gap-1.5">
                            <Label htmlFor="exp-page-instansi" className="text-xs font-semibold">
                                Nama Instansi / Perusahaan
                            </Label>
                            <input
                                id="exp-page-instansi"
                                type="text"
                                required
                                value={expForm.data.instansi}
                                onChange={(e) => expForm.setData('instansi', e.target.value)}
                                placeholder="Contoh: PT Kreasi Digital Nusantara"
                                className={inputCls}
                            />
                            <InputError message={expForm.errors.instansi} />
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div className="grid gap-1.5">
                                <Label htmlFor="exp-page-mulai" className="text-xs font-semibold">
                                    Tanggal Mulai
                                </Label>
                                <input
                                    id="exp-page-mulai"
                                    type="date"
                                    required
                                    value={expForm.data.tanggal_mulai}
                                    onChange={(e) => expForm.setData('tanggal_mulai', e.target.value)}
                                    className={inputCls}
                                />
                                <InputError message={expForm.errors.tanggal_mulai} />
                            </div>
                            <div className="grid gap-1.5">
                                <Label htmlFor="exp-page-selesai" className="text-xs font-semibold">
                                    Tanggal Selesai
                                </Label>
                                <input
                                    id="exp-page-selesai"
                                    type="date"
                                    disabled={isCurrentlyWorking}
                                    value={isCurrentlyWorking ? '' : expForm.data.tanggal_selesai}
                                    onChange={(e) => expForm.setData('tanggal_selesai', e.target.value)}
                                    className={`${inputCls} ${isCurrentlyWorking ? 'cursor-not-allowed bg-[var(--fp-panel)] opacity-60' : ''}`}
                                />
                                <InputError message={expForm.errors.tanggal_selesai} />
                            </div>
                        </div>

                        <label className="flex min-h-[44px] cursor-pointer items-center gap-2 text-xs text-[var(--fp-text)] select-none">
                            <input
                                type="checkbox"
                                checked={isCurrentlyWorking}
                                onChange={(e) => {
                                    setIsCurrentlyWorking(e.target.checked);
                                    if (e.target.checked) expForm.setData('tanggal_selesai', '');
                                }}
                                className="h-4 w-4 rounded-sm accent-[var(--fp-brand)]"
                            />
                            <span>Saya masih aktif bekerja di posisi ini hingga sekarang</span>
                        </label>

                        <DialogFooter className="gap-2 pt-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setShowExpModal(false)}
                                className="min-h-[44px] rounded-full text-xs"
                            >
                                Batal
                            </Button>
                            <Button
                                type="submit"
                                disabled={expForm.processing}
                                className="min-h-[44px] rounded-full bg-[var(--fp-brand)] px-5 text-xs text-white hover:bg-[var(--fp-brand-hover)]"
                            >
                                {expForm.processing ? 'Menyimpan...' : 'Simpan Pengalaman'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Modal Riwayat Pendidikan */}
            <Dialog open={showEduModal} onOpenChange={setShowEduModal}>
                <DialogContent className="freelancer-arctic-dialog rounded-2xl sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle className="text-base font-bold text-[var(--fp-text)]">
                            {editingEdu ? 'Sunting Riwayat Pendidikan' : 'Tambah Riwayat Pendidikan'}
                        </DialogTitle>
                        <DialogDescription className="text-xs text-[var(--fp-muted)]">
                            Lengkapi institusi, jurusan, jenis pendidikan, dan tahun kelulusan Anda.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={submitEduForm} className="flex flex-col gap-3.5">
                        <div className="grid gap-1.5">
                            <Label htmlFor="edu-page-institusi" className="text-xs font-semibold">
                                Nama Institusi / Universitas
                            </Label>
                            <input
                                id="edu-page-institusi"
                                type="text"
                                required
                                value={eduForm.data.institusi}
                                onChange={(e) => eduForm.setData('institusi', e.target.value)}
                                placeholder="Contoh: Telkom University"
                                className={inputCls}
                            />
                            <InputError message={eduForm.errors.institusi} />
                        </div>

                        <div className="grid gap-1.5">
                            <Label htmlFor="edu-page-jurusan" className="text-xs font-semibold">
                                Jurusan / Program Studi
                            </Label>
                            <input
                                id="edu-page-jurusan"
                                type="text"
                                required
                                value={eduForm.data.jurusan}
                                onChange={(e) => eduForm.setData('jurusan', e.target.value)}
                                placeholder="Contoh: S1 Sistem Informasi"
                                className={inputCls}
                            />
                            <InputError message={eduForm.errors.jurusan} />
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div className="grid gap-1.5">
                                <Label htmlFor="edu-page-jenis" className="text-xs font-semibold">
                                    Jenjang / Jenis
                                </Label>
                                <select
                                    id="edu-page-jenis"
                                    value={eduForm.data.jenis}
                                    onChange={(e) => eduForm.setData('jenis', e.target.value)}
                                    className={inputCls}
                                >
                                    <option value="S1">S1</option>
                                    <option value="D4">D4</option>
                                    <option value="D3">D3</option>
                                    <option value="S2">S2</option>
                                    <option value="SMA/SMK">SMA/SMK</option>
                                    <option value="Formal">Akademik Formal</option>
                                    <option value="Non-Formal">Bootcamp &amp; Sertifikasi</option>
                                    <option value="Pelatihan">Pelatihan / Kursus</option>
                                </select>
                                <InputError message={eduForm.errors.jenis} />
                            </div>
                            <div className="grid gap-1.5">
                                <Label htmlFor="edu-page-tahun" className="text-xs font-semibold">
                                    Tahun Kelulusan
                                </Label>
                                <input
                                    id="edu-page-tahun"
                                    type="number"
                                    required
                                    min={1950}
                                    max={new Date().getFullYear() + 10}
                                    value={eduForm.data.tahun_lulus}
                                    onChange={(e) => eduForm.setData('tahun_lulus', e.target.value)}
                                    className={inputCls}
                                />
                                <InputError message={eduForm.errors.tahun_lulus} />
                            </div>
                        </div>

                        <DialogFooter className="gap-2 pt-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setShowEduModal(false)}
                                className="min-h-[44px] rounded-full text-xs"
                            >
                                Batal
                            </Button>
                            <Button
                                type="submit"
                                disabled={eduForm.processing}
                                className="min-h-[44px] rounded-full bg-[var(--fp-brand)] px-5 text-xs text-white hover:bg-[var(--fp-brand-hover)]"
                            >
                                {eduForm.processing ? 'Menyimpan...' : 'Simpan Pendidikan'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Modal Konfirmasi Hapus */}
            <Dialog open={Boolean(itemToDelete)} onOpenChange={(open) => !open && setItemToDelete(null)}>
                <DialogContent className="freelancer-arctic-dialog rounded-2xl sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="text-base font-bold text-[var(--fp-text)]">
                            Hapus Riwayat {itemToDelete?.type === 'exp' ? 'Pengalaman' : 'Pendidikan'}?
                        </DialogTitle>
                        <DialogDescription className="text-xs leading-relaxed text-[var(--fp-muted)]">
                            Apakah Anda yakin ingin menghapus <strong>{itemToDelete?.title}</strong>? Total durasi pengalaman Anda akan dihitung ulang
                            secara otomatis.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-2 pt-2">
                        <Button type="button" variant="outline" onClick={() => setItemToDelete(null)} className="min-h-[44px] rounded-full text-xs">
                            Batal
                        </Button>
                        <Button
                            type="button"
                            onClick={confirmDelete}
                            className="min-h-[44px] rounded-full bg-rose-600 px-5 text-xs text-white hover:bg-rose-700"
                        >
                            Ya, Hapus
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </JobMateProyekShell>
    );
}
