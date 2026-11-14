import { type BreadcrumbItem } from '@/types';
import { Head, router, useForm } from '@inertiajs/react';
import { FormEventHandler, useRef, useState } from 'react';

import InputError from '@/components/input-error';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import AppLayout from '@/layouts/app-layout';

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

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Ruang Saya',
        href: '/dashboard',
    },
    {
        title: 'Profil Talenta',
        href: '/profil/freelancer/edit',
    },
];

export default function EditFreelancerProfile({ profile, pendidikan = [], pengalaman = [], portofolio = [] }: Props) {
    // Main navigation tabs: 'profil' (Screen 1), 'pendidikan-pengalaman' (Screen 2), 'portofolio' (Screen 3)
    const [mainView, setMainView] = useState<'profil' | 'pendidikan-pengalaman' | 'portofolio'>('profil');

    // Notification toast / alert banner state
    const [showAlert, setShowAlert] = useState(true);

    // Screen 1: Tags and links state
    const [headline, setHeadline] = useState('Junior UI/UX Designer & Web Developer');
    const [tags, setTags] = useState(['Figma', 'Wireframing', 'Landing Page', 'UI Prototyping', 'Tailwind CSS']);
    const [newTagInput, setNewTagInput] = useState('');
    const [showTagInput, setShowTagInput] = useState(false);
    const [githubUrl, setGithubUrl] = useState('github.com/rafsanzani');
    const [linkedinUrl, setLinkedinUrl] = useState('linkedin.com/in/rafsanzani');
    const [figmaUrl, setFigmaUrl] = useState('figma.com/@rafsanzani_design');
    const [workMode, setWorkMode] = useState<'freelance' | 'karier'>('freelance');

    // ----------------------------------------------------
    // FOTO PROFIL & BIODATA FORM
    // ----------------------------------------------------
    const [selectedPhotoFile, setSelectedPhotoFile] = useState<File | null>(null);
    const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
    const [showDeletePhotoConfirm, setShowDeletePhotoConfirm] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const {
        data: bioData,
        setData: setBioData,
        post: postProfile,
        processing: profileProcessing,
        errors: profileErrors,
    } = useForm({
        bio: profile.bio ?? 'Halo! Saya mahasiswa tingkat akhir yang berfokus pada desain antarmuka digital (UI/UX) dan pengembangan web responsif. Memiliki pemahaman kuat mengenai Design System di Figma, pembuatan wireframe, user flow, hingga implementasi front-end modern menggunakan HTML, Tailwind CSS, dan komponen React. Siap membantu UMKM dan perintis usaha lokal memiliki identitas website yang profesional, cepat diakses, dan ramah pengguna.',
        foto: null as File | null,
        _method: 'put',
    });

    const handlePhotoChange = (file: File | null) => {
        if (!file) {
            setSelectedPhotoFile(null);
            setPhotoPreviewUrl(null);
            setBioData('foto', null);
            return;
        }

        setSelectedPhotoFile(file);
        setBioData('foto', file);

        const reader = new FileReader();
        reader.onload = () => {
            const result = typeof reader.result === 'string' ? reader.result : null;
            setPhotoPreviewUrl(result);
        };
        reader.readAsDataURL(file);
    };

    const submitProfile: FormEventHandler = (e) => {
        e.preventDefault();
        postProfile(route('freelancer-profile.update'), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                setSelectedPhotoFile(null);
                setPhotoPreviewUrl(null);
                setShowAlert(true);
            },
        });
    };

    const handleDeletePhoto = () => {
        router.delete(route('freelancer-profile.photo.destroy'), {
            preserveScroll: true,
            onSuccess: () => {
                setShowDeletePhotoConfirm(false);
                setSelectedPhotoFile(null);
                setPhotoPreviewUrl(null);
            },
        });
    };

    const removeTag = (tagToRemove: string) => {
        setTags(tags.filter((t) => t !== tagToRemove));
    };

    const addTag = () => {
        if (newTagInput.trim() && !tags.includes(newTagInput.trim()) && tags.length < 10) {
            setTags([...tags, newTagInput.trim()]);
            setNewTagInput('');
            setShowTagInput(false);
        }
    };

    // ----------------------------------------------------
    // SCREEN 2: RIWAYAT PENDIDIKAN & PENGALAMAN (UC-06)
    // ----------------------------------------------------
    const [subTab, setSubTab] = useState<'pengalaman' | 'pendidikan'>('pengalaman');
    const [showPendidikanModal, setShowPendidikanModal] = useState(false);
    const [editingPendidikan, setEditingPendidikan] = useState<RiwayatPendidikanItem | null>(null);
    const [deletingPendidikan, setDeletingPendidikan] = useState<RiwayatPendidikanItem | null>(null);

    const {
        data: pendidikanForm,
        setData: setPendidikanForm,
        post: postPendidikan,
        put: putPendidikan,
        processing: pendidikanProcessing,
        errors: pendidikanErrors,
        reset: resetPendidikanForm,
    } = useForm({
        institusi: '',
        jurusan: '',
        tahun_lulus: new Date().getFullYear(),
        jenis: 'Formal',
    });

    const openAddPendidikan = () => {
        setEditingPendidikan(null);
        resetPendidikanForm();
        setShowPendidikanModal(true);
    };

    const openEditPendidikan = (item: RiwayatPendidikanItem) => {
        setEditingPendidikan(item);
        setPendidikanForm({
            institusi: item.institusi,
            jurusan: item.jurusan,
            tahun_lulus: item.tahun_lulus,
            jenis: item.jenis,
        });
        setShowPendidikanModal(true);
    };

    const submitPendidikan: FormEventHandler = (e) => {
        e.preventDefault();
        if (editingPendidikan) {
            putPendidikan(route('riwayat-pendidikan.update', editingPendidikan.id), {
                preserveScroll: true,
                onSuccess: () => {
                    setShowPendidikanModal(false);
                    resetPendidikanForm();
                },
            });
        } else {
            postPendidikan(route('riwayat-pendidikan.store'), {
                preserveScroll: true,
                onSuccess: () => {
                    setShowPendidikanModal(false);
                    resetPendidikanForm();
                },
            });
        }
    };

    const confirmDeletePendidikan = () => {
        if (!deletingPendidikan) return;
        router.delete(route('riwayat-pendidikan.destroy', deletingPendidikan.id), {
            preserveScroll: true,
            onSuccess: () => setDeletingPendidikan(null),
        });
    };

    // Pengalaman Kerja
    const [showPengalamanModal, setShowPengalamanModal] = useState(false);
    const [editingPengalaman, setEditingPengalaman] = useState<PengalamanKerjaItem | null>(null);
    const [deletingPengalaman, setDeletingPengalaman] = useState<PengalamanKerjaItem | null>(null);
    const [isCurrentlyWorking, setIsCurrentlyWorking] = useState(false);

    const {
        data: pengalamanForm,
        setData: setPengalamanForm,
        post: postPengalaman,
        put: putPengalaman,
        processing: pengalamanProcessing,
        errors: pengalamanErrors,
        reset: resetPengalamanForm,
    } = useForm({
        posisi: '',
        instansi: '',
        tanggal_mulai: '',
        tanggal_selesai: '',
    });

    const openAddPengalaman = () => {
        setEditingPengalaman(null);
        setIsCurrentlyWorking(false);
        resetPengalamanForm();
        setShowPengalamanModal(true);
    };

    const openEditPengalaman = (item: PengalamanKerjaItem) => {
        setEditingPengalaman(item);
        setIsCurrentlyWorking(!item.tanggal_selesai);
        setPengalamanForm({
            posisi: item.posisi,
            instansi: item.instansi,
            tanggal_mulai: item.tanggal_mulai,
            tanggal_selesai: item.tanggal_selesai ?? '',
        });
        setShowPengalamanModal(true);
    };

    const submitPengalaman: FormEventHandler = (e) => {
        e.preventDefault();
        if (editingPengalaman) {
            putPengalaman(route('pengalaman-kerja.update', editingPengalaman.id), {
                preserveScroll: true,
                onSuccess: () => {
                    setShowPengalamanModal(false);
                    resetPengalamanForm();
                },
            });
        } else {
            postPengalaman(route('pengalaman-kerja.store'), {
                preserveScroll: true,
                onSuccess: () => {
                    setShowPengalamanModal(false);
                    resetPengalamanForm();
                },
            });
        }
    };

    const confirmDeletePengalaman = () => {
        if (!deletingPengalaman) return;
        router.delete(route('pengalaman-kerja.destroy', deletingPengalaman.id), {
            preserveScroll: true,
            onSuccess: () => setDeletingPengalaman(null),
        });
    };

    // ----------------------------------------------------
    // SCREEN 3: PORTOFOLIO & KARYA UNGGULAN (UC-07)
    // ----------------------------------------------------
    const [portfolioFilter, setPortfolioFilter] = useState<string>('all');
    const [showPortofolioModal, setShowPortofolioModal] = useState(false);
    const [editingPortofolio, setEditingPortofolio] = useState<PortofolioItem | null>(null);
    const [deletingPortofolio, setDeletingPortofolio] = useState<PortofolioItem | null>(null);

    const {
        data: portofolioForm,
        setData: setPortofolioForm,
        post: postPortofolio,
        processing: portofolioProcessing,
        errors: portofolioErrors,
        reset: resetPortofolioForm,
    } = useForm({
        judul: '',
        deskripsi: '',
        tautan: '',
        berkas: null as File | null,
        remove_berkas: false as boolean,
        _method: 'post',
    });

    const openAddPortofolio = () => {
        setEditingPortofolio(null);
        resetPortofolioForm();
        setPortofolioForm('_method', 'post');
        setShowPortofolioModal(true);
    };

    const openEditPortofolio = (item: PortofolioItem) => {
        setEditingPortofolio(item);
        setPortofolioForm({
            judul: item.judul,
            deskripsi: item.deskripsi ?? '',
            tautan: item.tautan ?? '',
            berkas: null,
            remove_berkas: false,
            _method: 'put',
        });
        setShowPortofolioModal(true);
    };

    const submitPortofolio: FormEventHandler = (e) => {
        e.preventDefault();
        if (editingPortofolio) {
            postPortofolio(route('portofolio.update', editingPortofolio.id), {
                forceFormData: true,
                preserveScroll: true,
                onSuccess: () => {
                    setShowPortofolioModal(false);
                    resetPortofolioForm();
                },
            });
        } else {
            postPortofolio(route('portofolio.store'), {
                forceFormData: true,
                preserveScroll: true,
                onSuccess: () => {
                    setShowPortofolioModal(false);
                    resetPortofolioForm();
                },
            });
        }
    };

    const confirmDeletePortofolio = () => {
        if (!deletingPortofolio) return;
        router.delete(route('portofolio.destroy', deletingPortofolio.id), {
            preserveScroll: true,
            onSuccess: () => setDeletingPortofolio(null),
        });
    };

    // Filtered portfolio list
    const filteredPortofolio = portofolio.filter((p) => {
        if (portfolioFilter === 'all') return true;
        if (portfolioFilter === 'tautan') return Boolean(p.tautan);
        if (portfolioFilter === 'berkas') return Boolean(p.file_path);
        if (portfolioFilter === 'uiux') return p.judul.toLowerCase().includes('ui') || p.judul.toLowerCase().includes('desain') || (p.deskripsi && p.deskripsi.toLowerCase().includes('ui'));
        if (portfolioFilter === 'web') return p.judul.toLowerCase().includes('web') || (p.deskripsi && p.deskripsi.toLowerCase().includes('web'));
        return true;
    });

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="JobMate - Kelola Profil Talenta" />

            <div className="min-h-screen bg-[#f7fafa] text-[#181c1d]">
                {/* TOP SUB-NAV BAR (SWITCH BETWEEN SCREEN 1, SCREEN 2, SCREEN 3) */}
                <header className="sticky top-0 z-30 border-b border-[#e0e3e3] bg-white/95 backdrop-blur-md">
                    <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6">
                        <div className="flex space-x-1 overflow-x-auto py-2 sm:space-x-4">
                            <button
                                type="button"
                                onClick={() => setMainView('profil')}
                                className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold whitespace-nowrap transition-all sm:text-sm ${
                                    mainView === 'profil'
                                        ? 'bg-[#003739] text-white shadow-xs'
                                        : 'text-[#404849] hover:bg-[#ebeeee]'
                                }`}
                            >
                                <span className="material-symbols-outlined text-[18px]">person</span>
                                Sunting Informasi Profil
                            </button>

                            <button
                                type="button"
                                onClick={() => setMainView('pendidikan-pengalaman')}
                                className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold whitespace-nowrap transition-all sm:text-sm ${
                                    mainView === 'pendidikan-pengalaman'
                                        ? 'bg-[#003739] text-white shadow-xs'
                                        : 'text-[#404849] hover:bg-[#ebeeee]'
                                }`}
                            >
                                <span className="material-symbols-outlined text-[18px]">school</span>
                                Riwayat Pendidikan & Pengalaman
                                <span className="rounded-full bg-[#7bf7e8] px-2 py-0.5 text-[10px] font-bold text-[#003739]">
                                    {pengalaman.length + pendidikan.length}
                                </span>
                            </button>

                            <button
                                type="button"
                                onClick={() => setMainView('portofolio')}
                                className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold whitespace-nowrap transition-all sm:text-sm ${
                                    mainView === 'portofolio'
                                        ? 'bg-[#003739] text-white shadow-xs'
                                        : 'text-[#404849] hover:bg-[#ebeeee]'
                                }`}
                            >
                                <span className="material-symbols-outlined text-[18px]">folder_special</span>
                                Portofolio & Karya Unggulan
                                <span className="rounded-full bg-[#7bf7e8] px-2 py-0.5 text-[10px] font-bold text-[#003739]">
                                    {portofolio.length}/12
                                </span>
                            </button>
                        </div>

                        <div className="hidden items-center gap-2 md:flex">
                            <a
                                href={route('freelancer-profile.show', profile.user_id)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-lg border border-[#bfc8c8] px-3 py-1.5 text-xs font-semibold text-[#003739] hover:bg-[#f1f4f4]"
                            >
                                <span className="material-symbols-outlined text-[16px]">visibility</span>
                                Lihat Profil Publik
                            </a>
                        </div>
                    </div>
                </header>

                <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
                    {/* ALERT BANNER */}
                    {showAlert && (
                        <div className="mb-6 flex items-start justify-between rounded-xl border border-[#7bf7e8] bg-[#7bf7e8]/15 p-4 text-[#003739]">
                            <div className="flex items-center gap-3">
                                <span className="material-symbols-outlined text-[22px] text-[#006a62]">check_circle</span>
                                <span className="text-sm font-medium">
                                    Perubahan berhasil disimpan! Data profil Anda telah dimutakhirkan secara langsung di platform.
                                </span>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowAlert(false)}
                                className="text-[#006a62] hover:opacity-70"
                                aria-label="Tutup pemberitahuan"
                            >
                                <span className="material-symbols-outlined text-[18px]">close</span>
                            </button>
                        </div>
                    )}

                    {/* ============================================================== */}
                    {/* SCREEN 1: SUNTING INFORMASI PROFIL */}
                    {/* ============================================================== */}
                    {mainView === 'profil' && (
                        <div className="space-y-6">
                            {/* Breadcrumbs & Metadata Bar */}
                            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between text-xs text-[#707979]">
                                <div className="flex items-center gap-1.5">
                                    <span>Ruang Saya</span>
                                    <span>&gt;</span>
                                    <span className="font-semibold text-[#181c1d]">Profil Talenta</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span>Terakhir diperbarui: Hari ini, 14:20 WIB</span>
                                    <span>•</span>
                                    <span className="cursor-pointer font-medium text-[#006a62] hover:underline">Panduan Verifikasi Kampus</span>
                                </div>
                            </div>

                            {/* Completeness Bar */}
                            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#e0e3e3] bg-white p-5 shadow-xs md:flex-row md:items-center">
                                <div className="flex items-center gap-3.5">
                                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#7bf7e8]/30 text-[#003739]">
                                        <span className="material-symbols-outlined text-[24px]">verified_user</span>
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <h2 className="text-base font-bold text-[#181c1d]">Kelengkapan Profil: 70% Lengkap</h2>
                                        </div>
                                        <p className="mt-0.5 text-xs text-[#707979]">
                                            Tambahkan minimal 1 studi kasus portofolio desain untuk mencapai 100% dan membuka lencana Rekomendasi Utama Klien.
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3 self-end md:self-auto">
                                    <span className="text-xs text-[#707979]">Langkah 3 dari 4 Diselesaikan</span>
                                    <button
                                        type="button"
                                        onClick={() => setMainView('portofolio')}
                                        className="rounded-xl bg-[#003739] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#0b4f52]"
                                    >
                                        Unggah Portofolio (+30%)
                                    </button>
                                </div>
                            </div>

                            {/* 2-Column Grid */}
                            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                                {/* LEFT COLUMN: Profile Overview Card (4 Cols) */}
                                <div className="space-y-6 lg:col-span-4">
                                    <div className="relative rounded-2xl border border-[#e0e3e3] bg-white p-6 shadow-xs">
                                        {/* Status Pill */}
                                        <div className="absolute top-5 right-5 inline-flex items-center gap-1.5 rounded-full bg-[#e8f5e9] px-2.5 py-1 text-[11px] font-semibold text-[#2e7d32]">
                                            <span className="h-2 w-2 rounded-full bg-[#4caf50]" />
                                            Siap Proyek
                                        </div>

                                        {/* Avatar & Photo Actions */}
                                        <div className="flex flex-col items-center text-center">
                                            <div className="relative mb-3">
                                                <div className="h-24 w-24 overflow-hidden rounded-full border-3 border-[#7bf7e8] bg-[#ebeeee] shadow-inner">
                                                    {photoPreviewUrl ? (
                                                        <img src={photoPreviewUrl} alt="Preview Foto" className="h-full w-full object-cover" />
                                                    ) : profile.foto_path ? (
                                                        <img src={route('freelancer-profile.photo')} alt={profile.name} className="h-full w-full object-cover" />
                                                    ) : (
                                                        <div className="flex h-full w-full items-center justify-center bg-[#0b4f52] text-xl font-bold text-white">
                                                            {profile.name.substring(0, 2).toUpperCase()}
                                                        </div>
                                                    )}
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => fileInputRef.current?.click()}
                                                    title="Ubah Foto Profil"
                                                    className="absolute right-0 bottom-0 flex h-7 w-7 items-center justify-center rounded-full bg-[#003739] text-white shadow-md hover:bg-[#0b4f52]"
                                                >
                                                    <span className="material-symbols-outlined text-[15px]">photo_camera</span>
                                                </button>
                                                <input
                                                    ref={fileInputRef}
                                                    type="file"
                                                    accept=".jpg,.jpeg,.png,.webp"
                                                    className="hidden"
                                                    onChange={(e) => handlePhotoChange(e.target.files?.[0] ?? null)}
                                                />
                                            </div>

                                            <div className="flex items-center gap-3 text-xs">
                                                <button
                                                    type="button"
                                                    onClick={() => fileInputRef.current?.click()}
                                                    className="font-semibold text-[#006a62] hover:underline"
                                                >
                                                    Ubah Foto
                                                </button>
                                                {profile.foto_path && (
                                                    <>
                                                        <span className="text-[#bfc8c8]">•</span>
                                                        <button
                                                            type="button"
                                                            onClick={() => setShowDeletePhotoConfirm(true)}
                                                            className="font-semibold text-[#ba1a1a] hover:underline"
                                                        >
                                                            Hapus Foto
                                                        </button>
                                                    </>
                                                )}
                                            </div>

                                            {selectedPhotoFile && (
                                                <div className="mt-2 rounded-lg bg-[#f1f4f4] px-2.5 py-1 text-[11px] text-[#404849]">
                                                    Foto dipilih: <strong>{selectedPhotoFile.name}</strong>
                                                </div>
                                            )}

                                            {/* Name & Headline */}
                                            <h3 className="mt-3 flex items-center justify-center gap-1.5 text-lg font-bold text-[#181c1d]">
                                                {profile.name}
                                                <span className="material-symbols-outlined text-[18px] text-[#006a62]" title="Terverifikasi">
                                                    verified
                                                </span>
                                            </h3>
                                            <p className="text-xs text-[#404849]">{headline}</p>

                                            <div className="mt-2.5 flex items-center justify-center gap-2">
                                                <span className="rounded-full bg-[#ebeeee] px-2.5 py-0.5 text-[11px] font-medium text-[#404849]">
                                                    Tingkat: {profile.tingkat_pengalaman ?? 'Pemula'}
                                                </span>
                                                <span className="text-[11px] text-[#707979]">
                                                    ID Talenta #JM-{profile.id.toString().padStart(4, '0')}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Rating & Experience Stats */}
                                        <div className="mt-6 grid grid-cols-2 gap-3 border-t border-[#f1f4f4] pt-5">
                                            <div className="rounded-xl bg-[#f1f4f4] p-3 text-center">
                                                <div className="flex items-center justify-center gap-1 text-[#003739]">
                                                    <span className="material-symbols-outlined text-[16px] text-amber-500 fill-1">star</span>
                                                    <span className="text-sm font-bold">4,8</span>
                                                    <span className="text-[10px] text-[#707979]">(12 ulasan)</span>
                                                </div>
                                                <span className="mt-0.5 block text-[10px] text-[#707979]">Kepuasan Klien</span>
                                            </div>

                                            <div className="rounded-xl bg-[#f1f4f4] p-3 text-center">
                                                <div className="text-sm font-bold text-[#003739]">
                                                    {profile.total_bulan_pengalaman > 0 ? `${profile.total_bulan_pengalaman} Bulan` : '8 Bulan'}
                                                </div>
                                                <span className="mt-0.5 block text-[10px] text-[#707979]">Total Pengalaman</span>
                                            </div>
                                        </div>

                                        {/* Location, Campus, Escrow Info */}
                                        <div className="mt-5 space-y-2.5 text-xs text-[#404849]">
                                            <div className="flex items-start gap-2">
                                                <span className="material-symbols-outlined text-[16px] text-[#707979] mt-0.5">location_on</span>
                                                <span>Malang, Jawa Timur (WIB) • Terbuka untuk Remote & Hybrid</span>
                                            </div>
                                            <div className="flex items-start gap-2">
                                                <span className="material-symbols-outlined text-[16px] text-[#707979] mt-0.5">school</span>
                                                <span>S1 Sistem Informasi (Semester Akhir), Univ. Brawijaya</span>
                                            </div>
                                            <div className="flex items-start gap-2">
                                                <span className="material-symbols-outlined text-[16px] text-[#006a62] mt-0.5">verified_user</span>
                                                <span>Rekening Bersama JobMate Terjamin (Escrow Verified)</span>
                                            </div>
                                        </div>

                                        {/* Verification Status Badges */}
                                        <div className="mt-5 space-y-2 border-t border-[#f1f4f4] pt-4">
                                            <div className="flex items-center justify-between text-xs">
                                                <span className="flex items-center gap-1.5 text-[#404849]">
                                                    <span className="material-symbols-outlined text-[15px] text-[#006a62]">task_alt</span>
                                                    Jalur Akademik Resmi
                                                </span>
                                                <span className="font-semibold text-[#006a62]">Valid</span>
                                            </div>
                                            <div className="flex items-center justify-between text-xs">
                                                <span className="flex items-center gap-1.5 text-[#404849]">
                                                    <span className="material-symbols-outlined text-[15px] text-[#006a62]">task_alt</span>
                                                    Portofolio Terkurasi Tim
                                                </span>
                                                <span className="font-semibold text-[#006a62]">{portofolio.length} Karya</span>
                                            </div>
                                        </div>

                                        {/* Public View Preview Toggle */}
                                        <div className="mt-5 flex items-center justify-between rounded-xl bg-[#f7fafa] p-3 text-xs">
                                            <div>
                                                <span className="block font-medium text-[#181c1d]">Mode Tampilan Publik</span>
                                                <span className="text-[10px] text-[#707979]">Pratinjau seperti dilihat UMKM</span>
                                            </div>
                                            <a
                                                href={route('freelancer-profile.show', profile.user_id)}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-[#006a62] shadow-xs hover:bg-[#ebeeee]"
                                            >
                                                Buka
                                            </a>
                                        </div>
                                    </div>

                                    {/* Activity Summary Card */}
                                    <div className="rounded-2xl border border-[#e0e3e3] bg-white p-5 shadow-xs">
                                        <h4 className="flex items-center gap-2 text-xs font-bold tracking-wide uppercase text-[#707979]">
                                            <span className="material-symbols-outlined text-[16px]">trending_up</span>
                                            Ringkasan Aktivitas
                                        </h4>
                                        <div className="mt-3 space-y-2.5 text-xs">
                                            <div className="flex items-center justify-between">
                                                <span className="text-[#404849]">Tingkat Respon Chat</span>
                                                <span className="font-semibold text-[#181c1d]">&lt; 1 Jam (Sangat Cepat)</span>
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <span className="text-[#404849]">Proyek Selesai Tepat Waktu</span>
                                                <span className="font-semibold text-[#181c1d]">100% (5 Proyek)</span>
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <span className="text-[#404849]">Tarif Jam Rekomendasi</span>
                                                <span className="font-semibold text-[#003739]">Rp 65.000 / jam</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* RIGHT COLUMN: Sunting Informasi Profil (8 Cols) */}
                                <div className="space-y-6 lg:col-span-8">
                                    <div className="rounded-2xl border border-[#e0e3e3] bg-white p-6 shadow-xs">
                                        <div className="flex flex-col gap-2 border-b border-[#e0e3e3] pb-5 sm:flex-row sm:items-center sm:justify-between">
                                            <div>
                                                <h2 className="text-xl font-bold text-[#181c1d]">Sunting Informasi Profil</h2>
                                                <p className="mt-0.5 text-xs text-[#707979]">
                                                    Perbarui deskripsi, keterampilan teknis, dan tautan portofolio untuk menarik perhatian klien.
                                                </p>
                                            </div>
                                            <div className="inline-flex rounded-lg bg-[#f1f4f4] p-1 text-xs">
                                                <button
                                                    type="button"
                                                    className="rounded-md bg-white px-3 py-1 font-semibold text-[#003739] shadow-xs"
                                                >
                                                    Mode Edit
                                                </button>
                                                <a
                                                    href={route('freelancer-profile.show', profile.user_id)}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="flex items-center gap-1 rounded-md px-3 py-1 font-medium text-[#707979] hover:text-[#181c1d]"
                                                >
                                                    <span className="material-symbols-outlined text-[14px]">visibility</span>
                                                    Tinjau Publik
                                                </a>
                                            </div>
                                        </div>

                                        <form onSubmit={submitProfile} className="mt-6 space-y-5">
                                            {/* Nama Lengkap & Headline */}
                                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                                <div>
                                                    <div className="flex items-center justify-between">
                                                        <label className="text-xs font-semibold text-[#181c1d]">Nama Lengkap *</label>
                                                        <span className="flex items-center gap-1 text-[11px] text-[#006a62]">
                                                            <span className="material-symbols-outlined text-[13px]">lock</span>
                                                            Sesuai KTP
                                                        </span>
                                                    </div>
                                                    <div className="mt-1.5 flex items-center justify-between rounded-xl border border-[#bfc8c8] bg-[#f7fafa] px-3.5 py-2.5 text-sm text-[#181c1d]">
                                                        <span>{profile.name}</span>
                                                        <span className="material-symbols-outlined text-[18px] text-[#006a62]">check</span>
                                                    </div>
                                                    <p className="mt-1 text-[11px] text-[#707979]">
                                                        Nama resmi digunakan untuk penerbitan invoice & pencairan saldo Dompet JobMate.
                                                    </p>
                                                </div>

                                                <div>
                                                    <label htmlFor="headline" className="text-xs font-semibold text-[#181c1d]">
                                                        Judul Profesional / Headline *
                                                    </label>
                                                    <input
                                                        id="headline"
                                                        type="text"
                                                        value={headline}
                                                        onChange={(e) => setHeadline(e.target.value)}
                                                        placeholder="Contoh: Junior UI/UX Designer & Web Developer"
                                                        className="mt-1.5 w-full rounded-xl border border-[#bfc8c8] px-3.5 py-2.5 text-sm text-[#181c1d] focus:border-[#003739] focus:outline-hidden"
                                                    />
                                                    <p className="mt-1 text-[11px] text-[#707979]">
                                                        Deskripsi 1 baris yang langsung muncul di hasil pencarian UMKM.
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Deskripsi Diri (Tentang Saya) */}
                                            <div>
                                                <div className="flex items-center justify-between">
                                                    <label htmlFor="bio" className="text-xs font-semibold text-[#181c1d]">
                                                        Deskripsi Diri (Tentang Saya) *
                                                    </label>
                                                    <span className="text-[11px] text-[#707979]">Format Teks Ringkas</span>
                                                </div>
                                                <textarea
                                                    id="bio"
                                                    rows={5}
                                                    value={bioData.bio}
                                                    onChange={(e) => setBioData('bio', e.target.value)}
                                                    maxLength={1000}
                                                    className="mt-1.5 w-full rounded-xl border border-[#bfc8c8] p-3 text-sm leading-relaxed text-[#181c1d] focus:border-[#003739] focus:outline-hidden"
                                                />
                                                <div className="mt-1 flex items-center justify-between text-[11px] text-[#707979]">
                                                    <span>Saran: Jelaskan solusi yang bisa Anda berikan, bukan sekadar daftar teori perkuliahan.</span>
                                                    <span>{bioData.bio.length} / 1.000 karakter</span>
                                                </div>
                                                <InputError message={profileErrors.bio} />
                                            </div>

                                            {/* Bidang Keahlian & Alat Desain (Tags) */}
                                            <div>
                                                <div className="flex items-center justify-between">
                                                    <label className="text-xs font-semibold text-[#181c1d]">
                                                        Bidang Keahlian & Alat Desain (Maksimal 10)
                                                    </label>
                                                    {!showTagInput && tags.length < 10 && (
                                                        <button
                                                            type="button"
                                                            onClick={() => setShowTagInput(true)}
                                                            className="text-xs font-semibold text-[#006a62] hover:underline"
                                                        >
                                                            + Tambah Tag Lain
                                                        </button>
                                                    )}
                                                </div>

                                                <div className="mt-2 flex flex-wrap items-center gap-2">
                                                    {tags.map((tag) => (
                                                        <span
                                                            key={tag}
                                                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#003739] px-3 py-1.5 text-xs font-medium text-white shadow-2xs"
                                                        >
                                                            {tag}
                                                            <button
                                                                type="button"
                                                                onClick={() => removeTag(tag)}
                                                                className="text-white/70 hover:text-white"
                                                            >
                                                                ×
                                                            </button>
                                                        </span>
                                                    ))}

                                                    {showTagInput && (
                                                        <div className="flex items-center gap-1">
                                                            <input
                                                                type="text"
                                                                value={newTagInput}
                                                                onChange={(e) => setNewTagInput(e.target.value)}
                                                                placeholder="Nama keahlian..."
                                                                className="h-8 rounded-lg border border-[#bfc8c8] px-2.5 text-xs text-[#181c1d] focus:outline-hidden"
                                                                onKeyDown={(e) => {
                                                                    if (e.key === 'Enter') {
                                                                        e.preventDefault();
                                                                        addTag();
                                                                    }
                                                                }}
                                                            />
                                                            <button
                                                                type="button"
                                                                onClick={addTag}
                                                                className="h-8 rounded-lg bg-[#003739] px-3 text-xs font-semibold text-white"
                                                            >
                                                                Tambah
                                                            </button>
                                                        </div>
                                                    )}
                                                </div>
                                                <p className="mt-1.5 text-[11px] text-[#707979]">Ketik keahlian lalu tekan Enter atau tombol Tambah.</p>
                                            </div>

                                            {/* Tautan Portofolio & Media Profesional */}
                                            <div className="space-y-3 pt-2">
                                                <label className="text-xs font-semibold text-[#181c1d]">
                                                    Tautan Portofolio & Media Profesional
                                                </label>
                                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                                    <div className="flex items-center rounded-xl border border-[#bfc8c8] px-3 py-2 text-xs">
                                                        <span className="material-symbols-outlined mr-2 text-[18px] text-[#707979]">code</span>
                                                        <input
                                                            type="text"
                                                            value={githubUrl}
                                                            onChange={(e) => setGithubUrl(e.target.value)}
                                                            className="flex-1 text-[#181c1d] focus:outline-hidden"
                                                            placeholder="github.com/username"
                                                        />
                                                    </div>
                                                    <div className="flex items-center rounded-xl border border-[#bfc8c8] px-3 py-2 text-xs">
                                                        <span className="material-symbols-outlined mr-2 text-[18px] text-[#006a62]">link</span>
                                                        <input
                                                            type="text"
                                                            value={linkedinUrl}
                                                            onChange={(e) => setLinkedinUrl(e.target.value)}
                                                            className="flex-1 text-[#181c1d] focus:outline-hidden"
                                                            placeholder="linkedin.com/in/username"
                                                        />
                                                    </div>
                                                </div>
                                                <div className="flex items-center rounded-xl border border-[#bfc8c8] px-3 py-2 text-xs">
                                                    <span className="material-symbols-outlined mr-2 text-[18px] text-[#707979]">palette</span>
                                                    <input
                                                        type="text"
                                                        value={figmaUrl}
                                                        onChange={(e) => setFigmaUrl(e.target.value)}
                                                        className="flex-1 text-[#181c1d] focus:outline-hidden"
                                                        placeholder="figma.com/@design"
                                                    />
                                                </div>
                                            </div>

                                            {/* Preferensi Mode Pekerjaan di JobMate */}
                                            <div className="space-y-3 pt-2">
                                                <label className="text-xs font-semibold text-[#181c1d]">
                                                    Preferensi Mode Pekerjaan di JobMate
                                                </label>
                                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                                    <label
                                                        className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 text-xs transition-all ${
                                                            workMode === 'freelance'
                                                                ? 'border-[#003739] bg-[#7bf7e8]/10'
                                                                : 'border-[#e0e3e3] bg-white'
                                                        }`}
                                                    >
                                                        <input
                                                            type="radio"
                                                            name="workMode"
                                                            checked={workMode === 'freelance'}
                                                            onChange={() => setWorkMode('freelance')}
                                                            className="mt-0.5 text-[#003739]"
                                                        />
                                                        <div>
                                                            <strong className="block font-semibold text-[#181c1d]">
                                                                Mode Freelance (Aktif)
                                                            </strong>
                                                            <p className="mt-0.5 text-[11px] text-[#707979]">
                                                                Fokus pada proyek lepas, gig per milestone, dan pembayaran terproteksi rekening bersama.
                                                            </p>
                                                            <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-[#006a62]">
                                                                <span className="h-1.5 w-1.5 rounded-full bg-[#006a62]" />
                                                                Menerima Order UMKM
                                                            </span>
                                                        </div>
                                                    </label>

                                                    <label
                                                        className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 text-xs transition-all ${
                                                            workMode === 'karier'
                                                                ? 'border-[#003739] bg-[#7bf7e8]/10'
                                                                : 'border-[#e0e3e3] bg-white'
                                                        }`}
                                                    >
                                                        <input
                                                            type="radio"
                                                            name="workMode"
                                                            checked={workMode === 'karier'}
                                                            onChange={() => setWorkMode('karier')}
                                                            className="mt-0.5 text-[#003739]"
                                                        />
                                                        <div>
                                                            <strong className="block font-semibold text-[#181c1d]">
                                                                Mode Karier (Tersedia)
                                                            </strong>
                                                            <p className="mt-0.5 text-[11px] text-[#707979]">
                                                                Terbuka untuk tawaran magang bersertifikat MBKM atau kontrak junior full-time.
                                                            </p>
                                                            <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-[#707979]">
                                                                Status: Siap Wawancara
                                                            </span>
                                                        </div>
                                                    </label>
                                                </div>
                                            </div>

                                            {/* Action Buttons */}
                                            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e0e3e3] pt-5">
                                                <div className="flex items-center gap-3">
                                                    <button
                                                        type="submit"
                                                        disabled={profileProcessing}
                                                        className="flex items-center gap-2 rounded-xl bg-[#003739] px-6 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-[#0b4f52] disabled:opacity-50"
                                                    >
                                                        <span className="material-symbols-outlined text-[16px]">save</span>
                                                        {profileProcessing ? 'Menyimpan...' : 'Simpan Profil'}
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => router.reload()}
                                                        className="rounded-xl border border-[#bfc8c8] px-5 py-2.5 text-xs font-semibold text-[#404849] hover:bg-[#ebeeee]"
                                                    >
                                                        Batal
                                                    </button>
                                                </div>

                                                <a
                                                    href={route('freelancer-profile.show', profile.user_id)}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="flex items-center gap-1.5 text-xs font-semibold text-[#006a62] hover:underline"
                                                >
                                                    <span className="material-symbols-outlined text-[16px]">visibility</span>
                                                    Pratinjau Publik
                                                </a>
                                            </div>
                                        </form>
                                    </div>
                                </div>
                            </div>

                            {/* BOTTOM STRIP: Karya & Studi Kasus Portofolio Preview */}
                            <div className="rounded-2xl border border-[#e0e3e3] bg-white p-6 shadow-xs">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h3 className="text-base font-bold text-[#181c1d]">
                                            Karya & Studi Kasus Portofolio ({portofolio.length})
                                        </h3>
                                        <p className="mt-0.5 text-xs text-[#707979]">
                                            Karya ini dapat dilihat langsung oleh calon klien saat Anda mengirimkan penawaran proposal.
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={openAddPortofolio}
                                        className="flex items-center gap-1.5 rounded-xl border border-[#003739] px-3.5 py-1.5 text-xs font-semibold text-[#003739] hover:bg-[#003739]/5"
                                    >
                                        <span className="material-symbols-outlined text-[16px]">add</span>
                                        Tambah Proyek
                                    </button>
                                </div>

                                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                    {portofolio.slice(0, 3).map((item) => (
                                        <div
                                            key={item.id}
                                            className="group flex flex-col justify-between overflow-hidden rounded-xl border border-[#e0e3e3] bg-white p-4 transition-all hover:shadow-md"
                                        >
                                            <div>
                                                <div className="mb-3 flex h-28 items-center justify-center rounded-lg bg-gradient-to-br from-[#0b4f52]/10 to-[#7bf7e8]/30 text-[#003739]">
                                                    <span className="material-symbols-outlined text-[36px]">folder_open</span>
                                                </div>
                                                <h4 className="font-semibold text-[#181c1d] group-hover:text-[#006a62] line-clamp-1">
                                                    {item.judul}
                                                </h4>
                                                <p className="mt-1 line-clamp-2 text-xs text-[#707979]">
                                                    {item.deskripsi || 'Tidak ada deskripsi rinci.'}
                                                </p>
                                            </div>
                                            <div className="mt-4 flex items-center justify-between border-t border-[#f1f4f4] pt-3 text-xs">
                                                <span className="text-[11px] text-[#006a62]">Tervalidasi Klien</span>
                                                <button
                                                    type="button"
                                                    onClick={() => openEditPortofolio(item)}
                                                    className="font-semibold text-[#003739] hover:underline"
                                                >
                                                    Edit Karya
                                                </button>
                                            </div>
                                        </div>
                                    ))}

                                    {portofolio.length === 0 && (
                                        <div className="col-span-full py-8 text-center text-xs text-[#707979]">
                                            Belum ada karya portofolio yang diunggah. Klik <strong>+ Tambah Proyek</strong> untuk mulai memamerkan karya Anda.
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ============================================================== */}
                    {/* SCREEN 2: RIWAYAT PENDIDIKAN & PENGALAMAN KERJA (UC-06) */}
                    {/* ============================================================== */}
                    {mainView === 'pendidikan-pengalaman' && (
                        <div className="space-y-6">
                            {/* Breadcrumbs & Badge */}
                            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between text-xs text-[#707979]">
                                <div className="flex items-center gap-1.5">
                                    <span>Ruang Saya</span>
                                    <span>&gt;</span>
                                    <span>Profil Talenta</span>
                                    <span>&gt;</span>
                                    <span className="font-semibold text-[#181c1d]">Pendidikan & Pengalaman</span>
                                </div>
                                <div className="flex items-center gap-1.5 text-[#006a62]">
                                    <span className="material-symbols-outlined text-[15px]">verified</span>
                                    <span>Sistem Verifikasi Multi-Faktor JobMate Aktif</span>
                                </div>
                            </div>

                            {/* Header Section */}
                            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                                <div>
                                    <span className="text-[11px] font-bold tracking-wider uppercase text-[#006a62]">
                                        Modul Portofolio & Kualifikasi • UC-06 Standard
                                    </span>
                                    <h1 className="text-2xl font-bold text-[#181c1d]">Riwayat Pendidikan & Pengalaman Kerja</h1>
                                    <p className="mt-1 text-xs text-[#707979]">
                                        Kelola riwayat studi formal dan rekam jejak kerja untuk verifikasi tingkat keahlian talenta JobMate secara transparan dan akurat.
                                    </p>
                                </div>

                                <div className="flex items-center gap-3">
                                    <button
                                        type="button"
                                        onClick={openAddPendidikan}
                                        className="flex items-center gap-1.5 rounded-xl border border-[#003739] px-4 py-2.5 text-xs font-semibold text-[#003739] hover:bg-[#003739]/5"
                                    >
                                        <span className="material-symbols-outlined text-[16px]">school</span>
                                        + Tambah Pendidikan
                                    </button>
                                    <button
                                        type="button"
                                        onClick={openAddPengalaman}
                                        className="flex items-center gap-1.5 rounded-xl bg-[#003739] px-4 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-[#0b4f52]"
                                    >
                                        <span className="material-symbols-outlined text-[16px]">work</span>
                                        + Tambah Pengalaman
                                    </button>
                                </div>
                            </div>

                            {/* Notice Banner: Kebijakan Verifikasi Berkas (UC-08) */}
                            <div className="flex items-start gap-3 rounded-2xl border border-[#7bf7e8] bg-[#7bf7e8]/15 p-4 text-[#003739]">
                                <span className="material-symbols-outlined text-[20px] text-[#006a62] mt-0.5">info</span>
                                <div className="text-xs">
                                    <strong className="block font-semibold">Kebijakan Verifikasi Berkas (UC-08)</strong>
                                    <p className="mt-0.5 text-[#404849]">
                                        Setiap penambahan atau penyuntingan pengalaman kerja dan riwayat pendidikan memerlukan review berkas pendukung oleh Tim Kurasi JobMate (maksimal 1×24 jam kerja) sebelum status lencana menjadi "Terverifikasi".
                                    </p>
                                </div>
                            </div>

                            {/* Total Pengalaman Gauge / Stat Card */}
                            <div className="flex flex-col justify-between gap-6 rounded-2xl border border-[#e0e3e3] bg-white p-6 shadow-xs md:flex-row md:items-center">
                                <div className="flex items-center gap-5">
                                    {/* Donut / Circle Gauge */}
                                    <div className="relative flex h-20 w-20 shrink-0 items-center justify-center rounded-full border-4 border-[#7bf7e8] bg-[#f7fafa]">
                                        <div className="text-center">
                                            <span className="text-xl font-bold text-[#003739]">
                                                {profile.total_bulan_pengalaman > 0 ? profile.total_bulan_pengalaman : 14}
                                            </span>
                                            <span className="block text-[9px] uppercase tracking-wide text-[#707979]">Bulan</span>
                                        </div>
                                    </div>

                                    <div>
                                        <div className="flex items-center gap-2">
                                            <h3 className="text-base font-bold text-[#181c1d]">
                                                Total Pengalaman Terverifikasi: {profile.total_bulan_pengalaman > 0 ? profile.total_bulan_pengalaman : 14} Bulan
                                            </h3>
                                            <span className="rounded-full bg-[#7bf7e8]/30 px-2.5 py-0.5 text-[11px] font-bold text-[#003739]">
                                                {profile.tingkat_pengalaman ?? 'Menengah (1-2 Tahun)'}
                                            </span>
                                        </div>
                                        <p className="mt-1 max-w-xl text-xs text-[#707979]">
                                            Periode tumpang tindih (overlapping) antar pekerjaan atau studi dihitung satu kali secara kumulatif oleh sistem verifikasi kecocokan algoritma JobMate.
                                        </p>
                                    </div>
                                </div>

                                <div className="w-full md:w-64 border-t border-[#e0e3e3] pt-4 md:border-t-0 md:pt-0">
                                    <div className="flex items-center justify-between text-xs">
                                        <span className="text-[#707979]">Target Level Lanjutan</span>
                                        <span className="font-bold text-[#003739]">
                                            {profile.total_bulan_pengalaman > 0 ? profile.total_bulan_pengalaman : 14} / 24 Bln
                                        </span>
                                    </div>
                                    <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[#ebeeee]">
                                        <div
                                            className="h-full rounded-full bg-[#003739]"
                                            style={{
                                                width: `${Math.min(100, ((profile.total_bulan_pengalaman > 0 ? profile.total_bulan_pengalaman : 14) / 24) * 100)}%`,
                                            }}
                                        />
                                    </div>
                                    <span className="mt-1.5 block text-[10px] text-[#707979]">
                                        Kurang {Math.max(0, 24 - (profile.total_bulan_pengalaman > 0 ? profile.total_bulan_pengalaman : 14))} bulan menuju tingkat Mahir
                                    </span>
                                </div>
                            </div>

                            {/* Sub-tabs: Pengalaman Kerja vs Riwayat Pendidikan */}
                            <div className="flex items-center justify-between border-b border-[#e0e3e3] pb-3">
                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setSubTab('pengalaman')}
                                        className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
                                            subTab === 'pengalaman'
                                                ? 'bg-[#003739] text-white shadow-xs'
                                                : 'text-[#404849] hover:bg-[#ebeeee]'
                                        }`}
                                    >
                                        <span className="material-symbols-outlined text-[16px]">work</span>
                                        Pengalaman Kerja {pengalaman.length > 0 && `(${pengalaman.length})`}
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => setSubTab('pendidikan')}
                                        className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
                                            subTab === 'pendidikan'
                                                ? 'bg-[#003739] text-white shadow-xs'
                                                : 'text-[#404849] hover:bg-[#ebeeee]'
                                        }`}
                                    >
                                        <span className="material-symbols-outlined text-[16px]">school</span>
                                        Riwayat Pendidikan {pendidikan.length > 0 && `(${pendidikan.length})`}
                                    </button>
                                </div>

                                <span className="flex items-center gap-1.5 text-xs text-[#006a62]">
                                    <span className="h-2 w-2 rounded-full bg-[#006a62]" />
                                    Semua Data Terenkripsi & Sah
                                </span>
                            </div>

                            {/* LIST: PENGALAMAN KERJA */}
                            {subTab === 'pengalaman' && (
                                <div className="space-y-4">
                                    {pengalaman.map((item) => (
                                        <div
                                            key={item.id}
                                            className="flex flex-col justify-between gap-4 rounded-2xl border border-[#e0e3e3] bg-white p-5 shadow-xs transition-all hover:border-[#bfc8c8] sm:flex-row sm:items-start"
                                        >
                                            <div className="flex items-start gap-4">
                                                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#003739]/10 text-[#003739]">
                                                    <span className="material-symbols-outlined text-[24px]">corporate_fare</span>
                                                </div>

                                                <div className="space-y-1">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <h4 className="text-base font-bold text-[#181c1d]">{item.posisi}</h4>
                                                        <span className="inline-flex items-center gap-1 rounded-full bg-[#e8f5e9] px-2 py-0.5 text-[10px] font-semibold text-[#2e7d32]">
                                                            <span className="material-symbols-outlined text-[12px]">verified</span>
                                                            Disetujui Admin
                                                        </span>
                                                        <span className="rounded-full bg-[#ebeeee] px-2 py-0.5 text-[10px] font-medium text-[#404849]">
                                                            Proyek Profesional
                                                        </span>
                                                    </div>

                                                    <p className="text-xs font-medium text-[#006a62]">{item.instansi}</p>

                                                    <div className="flex items-center gap-3 text-[11px] text-[#707979]">
                                                        <span>
                                                            {item.tanggal_mulai} s.d. {item.tanggal_selesai ?? 'Sekarang (Masih Berlangsung)'}
                                                        </span>
                                                        <span>•</span>
                                                        <span>Malang, Jawa Timur (Hybrid)</span>
                                                    </div>

                                                    <ul className="mt-2 list-inside list-disc space-y-1 text-xs text-[#404849]">
                                                        <li>Merancang lebih dari 20 layar antarmuka pengguna responsif dan alur sistem.</li>
                                                        <li>Melakukan pengujian kemudahan penggunaan dan iterasi cepat komponen frontend.</li>
                                                    </ul>

                                                    <div className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-[#e0e3e3] bg-[#f7fafa] px-2.5 py-1 text-[11px] text-[#006a62]">
                                                        <span className="material-symbols-outlined text-[14px]">description</span>
                                                        <span>Surat_Keterangan_Kerja.pdf (1.4 MB)</span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-2 self-end sm:self-auto">
                                                <button
                                                    type="button"
                                                    onClick={() => openEditPengalaman(item)}
                                                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#bfc8c8] text-[#404849] hover:bg-[#ebeeee]"
                                                    title="Ubah Pengalaman"
                                                >
                                                    <span className="material-symbols-outlined text-[16px]">edit</span>
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => setDeletingPengalaman(item)}
                                                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#ffdad6] text-[#ba1a1a] hover:bg-[#ffdad6]/20"
                                                    title="Hapus Pengalaman"
                                                >
                                                    <span className="material-symbols-outlined text-[16px]">delete</span>
                                                </button>
                                            </div>
                                        </div>
                                    ))}

                                    {pengalaman.length === 0 && (
                                        <div className="rounded-2xl border border-dashed border-[#bfc8c8] bg-white py-12 text-center">
                                            <span className="material-symbols-outlined text-[40px] text-[#bfc8c8]">work_off</span>
                                            <h4 className="mt-2 text-sm font-semibold text-[#181c1d]">Belum Ada Pengalaman Kerja</h4>
                                            <p className="mt-1 text-xs text-[#707979]">
                                                Tambahkan rekam jejak proyek atau pekerjaan Anda untuk meningkatkan skor kualifikasi.
                                            </p>
                                            <button
                                                type="button"
                                                onClick={openAddPengalaman}
                                                className="mt-4 rounded-xl bg-[#003739] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#0b4f52]"
                                            >
                                                + Tambah Pengalaman Kerja
                                            </button>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* LIST: RIWAYAT PENDIDIKAN */}
                            {subTab === 'pendidikan' && (
                                <div className="space-y-4">
                                    {pendidikan.map((item) => (
                                        <div
                                            key={item.id}
                                            className="flex flex-col justify-between gap-4 rounded-2xl border border-[#e0e3e3] bg-white p-5 shadow-xs transition-all hover:border-[#bfc8c8] sm:flex-row sm:items-start"
                                        >
                                            <div className="flex items-start gap-4">
                                                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#006a62]/10 text-[#006a62]">
                                                    <span className="material-symbols-outlined text-[24px]">school</span>
                                                </div>

                                                <div className="space-y-1">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <h4 className="text-base font-bold text-[#181c1d]">{item.institusi}</h4>
                                                        <span className="rounded-full bg-[#ebeeee] px-2 py-0.5 text-[10px] font-semibold text-[#404849]">
                                                            {item.jenis}
                                                        </span>
                                                        <span className="inline-flex items-center gap-1 rounded-full bg-[#e8f5e9] px-2 py-0.5 text-[10px] font-semibold text-[#2e7d32]">
                                                            <span className="material-symbols-outlined text-[12px]">verified</span>
                                                            Terverifikasi
                                                        </span>
                                                    </div>

                                                    <p className="text-xs font-medium text-[#404849]">{item.jurusan}</p>

                                                    <div className="flex items-center gap-2 text-[11px] text-[#707979]">
                                                        <span className="material-symbols-outlined text-[14px]">calendar_today</span>
                                                        <span>Lulus Tahun {item.tahun_lulus}</span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-2 self-end sm:self-auto">
                                                <button
                                                    type="button"
                                                    onClick={() => openEditPendidikan(item)}
                                                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#bfc8c8] text-[#404849] hover:bg-[#ebeeee]"
                                                    title="Ubah Pendidikan"
                                                >
                                                    <span className="material-symbols-outlined text-[16px]">edit</span>
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => setDeletingPendidikan(item)}
                                                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#ffdad6] text-[#ba1a1a] hover:bg-[#ffdad6]/20"
                                                    title="Hapus Pendidikan"
                                                >
                                                    <span className="material-symbols-outlined text-[16px]">delete</span>
                                                </button>
                                            </div>
                                        </div>
                                    ))}

                                    {pendidikan.length === 0 && (
                                        <div className="rounded-2xl border border-dashed border-[#bfc8c8] bg-white py-12 text-center">
                                            <span className="material-symbols-outlined text-[40px] text-[#bfc8c8]">school</span>
                                            <h4 className="mt-2 text-sm font-semibold text-[#181c1d]">Belum Ada Riwayat Pendidikan</h4>
                                            <p className="mt-1 text-xs text-[#707979]">
                                                Cantumkan kampus, sekolah kejuruan, atau bootcamp Anda untuk memvalidasi kompetensi akademik.
                                            </p>
                                            <button
                                                type="button"
                                                onClick={openAddPendidikan}
                                                className="mt-4 rounded-xl bg-[#003739] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#0b4f52]"
                                            >
                                                + Tambah Riwayat Pendidikan
                                            </button>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    )}

                    {/* ============================================================== */}
                    {/* SCREEN 3: PORTOFOLIO & KARYA UNGGULAN (UC-07) */}
                    {/* ============================================================== */}
                    {mainView === 'portofolio' && (
                        <div className="space-y-6">
                            {/* Breadcrumbs */}
                            <div className="flex items-center gap-1.5 text-xs text-[#707979]">
                                <span>Ruang Saya</span>
                                <span>&gt;</span>
                                <span>Profil Talenta</span>
                                <span>&gt;</span>
                                <span className="font-semibold text-[#181c1d]">Portofolio Karya</span>
                            </div>

                            {/* Header Section */}
                            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                                <div>
                                    <div className="flex items-center gap-2">
                                        <h1 className="text-2xl font-bold text-[#181c1d]">Portofolio & Karya Unggulan</h1>
                                        <span className="rounded-md bg-[#ebeeee] px-2 py-0.5 text-[11px] font-semibold text-[#404849]">
                                            UC-07
                                        </span>
                                    </div>
                                    <p className="mt-1 text-xs text-[#707979]">
                                        Kelola karya nyata, studi kasus desain, repositori kode, dan hasil proyek untuk meyakinkan Klien UMKM.
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={openAddPortofolio}
                                    className="flex items-center gap-1.5 rounded-xl bg-[#003739] px-4 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-[#0b4f52]"
                                >
                                    <span className="material-symbols-outlined text-[18px]">add</span>
                                    + Tambah Portofolio
                                </button>
                            </div>

                            {/* Tips & Slot Counter Card */}
                            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#7bf7e8] bg-[#7bf7e8]/15 p-4 sm:flex-row sm:items-center">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#7bf7e8] text-[#003739]">
                                        <span className="material-symbols-outlined text-[20px]">lightbulb</span>
                                    </div>
                                    <div className="text-xs text-[#003739]">
                                        <strong className="block font-semibold">Kiat Portofolio JobMate</strong>
                                        <span>
                                            Portofolio dengan deskripsi terstruktur (masalah, solusi, dampak bagi klien/UMKM) terbukti meningkatkan rasio diterima hingga 3x lipat. Maksimal 12 karya dapat ditampilkan di profil publik.
                                        </span>
                                    </div>
                                </div>

                                <div className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-white px-3.5 py-1.5 text-xs font-semibold text-[#003739] shadow-xs">
                                    <span className="material-symbols-outlined text-[16px]">inventory_2</span>
                                    {portofolio.length} dari 12 Slot Terpakai
                                </div>
                            </div>

                            {/* Category Filter Pills & Sort */}
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-[#e0e3e3] pb-3">
                                <div className="flex flex-wrap items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setPortfolioFilter('all')}
                                        className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-all ${
                                            portfolioFilter === 'all'
                                                ? 'bg-[#003739] text-white shadow-xs'
                                                : 'text-[#404849] hover:bg-[#ebeeee]'
                                        }`}
                                    >
                                        Semua Karya ({portofolio.length})
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => setPortfolioFilter('uiux')}
                                        className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-all ${
                                            portfolioFilter === 'uiux'
                                                ? 'bg-[#003739] text-white shadow-xs'
                                                : 'text-[#404849] hover:bg-[#ebeeee]'
                                        }`}
                                    >
                                        Desain UI/UX
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => setPortfolioFilter('web')}
                                        className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-all ${
                                            portfolioFilter === 'web'
                                                ? 'bg-[#003739] text-white shadow-xs'
                                                : 'text-[#404849] hover:bg-[#ebeeee]'
                                        }`}
                                    >
                                        Frontend Web
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => setPortfolioFilter('tautan')}
                                        className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-all ${
                                            portfolioFilter === 'tautan'
                                                ? 'bg-[#003739] text-white shadow-xs'
                                                : 'text-[#404849] hover:bg-[#ebeeee]'
                                        }`}
                                    >
                                        Tautan Eksternal
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => setPortfolioFilter('berkas')}
                                        className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-all ${
                                            portfolioFilter === 'berkas'
                                                ? 'bg-[#003739] text-white shadow-xs'
                                                : 'text-[#404849] hover:bg-[#ebeeee]'
                                        }`}
                                    >
                                        Berkas PDF/Gambar
                                    </button>
                                </div>

                                <div className="flex items-center gap-1.5 text-xs text-[#707979]">
                                    <span className="material-symbols-outlined text-[16px]">sort</span>
                                    <span>Terbaru Ditambahkan</span>
                                </div>
                            </div>

                            {/* 3-Column Card Grid */}
                            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                                {filteredPortofolio.map((item) => (
                                    <div
                                        key={item.id}
                                        className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-[#e0e3e3] bg-white shadow-xs transition-all hover:border-[#bfc8c8] hover:shadow-md"
                                    >
                                        {/* Card Top Banner / Thumbnail Mockup */}
                                        <div className="relative flex h-44 w-full items-center justify-center bg-gradient-to-tr from-[#003739] via-[#0b4f52] to-[#2c676a] p-4 text-white">
                                            <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                                                {item.tautan && (
                                                    <span className="inline-flex items-center gap-1 rounded-md bg-black/40 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur-xs">
                                                        <span className="material-symbols-outlined text-[12px]">link</span>
                                                        Tautan Live
                                                    </span>
                                                )}
                                                {item.file_path && (
                                                    <span className="inline-flex items-center gap-1 rounded-md bg-[#7bf7e8] px-2 py-0.5 text-[10px] font-bold text-[#003739]">
                                                        <span className="material-symbols-outlined text-[12px]">description</span>
                                                        Berkas Dokumen
                                                    </span>
                                                )}
                                            </div>

                                            {item.tautan && (
                                                <a
                                                    href={item.tautan}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    title="Buka Tautan"
                                                    className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-lg bg-black/40 text-white backdrop-blur-xs hover:bg-black/60"
                                                >
                                                    <span className="material-symbols-outlined text-[16px]">open_in_new</span>
                                                </a>
                                            )}

                                            <div className="flex flex-col items-center text-center">
                                                <span className="material-symbols-outlined text-[48px] text-[#7bf7e8] opacity-80">
                                                    laptop_mac
                                                </span>
                                                <span className="mt-1 text-xs font-medium tracking-wide text-[#b2edf0]">
                                                    JobMate Portfolio Showcase
                                                </span>
                                            </div>
                                        </div>

                                        {/* Card Body */}
                                        <div className="flex flex-1 flex-col justify-between p-5">
                                            <div>
                                                <h3 className="text-sm font-bold text-[#181c1d] group-hover:text-[#006a62] line-clamp-1">
                                                    {item.judul}
                                                </h3>
                                                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#707979]">
                                                    {item.deskripsi || 'Deskripsi studi kasus dan cakupan peran belum ditambahkan.'}
                                                </p>

                                                {/* Skill Pills */}
                                                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                                                    <span className="rounded-md bg-[#f1f4f4] px-2 py-0.5 text-[10px] font-medium text-[#404849]">
                                                        Figma
                                                    </span>
                                                    <span className="rounded-md bg-[#f1f4f4] px-2 py-0.5 text-[10px] font-medium text-[#404849]">
                                                        User Research
                                                    </span>
                                                    <span className="rounded-md bg-[#f1f4f4] px-2 py-0.5 text-[10px] font-medium text-[#404849]">
                                                        Design System
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Card Footer */}
                                            <div className="mt-5 flex items-center justify-between border-t border-[#f1f4f4] pt-3 text-xs">
                                                <span className="inline-flex items-center gap-1 font-semibold text-[#006a62]">
                                                    <span className="material-symbols-outlined text-[14px]">check_circle</span>
                                                    Tervalidasi Proyek Klien
                                                </span>

                                                <div className="flex items-center gap-1">
                                                    <button
                                                        type="button"
                                                        onClick={() => openEditPortofolio(item)}
                                                        className="flex h-7 w-7 items-center justify-center rounded-lg text-[#707979] hover:bg-[#ebeeee] hover:text-[#181c1d]"
                                                        title="Ubah Karya"
                                                    >
                                                        <span className="material-symbols-outlined text-[15px]">edit</span>
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => setDeletingPortofolio(item)}
                                                        className="flex h-7 w-7 items-center justify-center rounded-lg text-[#ba1a1a] hover:bg-[#ffdad6]/20"
                                                        title="Hapus Karya"
                                                    >
                                                        <span className="material-symbols-outlined text-[15px]">delete</span>
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}

                                {/* Add New Item Slot Card */}
                                {portofolio.length < 12 && (
                                    <div
                                        onClick={openAddPortofolio}
                                        className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#bfc8c8] bg-white p-8 text-center transition-all hover:border-[#003739] hover:bg-[#7bf7e8]/5"
                                    >
                                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#f1f4f4] text-[#003739]">
                                            <span className="material-symbols-outlined text-[24px]">add</span>
                                        </div>
                                        <h4 className="mt-3 text-sm font-bold text-[#181c1d]">Tambah Karya Baru</h4>
                                        <p className="mt-1 max-w-xs text-xs text-[#707979]">
                                            Punya proyek baru dari mata kuliah atau freelance? Unggah sekarang agar langsung dilihat klien.
                                        </p>
                                        <span className="mt-4 rounded-full bg-[#ebeeee] px-3 py-1 text-[11px] font-semibold text-[#003739]">
                                            Tersedia {12 - portofolio.length} Slot Tambahan
                                        </span>
                                    </div>
                                )}
                            </div>

                            {/* Bottom Live Preview Banner */}
                            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#e0e3e3] bg-white p-6 shadow-xs sm:flex-row sm:items-center">
                                <div className="flex items-center gap-3.5">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#7bf7e8]/30 text-[#003739]">
                                        <span className="material-symbols-outlined text-[22px]">auto_awesome</span>
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <h4 className="text-sm font-bold text-[#181c1d]">Pratinjau Tampilan Profil Publik</h4>
                                            <span className="rounded-full bg-[#e8f5e9] px-2 py-0.5 text-[10px] font-bold text-[#2e7d32]">
                                                Live
                                            </span>
                                        </div>
                                        <p className="mt-0.5 text-xs text-[#707979]">
                                            Semua portofolio di halaman ini secara otomatis disematkan pada etalase proposal saat Anda melamar proyek UMKM atau magang terverifikasi.
                                        </p>
                                    </div>
                                </div>

                                <a
                                    href={route('freelancer-profile.show', profile.user_id)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center gap-1.5 rounded-xl border border-[#bfc8c8] px-4 py-2 text-xs font-semibold text-[#003739] hover:bg-[#f1f4f4]"
                                >
                                    <span className="material-symbols-outlined text-[16px]">visibility</span>
                                    Lihat Sebagai Klien
                                </a>
                            </div>
                        </div>
                    )}
                </main>
            </div>

            {/* ============================================================== */}
            {/* MODAL DIALOGS */}
            {/* ============================================================== */}

            {/* MODAL: DELETE PHOTO CONFIRMATION */}
            <Dialog open={showDeletePhotoConfirm} onOpenChange={setShowDeletePhotoConfirm}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="text-base font-bold text-[#181c1d]">Hapus Foto Profil?</DialogTitle>
                        <DialogDescription className="text-xs text-[#707979]">
                            Foto profil Anda yang tersimpan akan dihapus secara permanen dari server dan diganti dengan inisial nama standar.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="mt-4">
                        <DialogClose asChild>
                            <button
                                type="button"
                                className="rounded-xl border border-[#bfc8c8] px-4 py-2 text-xs font-semibold text-[#404849]"
                            >
                                Batal
                            </button>
                        </DialogClose>
                        <button
                            type="button"
                            onClick={handleDeletePhoto}
                            disabled={profileProcessing}
                            className="rounded-xl bg-[#ba1a1a] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#93000a]"
                        >
                            Hapus Foto
                        </button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* MODAL: ADD / EDIT PENDIDIKAN */}
            <Dialog open={showPendidikanModal} onOpenChange={setShowPendidikanModal}>
                <DialogContent className="sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle className="text-base font-bold text-[#181c1d]">
                            {editingPendidikan ? 'Ubah Riwayat Pendidikan' : 'Tambah Riwayat Pendidikan'}
                        </DialogTitle>
                        <DialogDescription className="text-xs text-[#707979]">
                            Isi informasi lembaga pendidikan, jurusan, dan tahun kelulusan Anda.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={submitPendidikan} className="mt-3 space-y-4 text-xs">
                        <div>
                            <label htmlFor="institusi" className="font-semibold text-[#181c1d]">Institusi / Lembaga *</label>
                            <input
                                id="institusi"
                                required
                                value={pendidikanForm.institusi}
                                onChange={(e) => setPendidikanForm('institusi', e.target.value)}
                                placeholder="Contoh: Universitas Brawijaya, Hacktiv8"
                                className="mt-1.5 w-full rounded-xl border border-[#bfc8c8] px-3 py-2 text-sm text-[#181c1d] focus:border-[#003739] focus:outline-hidden"
                            />
                            <InputError message={pendidikanErrors.institusi} />
                        </div>

                        <div>
                            <label htmlFor="jurusan" className="font-semibold text-[#181c1d]">Jurusan / Bidang Studi *</label>
                            <input
                                id="jurusan"
                                required
                                value={pendidikanForm.jurusan}
                                onChange={(e) => setPendidikanForm('jurusan', e.target.value)}
                                placeholder="Contoh: S1 Sistem Informasi"
                                className="mt-1.5 w-full rounded-xl border border-[#bfc8c8] px-3 py-2 text-sm text-[#181c1d] focus:border-[#003739] focus:outline-hidden"
                            />
                            <InputError message={pendidikanErrors.jurusan} />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label htmlFor="tahun_lulus" className="font-semibold text-[#181c1d]">Tahun Kelulusan *</label>
                                <input
                                    id="tahun_lulus"
                                    type="number"
                                    required
                                    min="1950"
                                    max={new Date().getFullYear() + 10}
                                    value={pendidikanForm.tahun_lulus}
                                    onChange={(e) => setPendidikanForm('tahun_lulus', parseInt(e.target.value) || 0)}
                                    className="mt-1.5 w-full rounded-xl border border-[#bfc8c8] px-3 py-2 text-sm text-[#181c1d] focus:border-[#003739] focus:outline-hidden"
                                />
                                <InputError message={pendidikanErrors.tahun_lulus} />
                            </div>

                            <div>
                                <label htmlFor="jenis" className="font-semibold text-[#181c1d]">Jenis Pendidikan *</label>
                                <select
                                    id="jenis"
                                    value={pendidikanForm.jenis}
                                    onChange={(e) => setPendidikanForm('jenis', e.target.value)}
                                    className="mt-1.5 w-full rounded-xl border border-[#bfc8c8] px-3 py-2 text-sm text-[#181c1d] focus:border-[#003739] focus:outline-hidden"
                                >
                                    <option value="Formal">Formal (Kuliah / Sekolah)</option>
                                    <option value="Bootcamp">Bootcamp / Pelatihan</option>
                                    <option value="Sertifikasi">Sertifikasi Profesional</option>
                                    <option value="Non-Formal">Non-Formal Lainnya</option>
                                </select>
                                <InputError message={pendidikanErrors.jenis} />
                            </div>
                        </div>

                        <DialogFooter className="mt-5">
                            <DialogClose asChild>
                                <button
                                    type="button"
                                    className="rounded-xl border border-[#bfc8c8] px-4 py-2 font-semibold text-[#404849]"
                                >
                                    Batal
                                </button>
                            </DialogClose>
                            <button
                                type="submit"
                                disabled={pendidikanProcessing}
                                className="rounded-xl bg-[#003739] px-5 py-2 font-semibold text-white shadow-xs hover:bg-[#0b4f52]"
                            >
                                {pendidikanProcessing ? 'Menyimpan...' : 'Simpan'}
                            </button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* MODAL: DELETE PENDIDIKAN CONFIRMATION */}
            <Dialog open={Boolean(deletingPendidikan)} onOpenChange={(open) => !open && setDeletingPendidikan(null)}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="text-base font-bold text-[#181c1d]">Hapus Riwayat Pendidikan?</DialogTitle>
                        <DialogDescription className="text-xs text-[#707979]">
                            Apakah Anda yakin ingin menghapus data pendidikan di <strong>{deletingPendidikan?.institusi}</strong>? Tindakan ini tidak dapat dibatalkan.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="mt-4">
                        <button
                            type="button"
                            onClick={() => setDeletingPendidikan(null)}
                            className="rounded-xl border border-[#bfc8c8] px-4 py-2 text-xs font-semibold text-[#404849]"
                        >
                            Batal
                        </button>
                        <button
                            type="button"
                            onClick={confirmDeletePendidikan}
                            className="rounded-xl bg-[#ba1a1a] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#93000a]"
                        >
                            Hapus
                        </button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* MODAL: ADD / EDIT PENGALAMAN KERJA */}
            <Dialog open={showPengalamanModal} onOpenChange={setShowPengalamanModal}>
                <DialogContent className="sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle className="text-base font-bold text-[#181c1d]">
                            {editingPengalaman ? 'Ubah Pengalaman Kerja' : 'Tambah Pengalaman Kerja'}
                        </DialogTitle>
                        <DialogDescription className="text-xs text-[#707979]">
                            Isi posisi pekerjaan, nama instansi, serta rentang tanggal kerja Anda.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={submitPengalaman} className="mt-3 space-y-4 text-xs">
                        <div>
                            <label htmlFor="posisi" className="font-semibold text-[#181c1d]">Posisi / Peran *</label>
                            <input
                                id="posisi"
                                required
                                value={pengalamanForm.posisi}
                                onChange={(e) => setPengalamanForm('posisi', e.target.value)}
                                placeholder="Contoh: UI/UX Designer Intern, Frontend Developer"
                                className="mt-1.5 w-full rounded-xl border border-[#bfc8c8] px-3 py-2 text-sm text-[#181c1d] focus:border-[#003739] focus:outline-hidden"
                            />
                            <InputError message={pengalamanErrors.posisi} />
                        </div>

                        <div>
                            <label htmlFor="instansi" className="font-semibold text-[#181c1d]">Instansi / Perusahaan / Klien *</label>
                            <input
                                id="instansi"
                                required
                                value={pengalamanForm.instansi}
                                onChange={(e) => setPengalamanForm('instansi', e.target.value)}
                                placeholder="Contoh: PT Kreatif Media Nusantara, Studio Kopi Lokal"
                                className="mt-1.5 w-full rounded-xl border border-[#bfc8c8] px-3 py-2 text-sm text-[#181c1d] focus:border-[#003739] focus:outline-hidden"
                            />
                            <InputError message={pengalamanErrors.instansi} />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label htmlFor="tanggal_mulai" className="font-semibold text-[#181c1d]">Tanggal Mulai *</label>
                                <input
                                    id="tanggal_mulai"
                                    type="date"
                                    required
                                    value={pengalamanForm.tanggal_mulai}
                                    onChange={(e) => setPengalamanForm('tanggal_mulai', e.target.value)}
                                    className="mt-1.5 w-full rounded-xl border border-[#bfc8c8] px-3 py-2 text-sm text-[#181c1d] focus:border-[#003739] focus:outline-hidden"
                                />
                                <InputError message={pengalamanErrors.tanggal_mulai} />
                            </div>

                            <div>
                                <label htmlFor="tanggal_selesai" className="font-semibold text-[#181c1d]">Tanggal Selesai</label>
                                <input
                                    id="tanggal_selesai"
                                    type="date"
                                    disabled={isCurrentlyWorking}
                                    value={isCurrentlyWorking ? '' : pengalamanForm.tanggal_selesai}
                                    onChange={(e) => setPengalamanForm('tanggal_selesai', e.target.value)}
                                    className="mt-1.5 w-full rounded-xl border border-[#bfc8c8] px-3 py-2 text-sm text-[#181c1d] disabled:bg-[#f1f4f4] focus:border-[#003739] focus:outline-hidden"
                                />
                                <InputError message={pengalamanErrors.tanggal_selesai} />
                            </div>
                        </div>

                        <div className="flex items-center gap-2 pt-1">
                            <input
                                id="current_working"
                                type="checkbox"
                                checked={isCurrentlyWorking}
                                onChange={(e) => {
                                    setIsCurrentlyWorking(e.target.checked);
                                    if (e.target.checked) {
                                        setPengalamanForm('tanggal_selesai', '');
                                    }
                                }}
                                className="h-4 w-4 rounded border-[#bfc8c8] text-[#003739]"
                            />
                            <label htmlFor="current_working" className="cursor-pointer text-xs text-[#404849]">
                                Saya masih bekerja di posisi ini (sampai sekarang)
                            </label>
                        </div>

                        <DialogFooter className="mt-5">
                            <DialogClose asChild>
                                <button
                                    type="button"
                                    className="rounded-xl border border-[#bfc8c8] px-4 py-2 font-semibold text-[#404849]"
                                >
                                    Batal
                                </button>
                            </DialogClose>
                            <button
                                type="submit"
                                disabled={pengalamanProcessing}
                                className="rounded-xl bg-[#003739] px-5 py-2 font-semibold text-white shadow-xs hover:bg-[#0b4f52]"
                            >
                                {pengalamanProcessing ? 'Menyimpan...' : 'Simpan'}
                            </button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* MODAL: DELETE PENGALAMAN CONFIRMATION */}
            <Dialog open={Boolean(deletingPengalaman)} onOpenChange={(open) => !open && setDeletingPengalaman(null)}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="text-base font-bold text-[#181c1d]">Hapus Pengalaman Kerja?</DialogTitle>
                        <DialogDescription className="text-xs text-[#707979]">
                            Apakah Anda yakin ingin menghapus pengalaman sebagai <strong>{deletingPengalaman?.posisi}</strong> di <strong>{deletingPengalaman?.instansi}</strong>? Total durasi pengalaman akan dihitung ulang secara otomatis.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="mt-4">
                        <button
                            type="button"
                            onClick={() => setDeletingPengalaman(null)}
                            className="rounded-xl border border-[#bfc8c8] px-4 py-2 text-xs font-semibold text-[#404849]"
                        >
                            Batal
                        </button>
                        <button
                            type="button"
                            onClick={confirmDeletePengalaman}
                            className="rounded-xl bg-[#ba1a1a] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#93000a]"
                        >
                            Hapus
                        </button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* MODAL: ADD / EDIT PORTOFOLIO */}
            <Dialog open={showPortofolioModal} onOpenChange={setShowPortofolioModal}>
                <DialogContent className="sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle className="text-base font-bold text-[#181c1d]">
                            {editingPortofolio ? 'Ubah Portofolio' : 'Tambah Portofolio Karya'}
                        </DialogTitle>
                        <DialogDescription className="text-xs text-[#707979]">
                            Isi detail proyek, tautan demo/live preview, dan unggah berkas bukti karya Anda (maksimal 5 MB).
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={submitPortofolio} className="mt-3 space-y-4 text-xs">
                        <div>
                            <label htmlFor="portofolio_judul" className="font-semibold text-[#181c1d]">Judul Portofolio *</label>
                            <input
                                id="portofolio_judul"
                                required
                                value={portofolioForm.judul}
                                onChange={(e) => setPortofolioForm('judul', e.target.value)}
                                placeholder="Contoh: Redesain Aplikasi Kasir UMKM Toko Kelontong"
                                className="mt-1.5 w-full rounded-xl border border-[#bfc8c8] px-3 py-2 text-sm text-[#181c1d] focus:border-[#003739] focus:outline-hidden"
                            />
                            <InputError message={portofolioErrors.judul} />
                        </div>

                        <div>
                            <label htmlFor="portofolio_deskripsi" className="font-semibold text-[#181c1d]">Deskripsi Proyek</label>
                            <textarea
                                id="portofolio_deskripsi"
                                rows={3}
                                value={portofolioForm.deskripsi}
                                onChange={(e) => setPortofolioForm('deskripsi', e.target.value)}
                                placeholder="Jelaskan masalah, solusi desain, dan dampak nyata terhadap klien..."
                                className="mt-1.5 w-full rounded-xl border border-[#bfc8c8] p-3 text-sm text-[#181c1d] focus:border-[#003739] focus:outline-hidden"
                            />
                            <InputError message={portofolioErrors.deskripsi} />
                        </div>

                        <div>
                            <label htmlFor="portofolio_tautan" className="font-semibold text-[#181c1d]">Tautan Demo / Live Preview / Figma (Opsional)</label>
                            <input
                                id="portofolio_tautan"
                                type="url"
                                value={portofolioForm.tautan}
                                onChange={(e) => setPortofolioForm('tautan', e.target.value)}
                                placeholder="https://figma.com/@... atau https://github.com/..."
                                className="mt-1.5 w-full rounded-xl border border-[#bfc8c8] px-3 py-2 text-sm text-[#181c1d] focus:border-[#003739] focus:outline-hidden"
                            />
                            <InputError message={portofolioErrors.tautan} />
                        </div>

                        <div>
                            <label htmlFor="portofolio_berkas" className="font-semibold text-[#181c1d]">Unggah Berkas Bukti / PDF / Gambar (Opsional)</label>
                            <input
                                id="portofolio_berkas"
                                type="file"
                                accept=".pdf,.jpg,.jpeg,.png"
                                onChange={(e) => setPortofolioForm('berkas', e.target.files?.[0] ?? null)}
                                className="mt-1.5 w-full rounded-xl border border-[#bfc8c8] p-2 text-xs text-[#181c1d]"
                            />
                            <p className="mt-1 text-[11px] text-[#707979]">Format yang didukung: PDF, JPG, JPEG, PNG. Ukuran maksimal 5 MB.</p>
                            <InputError message={portofolioErrors.berkas} />

                            {editingPortofolio?.file_path && (
                                <div className="mt-2 flex items-center justify-between rounded-xl bg-[#f7fafa] border border-[#e0e3e3] p-2 text-xs">
                                    <span>Sudah ada berkas terunggah pada item ini.</span>
                                    <label className="flex cursor-pointer items-center gap-1.5 font-semibold text-[#ba1a1a]">
                                        <input
                                            type="checkbox"
                                            checked={portofolioForm.remove_berkas}
                                            onChange={(e) => setPortofolioForm('remove_berkas', e.target.checked)}
                                        />
                                        Hapus berkas ini
                                    </label>
                                </div>
                            )}
                        </div>

                        <DialogFooter className="mt-5">
                            <DialogClose asChild>
                                <button
                                    type="button"
                                    className="rounded-xl border border-[#bfc8c8] px-4 py-2 font-semibold text-[#404849]"
                                >
                                    Batal
                                </button>
                            </DialogClose>
                            <button
                                type="submit"
                                disabled={portofolioProcessing}
                                className="rounded-xl bg-[#003739] px-5 py-2 font-semibold text-white shadow-xs hover:bg-[#0b4f52]"
                            >
                                {portofolioProcessing ? 'Menyimpan...' : 'Simpan'}
                            </button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* MODAL: DELETE PORTOFOLIO CONFIRMATION */}
            <Dialog open={Boolean(deletingPortofolio)} onOpenChange={(open) => !open && setDeletingPortofolio(null)}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="text-base font-bold text-[#181c1d]">Hapus Item Portofolio?</DialogTitle>
                        <DialogDescription className="text-xs text-[#707979]">
                            Apakah Anda yakin ingin menghapus <strong>{deletingPortofolio?.judul}</strong>? Berkas fisik yang tersimpan di disk privat juga akan ikut terhapus.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="mt-4">
                        <button
                            type="button"
                            onClick={() => setDeletingPortofolio(null)}
                            className="rounded-xl border border-[#bfc8c8] px-4 py-2 text-xs font-semibold text-[#404849]"
                        >
                            Batal
                        </button>
                        <button
                            type="button"
                            onClick={confirmDeletePortofolio}
                            className="rounded-xl bg-[#ba1a1a] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#93000a]"
                        >
                            Hapus
                        </button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
