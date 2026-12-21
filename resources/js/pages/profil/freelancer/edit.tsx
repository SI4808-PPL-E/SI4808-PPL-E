import DynamicIslandNav from '@/components/dynamic-island-nav';
import InputError from '@/components/input-error';
import ProfilSubnav from '@/components/profil/profil-subnav';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { Wallet } from 'lucide-react';
import { FormEventHandler, useEffect, useRef, useState } from 'react';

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
    pendidikan: RiwayatPendidikanItem[];
    pengalaman: PengalamanKerjaItem[];
    portofolio: PortofolioItem[];
}

const inputCls =
    'w-full h-10 rounded-xl border border-[var(--fp-line)] bg-[var(--fp-panel)] px-3.5 text-sm text-[var(--fp-text)] placeholder:text-[var(--fp-muted)] focus:border-[var(--fp-outline)] focus:outline-none focus:ring-2 focus:ring-[var(--fp-brand)]/15';

function formatBulanPengalaman(totalBulan: number): string {
    if (totalBulan <= 0) return 'Baru memulai';
    const tahun = Math.floor(totalBulan / 12);
    const bulan = totalBulan % 12;
    if (tahun > 0 && bulan > 0) return `${tahun} thn ${bulan} bln`;
    if (tahun > 0) return `${tahun} tahun`;
    return `${bulan} bulan`;
}

function formatPeriode(mulai: string, selesai: string | null): string {
    const fmt = (val: string) => {
        const d = new Date(val);
        if (Number.isNaN(d.getTime())) return val;
        return new Intl.DateTimeFormat('id-ID', { month: 'short', year: 'numeric' }).format(d);
    };
    return `${fmt(mulai)} - ${selesai ? fmt(selesai) : 'Sekarang'}`;
}

