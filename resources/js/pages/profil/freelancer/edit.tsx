import DynamicIslandNav from '@/components/dynamic-island-nav';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { FormEventHandler, useEffect, useRef, useState } from 'react';

interface FreelancerProfileData {
    id: number;
    user_id: number;
    name: string;
    email: string;
    bio: string | null;
    foto_path: string | null;
    status_verifikasi: string;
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
}

interface Props {
    profile: FreelancerProfileData;
    pendidikan: RiwayatPendidikanItem[];
    pengalaman: PengalamanKerjaItem[];
    portofolio: PortofolioItem[];
}

const inputCls =
    'w-full h-10 rounded-xl border border-[#E5E7EB] bg-white px-3.5 text-sm text-[#0F1115] placeholder:text-[#9CA3AF] focus:border-[#7C3AED] focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/15';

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

export default function EditFreelancerProfile({
    profile,
    pendidikan = [],
    pengalaman = [],
    portofolio = [],
}: Props) {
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

    const [portModalOpen, setPortModalOpen] = useState(false);
    const [editingPort, setEditingPort] = useState<PortofolioItem | null>(null);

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
        _method: 'post',
    });

    const isTerverifikasi =
        profile.status_verifikasi.toLowerCase().includes('terverifikasi') &&
        !profile.status_verifikasi.toLowerCase().includes('belum');
    const isMenunggu =
        profile.status_verifikasi.toLowerCase().includes('menunggu') ||
        profile.status_verifikasi.toLowerCase().includes('proses');

    const tingkatLabel =
        profile.tingkat_pengalaman ??
        (profile.total_bulan_pengalaman < 12
            ? 'Pemula'
            : profile.total_bulan_pengalaman < 36
              ? 'Menengah'
              : 'Lanjutan');

    let kelengkapan = 0;
    if (profile.bio && profile.bio.trim().length > 0) kelengkapan += 20;
    if (profile.foto_path) kelengkapan += 20;
    if (pendidikan.length > 0) kelengkapan += 20;
    if (pengalaman.length > 0) kelengkapan += 20;
    if (portofolio.length > 0) kelengkapan += 20;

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
        if (confirm(`Hapus riwayat pendidikan di ${item.institusi}?`)) {
            router.delete(route('riwayat-pendidikan.destroy', item.id), { preserveScroll: true });
        }
    };

    // Pengalaman Kerja handlers
    const openCreateExp = () => {
        setEditingExp(null);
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
        if (confirm(`Hapus pengalaman kerja sebagai ${item.posisi}?`)) {
            router.delete(route('pengalaman-kerja.destroy', item.id), { preserveScroll: true });
        }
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
        if (confirm(`Hapus portofolio "${item.judul}"?`)) {
            router.delete(route('portofolio.destroy', item.id), { preserveScroll: true });
        }
    };

    const currentPhotoSrc = photoPreviewUrl ?? (profile.foto_path ? '/profil/freelancer/foto/saya' : null);

    return (
        <div className="min-h-screen bg-white text-[#0F1115] font-sans antialiased">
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

            <main className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:pl-16 lg:pr-12 pt-10 sm:pt-12 pb-16">
                <div className="rounded-2xl border border-[#E5E7EB] bg-white overflow-hidden">
                    {/* Upwork-Style Profile Header Strip */}
                    <header className="p-6 sm:p-8 border-b border-[#E5E7EB] flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div className="flex items-center gap-5">
                            <div className="relative shrink-0">
                                {currentPhotoSrc ? (
                                    <img
                                        src={currentPhotoSrc}
                                        alt={`Foto profil ${profile.name}`}
                                        className="w-20 h-20 rounded-full object-cover border border-[#E5E7EB]"
                                    />
                                ) : (
                                    <div className="w-20 h-20 rounded-full bg-[#7C3AED] text-white font-bold text-2xl flex items-center justify-center">
                                        {userInitial}
                                    </div>
                                )}

                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    className="hidden"
                                    onChange={(e) => handlePhotoChange(e.target.files?.[0] ?? null)}
                                />

                                <button
                                    type="button"
                                    onClick={() => fileInputRef.current?.click()}
                                    aria-label="Unggah foto profil"
                                    title="Ganti foto profil"
                                    className="absolute -bottom-0.5 -right-0.5 w-8 h-8 rounded-full bg-white border border-[#E5E7EB] text-[#0F1115] hover:border-[#7C3AED] hover:text-[#6D28D9] shadow-xs flex items-center justify-center transition-colors cursor-pointer"
                                >
                                    <span className="material-symbols-outlined text-[16px]">edit</span>
                                </button>
                            </div>

                            <div className="min-w-0 flex flex-col gap-1">
                                <div className="flex flex-wrap items-center gap-2.5">
                                    <h1 className="text-2xl sm:text-[26px] font-bold tracking-tight text-[#0F1115]">
                                        {profile.name}
                                    </h1>
                                    {isTerverifikasi ? (
                                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-semibold">
                                            <span className="material-symbols-outlined text-[14px]">verified</span>
                                            Terverifikasi
                                        </span>
                                    ) : (
                                        <Link
                                            href="/verifikasi"
                                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#6D28D9] hover:text-[#5B21B6] underline underline-offset-4"
                                        >
                                            <span className="material-symbols-outlined text-[15px]">verified_user</span>
                                            <span>{isMenunggu ? 'Menunggu verifikasi' : 'Verifikasi identitas'}</span>
                                        </Link>
                                    )}
                                </div>

                                <p className="text-xs sm:text-sm text-[#5A6270] flex flex-wrap items-center gap-x-2 gap-y-1">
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
                                                className="px-3.5 py-1 rounded-full bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                                            >
                                                {bioForm.processing ? 'Menyimpan...' : 'Simpan Foto'}
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handlePhotoChange(null)}
                                                className="text-xs text-[#5A6270] hover:text-[#0F1115] cursor-pointer"
                                            >
                                                Batal
                                            </button>
                                        </form>
                                    )}
                                    {profile.foto_path && !photoPreviewUrl && (
                                        <button
                                            type="button"
                                            onClick={() => setShowDeletePhotoConfirm(true)}
                                            className="text-xs font-medium text-[#5A6270] hover:text-[#B91C1C] cursor-pointer"
                                        >
                                            Hapus foto
                                        </button>
                                    )}
                                </div>
                                <InputError message={bioForm.errors.foto} />
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                            <Link
                                href={`/profil/freelancer/${profile.user_id}`}
                                className="px-4 py-2 rounded-full border border-[#0F1115] text-xs font-semibold text-[#0F1115] hover:bg-[#F6F6F9] transition-colors"
                            >
                                Lihat Profil Publik
                            </Link>
                            <Link
                                href="/settings/profile"
                                className="px-4 py-2 rounded-full bg-[#7C3AED] hover:bg-[#6D28D9] text-xs font-semibold text-white transition-colors"
                            >
                                Pengaturan Akun
                            </Link>
                        </div>
                    </header>

                    {/* 2-Column Upwork-Style Profile Body */}
                    <div className="grid grid-cols-1 lg:grid-cols-12">
                        {/* Left Column */}
                        <aside className="lg:col-span-4 p-6 sm:p-7 lg:border-r border-b lg:border-b-0 border-[#E5E7EB] flex flex-col gap-6">
                            {/* Completeness & Experience */}
                            <section className="rounded-2xl bg-[#F9F9FB] p-5 flex flex-col gap-3">
                                <div className="flex items-center justify-between text-xs">
                                    <span className="font-bold text-[#0F1115]">Kelengkapan Profil</span>
                                    <span className="font-bold text-[#6D28D9] tabular-nums">{kelengkapan}%</span>
                                </div>
                                <div className="w-full h-1.5 rounded-full bg-[#E5E7EB] overflow-hidden">
                                    <div
                                        className="h-full rounded-full bg-[#7C3AED] transition-all duration-300"
                                        style={{ width: `${kelengkapan}%` }}
                                    />
                                </div>
                                <div className="pt-2 border-t border-[#E5E7EB]/70 flex flex-col gap-1.5 text-xs">
                                    <div className="flex items-center justify-between">
                                        <span className="text-[#5A6270]">Total Pengalaman</span>
                                        <span className="font-semibold text-[#0F1115]">
                                            {formatBulanPengalaman(profile.total_bulan_pengalaman)}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-[#5A6270]">Tingkat</span>
                                        <span className="font-semibold text-[#0F1115]">{tingkatLabel}</span>
                                    </div>
                                </div>
                            </section>

                            {/* Verifications */}
                            <section className="flex flex-col gap-2">
                                <h2 className="text-sm font-bold text-[#0F1115]">Verifikasi</h2>
                                <div className="flex items-center justify-between gap-2 text-xs">
                                    <span className="text-[#5A6270]">Identitas:</span>
                                    <span
                                        className={`px-2.5 py-0.5 rounded-full font-semibold ${
                                            isTerverifikasi
                                                ? 'bg-emerald-100 text-emerald-800'
                                                : isMenunggu
                                                  ? 'bg-amber-100 text-amber-800'
                                                  : 'bg-[#F3F4F6] text-[#5A6270]'
                                        }`}
                                    >
                                        {profile.status_verifikasi}
                                    </span>
                                </div>
                                <Link
                                    href="/verifikasi"
                                    className="text-xs font-semibold text-[#6D28D9] hover:text-[#5B21B6] underline underline-offset-4 self-start"
                                >
                                    {isTerverifikasi ? 'Lihat detail verifikasi' : 'Ajukan verifikasi dokumen'}
                                </Link>
                            </section>

                            <div className="h-px bg-[#E5E7EB]" />

                            {/* Education (Full In-Place CRUD) */}
                            <section className="flex flex-col gap-3">
                                <div className="flex items-center justify-between">
                                    <h2 className="text-sm font-bold text-[#0F1115]">Pendidikan</h2>
                                    <button
                                        type="button"
                                        onClick={openCreateEdu}
                                        aria-label="Tambah riwayat pendidikan"
                                        title="Tambah pendidikan"
                                        className="w-8 h-8 rounded-full border border-[#7C3AED] text-[#6D28D9] hover:bg-[#F5F3FF] flex items-center justify-center transition-colors cursor-pointer"
                                    >
                                        <span className="material-symbols-outlined text-[18px]">add</span>
                                    </button>
                                </div>

                                {pendidikan.length === 0 ? (
                                    <p className="text-xs text-[#5A6270]">
                                        Belum ada riwayat pendidikan. Klik tombol + untuk menambahkan.
                                    </p>
                                ) : (
                                    <div className="flex flex-col gap-3.5">
                                        {pendidikan.map((edu) => (
                                            <div key={edu.id} className="flex items-start justify-between gap-2">
                                                <div className="min-w-0 flex flex-col gap-0.5">
                                                    <p className="text-sm font-semibold text-[#0F1115]">{edu.institusi}</p>
                                                    <p className="text-xs text-[#374151]">
                                                        {edu.jenis} · {edu.jurusan}
                                                    </p>
                                                    <p className="text-xs text-[#5A6270]">Lulus {edu.tahun_lulus}</p>
                                                </div>
                                                <div className="flex items-center gap-1 shrink-0">
                                                    <button
                                                        type="button"
                                                        onClick={() => openEditEdu(edu)}
                                                        aria-label={`Sunting ${edu.institusi}`}
                                                        className="w-7 h-7 rounded-full text-[#5A6270] hover:bg-[#F6F6F9] hover:text-[#6D28D9] flex items-center justify-center cursor-pointer"
                                                    >
                                                        <span className="material-symbols-outlined text-[15px]">edit</span>
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => deleteEdu(edu)}
                                                        aria-label={`Hapus ${edu.institusi}`}
                                                        className="w-7 h-7 rounded-full text-[#5A6270] hover:bg-red-50 hover:text-[#B91C1C] flex items-center justify-center cursor-pointer"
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
                        <div className="lg:col-span-8 divide-y divide-[#E5E7EB]">
                            {/* Section 1: About / Bio */}
                            <section className="p-6 sm:p-8 flex flex-col gap-4">
                                <div className="flex items-center justify-between gap-3">
                                    <div>
                                        <h2 className="text-lg font-bold text-[#0F1115]">Tentang Saya</h2>
                                        <p className="text-xs text-[#5A6270]">
                                            Ringkasan keahlian dan pengalaman yang tampil di profil publik Anda.
                                        </p>
                                    </div>

                                    {!editingBio && (
                                        <button
                                            type="button"
                                            onClick={() => setEditingBio(true)}
                                            aria-label="Sunting deskripsi profil"
                                            title="Sunting deskripsi"
                                            className="w-9 h-9 rounded-full border border-[#7C3AED] text-[#6D28D9] hover:bg-[#F5F3FF] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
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
                                            className="w-full rounded-xl border border-[#E5E7EB] bg-white p-3.5 text-sm text-[#0F1115] placeholder:text-[#9CA3AF] leading-relaxed focus:border-[#7C3AED] focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/15"
                                        />
                                        <div className="flex items-center justify-between text-xs text-[#5A6270]">
                                            <span>{bioForm.data.bio.length} / 5000 karakter</span>
                                            <InputError message={bioForm.errors.bio} />
                                        </div>
                                        <div className="flex items-center gap-2.5 pt-1">
                                            <button
                                                type="submit"
                                                disabled={bioForm.processing}
                                                className="px-5 py-2 rounded-full bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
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
                                                    className="px-4 py-2 rounded-full border border-[#E5E7EB] text-xs font-semibold text-[#5A6270] hover:text-[#0F1115] cursor-pointer"
                                                >
                                                    Batal
                                                </button>
                                            )}
                                        </div>
                                    </form>
                                ) : (
                                    <p className="text-sm text-[#1F2937] leading-relaxed whitespace-pre-line">
                                        {profile.bio}
                                    </p>
                                )}
                            </section>

                            {/* Section 2: Portfolio (Full In-Place CRUD) */}
                            <section className="p-6 sm:p-8 flex flex-col gap-4">
                                <div className="flex items-center justify-between gap-3">
                                    <h2 className="text-lg font-bold text-[#0F1115]">
                                        Portofolio{' '}
                                        <span className="text-sm font-normal text-[#5A6270] tabular-nums">
                                            ({portofolio.length})
                                        </span>
                                    </h2>
                                    <button
                                        type="button"
                                        onClick={openCreatePort}
                                        aria-label="Tambah portofolio"
                                        title="Tambah portofolio"
                                        className="w-9 h-9 rounded-full border border-[#7C3AED] text-[#6D28D9] hover:bg-[#F5F3FF] flex items-center justify-center transition-colors cursor-pointer"
                                    >
                                        <span className="material-symbols-outlined text-[18px]">add</span>
                                    </button>
                                </div>

                                {portofolio.length === 0 ? (
                                    <div className="rounded-xl bg-[#F9F9FB] p-6 text-center flex flex-col items-center gap-2">
                                        <p className="text-sm font-medium text-[#0F1115]">Belum ada karya portofolio</p>
                                        <p className="text-xs text-[#5A6270] max-w-sm">
                                            Unggah proyek terbaik Anda agar klien UMKM lebih yakin saat meninjau lamaran.
                                        </p>
                                        <button
                                            type="button"
                                            onClick={openCreatePort}
                                            className="mt-1 px-4 py-2 rounded-full bg-[#0F1115] hover:bg-[#1F242D] text-white text-xs font-semibold transition-colors cursor-pointer"
                                        >
                                            Tambah Portofolio
                                        </button>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        {portofolio.map((item) => (
                                            <article
                                                key={item.id}
                                                className="rounded-xl border border-[#E5E7EB] bg-[#F9F9FB] p-4 flex flex-col justify-between gap-3"
                                            >
                                                <div className="flex items-start justify-between gap-2">
                                                    <div className="min-w-0">
                                                        <h3 className="text-sm font-bold text-[#0F1115]">{item.judul}</h3>
                                                        {item.deskripsi && (
                                                            <p className="mt-1 text-xs text-[#5A6270] line-clamp-3 leading-relaxed">
                                                                {item.deskripsi}
                                                            </p>
                                                        )}
                                                    </div>
                                                    <div className="flex items-center gap-0.5 shrink-0">
                                                        <button
                                                            type="button"
                                                            onClick={() => openEditPort(item)}
                                                            aria-label={`Sunting ${item.judul}`}
                                                            className="w-7 h-7 rounded-full text-[#5A6270] hover:bg-white hover:text-[#6D28D9] flex items-center justify-center cursor-pointer"
                                                        >
                                                            <span className="material-symbols-outlined text-[15px]">edit</span>
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => deletePort(item)}
                                                            aria-label={`Hapus ${item.judul}`}
                                                            className="w-7 h-7 rounded-full text-[#5A6270] hover:bg-red-50 hover:text-[#B91C1C] flex items-center justify-center cursor-pointer"
                                                        >
                                                            <span className="material-symbols-outlined text-[15px]">delete</span>
                                                        </button>
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-3 text-xs font-semibold">
                                                    {item.tautan && (
                                                        <a
                                                            href={item.tautan}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="text-[#6D28D9] hover:underline underline-offset-4 inline-flex items-center gap-1"
                                                        >
                                                            <span>Lihat Tautan</span>
                                                            <span className="material-symbols-outlined text-[14px]">
                                                                open_in_new
                                                            </span>
                                                        </a>
                                                    )}
                                                    {item.file_path && (
                                                        <a
                                                            href={`/portofolio/${item.id}/berkas`}
                                                            className="text-[#0F1115] hover:text-[#6D28D9] underline underline-offset-4"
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
                            <section className="p-6 sm:p-8 flex flex-col gap-4">
                                <div className="flex items-center justify-between gap-3">
                                    <h2 className="text-lg font-bold text-[#0F1115]">
                                        Pengalaman Kerja{' '}
                                        <span className="text-sm font-normal text-[#5A6270] tabular-nums">
                                            ({pengalaman.length})
                                        </span>
                                    </h2>
                                    <button
                                        type="button"
                                        onClick={openCreateExp}
                                        aria-label="Tambah pengalaman kerja"
                                        title="Tambah pengalaman kerja"
                                        className="w-9 h-9 rounded-full border border-[#7C3AED] text-[#6D28D9] hover:bg-[#F5F3FF] flex items-center justify-center transition-colors cursor-pointer"
                                    >
                                        <span className="material-symbols-outlined text-[18px]">add</span>
                                    </button>
                                </div>

                                {pengalaman.length === 0 ? (
                                    <p className="text-sm text-[#5A6270]">
                                        Belum ada riwayat pengalaman kerja. Klik tombol + untuk menambahkan.
                                    </p>
                                ) : (
                                    <div className="divide-y divide-[#E5E7EB]">
                                        {pengalaman.map((exp) => (
                                            <div
                                                key={exp.id}
                                                className="py-3.5 first:pt-0 last:pb-0 flex items-start justify-between gap-3"
                                            >
                                                <div className="min-w-0 flex flex-col gap-0.5">
                                                    <h3 className="text-sm font-bold text-[#0F1115]">{exp.posisi}</h3>
                                                    <p className="text-xs font-medium text-[#374151]">{exp.instansi}</p>
                                                    <p className="text-xs text-[#5A6270]">
                                                        {formatPeriode(exp.tanggal_mulai, exp.tanggal_selesai)}
                                                    </p>
                                                </div>
                                                <div className="flex items-center gap-1 shrink-0">
                                                    <button
                                                        type="button"
                                                        onClick={() => openEditExp(exp)}
                                                        aria-label={`Sunting ${exp.posisi}`}
                                                        className="w-7 h-7 rounded-full text-[#5A6270] hover:bg-[#F6F6F9] hover:text-[#6D28D9] flex items-center justify-center cursor-pointer"
                                                    >
                                                        <span className="material-symbols-outlined text-[15px]">edit</span>
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => deleteExp(exp)}
                                                        aria-label={`Hapus ${exp.posisi}`}
                                                        className="w-7 h-7 rounded-full text-[#5A6270] hover:bg-red-50 hover:text-[#B91C1C] flex items-center justify-center cursor-pointer"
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
                <DialogContent className="sm:max-w-md rounded-2xl">
                    <DialogHeader>
                        <DialogTitle className="text-base font-bold text-[#0F1115]">
                            {editingEdu ? 'Sunting Pendidikan' : 'Tambah Riwayat Pendidikan'}
                        </DialogTitle>
                        <DialogDescription className="text-xs text-[#5A6270]">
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
                                    <option value="Pelatihan">Pelatihan / Bootcamp</option>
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
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setEduModalOpen(false)}
                                className="rounded-full text-xs"
                            >
                                Batal
                            </Button>
                            <Button
                                type="submit"
                                disabled={eduForm.processing}
                                className="rounded-full bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs"
                            >
                                {eduForm.processing ? 'Menyimpan...' : 'Simpan'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Modal 2: Tambah / Sunting Pengalaman Kerja */}
            <Dialog open={expModalOpen} onOpenChange={setExpModalOpen}>
                <DialogContent className="sm:max-w-md rounded-2xl">
                    <DialogHeader>
                        <DialogTitle className="text-base font-bold text-[#0F1115]">
                            {editingExp ? 'Sunting Pengalaman Kerja' : 'Tambah Pengalaman Kerja'}
                        </DialogTitle>
                        <DialogDescription className="text-xs text-[#5A6270]">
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
                                    value={expForm.data.tanggal_selesai}
                                    onChange={(e) => expForm.setData('tanggal_selesai', e.target.value)}
                                    className={inputCls}
                                />
                                <InputError message={expForm.errors.tanggal_selesai} />
                            </div>
                        </div>
                        <DialogFooter className="gap-2 pt-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setExpModalOpen(false)}
                                className="rounded-full text-xs"
                            >
                                Batal
                            </Button>
                            <Button
                                type="submit"
                                disabled={expForm.processing}
                                className="rounded-full bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs"
                            >
                                {expForm.processing ? 'Menyimpan...' : 'Simpan'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Modal 3: Tambah / Sunting Portofolio */}
            <Dialog open={portModalOpen} onOpenChange={setPortModalOpen}>
                <DialogContent className="sm:max-w-lg rounded-2xl">
                    <DialogHeader>
                        <DialogTitle className="text-base font-bold text-[#0F1115]">
                            {editingPort ? 'Sunting Portofolio' : 'Tambah Karya Portofolio'}
                        </DialogTitle>
                        <DialogDescription className="text-xs text-[#5A6270]">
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
                                className="w-full rounded-xl border border-[#E5E7EB] bg-white p-3 text-sm text-[#0F1115] placeholder:text-[#9CA3AF] focus:border-[#7C3AED] focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/15"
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
                                className="text-xs text-[#5A6270] file:mr-3 file:rounded-full file:border-0 file:bg-[#F5F3FF] file:px-3.5 file:py-1.5 file:text-xs file:font-semibold file:text-[#6D28D9] hover:file:bg-[#EDE9FE]"
                            />
                            <InputError message={portForm.errors.berkas} />
                        </div>
                        <DialogFooter className="gap-2 pt-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setPortModalOpen(false)}
                                className="rounded-full text-xs"
                            >
                                Batal
                            </Button>
                            <Button
                                type="submit"
                                disabled={portForm.processing}
                                className="rounded-full bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs"
                            >
                                {portForm.processing ? 'Menyimpan...' : 'Simpan Portofolio'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Delete Photo Dialog */}
            <Dialog open={showDeletePhotoConfirm} onOpenChange={setShowDeletePhotoConfirm}>
                <DialogContent className="sm:max-w-md rounded-2xl">
                    <DialogHeader>
                        <DialogTitle className="text-base font-bold text-[#0F1115]">Hapus Foto Profil?</DialogTitle>
                        <DialogDescription className="text-xs text-[#5A6270]">
                            Foto profil Anda akan dihapus permanen dan digantikan dengan inisial nama.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-2 sm:gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setShowDeletePhotoConfirm(false)}
                            className="rounded-full text-xs"
                        >
                            Batal
                        </Button>
                        <Button
                            type="button"
                            onClick={handleDeletePhoto}
                            className="rounded-full bg-rose-600 hover:bg-rose-700 text-white text-xs"
                        >
                            Ya, Hapus Foto
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Flash Toast */}
            {toastMessage && (
                <div className="fixed bottom-6 right-6 z-50">
                    <div className="bg-[#0F1115] text-white px-5 py-3 rounded-full shadow-2xl flex items-center gap-2.5 border border-white/10">
                        <span className="material-symbols-outlined text-[#A78BFA] text-[18px]">check_circle</span>
                        <span className="text-xs sm:text-sm font-semibold">{toastMessage}</span>
                    </div>
                </div>
            )}
        </div>
    );
}
