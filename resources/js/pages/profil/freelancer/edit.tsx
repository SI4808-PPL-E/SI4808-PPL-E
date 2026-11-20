import { Head, Link, router, useForm } from '@inertiajs/react';
import { FormEventHandler, useRef, useState } from 'react';

import InputError from '@/components/input-error';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';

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

export default function EditFreelancerProfile({
    profile,
    pendidikan = [],
    pengalaman = [],
    portofolio = [],
}: Props) {
    // Mode header switch (Mode Karier / Mode Freelance)
    const [topMode, setTopMode] = useState<'karier' | 'freelance'>('freelance');

    // User profile dropdown state in header
    const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

    // Notification toast / alert banner state
    const [showAlert, setShowAlert] = useState(true);

    // Profile fields state
    const [headline, setHeadline] = useState('Junior UI/UX Designer & Web Developer');
    const [tags, setTags] = useState<string[]>([
        'Figma',
        'Wireframing',
        'Landing Page',
        'UI Prototyping',
        'Tailwind CSS',
    ]);
    const [newTagInput, setNewTagInput] = useState('');
    const [githubUrl, setGithubUrl] = useState('rafsanzani');
    const [linkedinUrl, setLinkedinUrl] = useState('rafsanzani');
    const [figmaUrl, setFigmaUrl] = useState('rafsanzani_design');
    const [workMode, setWorkMode] = useState<'freelance' | 'karier'>('freelance');
    const [publicModeActive, setPublicModeActive] = useState(false);

    // ----------------------------------------------------
    // FOTO PROFIL & BIODATA FORM (PBI-M1-01 / UC-05)
    // ----------------------------------------------------
    const [selectedPhotoFile, setSelectedPhotoFile] = useState<File | null>(null);
    const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
    const [showDeletePhotoConfirm, setShowDeletePhotoConfirm] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const defaultBio =
        'Halo! Saya Rafsanzani, mahasiswa tingkat akhir Sistem Informasi yang berfokus pada desain antarmuka digital (UI/UX) dan pengembangan web responsif. Memiliki pemahaman kuat mengenai Design System di Figma, pembuatan wireframe, user flow, hingga implementasi front-end modern menggunakan HTML, Tailwind CSS, dan komponen React ringan. Siap membantu UMKM dan perintis usaha lokal memiliki identitas website yang profesional, cepat diakses, dan ramah pengguna.';

    const {
        data: bioData,
        setData: setBioData,
        post: postProfile,
        processing: profileProcessing,
        errors: profileErrors,
        reset: resetBioForm,
    } = useForm({
        bio: profile.bio ?? defaultBio,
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
                setShowAlert(true);
            },
        });
    };

    const removeTag = (tagToRemove: string) => {
        setTags(tags.filter((t) => t !== tagToRemove));
    };

    const handleAddTagKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            const trimmed = newTagInput.trim();
            if (trimmed && !tags.includes(trimmed) && tags.length < 10) {
                setTags([...tags, trimmed]);
                setNewTagInput('');
            }
        }
    };

    // ----------------------------------------------------
    // MODAL PORTOFOLIO (PBI-M1-03)
    // ----------------------------------------------------
    const [showPortofolioModal, setShowPortofolioModal] = useState(false);
    const [editingPortofolio, setEditingPortofolio] = useState<PortofolioItem | null>(null);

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

    const handleLogout = () => {
        router.post(route('logout'));
    };

    return (
        <div className="bg-[#f7fafa] font-sans text-[#181c1d] antialiased min-h-screen flex flex-col">
            <Head title="JobMate - Sunting Informasi Profil Talenta" />

            {/* ============================================================== */}
            {/* 1. HEADER UTAMA (STITCH DESIGN) */}
            {/* ============================================================== */}
            <header className="fixed top-0 left-0 right-0 z-50 bg-[#0b4f52] shadow-[0_1px_8px_rgba(0,0,0,0.06)]">
                <div className="h-20 max-w-[1440px] mx-auto px-4 lg:px-8 flex items-center justify-between">
                    {/* Brand & Mode Switcher */}
                    <div className="flex items-center gap-6">
                        <Link href="/dashboard" className="flex items-center gap-2">
                            <img
                                alt="JobMate Logo"
                                className="h-8 w-auto object-contain"
                                src="https://lh3.googleusercontent.com/aida/AEtjO1VdcSUtssnfhvpvhcTIQHgq3x1klzoB8KZ2El164lxhkRFR7Qxzad7gBLPZHS4_e8Wg38AmnrUCl2PKDRJHKCsH4GyTYbfdqlSJHYOIuwD0f0WFWshPjFC_sa4A3RQ2SW_JFtDW7CDASx6saDTYx0heE0EdBR8761W02AjiJWHNB3LHbnimpCk5MFha9ACPfMVd-4Nm870GYiZxtHoiFJqQ1n2rFFfGgddTAbmq7MpVY-JutVGsEeDO5Asa"
                                onError={(e) => {
                                    // Fallback to circular badge
                                    e.currentTarget.style.display = 'none';
                                }}
                            />
                            <span className="text-xl font-bold text-white tracking-tight">JobMate</span>
                            <span className="w-2 h-2 rounded-full bg-[#7bf7e8] inline-block" />
                        </Link>

                        <div className="hidden xl:flex items-center bg-[#003739] p-1 rounded-full border border-white/10">
                            <button
                                type="button"
                                onClick={() => setTopMode('karier')}
                                className={`px-4 py-1 rounded-full text-xs transition-all cursor-pointer ${
                                    topMode === 'karier'
                                        ? 'bg-[#006a62] text-white shadow-xs font-semibold'
                                        : 'text-[#86bfc2] hover:text-white'
                                }`}
                            >
                                Mode Karier
                            </button>
                            <button
                                type="button"
                                onClick={() => setTopMode('freelance')}
                                className={`px-4 py-1 rounded-full text-xs transition-all cursor-pointer ${
                                    topMode === 'freelance'
                                        ? 'bg-[#006a62] text-white shadow-xs font-semibold'
                                        : 'text-[#86bfc2] hover:text-white'
                                }`}
                            >
                                Mode Freelance
                            </button>
                        </div>
                    </div>

                    {/* Navigation Links */}
                    <nav className="hidden md:flex items-center gap-10">
                        <Link
                            href="/lowongan"
                            className="text-sm font-semibold text-[#86bfc2] hover:text-white transition-colors py-1"
                        >
                            Cari Lowongan
                        </Link>
                        <Link
                            href="/lamaran"
                            className="text-sm font-semibold text-[#86bfc2] hover:text-white transition-colors py-1"
                        >
                            Lamaran
                        </Link>
                        <Link
                            href="/proyek"
                            className="text-sm font-semibold text-[#86bfc2] hover:text-white transition-colors py-1"
                        >
                            Proyek
                        </Link>
                        <Link
                            href="/dompet"
                            className="text-sm font-semibold text-[#86bfc2] hover:text-white transition-colors py-1"
                        >
                            Dompet
                        </Link>
                    </nav>

                    {/* Right: Ruang Saya & User Avatar Dropdown */}
                    <div className="flex items-center gap-6">
                        <nav>
                            <Link
                                href="/dashboard"
                                className="text-sm font-semibold text-white relative after:content-[''] after:absolute after:-bottom-2 after:left-0 after:right-0 after:h-[3px] after:bg-[#7bf7e8] after:rounded-full py-1"
                            >
                                Ruang Saya
                            </Link>
                        </nav>

                        <div className="relative">
                            <button
                                type="button"
                                onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                                className="flex items-center gap-2 py-1.5 px-2 rounded-full hover:bg-[#003739] transition-colors focus:outline-hidden cursor-pointer"
                            >
                                <img
                                    alt="Profile"
                                    className="w-8 h-8 rounded-full object-cover ring-2 ring-[#7bf7e8]"
                                    src={
                                        photoPreviewUrl ??
                                        (profile.foto_path
                                            ? route('freelancer-profile.photo')
                                            : 'https://lh3.googleusercontent.com/aida-public/AB6AXuCYfvzIvEKdREWSxDSRbgOspvch86I7TpndXJuXKz7kNhrg8KhPWcNIHF3Ts23QZkQopcn3hGKupKsUnvc1jslJHKv0fO7njs3BgbdyPp5Kq4SXKkZzlSpMvMow2JBMTJ3-SU0eT6fM9IoJpupMQ5HDGefvV6_vsK3E4pmtCeX56AvMC4HOwq2FwNUOxHXiBCrVB7epVWZ6g_7hzWM2usvkU9SV5tVKoid7pgi6X3tLgaRDJruFrWJqrQ')
                                    }
                                />
                                <span
                                    className={`material-symbols-outlined text-[#86bfc2] text-lg transition-transform duration-200 ${
                                        profileDropdownOpen ? 'rotate-180 text-white' : ''
                                    }`}
                                >
                                    expand_more
                                </span>
                            </button>

                            {profileDropdownOpen && (
                                <div className="absolute right-0 top-full pt-1 z-50 w-52">
                                    <div className="bg-white rounded-xl shadow-[0_10px_25px_-4px_rgba(11,79,82,0.14)] p-1 border border-[#bfc8c8]/30 flex flex-col">
                                        <div className="px-4 py-2 border-b border-[#e6e9e9]">
                                            <p className="text-xs font-semibold text-[#181c1d]">
                                                {profile.name ?? 'Talenta Freelancer'}
                                            </p>
                                            <p className="text-[11px] text-[#404849] truncate">{profile.email}</p>
                                        </div>
                                        <nav className="flex flex-col gap-1 py-1 text-xs">
                                            <Link
                                                href={route('freelancer-profile.edit')}
                                                className="px-4 py-2 rounded-lg transition-colors flex items-center justify-between bg-[#ebeeee] text-[#003739] font-semibold"
                                            >
                                                Profil
                                                <span className="material-symbols-outlined text-base text-[#707979]">
                                                    badge
                                                </span>
                                            </Link>
                                            <Link
                                                href="/settings/profile"
                                                className="px-4 py-2 rounded-lg text-[#181c1d] hover:bg-[#ebeeee] hover:text-[#003739] transition-colors flex items-center justify-between"
                                            >
                                                Pengaturan
                                                <span className="material-symbols-outlined text-base text-[#707979]">
                                                    settings
                                                </span>
                                            </Link>
                                        </nav>
                                        <div className="h-[1px] bg-[#e6e9e9] my-1" />
                                        <button
                                            type="button"
                                            onClick={handleLogout}
                                            className="px-4 py-2 rounded-lg text-xs font-semibold text-[#ba1a1a] hover:bg-[#ffdad6] hover:text-[#93000a] transition-colors flex items-center justify-between text-left cursor-pointer"
                                        >
                                            Keluar
                                            <span className="material-symbols-outlined text-base text-[#ba1a1a]">
                                                logout
                                            </span>
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </header>

            {/* ============================================================== */}
            {/* MAIN CONTENT AREA */}
            {/* ============================================================== */}
            <main className="w-full pt-20 bg-[#f7fafa] flex-1">
                <div className="flex flex-col w-full">
                    {/* Toast Notification Banner */}
                    {showAlert && (
                        <div className="w-full max-w-[1440px] mx-auto px-4 lg:px-8 pt-4">
                            <div className="flex items-center justify-between bg-white px-6 py-3 rounded-2xl shadow-xs border border-[#e0e3e3]/60">
                                <div className="flex items-center gap-3">
                                    <span
                                        className="material-symbols-outlined text-[#006a62] text-xl"
                                        style={{ fontVariationSettings: "'FILL' 1" }}
                                    >
                                        check_circle
                                    </span>
                                    <span className="text-sm text-[#181c1d]">
                                        Perubahan berhasil disimpan! Data profil Anda telah dimutakhirkan secara langsung di platform.
                                    </span>
                                </div>
                                <button
                                    onClick={() => setShowAlert(false)}
                                    className="text-[#404849] hover:text-[#181c1d] transition-colors flex items-center cursor-pointer"
                                    type="button"
                                    aria-label="Tutup notifikasi"
                                >
                                    <span className="material-symbols-outlined text-lg">close</span>
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Header Breadcrumb & Profile Completeness Strip */}
                    <div className="w-full max-w-[1440px] mx-auto px-4 lg:px-8 py-4">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 pb-2">
                            <div className="flex items-center gap-1.5 text-xs text-[#404849]">
                                <Link href="/dashboard" className="hover:text-[#003739] transition-colors">
                                    Ruang Saya
                                </Link>
                                <span className="material-symbols-outlined text-xs text-[#707979]">chevron_right</span>
                                <span className="text-[#003739] font-semibold">Profil Talenta</span>
                            </div>
                            <div className="flex items-center gap-4 text-xs text-[#404849]">
                                <span>Terakhir diperbarui: Hari ini, 14:20 WIB</span>
                                <span className="w-1.5 h-1.5 rounded-full bg-[#bfc8c8]" />
                                <a className="text-[#006a62] hover:underline font-semibold" href="#">
                                    Panduan Verifikasi Kampus
                                </a>
                            </div>
                        </div>

                        {/* Progress Completeness Bar */}
                        <div className="bg-white p-4 md:p-6 rounded-2xl shadow-xs border border-[#e0e3e3]/60 flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div className="flex items-center gap-4 flex-1">
                                <div className="w-12 h-12 rounded-full bg-[#7bf7e8]/30 flex items-center justify-center shrink-0">
                                    <span className="material-symbols-outlined text-[#003739] text-2xl">
                                        verified_user
                                    </span>
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center justify-between mb-1">
                                        <span className="text-base font-semibold text-[#003739]">
                                            Kelengkapan Profil: 70% Lengkap
                                        </span>
                                        <span className="text-xs text-[#404849]">Langkah 3 dari 4 Diselesaikan</span>
                                    </div>
                                    <div className="w-full h-2.5 bg-[#e6e9e9] rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-[#006a62] rounded-full transition-all duration-500"
                                            style={{ width: '70%' }}
                                        />
                                    </div>
                                    <p className="text-xs text-[#404849] mt-1.5">
                                        Tambahkan minimal 1 studi kasus portofolio desain untuk mencapai 100% dan membuka lencana{' '}
                                        <span className="font-semibold text-[#003739]">
                                            Rekomendasi Utama Klien
                                        </span>.
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
                                <Link
                                    href={route('freelancer-profile.pendidikan-pengalaman')}
                                    className="px-4 py-2 rounded-full text-xs font-semibold text-[#404849] hover:text-[#003739] hover:bg-[#ebeeee] transition-colors cursor-pointer"
                                >
                                    Pendidikan & Pengalaman
                                </Link>
                                <Link
                                    href={route('portofolio.index')}
                                    className="px-4 py-2 rounded-full text-xs font-semibold bg-[#0b4f52] text-white hover:bg-[#003739] transition-all shadow-xs cursor-pointer inline-flex items-center gap-1"
                                >
                                    Unggah Portofolio (+30%)
                                </Link>
                            </div>
                        </div>
                    </div>

                    {/* ============================================================== */}
                    {/* MAIN 2-COLUMN DESKTOP GRID */}
                    {/* ============================================================== */}
                    <div className="w-full max-w-[1440px] mx-auto px-4 lg:px-8 pb-10">
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                            {/* -------------------------------------------------------- */}
                            {/* LEFT COLUMN: Profile Overview Card (4 Cols) */}
                            {/* -------------------------------------------------------- */}
                            <div className="lg:col-span-4 flex flex-col gap-4">
                                <div className="bg-white rounded-2xl p-6 shadow-xs border border-[#e0e3e3]/60 flex flex-col items-center text-center relative">
                                    {/* Quick Status Chip */}
                                    <div className="absolute top-6 right-6">
                                        <span className="px-2.5 py-1 rounded-full text-[11px] bg-[#7bf7e8]/40 text-[#0b4f52] font-semibold inline-flex items-center gap-1.5">
                                            <span className="w-2 h-2 rounded-full bg-[#006a62] inline-block" /> Siap Proyek
                                        </span>
                                    </div>

                                    {/* Avatar Section */}
                                    <div className="relative mt-2">
                                        <img
                                            alt={`Foto Profil ${profile.name}`}
                                            className="w-28 h-28 rounded-full object-cover shadow-sm ring-4 ring-[#e6e9e9]"
                                            src={
                                                photoPreviewUrl ??
                                                (profile.foto_path
                                                    ? route('freelancer-profile.photo')
                                                    : 'https://lh3.googleusercontent.com/aida-public/AB6AXuCYfvzIvEKdREWSxDSRbgOspvch86I7TpndXJuXKz7kNhrg8KhPWcNIHF3Ts23QZkQopcn3hGKupKsUnvc1jslJHKv0fO7njs3BgbdyPp5Kq4SXKkZzlSpMvMow2JBMTJ3-SU0eT6fM9IoJpupMQ5HDGefvV6_vsK3E4pmtCeX56AvMC4HOwq2FwNUOxHXiBCrVB7epVWZ6g_7hzWM2usvkU9SV5tVKoid7pgi6X3tLgaRDJruFrWJqrQ')
                                            }
                                        />
                                        <button
                                            onClick={() => fileInputRef.current?.click()}
                                            className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-[#0b4f52] text-white flex items-center justify-center shadow-md hover:bg-[#003739] transition-colors cursor-pointer"
                                            title="Unggah Foto Baru"
                                            type="button"
                                        >
                                            <span className="material-symbols-outlined text-base">photo_camera</span>
                                        </button>
                                        <input
                                            ref={fileInputRef}
                                            type="file"
                                            accept=".jpg,.jpeg,.png,.webp"
                                            className="hidden"
                                            onChange={(e) => handlePhotoChange(e.target.files?.[0] ?? null)}
                                        />
                                    </div>

                                    {/* Profile Actions for Photo */}
                                    <div className="flex items-center gap-2 mt-2 text-xs">
                                        <button
                                            onClick={() => fileInputRef.current?.click()}
                                            className="text-[#003739] hover:text-[#006a62] font-semibold transition-colors cursor-pointer"
                                            type="button"
                                        >
                                            Ubah Foto
                                        </button>
                                        <span className="text-[#bfc8c8]">•</span>
                                        <button
                                            onClick={() => setShowDeletePhotoConfirm(true)}
                                            className="text-[#ba1a1a] hover:underline transition-colors cursor-pointer font-medium"
                                            type="button"
                                        >
                                            Hapus Foto
                                        </button>
                                    </div>

                                    {selectedPhotoFile && (
                                        <div className="mt-2 text-[11px] text-[#404849] bg-[#f1f4f4] px-2.5 py-1 rounded-full">
                                            Berkas dipilih: {selectedPhotoFile.name}
                                        </div>
                                    )}
                                    <InputError message={profileErrors.foto} className="mt-1" />

                                    {/* Name and Badges */}
                                    <div className="mt-4 flex flex-col items-center">
                                        <div className="flex items-center gap-1.5">
                                            <h2 className="text-xl font-bold text-[#181c1d]">{profile.name}</h2>
                                            <span
                                                className="material-symbols-outlined text-[#006a62] text-lg"
                                                style={{ fontVariationSettings: "'FILL' 1" }}
                                                title="Identitas KTP & Kampus Terverifikasi"
                                            >
                                                verified
                                            </span>
                                        </div>
                                        <p className="text-xs text-[#404849] mt-0.5">{headline}</p>
                                        <div className="mt-1 flex flex-wrap items-center justify-center gap-1.5">
                                            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#0b4f52] text-white">
                                                Tingkat: {profile.tingkat_pengalaman ?? 'Pemula'}
                                            </span>
                                            <span className="px-2.5 py-0.5 rounded-full text-[11px] bg-[#ebeeee] text-[#404849]">
                                                ID Talenta #JM-{profile.id ? profile.id.toString().padStart(4, '0') : '8492'}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Rating & Metric Counters */}
                                    <div className="w-full grid grid-cols-2 gap-2 bg-[#f1f4f4] p-2 rounded-xl mt-4">
                                        <div className="flex flex-col items-center py-1">
                                            <div className="flex items-center gap-1 text-[#181c1d] font-semibold">
                                                <span
                                                    className="material-symbols-outlined text-sm text-amber-500"
                                                    style={{ fontVariationSettings: "'FILL' 1" }}
                                                >
                                                    star
                                                </span>
                                                <span className="text-sm">4,8</span>
                                                <span className="text-[11px] text-[#404849] font-normal">(12 ulasan)</span>
                                            </div>
                                            <span className="text-[11px] text-[#404849] mt-0.5">Kepuasan Klien</span>
                                        </div>
                                        <div className="flex flex-col items-center py-1">
                                            <span className="text-sm text-[#181c1d] font-semibold">
                                                {profile.total_bulan_pengalaman > 0
                                                    ? `${profile.total_bulan_pengalaman} Bulan`
                                                    : pengalaman.length > 0
                                                      ? `${pengalaman.length * 4} Bulan`
                                                      : '8 Bulan'}
                                            </span>
                                            <span className="text-[11px] text-[#404849] mt-0.5">Total Pengalaman</span>
                                        </div>
                                    </div>

                                    {/* Location and Availability */}
                                    <div className="w-full flex flex-col gap-1.5 text-left mt-4 pt-3 bg-[#f1f4f4]/60 rounded-xl p-2.5 text-xs text-[#181c1d]">
                                        <div className="flex items-start gap-2">
                                            <span className="material-symbols-outlined text-base text-[#003739] shrink-0 mt-0.5">
                                                location_on
                                            </span>
                                            <span>Malang, Jawa Timur (WIB) • Terbuka untuk Remote & Hybrid</span>
                                        </div>
                                        <div className="flex items-start gap-2">
                                            <span className="material-symbols-outlined text-base text-[#006a62] shrink-0 mt-0.5">
                                                school
                                            </span>
                                            <span>
                                                {pendidikan.length > 0
                                                    ? `${pendidikan[0].jurusan}, ${pendidikan[0].institusi}`
                                                    : 'S1 Sistem Informasi (Semester Akhir), Univ. Brawijaya'}
                                            </span>
                                        </div>
                                        <div className="flex items-start gap-2">
                                            <span className="material-symbols-outlined text-base text-[#003739] shrink-0 mt-0.5">
                                                security
                                            </span>
                                            <span>Rekening Bersama JobMate Terjamin (Escrow Verified)</span>
                                        </div>
                                    </div>

                                    {/* Verified Attributes Badges */}
                                    <div className="w-full flex flex-col gap-1.5 mt-4 text-left">
                                        <div className="flex items-center justify-between py-1 px-3 rounded-xl bg-[#ebeeee]">
                                            <span className="text-xs text-[#181c1d] flex items-center gap-1.5">
                                                <span
                                                    className="material-symbols-outlined text-sm text-[#006a62]"
                                                    style={{ fontVariationSettings: "'FILL' 1" }}
                                                >
                                                    check_circle
                                                </span>{' '}
                                                Jalur Akademik Resmi
                                            </span>
                                            <span className="text-xs text-[#003739] font-semibold">Valid</span>
                                        </div>
                                        <div className="flex items-center justify-between py-1 px-3 rounded-xl bg-[#ebeeee]">
                                            <span className="text-xs text-[#181c1d] flex items-center gap-1.5">
                                                <span
                                                    className="material-symbols-outlined text-sm text-[#006a62]"
                                                    style={{ fontVariationSettings: "'FILL' 1" }}
                                                >
                                                    check_circle
                                                </span>{' '}
                                                Portofolio Terkurasi Tim
                                            </span>
                                            <span className="text-xs text-[#003739] font-semibold">
                                                {portofolio.length > 0 ? `${portofolio.length} Karya` : '2 Karya'}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Public Toggle Switch */}
                                    <div className="w-full mt-4 pt-2 flex items-center justify-between bg-[#e6e9e9]/50 p-2.5 rounded-xl">
                                        <div className="flex flex-col text-left">
                                            <span className="text-xs font-semibold text-[#181c1d]">
                                                Mode Tampilan Publik
                                            </span>
                                            <span className="text-[11px] text-[#404849]">
                                                Pratinjau seperti dilihat UMKM
                                            </span>
                                        </div>
                                        <label className="relative inline-flex items-center cursor-pointer">
                                            <input
                                                className="sr-only peer"
                                                id="publicToggle"
                                                type="checkbox"
                                                checked={publicModeActive}
                                                onChange={(e) => {
                                                    setPublicModeActive(e.target.checked);
                                                    if (e.target.checked) {
                                                        window.open(
                                                            route('freelancer-profile.show', profile.user_id),
                                                            '_blank'
                                                        );
                                                    }
                                                }}
                                            />
                                            <div className="w-11 h-6 bg-[#e0e3e3] peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white peer-checked:bg-[#006a62] after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all" />
                                        </label>
                                    </div>
                                </div>

                                {/* Quick Summary Box: Mini Performance Metrics */}
                                <div className="bg-white rounded-2xl p-4 shadow-xs border border-[#e0e3e3]/60">
                                    <h3 className="text-sm font-semibold text-[#003739] mb-3 flex items-center gap-2">
                                        <span className="material-symbols-outlined text-lg text-[#006a62]">
                                            trending_up
                                        </span>{' '}
                                        Ringkasan Aktivitas
                                    </h3>
                                    <div className="space-y-2 text-xs">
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

                            {/* -------------------------------------------------------- */}
                            {/* RIGHT COLUMN: Edit Form / Profile Settings (8 Cols) */}
                            {/* -------------------------------------------------------- */}
                            <div className="lg:col-span-8 flex flex-col gap-6">
                                <div className="bg-white rounded-2xl p-6 shadow-xs border border-[#e0e3e3]/60">
                                    {/* Card Header & View Tabs */}
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#e6e9e9]">
                                        <div>
                                            <h1 className="text-2xl font-bold text-[#003739] tracking-tight">
                                                Sunting Informasi Profil
                                            </h1>
                                            <p className="text-xs text-[#404849] mt-0.5">
                                                Perbarui deskripsi, keterampilan teknis, dan tautan portofolio untuk menarik perhatian klien.
                                            </p>
                                        </div>
                                        <div className="flex items-center bg-[#ebeeee] p-1 rounded-full shrink-0">
                                            <button
                                                className="px-4 py-1.5 rounded-full text-xs font-semibold bg-white text-[#003739] shadow-xs cursor-pointer"
                                                type="button"
                                            >
                                                Mode Edit
                                            </button>
                                            <a
                                                href={route('freelancer-profile.show', profile.user_id)}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="px-4 py-1.5 rounded-full text-xs font-semibold text-[#404849] hover:text-[#181c1d] transition-colors flex items-center gap-1 cursor-pointer"
                                            >
                                                <span className="material-symbols-outlined text-sm">visibility</span>
                                                Tinjau Publik
                                            </a>
                                        </div>
                                    </div>

                                    {/* Edit Form Fields */}
                                    <form className="flex flex-col gap-6 mt-4" onSubmit={submitProfile}>
                                        {/* Field 1 & 2: Full Name & Headline */}
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div className="flex flex-col gap-1.5">
                                                <label className="text-xs font-semibold text-[#181c1d] flex items-center justify-between" htmlFor="fullName">
                                                    <span>
                                                        Nama Lengkap <span className="text-[#ba1a1a]">*</span>
                                                    </span>
                                                    <span className="text-[11px] text-[#006a62] font-medium flex items-center gap-1">
                                                        <span className="material-symbols-outlined text-xs">lock</span> Sesuai KTP
                                                    </span>
                                                </label>
                                                <div className="relative">
                                                    <input
                                                        readOnly
                                                        className="w-full h-12 px-4 rounded-xl bg-[#f1f4f4] text-[#181c1d] text-sm focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#006a62] transition-all cursor-not-allowed"
                                                        id="fullName"
                                                        type="text"
                                                        value={profile.name}
                                                    />
                                                    <span className="material-symbols-outlined absolute right-4 top-3.5 text-[#006a62] text-lg">
                                                        check
                                                    </span>
                                                </div>
                                                <span className="text-[11px] text-[#404849]">
                                                    Nama resmi digunakan untuk penerbitan invoice & pencairan saldo Dompet JobMate.
                                                </span>
                                            </div>

                                            <div className="flex flex-col gap-1.5">
                                                <label className="text-xs font-semibold text-[#181c1d]" htmlFor="headline">
                                                    Judul Profesional / Headline <span className="text-[#ba1a1a]">*</span>
                                                </label>
                                                <input
                                                    className="w-full h-12 px-4 rounded-xl bg-[#f1f4f4] text-[#181c1d] text-sm focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#006a62] transition-all"
                                                    id="headline"
                                                    placeholder="misal: Junior UI Designer / WordPress Specialist"
                                                    type="text"
                                                    value={headline}
                                                    onChange={(e) => setHeadline(e.target.value)}
                                                />
                                                <span className="text-[11px] text-[#404849]">
                                                    Deskripsi 1 baris yang langsung muncul di hasil pencarian UMKM.
                                                </span>
                                            </div>
                                        </div>

                                        {/* Field 3: Bio / Tentang Saya with Character Counter */}
                                        <div className="flex flex-col gap-1.5">
                                            <div className="flex items-center justify-between">
                                                <label className="text-xs font-semibold text-[#181c1d]" htmlFor="bio">
                                                    Deskripsi Diri (Tentang Saya) <span className="text-[#ba1a1a]">*</span>
                                                </label>
                                                <span className="text-[11px] text-[#404849]">Format Teks Ringkas</span>
                                            </div>
                                            <textarea
                                                className="w-full p-4 rounded-xl bg-[#f1f4f4] text-[#181c1d] text-sm focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#006a62] transition-all resize-none leading-relaxed"
                                                id="bio"
                                                rows={6}
                                                value={bioData.bio ?? ''}
                                                onChange={(e) => setBioData('bio', e.target.value)}
                                                maxLength={1000}
                                            />
                                            <InputError message={profileErrors.bio} />
                                            <div className="flex items-center justify-between mt-1">
                                                <span className="text-[11px] text-[#404849]">
                                                    Saran: Jelaskan solusi yang bisa Anda berikan, bukan sekadar daftar teori perkuliahan.
                                                </span>
                                                <span className="text-[11px] text-[#003739] font-semibold">
                                                    {(bioData.bio ?? '').length} / 1.000 karakter
                                                </span>
                                            </div>
                                        </div>

                                        {/* Field 4: Skills / Categories Tags */}
                                        <div className="flex flex-col gap-2">
                                            <div className="flex items-center justify-between">
                                                <label className="text-xs font-semibold text-[#181c1d]">
                                                    Bidang Keahlian & Alat Desain (Maksimal 10)
                                                </label>
                                                <span className="text-[11px] text-[#006a62] font-semibold">
                                                    {tags.length}/10 Keahlian
                                                </span>
                                            </div>
                                            <div className="p-3 rounded-xl bg-[#f1f4f4] flex flex-wrap gap-2 items-center min-h-[56px]">
                                                {tags.map((tag) => (
                                                    <span
                                                        key={tag}
                                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0b4f52] text-white text-xs font-medium shadow-xs"
                                                    >
                                                        {tag}
                                                        <button
                                                            className="hover:text-[#7bf7e8] transition-colors flex items-center cursor-pointer"
                                                            type="button"
                                                            onClick={() => removeTag(tag)}
                                                            aria-label={`Hapus ${tag}`}
                                                        >
                                                            <span className="material-symbols-outlined text-sm">close</span>
                                                        </button>
                                                    </span>
                                                ))}

                                                {tags.length < 10 && (
                                                    <input
                                                        className="bg-transparent text-xs px-2 py-1 text-[#181c1d] focus:outline-hidden min-w-[220px]"
                                                        placeholder="Ketik keahlian lalu tekan Enter..."
                                                        type="text"
                                                        value={newTagInput}
                                                        onChange={(e) => setNewTagInput(e.target.value)}
                                                        onKeyDown={handleAddTagKeyDown}
                                                    />
                                                )}
                                            </div>
                                        </div>

                                        {/* Field 5: External Links & Portfolio Repositories */}
                                        <div className="flex flex-col gap-2">
                                            <label className="text-xs font-semibold text-[#181c1d]">
                                                Tautan Portofolio & Media Profesional
                                            </label>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                {/* GitHub Input */}
                                                <div className="flex items-center rounded-xl bg-[#f1f4f4] px-4 h-12 focus-within:ring-2 focus-within:ring-[#006a62] focus-within:bg-white transition-all">
                                                    <span className="text-xs text-[#404849] select-none mr-1.5 font-medium">
                                                        github.com/
                                                    </span>
                                                    <input
                                                        className="w-full bg-transparent text-sm text-[#181c1d] focus:outline-hidden"
                                                        placeholder="username"
                                                        type="text"
                                                        value={githubUrl}
                                                        onChange={(e) => setGithubUrl(e.target.value)}
                                                    />
                                                    <span className="material-symbols-outlined text-[#006a62] text-base shrink-0">
                                                        link
                                                    </span>
                                                </div>

                                                {/* LinkedIn Input */}
                                                <div className="flex items-center rounded-xl bg-[#f1f4f4] px-4 h-12 focus-within:ring-2 focus-within:ring-[#006a62] focus-within:bg-white transition-all">
                                                    <span className="text-xs text-[#404849] select-none mr-1.5 font-medium">
                                                        linkedin.com/in/
                                                    </span>
                                                    <input
                                                        className="w-full bg-transparent text-sm text-[#181c1d] focus:outline-hidden"
                                                        placeholder="id-profil"
                                                        type="text"
                                                        value={linkedinUrl}
                                                        onChange={(e) => setLinkedinUrl(e.target.value)}
                                                    />
                                                    <span className="material-symbols-outlined text-[#006a62] text-base shrink-0">
                                                        link
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Dribbble / Figma community Link */}
                                            <div className="flex items-center rounded-xl bg-[#f1f4f4] px-4 h-12 focus-within:ring-2 focus-within:ring-[#006a62] focus-within:bg-white transition-all">
                                                <span className="text-xs text-[#404849] select-none mr-1.5 font-medium">
                                                    figma.com/@
                                                </span>
                                                <input
                                                    className="w-full bg-transparent text-sm text-[#181c1d] focus:outline-hidden"
                                                    placeholder="handle-figma"
                                                    type="text"
                                                    value={figmaUrl}
                                                    onChange={(e) => setFigmaUrl(e.target.value)}
                                                />
                                                <span className="material-symbols-outlined text-[#006a62] text-base shrink-0">
                                                    palette
                                                </span>
                                            </div>
                                        </div>

                                        {/* Field 6: Work Preferences / Mode Segmented */}
                                        <div className="flex flex-col gap-2 pt-1">
                                            <label className="text-xs font-semibold text-[#181c1d]">
                                                Preferensi Mode Pekerjaan di JobMate
                                            </label>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                {/* Card 1: Mode Freelance */}
                                                <div
                                                    onClick={() => setWorkMode('freelance')}
                                                    className={`p-4 rounded-xl flex items-start gap-3 relative cursor-pointer border transition-all ${
                                                        workMode === 'freelance'
                                                            ? 'bg-[#7bf7e8]/20 border-[#006a62]'
                                                            : 'bg-[#f1f4f4] border-transparent'
                                                    }`}
                                                >
                                                    <input
                                                        checked={workMode === 'freelance'}
                                                        onChange={() => setWorkMode('freelance')}
                                                        className="mt-1 text-[#006a62] focus:ring-[#006a62] h-4 w-4"
                                                        id="prefFreelance"
                                                        name="preference"
                                                        type="radio"
                                                    />
                                                    <div className="flex flex-col">
                                                        <label
                                                            className="text-sm font-semibold text-[#003739] cursor-pointer"
                                                            htmlFor="prefFreelance"
                                                        >
                                                            Mode Freelance (Aktif)
                                                        </label>
                                                        <p className="text-xs text-[#404849] mt-0.5">
                                                            Fokus pada proyek lepas, gig per milestone, dan pembayaran terproteksi rekening bersama.
                                                        </p>
                                                        <span className="mt-2 inline-flex items-center gap-1 text-[11px] text-[#006a62] font-semibold">
                                                            <span className="w-2 h-2 rounded-full bg-[#006a62] inline-block" /> Menerima Order UMKM
                                                        </span>
                                                    </div>
                                                </div>

                                                {/* Card 2: Mode Karier */}
                                                <div
                                                    onClick={() => setWorkMode('karier')}
                                                    className={`p-4 rounded-xl flex items-start gap-3 relative cursor-pointer border transition-all ${
                                                        workMode === 'karier'
                                                            ? 'bg-[#7bf7e8]/20 border-[#006a62]'
                                                            : 'bg-[#f1f4f4] border-transparent'
                                                    }`}
                                                >
                                                    <input
                                                        checked={workMode === 'karier'}
                                                        onChange={() => setWorkMode('karier')}
                                                        className="mt-1 text-[#006a62] focus:ring-[#006a62] h-4 w-4"
                                                        id="prefKarier"
                                                        name="preference"
                                                        type="radio"
                                                    />
                                                    <div className="flex flex-col">
                                                        <label
                                                            className="text-sm font-semibold text-[#181c1d] cursor-pointer"
                                                            htmlFor="prefKarier"
                                                        >
                                                            Mode Karier (Tersedia)
                                                        </label>
                                                        <p className="text-xs text-[#404849] mt-0.5">
                                                            Terbuka untuk tawaran magang bersertifikat MBKM atau kontrak junior full-time.
                                                        </p>
                                                        <span className="mt-2 inline-flex items-center gap-1 text-[11px] text-[#404849] font-medium">
                                                            Status: Siap Wawancara
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Bottom Actions Bar */}
                                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-[#e6e9e9]">
                                            <div className="flex items-center gap-3">
                                                {/* Primary Action Button */}
                                                <button
                                                    className="px-8 py-3 rounded-full bg-[#006a62] text-white text-sm font-semibold hover:bg-[#005049] transition-all shadow-xs flex items-center gap-2 cursor-pointer disabled:opacity-50"
                                                    type="submit"
                                                    disabled={profileProcessing}
                                                >
                                                    <span className="material-symbols-outlined text-lg">save</span>
                                                    {profileProcessing ? 'Menyimpan...' : 'Simpan Profil'}
                                                </button>

                                                {/* Secondary Cancel Button */}
                                                <button
                                                    className="px-6 py-3 rounded-full bg-[#ebeeee] text-[#181c1d] text-sm font-semibold hover:bg-[#e0e3e3] transition-colors cursor-pointer"
                                                    type="button"
                                                    onClick={() => resetBioForm()}
                                                >
                                                    Batal
                                                </button>
                                            </div>

                                            {/* Preview Button Right Side */}
                                            <a
                                                href={route('freelancer-profile.show', profile.user_id)}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="px-6 py-3 rounded-full text-[#003739] hover:bg-[#f1f4f4] text-sm font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer"
                                            >
                                                <span className="material-symbols-outlined text-lg">preview</span>
                                                Pratinjau Publik
                                            </a>
                                        </div>
                                    </form>
                                </div>

                                {/* Portofolio Showcase Strip Preview Card */}
                                <div className="bg-white rounded-2xl p-6 shadow-xs border border-[#e0e3e3]/60">
                                    <div className="flex items-center justify-between mb-4">
                                        <div>
                                            <h3 className="text-lg font-bold text-[#003739]">
                                                Karya & Studi Kasus Portofolio ({portofolio.length > 0 ? portofolio.length : 2})
                                            </h3>
                                            <p className="text-xs text-[#404849]">
                                                Karya ini dapat dilihat langsung oleh calon klien saat Anda mengirimkan penawaran proposal.
                                            </p>
                                        </div>
                                        <Link
                                            href={route('portofolio.index')}
                                            className="px-4 py-2 rounded-full bg-[#ebeeee] text-[#003739] hover:bg-[#e0e3e3] text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer"
                                        >
                                            <span className="material-symbols-outlined text-base">add_circle</span>{' '}
                                            Kelola Portofolio
                                        </Link>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {/* Project 1 */}
                                        <div className="bg-[#f1f4f4] rounded-2xl overflow-hidden flex flex-col group border border-[#e0e3e3]/40">
                                            <div
                                                className="h-36 bg-cover bg-center relative"
                                                style={{
                                                    backgroundImage:
                                                        "url('https://lh3.googleusercontent.com/aida-public/AB6AXuBUUl_CDTq_C1xFd2WLQcPodpg_rJATB1KG7t8SFLZ7a692QiSGPyav3xacG1Eqy_zk_FuiQTtbVms_wcjzaEXbzXv1OQ7r-BPAmKDy0wgA32Oet8i97I5e9t4Oj4LJkGx_6v_BKgt_eFY6j53uN5Fhrup9ruczxdJxaaJZxqnSqaIiLgcjz5LgV7ZnrXDFWwVEUlNcB0o8FPdCL8rbYzuPlR8A9hUFyaE6OkrPsltHPZfTW35poLxsmw')",
                                                }}
                                            >
                                                <span className="absolute top-2 left-2 px-2.5 py-0.5 rounded-full bg-[#0b4f52] text-white text-[11px] font-medium">
                                                    E-Commerce UMKM
                                                </span>
                                            </div>
                                            <div className="p-4 flex flex-col justify-between flex-1">
                                                <div>
                                                    <h4 className="text-sm font-semibold text-[#181c1d] group-hover:text-[#003739] transition-colors">
                                                        Redesain Web Kopi Sumber Urip
                                                    </h4>
                                                    <p className="text-xs text-[#404849] mt-1 line-clamp-2 leading-relaxed">
                                                        Perancangan antarmuka toko online responsif dan flow checkout cepat via WhatsApp API untuk produsen kopi lokal Malang.
                                                    </p>
                                                </div>
                                                <div className="mt-3 flex items-center justify-between text-xs">
                                                    <span className="text-[11px] text-[#006a62] font-semibold flex items-center gap-1">
                                                        <span className="material-symbols-outlined text-sm">verified</span>
                                                        Tervalidasi Klien
                                                    </span>
                                                    <button
                                                        onClick={openAddPortofolio}
                                                        className="text-[#003739] hover:underline text-xs font-semibold cursor-pointer"
                                                        type="button"
                                                    >
                                                        Edit Karya
                                                    </button>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Project 2 */}
                                        <div className="bg-[#f1f4f4] rounded-2xl overflow-hidden flex flex-col group border border-[#e0e3e3]/40">
                                            <div
                                                className="h-36 bg-cover bg-center relative"
                                                style={{
                                                    backgroundImage:
                                                        "url('https://lh3.googleusercontent.com/aida-public/AB6AXuCkBmb9-QQAaT3RbQeib5YVsVgy0CCip_9bLGk0dBxBVMG_SUrYU0Ji2bDVHBYFMnQqnzGivsti4nukqxxSMJ3ad49ryCE7ZNVdBrVO3V8-H-0SSET8jbZg49fZkZb6TmgIHAppTc5OYyazlXHn95QukRRprwKzDQIENK8PRx7npRTguO4xunB28kFH3H2VVmvJY62qDwbQo1Bb8REzGFFwQT6AtbU-7NIdT91C9iAGtHQyenlDJA0XtA')",
                                                }}
                                            >
                                                <span className="absolute top-2 left-2 px-2.5 py-0.5 rounded-full bg-[#0b4f52] text-white text-[11px] font-medium">
                                                    Mobile UI/UX
                                                </span>
                                            </div>
                                            <div className="p-4 flex flex-col justify-between flex-1">
                                                <div>
                                                    <h4 className="text-sm font-semibold text-[#181c1d] group-hover:text-[#003739] transition-colors">
                                                        Aplikasi Bank Sampah Mandiri
                                                    </h4>
                                                    <p className="text-xs text-[#404849] mt-1 line-clamp-2 leading-relaxed">
                                                        Konsep prototipe aplikasi mobile pelaporan dan penjemputan daur ulang sampah tingkat rukun warga di Jawa Timur.
                                                    </p>
                                                </div>
                                                <div className="mt-3 flex items-center justify-between text-xs">
                                                    <span className="text-[11px] text-[#006a62] font-semibold flex items-center gap-1">
                                                        <span className="material-symbols-outlined text-sm">verified</span>
                                                        Tervalidasi Kampus
                                                    </span>
                                                    <button
                                                        onClick={openAddPortofolio}
                                                        className="text-[#003739] hover:underline text-xs font-semibold cursor-pointer"
                                                        type="button"
                                                    >
                                                        Edit Karya
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            {/* ============================================================== */}
            {/* FOOTER (STITCH DESIGN) */}
            {/* ============================================================== */}
            <footer className="w-full bg-[#f1f4f4] border-t border-[#e0e3e3]/60">
                <div className="max-w-[1440px] mx-auto px-4 lg:px-8 py-8 flex flex-col md:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-2">
                        <span className="text-xl font-bold text-[#003739]">JobMate</span>
                        <span className="text-xs text-[#404849]">
                            © 2025 JobMate Indonesia. Platform Karier & Proyek Terpercaya.
                        </span>
                    </div>
                    <div className="flex items-center gap-6">
                        <a className="text-xs text-[#404849] hover:text-[#003739] transition-colors" href="#">
                            Ketentuan Layanan
                        </a>
                        <a className="text-xs text-[#404849] hover:text-[#003739] transition-colors" href="#">
                            Kebijakan Privasi
                        </a>
                        <a className="text-xs text-[#404849] hover:text-[#003739] transition-colors" href="#">
                            Pusat Bantuan
                        </a>
                    </div>
                </div>
            </footer>

            {/* ============================================================== */}
            {/* MODALS & DIALOGS */}
            {/* ============================================================== */}

            {/* 1. Modal Hapus Foto Profil Confirmation */}
            <Dialog open={showDeletePhotoConfirm} onOpenChange={setShowDeletePhotoConfirm}>
                <DialogContent className="sm:max-w-md bg-white rounded-2xl">
                    <DialogHeader>
                        <DialogTitle className="text-base font-bold text-[#181c1d]">
                            Hapus Foto Profil?
                        </DialogTitle>
                        <DialogDescription className="text-xs text-[#707979]">
                            Foto profil Anda akan dihapus permanen dari server dan digantikan dengan avatar bawaan. Tindakan ini tidak dapat dibatalkan.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="mt-4 flex gap-2 justify-end">
                        <DialogClose asChild>
                            <button
                                type="button"
                                className="rounded-xl border border-[#bfc8c8] px-4 py-2 text-xs font-semibold text-[#404849] hover:bg-[#f1f4f4]"
                            >
                                Batal
                            </button>
                        </DialogClose>
                        <button
                            type="button"
                            onClick={handleDeletePhoto}
                            className="rounded-xl bg-[#ba1a1a] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#93000a]"
                        >
                            Ya, Hapus Foto
                        </button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* 2. Modal Tambah / Edit Portofolio */}
            <Dialog open={showPortofolioModal} onOpenChange={setShowPortofolioModal}>
                <DialogContent className="sm:max-w-lg bg-white rounded-2xl">
                    <DialogHeader>
                        <DialogTitle className="text-base font-bold text-[#181c1d]">
                            {editingPortofolio ? 'Sunting Item Portofolio' : 'Tambah Portofolio / Studi Kasus'}
                        </DialogTitle>
                        <DialogDescription className="text-xs text-[#707979]">
                            Tampilkan hasil karya terbaik Anda untuk meningkatkan kepercayaan calon klien UMKM.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={submitPortofolio} className="mt-4 space-y-4 text-xs">
                        <div>
                            <label htmlFor="portofolio_judul" className="font-semibold text-[#181c1d]">
                                Judul Portofolio / Proyek *
                            </label>
                            <input
                                id="portofolio_judul"
                                type="text"
                                required
                                value={portofolioForm.judul}
                                onChange={(e) => setPortofolioForm('judul', e.target.value)}
                                placeholder="misal: Redesain Aplikasi Mobile Bank Sampah"
                                className="mt-1.5 w-full rounded-xl border border-[#bfc8c8] px-3 py-2 text-sm text-[#181c1d] focus:border-[#003739] focus:outline-hidden"
                            />
                            <InputError message={portofolioErrors.judul} />
                        </div>

                        <div>
                            <label htmlFor="portofolio_deskripsi" className="font-semibold text-[#181c1d]">
                                Deskripsi Proyek
                            </label>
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
                            <label htmlFor="portofolio_tautan" className="font-semibold text-[#181c1d]">
                                Tautan Demo / Live Preview / Figma (Opsional)
                            </label>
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
                            <label htmlFor="portofolio_berkas" className="font-semibold text-[#181c1d]">
                                Unggah Berkas Bukti / Gambar (Opsional)
                            </label>
                            <input
                                id="portofolio_berkas"
                                type="file"
                                accept=".pdf,.jpg,.jpeg,.png"
                                onChange={(e) => setPortofolioForm('berkas', e.target.files?.[0] ?? null)}
                                className="mt-1.5 w-full rounded-xl border border-[#bfc8c8] p-2 text-xs text-[#181c1d]"
                            />
                            <p className="mt-1 text-[11px] text-[#707979]">
                                Format: PDF, JPG, JPEG, PNG. Maksimal 5 MB.
                            </p>
                            <InputError message={portofolioErrors.berkas} />
                        </div>

                        <DialogFooter className="mt-5 flex gap-2 justify-end">
                            <DialogClose asChild>
                                <button
                                    type="button"
                                    className="rounded-xl border border-[#bfc8c8] px-4 py-2 font-semibold text-[#404849] hover:bg-[#f1f4f4]"
                                >
                                    Batal
                                </button>
                            </DialogClose>
                            <button
                                type="submit"
                                disabled={portofolioProcessing}
                                className="rounded-xl bg-[#003739] px-5 py-2 font-semibold text-white shadow-xs hover:bg-[#0b4f52] disabled:opacity-50"
                            >
                                {portofolioProcessing ? 'Menyimpan...' : 'Simpan'}
                            </button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
}