export default function EditFreelancerProfile({ profile, pendidikan = [], pengalaman = [], portofolio = [] }: Props) {
    const { flash } = usePage().props as {
        flash?: {
            success?: string | null;
            error?: string | null;
        };
    };

    const [toastMessage, setToastMessage] = useState<string | null>(null);
    const [editingBio, setEditingBio] = useState<boolean>(!profile.bio);
    const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
    const [showDeletePhotoConfirm, setShowDeletePhotoConfirm] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Modals for Pendidikan, Pengalaman, Portofolio (Full In-Place CRUD)
    const [eduModalOpen, setEduModalOpen] = useState(false);
    const [editingEdu, setEditingEdu] = useState<RiwayatPendidikanItem | null>(null);

    const [expModalOpen, setExpModalOpen] = useState(false);
    const [editingExp, setEditingExp] = useState<PengalamanKerjaItem | null>(null);
    const [expMasihAktif, setExpMasihAktif] = useState(false);

    const [portModalOpen, setPortModalOpen] = useState(false);
    const [editingPort, setEditingPort] = useState<PortofolioItem | null>(null);

    const [deleteTarget, setDeleteTarget] = useState<{
        kind: 'edu' | 'exp' | 'port';
        id: number;
        label: string;
    } | null>(null);

    useEffect(() => {
        if (flash?.success) {
            setToastMessage(flash.success);
            const t = window.setTimeout(() => setToastMessage(null), 3200);
            return () => window.clearTimeout(t);
        }
    }, [flash?.success]);

    // 1. Bio & Photo Form
    const bioForm = useForm({
        bio: profile.bio ?? '',
        foto: null as File | null,
        _method: 'put',
    });

    // 2. Pendidikan Form
    const eduForm = useForm({
        institusi: '',
        jurusan: '',
        jenis: 'S1',
        tahun_lulus: String(new Date().getFullYear()),
    });

    // 3. Pengalaman Kerja Form
    const expForm = useForm({
        posisi: '',
        instansi: '',
        tanggal_mulai: '',
        tanggal_selesai: '',
    });

    // 4. Portofolio Form
    const portForm = useForm({
        judul: '',
        deskripsi: '',
        tautan: '',
        berkas: null as File | null,
        remove_berkas: false as boolean,
        _method: 'post',
    });

    const isTerverifikasi = Boolean(profile.is_terverifikasi);
    const isMenunggu = profile.status_verifikasi.toLowerCase().includes('menunggu') || profile.status_verifikasi.toLowerCase().includes('proses');

    const tingkatLabel = profile.tingkat_pengalaman ?? 'Belum Ditetapkan';

    const checklistItems = [
        { label: 'Bio / deskripsi diri', done: Boolean(profile.bio && profile.bio.trim().length > 0), action: () => setEditingBio(true) },
        { label: 'Foto profil profesional', done: Boolean(profile.foto_path), action: () => fileInputRef.current?.click() },
        { label: 'Riwayat pendidikan', done: pendidikan.length > 0, action: () => openCreateEdu() },
        { label: 'Pengalaman kerja', done: pengalaman.length > 0, action: () => openCreateExp() },
        { label: 'Karya portofolio', done: portofolio.length > 0, action: () => openCreatePort() },
    ];
    const kelengkapan = checklistItems.filter((item) => item.done).length * 20;

    const userInitial = profile.name.trim().charAt(0).toUpperCase() || 'F';

    // Bio & Photo handlers
    const handlePhotoChange = (file: File | null) => {
        if (!file) {
            setPhotoPreviewUrl(null);
            bioForm.setData('foto', null);
            return;
        }
        bioForm.setData('foto', file);
        const reader = new FileReader();
        reader.onload = () => {
            setPhotoPreviewUrl(typeof reader.result === 'string' ? reader.result : null);
        };
        reader.readAsDataURL(file);
    };

    const submitProfile: FormEventHandler = (e) => {
        e.preventDefault();
        bioForm.post(route('freelancer-profile.update'), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                setPhotoPreviewUrl(null);
                bioForm.setData('foto', null);
                setEditingBio(false);
            },
        });
    };

    const handleDeletePhoto = () => {
        router.delete(route('freelancer-profile.photo.destroy'), {
            preserveScroll: true,
            onSuccess: () => {
                setShowDeletePhotoConfirm(false);
                setPhotoPreviewUrl(null);
                bioForm.setData('foto', null);
            },
        });
    };

    // Pendidikan handlers
    const openCreateEdu = () => {
        setEditingEdu(null);
        eduForm.clearErrors();
        eduForm.setData({
            institusi: '',
            jurusan: '',
            jenis: 'S1',
            tahun_lulus: String(new Date().getFullYear()),
        });
        setEduModalOpen(true);
    };

    const openEditEdu = (item: RiwayatPendidikanItem) => {
        setEditingEdu(item);
        eduForm.clearErrors();
        eduForm.setData({
            institusi: item.institusi,
            jurusan: item.jurusan,
            jenis: item.jenis,
            tahun_lulus: String(item.tahun_lulus),
        });
        setEduModalOpen(true);
    };

    const submitEdu: FormEventHandler = (e) => {
        e.preventDefault();
        if (editingEdu) {
            eduForm.put(route('riwayat-pendidikan.update', editingEdu.id), {
                preserveScroll: true,
                onSuccess: () => setEduModalOpen(false),
            });
        } else {
            eduForm.post(route('riwayat-pendidikan.store'), {
                preserveScroll: true,
                onSuccess: () => setEduModalOpen(false),
            });
        }
    };

    const deleteEdu = (item: RiwayatPendidikanItem) => {
        setDeleteTarget({
            kind: 'edu',
            id: item.id,
            label: `riwayat pendidikan di ${item.institusi}`,
        });
    };

    // Pengalaman Kerja handlers
    const openCreateExp = () => {
        setEditingExp(null);
        setExpMasihAktif(false);
        expForm.clearErrors();
        expForm.setData({
            posisi: '',
            instansi: '',
            tanggal_mulai: '',
            tanggal_selesai: '',
        });
        setExpModalOpen(true);
    };

    const openEditExp = (item: PengalamanKerjaItem) => {
        setEditingExp(item);
        setExpMasihAktif(!item.tanggal_selesai);
        expForm.clearErrors();
        expForm.setData({
            posisi: item.posisi,
            instansi: item.instansi,
            tanggal_mulai: item.tanggal_mulai?.slice(0, 10) ?? '',
            tanggal_selesai: item.tanggal_selesai?.slice(0, 10) ?? '',
        });
        setExpModalOpen(true);
    };

    const submitExp: FormEventHandler = (e) => {
        e.preventDefault();
        expForm.transform((data) => ({
            ...data,
            tanggal_selesai: expMasihAktif ? '' : data.tanggal_selesai,
        }));
        if (editingExp) {
            expForm.put(route('pengalaman-kerja.update', editingExp.id), {
                preserveScroll: true,
                onSuccess: () => setExpModalOpen(false),
            });
        } else {
            expForm.post(route('pengalaman-kerja.store'), {
                preserveScroll: true,
                onSuccess: () => setExpModalOpen(false),
            });
        }
    };

    const deleteExp = (item: PengalamanKerjaItem) => {
        setDeleteTarget({
            kind: 'exp',
            id: item.id,
            label: `pengalaman kerja sebagai ${item.posisi}`,
        });
    };

    // Portofolio handlers
    const openCreatePort = () => {
        setEditingPort(null);
        portForm.clearErrors();
        portForm.setData({
            judul: '',
            deskripsi: '',
            tautan: '',
            berkas: null,
            remove_berkas: false,
            _method: 'post',
        });
        setPortModalOpen(true);
    };

    const openEditPort = (item: PortofolioItem) => {
        setEditingPort(item);
        portForm.clearErrors();
        portForm.setData({
            judul: item.judul,
            deskripsi: item.deskripsi ?? '',
            tautan: item.tautan ?? '',
            berkas: null,
            remove_berkas: false,
            _method: 'put',
        });
        setPortModalOpen(true);
    };

    const submitPort: FormEventHandler = (e) => {
        e.preventDefault();
        if (editingPort) {
            portForm.post(route('portofolio.update', editingPort.id), {
                forceFormData: true,
                preserveScroll: true,
                onSuccess: () => setPortModalOpen(false),
            });
        } else {
            portForm.post(route('portofolio.store'), {
                forceFormData: true,
                preserveScroll: true,
                onSuccess: () => setPortModalOpen(false),
            });
        }
    };

    const deletePort = (item: PortofolioItem) => {
        setDeleteTarget({
            kind: 'port',
            id: item.id,
            label: `portofolio "${item.judul}"`,
        });
    };

    const confirmDeleteItem = () => {
        if (!deleteTarget) return;
        const url =
            deleteTarget.kind === 'edu'
                ? route('riwayat-pendidikan.destroy', deleteTarget.id)
                : deleteTarget.kind === 'exp'
                  ? route('pengalaman-kerja.destroy', deleteTarget.id)
                  : route('portofolio.destroy', deleteTarget.id);
        router.delete(url, {
            preserveScroll: true,
            onSuccess: () => setDeleteTarget(null),
        });
    };

    const currentPhotoSrc = photoPreviewUrl ?? (profile.foto_path ? '/profil/freelancer/foto/saya' : null);

    return (
        <div className="freelancer-arctic min-h-screen font-sans text-[var(--fp-text)] antialiased">
            <Head title={`Profil ${profile.name} - JobMate`} />

            <DynamicIslandNav
                activeSection="profil"
                userName={profile.name}
                userEmail={profile.email}
                tingkatPengalaman={tingkatLabel}
                statusVerifikasi={profile.status_verifikasi}
                isTerverifikasi={isTerverifikasi}
                hasFoto={Boolean(profile.foto_path)}
            />

            <main className="mx-auto max-w-[1280px] px-5 pt-10 pb-16 sm:px-8 sm:pt-12 lg:pr-12 lg:pl-16">
                <ProfilSubnav active="edit" userId={profile.user_id} isTerverifikasi={isTerverifikasi} />
                <div className="overflow-hidden rounded-2xl border border-[var(--fp-line)] bg-[var(--fp-panel)]">
                    {/* Upwork-Style Profile Header Strip */}
                    <header className="flex flex-col justify-between gap-6 border-b border-[var(--fp-line)] p-6 sm:p-8 md:flex-row md:flex-wrap md:items-center">
                        <div className="flex items-center gap-5">
                            <div className="relative shrink-0">
                                {currentPhotoSrc ? (
                                    <img
                                        src={currentPhotoSrc}
                                        alt={`Foto profil ${profile.name}`}
                                        className="h-20 w-20 rounded-full border border-[var(--fp-line)] object-cover"
                                    />
                                ) : (
                                    <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[var(--fp-brand)] text-2xl font-bold text-white">
                                        {userInitial}
                                    </div>
                                )}

                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/jpeg,image/png"
                                    className="hidden"
                                    onChange={(e) => handlePhotoChange(e.target.files?.[0] ?? null)}
                                />

                                <button
                                    type="button"
                                    onClick={() => fileInputRef.current?.click()}
                                    aria-label="Unggah foto profil"
                                    title="Ganti foto profil"
                                    className="absolute -right-0.5 -bottom-0.5 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[var(--fp-line)] bg-[var(--fp-panel)] text-[var(--fp-text)] shadow-xs transition-colors hover:border-[var(--fp-outline)] hover:text-[var(--fp-link)]"
                                >
                                    <span className="material-symbols-outlined text-[16px]">edit</span>
                                </button>
                            </div>

                            <div className="flex min-w-0 flex-col gap-1">
                                <div className="flex flex-wrap items-center gap-2.5">
                                    <h1 className="text-2xl font-bold tracking-tight text-[var(--fp-text)] sm:text-[26px]">{profile.name}</h1>
                                    {isTerverifikasi ? (
                                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                                            <span className="material-symbols-outlined text-[14px]">verified</span>
                                            Terverifikasi
                                        </span>
                                    ) : (
                                        <Link
                                            href="/verifikasi"
                                            className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--fp-link)] underline underline-offset-4 hover:text-[var(--fp-link)]"
                                        >
                                            <span className="material-symbols-outlined text-[15px]">verified_user</span>
                                            <span>{isMenunggu ? 'Menunggu verifikasi' : 'Verifikasi identitas'}</span>
                                        </Link>
                                    )}
                                </div>

                                <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[var(--fp-muted)] sm:text-sm">
                                    <span>Freelancer · Tingkat {tingkatLabel}</span>
                                    <span>·</span>
                                    <span>{profile.email}</span>
                                </p>

                                <div className="mt-1 flex flex-wrap items-center gap-3">
                                    {photoPreviewUrl && (
                                        <form onSubmit={submitProfile} className="inline-flex items-center gap-2">
                                            <button
                                                type="submit"
                                                disabled={bioForm.processing}
                                                className="cursor-pointer rounded-full bg-[var(--fp-brand)] px-3.5 py-1 text-xs font-semibold text-white hover:bg-[var(--fp-brand-hover)] disabled:opacity-50"
                                            >
                                                {bioForm.processing ? 'Menyimpan...' : 'Simpan Foto'}
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handlePhotoChange(null)}
                                                className="cursor-pointer text-xs text-[var(--fp-muted)] hover:text-[var(--fp-text)]"
                                            >
                                                Batal
                                            </button>
                                        </form>
                                    )}
                                    {profile.foto_path && !photoPreviewUrl && (
                                        <button
                                            type="button"
                                            onClick={() => setShowDeletePhotoConfirm(true)}
                                            className="cursor-pointer text-xs font-medium text-[var(--fp-muted)] hover:text-[#B91C1C]"
                                        >
                                            Hapus foto
                                        </button>
                                    )}
                                </div>
                                <InputError message={bioForm.errors.foto} />
                            </div>
                        </div>

                        <div className="flex shrink-0 flex-wrap items-center gap-2.5">
                            <Link
                                href="/profil/freelancer/keahlian-cv"
                                className="inline-flex min-h-11 items-center rounded-full border border-[var(--fp-outline)] px-4 py-2 text-xs font-semibold text-[var(--fp-link)] transition-colors hover:bg-[var(--fp-tint)]"
                            >
                                Atur Skill &amp; CV
                            </Link>
                            <Link
                                href={`/profil/freelancer/${profile.user_id}`}
                                className="rounded-full border border-[var(--fp-text)] px-4 py-2 text-xs font-semibold text-[var(--fp-text)] transition-colors hover:bg-[var(--fp-panel)]"
                            >
                                Lihat Profil Publik
                            </Link>
                            <Link
                                href="/dompet"
                                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--fp-outline)] px-4 py-2 text-xs font-semibold text-[var(--fp-link)] transition-colors hover:bg-[var(--fp-tint)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--fp-link)]"
                            >
                                <Wallet size={16} aria-hidden="true" />
                                Dompet
                            </Link>
                            <Link
                                href="/settings/profile"
                                className="rounded-full bg-[var(--fp-brand)] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[var(--fp-brand-hover)]"
                            >
                                Pengaturan Akun
                            </Link>
                        </div>
                    </header>

                    {/* 2-Column Upwork-Style Profile Body */}
                    <div className="grid grid-cols-1 lg:grid-cols-12">
                        {/* Left Column */}
                        <aside className="flex flex-col gap-6 border-b border-[var(--fp-line)] p-6 sm:p-7 lg:col-span-4 lg:border-r lg:border-b-0">
                            {/* Completeness & Experience */}
                            <section className="flex flex-col gap-3 rounded-2xl bg-[var(--fp-base)] p-5">
                                <div className="flex items-center justify-between text-xs">
                                    <span className="font-bold text-[var(--fp-text)]">Kelengkapan Profil</span>
                                    <span className="font-bold text-[var(--fp-link)] tabular-nums">{kelengkapan}%</span>
                                </div>
                                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--fp-line)]">
                                    <div
                                        className="h-full rounded-full bg-[var(--fp-brand)] transition-all duration-300"
                                        style={{ width: `${kelengkapan}%` }}
                                    />
                                </div>
                                <div className="flex flex-col gap-1.5 border-t border-[var(--fp-line)]/70 pt-2 text-xs">
                                    <div className="flex items-center justify-between">
                                        <span className="text-[var(--fp-muted)]">Total Pengalaman</span>
                                        <span className="font-semibold text-[var(--fp-text)]">
                                            {formatBulanPengalaman(profile.total_bulan_pengalaman)}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-[var(--fp-muted)]">Tingkat</span>
                                        <span className="font-semibold text-[var(--fp-text)]">{tingkatLabel}</span>
                                    </div>
                                </div>
                                <ul className="flex flex-col gap-1.5 border-t border-[var(--fp-line)]/70 pt-2.5">
                                    {checklistItems.map((step) => (
                                        <li key={step.label}>
                                            <button
                                                type="button"
                                                onClick={step.action}
                                                className="flex w-full cursor-pointer items-center justify-between rounded-lg px-2 py-1 text-left text-[11px] transition-colors hover:bg-[var(--fp-panel)]"
                                            >
                                                <span
                                                    className={
                                                        step.done ? 'text-[var(--fp-muted)] line-through' : 'font-medium text-[var(--fp-text)]'
                                                    }
                                                >
                                                    {step.label}
                                                </span>
                                                <span
                                                    className={`material-symbols-outlined text-[15px] ${
                                                        step.done ? 'text-emerald-600' : 'text-[var(--fp-link)]'
                                                    }`}
                                                >
                                                    {step.done ? 'check_circle' : 'add_circle'}
                                                </span>
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            </section>

                            {/* Verifications */}
                            <section className="flex flex-col gap-2">
                                <h2 className="text-sm font-bold text-[var(--fp-text)]">Verifikasi</h2>
                                <div className="flex items-center justify-between gap-2 text-xs">
                                    <span className="text-[var(--fp-muted)]">Identitas:</span>
                                    <span
                                        className={`rounded-full px-2.5 py-0.5 font-semibold ${
                                            isTerverifikasi
                                                ? 'bg-emerald-100 text-emerald-800'
                                                : isMenunggu
                                                  ? 'bg-amber-100 text-amber-800'
                                                  : 'bg-[var(--fp-base)] text-[var(--fp-muted)]'
                                        }`}
                                    >
                                        {profile.status_verifikasi}
                                    </span>
                                </div>
                                <Link
                                    href="/verifikasi"
                                    className="self-start text-xs font-semibold text-[var(--fp-link)] underline underline-offset-4 hover:text-[var(--fp-link)]"
                                >
                                    {isTerverifikasi ? 'Lihat detail verifikasi' : 'Ajukan verifikasi dokumen'}
                                </Link>
                            </section>

                            <div className="h-px bg-[var(--fp-line)]" />

                            {/* Education (Full In-Place CRUD) */}
                            <section className="flex flex-col gap-3">
                                <div className="flex items-center justify-between">
                                    <h2 className="text-sm font-bold text-[var(--fp-text)]">Pendidikan</h2>
                                    <button
                                        type="button"
                                        onClick={openCreateEdu}
                                        aria-label="Tambah riwayat pendidikan"
                                        title="Tambah pendidikan"
                                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[var(--fp-outline)] text-[var(--fp-link)] transition-colors hover:bg-[var(--fp-tint)]"
                                    >
                                        <span className="material-symbols-outlined text-[18px]">add</span>
                                    </button>
                                </div>

                                {pendidikan.length === 0 ? (
                                    <p className="text-xs text-[var(--fp-muted)]">Belum ada riwayat pendidikan. Klik tombol + untuk menambahkan.</p>
                                ) : (
                                    <div className="flex flex-col gap-3.5">
                                        {pendidikan.map((edu) => (
                                            <div key={edu.id} className="flex items-start justify-between gap-2">
                                                <div className="flex min-w-0 flex-col gap-0.5">
                                                    <p className="text-sm font-semibold text-[var(--fp-text)]">{edu.institusi}</p>
                                                    <p className="text-xs text-[var(--fp-muted)]">
                                                        {edu.jenis} · {edu.jurusan}
                                                    </p>
                                                    <p className="text-xs text-[var(--fp-muted)]">Lulus {edu.tahun_lulus}</p>
                                                </div>
                                                <div className="flex shrink-0 items-center gap-1">
                                                    <button
                                                        type="button"
                                                        onClick={() => openEditEdu(edu)}
                                                        aria-label={`Sunting ${edu.institusi}`}
                                                        className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[var(--fp-muted)] hover:bg-[var(--fp-panel)] hover:text-[var(--fp-link)]"
                                                    >
                                                        <span className="material-symbols-outlined text-[15px]">edit</span>
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => deleteEdu(edu)}
                                                        aria-label={`Hapus ${edu.institusi}`}
                                                        className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[var(--fp-muted)] hover:bg-red-50 hover:text-[#B91C1C]"
                                                    >
                                                        <span className="material-symbols-outlined text-[15px]">delete</span>
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </section>
                        </aside>

                        {/* Right Main Column */}
                        <div className="divide-y divide-[var(--fp-line)] lg:col-span-8">
                            {/* Section 1: About / Bio */}
                            <section className="flex flex-col gap-4 p-6 sm:p-8">
                                <div className="flex items-center justify-between gap-3">
                                    <div>
                                        <h2 className="text-lg font-bold text-[var(--fp-text)]">Tentang Saya</h2>
                                        <p className="text-xs text-[var(--fp-muted)]">
                                            Ringkasan keahlian dan pengalaman yang tampil di profil publik Anda.
                                        </p>
                                    </div>

                                    {!editingBio && (
                                        <button
                                            type="button"
                                            onClick={() => setEditingBio(true)}
                                            aria-label="Sunting deskripsi profil"
                                            title="Sunting deskripsi"
                                            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[var(--fp-outline)] text-[var(--fp-link)] transition-colors hover:bg-[var(--fp-tint)]"
                                        >
                                            <span className="material-symbols-outlined text-[18px]">edit</span>
                                        </button>
                                    )}
                                </div>

                                {editingBio ? (
                                    <form onSubmit={submitProfile} className="flex flex-col gap-3">
                                        <textarea
                                            id="bio"
                                            rows={5}
                                            value={bioForm.data.bio}
                                            onChange={(e) => bioForm.setData('bio', e.target.value)}
                                            placeholder="Ceritakan keahlian utama, pengalaman proyek, dan jenis pekerjaan yang Anda kuasai..."
                                            className="w-full rounded-xl border border-[var(--fp-line)] bg-[var(--fp-panel)] p-3.5 text-sm leading-relaxed text-[var(--fp-text)] placeholder:text-[var(--fp-muted)] focus:border-[var(--fp-outline)] focus:ring-2 focus:ring-[var(--fp-brand)]/15 focus:outline-none"
                                        />
                                        <div className="flex items-center justify-between text-xs text-[var(--fp-muted)]">
                                            <span>{bioForm.data.bio.length} / 5000 karakter</span>
                                            <InputError message={bioForm.errors.bio} />
                                        </div>
                                        <div className="flex items-center gap-2.5 pt-1">
                                            <button
                                                type="submit"
                                                disabled={bioForm.processing}
                                                className="cursor-pointer rounded-full bg-[var(--fp-brand)] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[var(--fp-brand-hover)] disabled:opacity-50"
                                            >
                                                {bioForm.processing ? 'Menyimpan...' : 'Simpan Perubahan'}
                                            </button>
                                            {profile.bio && (
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        bioForm.setData('bio', profile.bio ?? '');
                                                        setEditingBio(false);
                                                    }}
                                                    className="cursor-pointer rounded-full border border-[var(--fp-line)] px-4 py-2 text-xs font-semibold text-[var(--fp-muted)] hover:text-[var(--fp-text)]"
                                                >
                                                    Batal
                                                </button>
                                            )}
                                        </div>
                                    </form>
                                ) : (
                                    <p className="text-sm leading-relaxed whitespace-pre-line text-[var(--fp-text)]">{profile.bio}</p>
                                )}
                            </section>

                            {/* Section 2: Portfolio (Full In-Place CRUD) */}
                            <section className="flex flex-col gap-4 p-6 sm:p-8">
                                <div className="flex items-center justify-between gap-3">
                                    <h2 className="text-lg font-bold text-[var(--fp-text)]">
                                        Portofolio{' '}
                                        <span className="text-sm font-normal text-[var(--fp-muted)] tabular-nums">({portofolio.length})</span>
                                    </h2>
                                    <button
                                        type="button"
                                        onClick={openCreatePort}
                                        aria-label="Tambah portofolio"
                                        title="Tambah portofolio"
                                        className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[var(--fp-outline)] text-[var(--fp-link)] transition-colors hover:bg-[var(--fp-tint)]"
                                    >
                                        <span className="material-symbols-outlined text-[18px]">add</span>
                                    </button>
                                </div>

                                {portofolio.length === 0 ? (
                                    <div className="flex flex-col items-center gap-2 rounded-xl bg-[var(--fp-base)] p-6 text-center">
                                        <p className="text-sm font-medium text-[var(--fp-text)]">Belum ada karya portofolio</p>
                                        <p className="max-w-sm text-xs text-[var(--fp-muted)]">
                                            Unggah proyek terbaik Anda agar klien UMKM lebih yakin saat meninjau lamaran.
                                        </p>
                                        <button
                                            type="button"
                                            onClick={openCreatePort}
                                            className="mt-1 cursor-pointer rounded-full bg-[var(--fp-brand)] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[var(--fp-brand-hover)]"
                                        >
                                            Tambah Portofolio
                                        </button>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                        {portofolio.map((item) => (
                                            <article
                                                key={item.id}
                                                className="flex flex-col justify-between gap-3 rounded-xl border border-[var(--fp-line)] bg-[var(--fp-base)] p-4"
                                            >
                                                <div className="flex flex-col gap-2.5">
                                                    {item.is_image && item.file_url && (
                                                        <div className="h-32 w-full overflow-hidden rounded-lg border border-[var(--fp-line)] bg-[var(--fp-panel)]">
                                                            <img src={item.file_url} alt={item.judul} className="h-full w-full object-cover" />
                                                        </div>
                                                    )}
                                                    <div className="flex items-start justify-between gap-2">
                                                        <div className="min-w-0">
                                                            <h3 className="text-sm font-bold text-[var(--fp-text)]">{item.judul}</h3>
                                                            {item.deskripsi && (
                                                                <p className="mt-1 line-clamp-3 text-xs leading-relaxed text-[var(--fp-muted)]">
                                                                    {item.deskripsi}
                                                                </p>
                                                            )}
                                                        </div>
                                                        <div className="flex shrink-0 items-center gap-0.5">
                                                            <button
                                                                type="button"
                                                                onClick={() => openEditPort(item)}
                                                                aria-label={`Sunting ${item.judul}`}
                                                                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[var(--fp-muted)] hover:bg-[var(--fp-panel)] hover:text-[var(--fp-link)]"
                                                            >
                                                                <span className="material-symbols-outlined text-[15px]">edit</span>
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => deletePort(item)}
                                                                aria-label={`Hapus ${item.judul}`}
                                                                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[var(--fp-muted)] hover:bg-red-50 hover:text-[#B91C1C]"
                                                            >
                                                                <span className="material-symbols-outlined text-[15px]">delete</span>
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-3 text-xs font-semibold">
                                                    {item.tautan && (
                                                        <a
                                                            href={item.tautan}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="inline-flex items-center gap-1 text-[var(--fp-link)] underline-offset-4 hover:underline"
                                                        >
                                                            <span>Lihat Tautan</span>
                                                            <span className="material-symbols-outlined text-[14px]">open_in_new</span>
                                                        </a>
                                                    )}
                                                    {item.file_path && (
                                                        <a
                                                            href={`/portofolio/${item.id}/berkas`}
                                                            className="text-[var(--fp-text)] underline underline-offset-4 hover:text-[var(--fp-link)]"
                                                        >
                                                            Unduh Berkas
                                                        </a>
                                                    )}
                                                </div>
                                            </article>
                                        ))}
                                    </div>
                                )}
                            </section>

                            {/* Section 3: Work History / Experience (Full In-Place CRUD) */}
                            <section className="flex flex-col gap-4 p-6 sm:p-8">
                                <div className="flex items-center justify-between gap-3">
                                    <h2 className="text-lg font-bold text-[var(--fp-text)]">
                                        Pengalaman Kerja{' '}
                                        <span className="text-sm font-normal text-[var(--fp-muted)] tabular-nums">({pengalaman.length})</span>
                                    </h2>
                                    <button
                                        type="button"
                                        onClick={openCreateExp}
                                        aria-label="Tambah pengalaman kerja"
                                        title="Tambah pengalaman kerja"
                                        className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[var(--fp-outline)] text-[var(--fp-link)] transition-colors hover:bg-[var(--fp-tint)]"
                                    >
                                        <span className="material-symbols-outlined text-[18px]">add</span>
                                    </button>
                                </div>

                                {pengalaman.length === 0 ? (
                                    <p className="text-sm text-[var(--fp-muted)]">
                                        Belum ada riwayat pengalaman kerja. Klik tombol + untuk menambahkan.
                                    </p>
                                ) : (
                                    <div className="divide-y divide-[var(--fp-line)]">
                                        {pengalaman.map((exp) => (
                                            <div key={exp.id} className="flex items-start justify-between gap-3 py-3.5 first:pt-0 last:pb-0">
                                                <div className="flex min-w-0 flex-col gap-0.5">
                                                    <h3 className="text-sm font-bold text-[var(--fp-text)]">{exp.posisi}</h3>
                                                    <p className="text-xs font-medium text-[var(--fp-muted)]">{exp.instansi}</p>
                                                    <p className="text-xs text-[var(--fp-muted)]">
                                                        {formatPeriode(exp.tanggal_mulai, exp.tanggal_selesai)}
                                                    </p>
                                                </div>
                                                <div className="flex shrink-0 items-center gap-1">
                                                    <button
                                                        type="button"
                                                        onClick={() => openEditExp(exp)}
                                                        aria-label={`Sunting ${exp.posisi}`}
                                                        className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[var(--fp-muted)] hover:bg-[var(--fp-panel)] hover:text-[var(--fp-link)]"
                                                    >
                                                        <span className="material-symbols-outlined text-[15px]">edit</span>
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => deleteExp(exp)}
                                                        aria-label={`Hapus ${exp.posisi}`}
                                                        className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[var(--fp-muted)] hover:bg-red-50 hover:text-[#B91C1C]"
                                                    >
                                                        <span className="material-symbols-outlined text-[15px]">delete</span>
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </section>
                        </div>
                    </div>
                </div>
            </main>

            {/* Modal 1: Tambah / Sunting Pendidikan */}
            <Dialog open={eduModalOpen} onOpenChange={setEduModalOpen}>
                <DialogContent className="freelancer-arctic-dialog rounded-2xl sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="text-base font-bold text-[var(--fp-text)]">
                            {editingEdu ? 'Sunting Pendidikan' : 'Tambah Riwayat Pendidikan'}
                        </DialogTitle>
                        <DialogDescription className="text-xs text-[var(--fp-muted)]">
                            Masukkan latar belakang pendidikan formal atau pelatihan Anda.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={submitEdu} className="flex flex-col gap-3.5">
                        <div className="grid gap-1.5">
                            <Label htmlFor="edu-institusi" className="text-xs font-semibold">
                                Institusi / Universitas
                            </Label>
                            <input
                                id="edu-institusi"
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
                            <Label htmlFor="edu-jurusan" className="text-xs font-semibold">
                                Jurusan / Program Studi
                            </Label>
                            <input
                                id="edu-jurusan"
                                type="text"
                                required
                                value={eduForm.data.jurusan}
                                onChange={(e) => eduForm.setData('jurusan', e.target.value)}
                                placeholder="Contoh: Sistem Informasi"
                                className={inputCls}
                            />
                            <InputError message={eduForm.errors.jurusan} />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div className="grid gap-1.5">
                                <Label htmlFor="edu-jenis" className="text-xs font-semibold">
                                    Jenjang / Jenis
                                </Label>
                                <select
                                    id="edu-jenis"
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
                                <Label htmlFor="edu-tahun" className="text-xs font-semibold">
                                    Tahun Lulus
                                </Label>
                                <input
                                    id="edu-tahun"
                                    type="number"
                                    required
                                    min="1950"
                                    max={new Date().getFullYear() + 10}
                                    value={eduForm.data.tahun_lulus}
                                    onChange={(e) => eduForm.setData('tahun_lulus', e.target.value)}
                                    className={inputCls}
                                />
                                <InputError message={eduForm.errors.tahun_lulus} />
                            </div>
                        </div>
                        <DialogFooter className="gap-2 pt-2">
                            <Button type="button" variant="outline" onClick={() => setEduModalOpen(false)} className="rounded-full text-xs">
                                Batal
                            </Button>
                            <Button
                                type="submit"
                                disabled={eduForm.processing}
                                className="rounded-full bg-[var(--fp-brand)] text-xs text-white hover:bg-[var(--fp-brand-hover)]"
                            >
                                {eduForm.processing ? 'Menyimpan...' : 'Simpan'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Modal 2: Tambah / Sunting Pengalaman Kerja */}
            <Dialog open={expModalOpen} onOpenChange={setExpModalOpen}>
                <DialogContent className="freelancer-arctic-dialog rounded-2xl sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="text-base font-bold text-[var(--fp-text)]">
                            {editingExp ? 'Sunting Pengalaman Kerja' : 'Tambah Pengalaman Kerja'}
                        </DialogTitle>
                        <DialogDescription className="text-xs text-[var(--fp-muted)]">
                            Durasi pengalaman dihitung otomatis untuk klasifikasi tingkat freelancer Anda.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={submitExp} className="flex flex-col gap-3.5">
                        <div className="grid gap-1.5">
                            <Label htmlFor="exp-posisi" className="text-xs font-semibold">
                                Posisi / Peran
                            </Label>
                            <input
                                id="exp-posisi"
                                type="text"
                                required
                                value={expForm.data.posisi}
                                onChange={(e) => expForm.setData('posisi', e.target.value)}
                                placeholder="Contoh: QA Engineer / Frontend Developer"
                                className={inputCls}
                            />
                            <InputError message={expForm.errors.posisi} />
                        </div>
                        <div className="grid gap-1.5">
                            <Label htmlFor="exp-instansi" className="text-xs font-semibold">
                                Instansi / Perusahaan
                            </Label>
                            <input
                                id="exp-instansi"
                                type="text"
                                required
                                value={expForm.data.instansi}
                                onChange={(e) => expForm.setData('instansi', e.target.value)}
                                placeholder="Contoh: PT Kreasi Digital Nusantara"
                                className={inputCls}
                            />
                            <InputError message={expForm.errors.instansi} />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div className="grid gap-1.5">
                                <Label htmlFor="exp-mulai" className="text-xs font-semibold">
                                    Tanggal Mulai
                                </Label>
                                <input
                                    id="exp-mulai"
                                    type="date"
                                    required
                                    value={expForm.data.tanggal_mulai}
                                    onChange={(e) => expForm.setData('tanggal_mulai', e.target.value)}
                                    className={inputCls}
                                />
                                <InputError message={expForm.errors.tanggal_mulai} />
                            </div>
                            <div className="grid gap-1.5">
                                <Label htmlFor="exp-selesai" className="text-xs font-semibold">
                                    Tanggal Selesai (Opsional)
                                </Label>
                                <input
                                    id="exp-selesai"
                                    type="date"
                                    disabled={expMasihAktif}
                                    value={expMasihAktif ? '' : expForm.data.tanggal_selesai}
                                    onChange={(e) => expForm.setData('tanggal_selesai', e.target.value)}
                                    className={`${inputCls} ${expMasihAktif ? 'cursor-not-allowed bg-[var(--fp-panel)] opacity-60' : ''}`}
                                />
                                <InputError message={expForm.errors.tanggal_selesai} />
                            </div>
                        </div>
                        <label className="flex cursor-pointer items-center gap-2 text-xs text-[var(--fp-text)] select-none">
                            <input
                                type="checkbox"
                                checked={expMasihAktif}
                                onChange={(e) => {
                                    setExpMasihAktif(e.target.checked);
                                    if (e.target.checked) expForm.setData('tanggal_selesai', '');
                                }}
                                className="h-4 w-4 rounded-sm accent-[var(--fp-brand)]"
                            />
                            <span>Saya masih aktif bekerja di posisi ini</span>
                        </label>
                        <DialogFooter className="gap-2 pt-2">
                            <Button type="button" variant="outline" onClick={() => setExpModalOpen(false)} className="rounded-full text-xs">
                                Batal
                            </Button>
                            <Button
                                type="submit"
                                disabled={expForm.processing}
                                className="rounded-full bg-[var(--fp-brand)] text-xs text-white hover:bg-[var(--fp-brand-hover)]"
                            >
                                {expForm.processing ? 'Menyimpan...' : 'Simpan'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Modal 3: Tambah / Sunting Portofolio */}
            <Dialog open={portModalOpen} onOpenChange={setPortModalOpen}>
                <DialogContent className="freelancer-arctic-dialog rounded-2xl sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle className="text-base font-bold text-[var(--fp-text)]">
                            {editingPort ? 'Sunting Portofolio' : 'Tambah Karya Portofolio'}
                        </DialogTitle>
                        <DialogDescription className="text-xs text-[var(--fp-muted)]">
                            Tampilkan proyek terbaik Anda beserta tautan demo atau berkas pendukung (PDF/JPG/PNG maks. 5 MB).
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={submitPort} className="flex flex-col gap-3.5">
                        <div className="grid gap-1.5">
                            <Label htmlFor="port-judul" className="text-xs font-semibold">
                                Judul Karya
                            </Label>
                            <input
                                id="port-judul"
                                type="text"
                                required
                                value={portForm.data.judul}
                                onChange={(e) => portForm.setData('judul', e.target.value)}
                                placeholder="Contoh: Website Katalog UMKM Kopi Nusantara"
                                className={inputCls}
                            />
                            <InputError message={portForm.errors.judul} />
                        </div>
                        <div className="grid gap-1.5">
                            <Label htmlFor="port-deskripsi" className="text-xs font-semibold">
                                Deskripsi Singkat
                            </Label>
                            <textarea
                                id="port-deskripsi"
                                rows={3}
                                value={portForm.data.deskripsi}
                                onChange={(e) => portForm.setData('deskripsi', e.target.value)}
                                placeholder="Jelaskan peran Anda, teknologi yang dipakai, dan hasil yang dicapai..."
                                className="w-full rounded-xl border border-[var(--fp-line)] bg-[var(--fp-panel)] p-3 text-sm text-[var(--fp-text)] placeholder:text-[var(--fp-muted)] focus:border-[var(--fp-outline)] focus:ring-2 focus:ring-[var(--fp-brand)]/15 focus:outline-none"
                            />
                            <InputError message={portForm.errors.deskripsi} />
                        </div>
                        <div className="grid gap-1.5">
                            <Label htmlFor="port-tautan" className="text-xs font-semibold">
                                Tautan Demo / Repositori (Opsional)
                            </Label>
                            <input
                                id="port-tautan"
                                type="url"
                                value={portForm.data.tautan}
                                onChange={(e) => portForm.setData('tautan', e.target.value)}
                                placeholder="https://..."
                                className={inputCls}
                            />
                            <InputError message={portForm.errors.tautan} />
                        </div>
                        <div className="grid gap-1.5">
                            <Label htmlFor="port-berkas" className="text-xs font-semibold">
                                Berkas Lampiran (Opsional · PDF, JPG, PNG maks. 5 MB)
                            </Label>
                            <input
                                id="port-berkas"
                                type="file"
                                accept=".pdf,image/jpeg,image/png"
                                onChange={(e) => portForm.setData('berkas', e.target.files?.[0] ?? null)}
                                className="text-xs text-[var(--fp-muted)] file:mr-3 file:rounded-full file:border-0 file:bg-[var(--fp-tint)] file:px-3.5 file:py-1.5 file:text-xs file:font-semibold file:text-[var(--fp-link)] hover:file:bg-[var(--fp-tint)]"
                            />
                            {editingPort?.file_path && !portForm.data.berkas && (
                                <label className="mt-1 flex cursor-pointer items-center gap-2 text-xs text-[var(--fp-muted)]">
                                    <input
                                        type="checkbox"
                                        checked={portForm.data.remove_berkas}
                                        onChange={(e) => portForm.setData('remove_berkas', e.target.checked)}
                                        className="h-4 w-4 rounded-sm accent-[#B91C1C]"
                                    />
                                    <span>Hapus berkas lampiran saat ini</span>
                                </label>
                            )}
                            <InputError message={portForm.errors.berkas} />
                        </div>
                        <DialogFooter className="gap-2 pt-2">
                            <Button type="button" variant="outline" onClick={() => setPortModalOpen(false)} className="rounded-full text-xs">
                                Batal
                            </Button>
                            <Button
                                type="submit"
                                disabled={portForm.processing}
                                className="rounded-full bg-[var(--fp-brand)] text-xs text-white hover:bg-[var(--fp-brand-hover)]"
                            >
                                {portForm.processing ? 'Menyimpan...' : 'Simpan Portofolio'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation Modal for Education / Experience / Portfolio */}
            <Dialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
                <DialogContent className="freelancer-arctic-dialog rounded-2xl sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="text-base font-bold text-[var(--fp-text)]">Konfirmasi Penghapusan</DialogTitle>
                        <DialogDescription className="text-xs text-[var(--fp-muted)]">
                            Apakah Anda yakin ingin menghapus <strong>{deleteTarget?.label}</strong>? Tindakan ini tidak dapat dibatalkan.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-2 sm:gap-2">
                        <Button type="button" variant="outline" onClick={() => setDeleteTarget(null)} className="rounded-full text-xs">
                            Batal
                        </Button>
                        <Button type="button" onClick={confirmDeleteItem} className="rounded-full bg-rose-600 text-xs text-white hover:bg-rose-700">
                            Ya, Hapus
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Delete Photo Dialog */}
            <Dialog open={showDeletePhotoConfirm} onOpenChange={setShowDeletePhotoConfirm}>
                <DialogContent className="freelancer-arctic-dialog rounded-2xl sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="text-base font-bold text-[var(--fp-text)]">Hapus Foto Profil?</DialogTitle>
                        <DialogDescription className="text-xs text-[var(--fp-muted)]">
                            Foto profil Anda akan dihapus permanen dan digantikan dengan inisial nama.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-2 sm:gap-2">
                        <Button type="button" variant="outline" onClick={() => setShowDeletePhotoConfirm(false)} className="rounded-full text-xs">
                            Batal
                        </Button>
                        <Button type="button" onClick={handleDeletePhoto} className="rounded-full bg-rose-600 text-xs text-white hover:bg-rose-700">
                            Ya, Hapus Foto
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Flash Toast */}
            {toastMessage && (
                <div className="fixed right-6 bottom-6 z-50">
                    <div className="flex items-center gap-2.5 rounded-full border border-white/10 bg-[#183246] px-5 py-3 text-white shadow-2xl">
                        <span className="material-symbols-outlined text-[18px] text-[#A8E6FF]">check_circle</span>
                        <span className="text-xs font-semibold sm:text-sm">{toastMessage}</span>
                    </div>
                </div>
            )}
        </div>
    );
}
