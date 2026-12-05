import { Head, Link, router, useForm } from '@inertiajs/react';
import { FormEventHandler, useState } from 'react';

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

interface Props {
    profile: FreelancerProfileData;
    pendidikan: RiwayatPendidikanItem[];
    pengalaman: PengalamanKerjaItem[];
}

export default function PendidikanPengalamanPage({ profile, pendidikan = [], pengalaman = [] }: Props) {
    // Mode header switch (Mode Karier / Mode Freelance)
    const [topMode, setTopMode] = useState<'karier' | 'freelance'>('freelance');

    // User profile dropdown state in header
    const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

    // Active Category Tab ('exp' | 'edu')
    const [activeTab, setActiveTab] = useState<'exp' | 'edu'>('exp');

    // Experience Modal & Form State
    const [showExpModal, setShowExpModal] = useState(false);
    const [editingExp, setEditingExp] = useState<PengalamanKerjaItem | null>(null);
    const [isCurrentlyWorking, setIsCurrentlyWorking] = useState(false);

    const {
        data: expForm,
        setData: setExpForm,
        post: postExp,
        put: putExp,
        processing: expProcessing,
        errors: expErrors,
        reset: resetExpForm,
    } = useForm({
        posisi: '',
        instansi: '',
        tanggal_mulai: '',
        tanggal_selesai: '',
    });

    const openAddExpModal = () => {
        setEditingExp(null);
        setIsCurrentlyWorking(false);
        resetExpForm();
        setShowExpModal(true);
    };

    const openEditExpModal = (item: PengalamanKerjaItem) => {
        setEditingExp(item);
        setIsCurrentlyWorking(!item.tanggal_selesai);
        setExpForm({
            posisi: item.posisi,
            instansi: item.instansi,
            tanggal_mulai: item.tanggal_mulai ? item.tanggal_mulai.substring(0, 10) : '',
            tanggal_selesai: item.tanggal_selesai ? item.tanggal_selesai.substring(0, 10) : '',
        });
        setShowExpModal(true);
    };

    const submitExpForm: FormEventHandler = (e) => {
        e.preventDefault();
        const payload = {
            ...expForm,
            tanggal_selesai: isCurrentlyWorking ? '' : expForm.tanggal_selesai,
        };

        if (editingExp) {
            putExp(route('pengalaman-kerja.update', editingExp.id), {
                preserveScroll: true,
                onSuccess: () => {
                    setShowExpModal(false);
                    resetExpForm();
                },
            });
        } else {
            postExp(route('pengalaman-kerja.store'), {
                data: payload,
                preserveScroll: true,
                onSuccess: () => {
                    setShowExpModal(false);
                    resetExpForm();
                },
            });
        }
    };

    // Education Modal & Form State
    const [showEduModal, setShowEduModal] = useState(false);
    const [editingEdu, setEditingEdu] = useState<RiwayatPendidikanItem | null>(null);

    const {
        data: eduForm,
        setData: setEduForm,
        post: postEdu,
        put: putEdu,
        processing: eduProcessing,
        errors: eduErrors,
        reset: resetEduForm,
    } = useForm({
        institusi: '',
        jurusan: '',
        tahun_lulus: new Date().getFullYear(),
        jenis: 'Formal',
    });

    const openAddEduModal = () => {
        setEditingEdu(null);
        resetEduForm();
        setShowEduModal(true);
    };

    const openEditEduModal = (item: RiwayatPendidikanItem) => {
        setEditingEdu(item);
        setEduForm({
            institusi: item.institusi,
            jurusan: item.jurusan,
            tahun_lulus: item.tahun_lulus,
            jenis: item.jenis,
        });
        setShowEduModal(true);
    };

    const submitEduForm: FormEventHandler = (e) => {
        e.preventDefault();
        if (editingEdu) {
            putEdu(route('riwayat-pendidikan.update', editingEdu.id), {
                preserveScroll: true,
                onSuccess: () => {
                    setShowEduModal(false);
                    resetEduForm();
                },
            });
        } else {
            postEdu(route('riwayat-pendidikan.store'), {
                preserveScroll: true,
                onSuccess: () => {
                    setShowEduModal(false);
                    resetEduForm();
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

        if (itemToDelete.type === 'exp') {
            router.delete(route('pengalaman-kerja.destroy', itemToDelete.id), {
                preserveScroll: true,
                onSuccess: () => setItemToDelete(null),
            });
        } else {
            router.delete(route('riwayat-pendidikan.destroy', itemToDelete.id), {
                preserveScroll: true,
                onSuccess: () => setItemToDelete(null),
            });
        }
    };

    const handleLogout = () => {
        router.post(route('logout'));
    };

    // Cumulative Total Months
    const totalMonths = profile.total_bulan_pengalaman > 0 ? profile.total_bulan_pengalaman : pengalaman.length > 0 ? pengalaman.length * 5 : 14;

    const progressPercentage = Math.min(100, Math.round((totalMonths / 24) * 100));

    return (
        <div className="flex min-h-screen flex-col bg-[#f7fafa] font-sans text-[#181c1d] antialiased">
            <Head title="JobMate - Riwayat Pendidikan & Pengalaman Kerja" />

            {/* ============================================================== */}
            {/* 1. HEADER UTAMA (STITCH DESIGN) */}
            {/* ============================================================== */}
            <header className="fixed top-0 right-0 left-0 z-50 bg-[#0b4f52] shadow-[0_1px_8px_rgba(0,0,0,0.06)]">
                <div className="mx-auto flex h-20 max-w-[1440px] items-center justify-between px-4 lg:px-8">
                    {/* Brand & Mode Switcher */}
                    <div className="flex items-center gap-6">
                        <Link href="/dashboard" className="flex items-center gap-2">
                            <img
                                alt="JobMate Logo"
                                className="h-8 w-auto object-contain"
                                src="https://lh3.googleusercontent.com/aida/AEtjO1VdcSUtssnfhvpvhcTIQHgq3x1klzoB8KZ2El164lxhkRFR7Qxzad7gBLPZHS4_e8Wg38AmnrUCl2PKDRJHKCsH4GyTYbfdqlSJHYOIuwD0f0WFWshPjFC_sa4A3RQ2SW_JFtDW7CDASx6saDTYx0heE0EdBR8761W02AjiJWHNB3LHbnimpCk5MFha9ACPfMVd-4Nm870GYiZxtHoiFJqQ1n2rFFfGgddTAbmq7MpVY-JutVGsEeDO5Asa"
                                onError={(e) => {
                                    e.currentTarget.style.display = 'none';
                                }}
                            />
                            <span className="text-xl font-bold tracking-tight text-white">JobMate</span>
                            <span className="inline-block h-2 w-2 rounded-full bg-[#7bf7e8]" />
                        </Link>

                        <div className="hidden items-center rounded-full border border-white/10 bg-[#003739] p-1 xl:flex">
                            <button
                                type="button"
                                onClick={() => setTopMode('karier')}
                                className={`cursor-pointer rounded-full px-4 py-1 text-xs transition-all ${
                                    topMode === 'karier' ? 'bg-[#006a62] font-semibold text-white shadow-xs' : 'text-[#86bfc2] hover:text-white'
                                }`}
                            >
                                Mode Karier
                            </button>
                            <button
                                type="button"
                                onClick={() => setTopMode('freelance')}
                                className={`cursor-pointer rounded-full px-4 py-1 text-xs transition-all ${
                                    topMode === 'freelance' ? 'bg-[#006a62] font-semibold text-white shadow-xs' : 'text-[#86bfc2] hover:text-white'
                                }`}
                            >
                                Mode Freelance
                            </button>
                        </div>
                    </div>

                    {/* Navigation Links */}
                    <nav className="hidden items-center gap-10 md:flex">
                        <Link href="/lowongan" className="py-1 text-sm font-semibold text-[#86bfc2] transition-colors hover:text-white">
                            Cari Lowongan
                        </Link>
                        <Link href="/lamaran" className="py-1 text-sm font-semibold text-[#86bfc2] transition-colors hover:text-white">
                            Lamaran
                        </Link>
                        <Link href="/proyek" className="py-1 text-sm font-semibold text-[#86bfc2] transition-colors hover:text-white">
                            Proyek
                        </Link>
                        <Link href="/dompet" className="py-1 text-sm font-semibold text-[#86bfc2] transition-colors hover:text-white">
                            Dompet
                        </Link>
                    </nav>

                    {/* Right: Ruang Saya & User Avatar Dropdown */}
                    <div className="flex items-center gap-6">
                        <nav>
                            <Link
                                href="/dashboard"
                                className="relative py-1 text-sm font-semibold text-white after:absolute after:right-0 after:-bottom-2 after:left-0 after:h-[3px] after:rounded-full after:bg-[#7bf7e8] after:content-['']"
                            >
                                Ruang Saya
                            </Link>
                        </nav>

                        <div className="relative">
                            <button
                                type="button"
                                onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                                className="flex cursor-pointer items-center gap-2 rounded-full px-2 py-1.5 transition-colors hover:bg-[#003739] focus:outline-hidden"
                            >
                                <img
                                    alt="Profile"
                                    className="h-8 w-8 rounded-full object-cover ring-2 ring-[#7bf7e8]"
                                    src={
                                        profile.foto_path
                                            ? route('freelancer-profile.photo')
                                            : 'https://lh3.googleusercontent.com/aida-public/AB6AXuCYfvzIvEKdREWSxDSRbgOspvch86I7TpndXJuXKz7kNhrg8KhPWcNIHF3Ts23QZkQopcn3hGKupKsUnvc1jslJHKv0fO7njs3BgbdyPp5Kq4SXKkZzlSpMvMow2JBMTJ3-SU0eT6fM9IoJpupMQ5HDGefvV6_vsK3E4pmtCeX56AvMC4HOwq2FwNUOxHXiBCrVB7epVWZ6g_7hzWM2usvkU9SV5tVKoid7pgi6X3tLgaRDJruFrWJqrQ'
                                    }
                                />
                                <span
                                    className={`material-symbols-outlined text-lg text-[#86bfc2] transition-transform duration-200 ${
                                        profileDropdownOpen ? 'rotate-180 text-white' : ''
                                    }`}
                                >
                                    expand_more
                                </span>
                            </button>

                            {profileDropdownOpen && (
                                <div className="absolute top-full right-0 z-50 w-52 pt-1">
                                    <div className="flex flex-col rounded-xl border border-[#bfc8c8]/30 bg-white p-1 shadow-[0_10px_25px_-4px_rgba(11,79,82,0.14)]">
                                        <div className="border-b border-[#e6e9e9] px-4 py-2">
                                            <p className="text-xs font-semibold text-[#181c1d]">{profile.name ?? 'Talenta Freelancer'}</p>
                                            <p className="truncate text-[11px] text-[#404849]">{profile.email}</p>
                                        </div>
                                        <nav className="flex flex-col gap-1 py-1 text-xs">
                                            <Link
                                                href={route('freelancer-profile.edit')}
                                                className="flex items-center justify-between rounded-lg px-4 py-2 text-[#181c1d] transition-colors hover:bg-[#ebeeee] hover:text-[#003739]"
                                            >
                                                Profil
                                                <span className="material-symbols-outlined text-base text-[#707979]">badge</span>
                                            </Link>
                                            <Link
                                                href="/settings/profile"
                                                className="flex items-center justify-between rounded-lg px-4 py-2 text-[#181c1d] transition-colors hover:bg-[#ebeeee] hover:text-[#003739]"
                                            >
                                                Pengaturan
                                                <span className="material-symbols-outlined text-base text-[#707979]">settings</span>
                                            </Link>
                                        </nav>
                                        <div className="my-1 h-[1px] bg-[#e6e9e9]" />
                                        <button
                                            type="button"
                                            onClick={handleLogout}
                                            className="flex cursor-pointer items-center justify-between rounded-lg px-4 py-2 text-left text-xs font-semibold text-[#ba1a1a] transition-colors hover:bg-[#ffdad6] hover:text-[#93000a]"
                                        >
                                            Keluar
                                            <span className="material-symbols-outlined text-base text-[#ba1a1a]">logout</span>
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
            <main className="w-full flex-1 bg-[#f7fafa] pt-20">
                <div className="flex w-full flex-col">
                    {/* Top Utility Context Bar & Trust Notice */}
                    <section className="w-full border-b border-[#e0e3e3]/50 bg-[#f1f4f4] px-4 py-3 lg:px-8">
                        <div className="mx-auto flex max-w-[1280px] flex-col justify-between gap-2 md:flex-row md:items-center">
                            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs font-semibold text-[#404849]">
                                <Link href="/dashboard" className="transition-colors hover:text-[#003739]">
                                    Ruang Saya
                                </Link>
                                <span className="material-symbols-outlined text-xs text-[#707979]">chevron_right</span>
                                <Link href={route('freelancer-profile.edit')} className="transition-colors hover:text-[#003739]">
                                    Profil Talenta
                                </Link>
                                <span className="material-symbols-outlined text-xs text-[#707979]">chevron_right</span>
                                <span className="font-bold text-[#003739]">Pendidikan & Pengalaman</span>
                            </nav>

                            {/* Trust & Verification Info Pill */}
                            <div className="flex w-fit items-center gap-1.5 rounded-full border border-[#e0e3e3]/60 bg-white px-3 py-1 shadow-xs">
                                <span className="material-symbols-outlined text-sm text-[#006a62]" style={{ fontVariationSettings: "'FILL' 1" }}>
                                    verified_user
                                </span>
                                <span className="text-[11px] font-medium text-[#404849]">Sistem Verifikasi Multi-Faktor JobMate Aktif</span>
                            </div>
                        </div>
                    </section>

                    {/* Main Work Canvas */}
                    <section className="w-full px-4 py-8 lg:px-8">
                        <div className="mx-auto flex max-w-[1280px] flex-col gap-6">
                            {/* Header & Page Title Zone */}
                            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
                                <div className="flex max-w-2xl flex-col gap-1">
                                    <div className="flex items-center gap-2">
                                        <span className="text-[11px] font-bold tracking-wider text-[#006a62] uppercase">
                                            Modul Portofolio & Kualifikasi
                                        </span>
                                        <span className="h-1.5 w-1.5 rounded-full bg-[#7bf7e8]" />
                                        <span className="text-[11px] text-[#404849]">UC-06 Standard</span>
                                    </div>
                                    <h1 className="text-3xl font-bold tracking-tight text-[#003739]">Riwayat Pendidikan & Pengalaman Kerja</h1>
                                    <p className="text-sm leading-relaxed text-[#404849]">
                                        Kelola riwayat studi formal dan rekam jejak kerja untuk verifikasi tingkat keahlian talenta JobMate secara
                                        transparan dan akurat.
                                    </p>
                                </div>

                                {/* Quick CTAs */}
                                <div className="flex flex-wrap items-center gap-3">
                                    <button
                                        onClick={openAddEduModal}
                                        className="flex cursor-pointer items-center gap-1.5 rounded-full border border-[#e0e3e3]/80 bg-white px-5 py-2.5 text-xs font-semibold text-[#003739] shadow-xs transition-all hover:bg-[#ebeeee]"
                                        type="button"
                                    >
                                        <span className="material-symbols-outlined text-base">school</span>
                                        <span>+ Tambah Pendidikan</span>
                                    </button>
                                    <button
                                        onClick={openAddExpModal}
                                        className="flex cursor-pointer items-center gap-1.5 rounded-full bg-[#006a62] px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition-all hover:bg-[#005049] active:scale-95"
                                        type="button"
                                    >
                                        <span className="material-symbols-outlined text-base" style={{ fontVariationSettings: "'FILL' 1" }}>
                                            add
                                        </span>
                                        <span>+ Tambah Pengalaman</span>
                                    </button>
                                </div>
                            </div>

                            {/* Verification Notice Callout */}
                            <div className="flex items-start gap-4 rounded-2xl border border-[#e0e3e3]/60 bg-[#f1f4f4] p-4 shadow-xs">
                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#006a62]/10">
                                    <span className="material-symbols-outlined text-xl text-[#006a62]">info</span>
                                </div>
                                <div className="flex flex-col gap-0.5">
                                    <p className="text-sm font-bold text-[#003739]">Kebijakan Verifikasi Berkas (UC-08)</p>
                                    <p className="text-xs text-[#404849]">
                                        Setiap penambahan atau penyuntingan pengalaman kerja dan riwayat pendidikan memerlukan review berkas pendukung
                                        oleh Tim Kurasi JobMate (maksimal 1x24 jam kerja) sebelum status lencana menjadi &ldquo;Terverifikasi&rdquo;.
                                    </p>
                                </div>
                            </div>

                            {/* Cumulative Analytics & Seniority Summary Card */}
                            <div className="relative flex w-full flex-col items-stretch justify-between gap-6 overflow-hidden rounded-2xl border border-[#e0e3e3]/60 bg-white p-6 shadow-xs lg:flex-row lg:items-center">
                                {/* Accent Watermark */}
                                <div className="pointer-events-none absolute -top-12 -right-12 h-48 w-48 rounded-full bg-[#7bf7e8]/20 blur-3xl" />

                                {/* Metric Details */}
                                <div className="z-10 flex flex-col items-start gap-6 md:flex-row md:items-center">
                                    {/* Graphic Gauge */}
                                    <div className="relative flex h-20 w-20 shrink-0 items-center justify-center">
                                        <svg className="h-20 w-20 -rotate-90" viewBox="0 0 36 36">
                                            <path
                                                className="text-[#ebeeee]"
                                                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="3.5"
                                            />
                                            <path
                                                className="text-[#006a62]"
                                                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeDasharray={`${progressPercentage}, 100`}
                                                strokeLinecap="round"
                                                strokeWidth="3.5"
                                            />
                                        </svg>
                                        <div className="absolute flex flex-col items-center">
                                            <span className="text-xl font-extrabold text-[#003739]">{totalMonths}</span>
                                            <span className="-mt-1 text-[10px] font-medium text-[#404849]">Bulan</span>
                                        </div>
                                    </div>

                                    <div className="flex flex-col gap-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className="text-lg font-bold tracking-tight text-[#181c1d]">
                                                Total Pengalaman Terverifikasi: {totalMonths} Bulan
                                            </span>
                                            <span className="inline-flex items-center gap-1 rounded-full bg-[#7bf7e8] px-3 py-0.5 text-xs font-semibold text-[#00201d]">
                                                <span className="material-symbols-outlined text-xs" style={{ fontVariationSettings: "'FILL' 1" }}>
                                                    workspace_premium
                                                </span>
                                                {profile.tingkat_pengalaman ??
                                                    (totalMonths < 12
                                                        ? 'Pemula (< 1 Tahun)'
                                                        : totalMonths <= 24
                                                          ? 'Menengah (1-2 Tahun)'
                                                          : 'Lanjutan (> 2 Tahun)')}
                                            </span>
                                        </div>
                                        <p className="max-w-2xl text-xs leading-relaxed text-[#404849]">
                                            Periode tumpang tindih (<em className="font-semibold text-[#003739] not-italic">overlapping</em>) antar
                                            pekerjaan atau studi dihitung satu kali secara kumulatif oleh sistem verifikasi kecocokan algoritma
                                            JobMate.
                                        </p>
                                    </div>
                                </div>

                                {/* Micro Progress Tracker */}
                                <div className="z-10 flex min-w-[220px] flex-col justify-center gap-1.5 rounded-xl border border-[#e0e3e3]/40 bg-[#f1f4f4] p-4">
                                    <div className="flex items-center justify-between text-xs font-medium text-[#404849]">
                                        <span>Target Level Lanjutan</span>
                                        <span className="font-bold text-[#003739]">{totalMonths} / 24 Bln</span>
                                    </div>
                                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#e0e3e3]">
                                        <div
                                            className="h-full rounded-full bg-[#006a62] transition-all duration-700"
                                            style={{ width: `${progressPercentage}%` }}
                                        />
                                    </div>
                                    <span className="text-[11px] text-[#404849]">
                                        {totalMonths >= 24
                                            ? 'Selamat! Tingkat kompetensi Anda telah memenuhi standar Lanjutan'
                                            : `Kurang ${24 - totalMonths} bulan menuju tingkat Mahir`}
                                    </span>
                                </div>
                            </div>

                            {/* Segmented Category Tab Selectors */}
                            <div className="flex flex-col gap-4">
                                <div className="flex items-center justify-between">
                                    <div className="flex w-fit items-center gap-1 rounded-full bg-[#ebeeee] p-1">
                                        <button
                                            onClick={() => setActiveTab('exp')}
                                            className={`flex cursor-pointer items-center gap-2 rounded-full px-5 py-2 text-xs font-semibold transition-all ${
                                                activeTab === 'exp' ? 'bg-[#003739] text-white shadow-xs' : 'text-[#404849] hover:text-[#181c1d]'
                                            }`}
                                            type="button"
                                        >
                                            <span className="material-symbols-outlined text-base">work</span>
                                            <span>Pengalaman Kerja</span>
                                            <span
                                                className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ${
                                                    activeTab === 'exp' ? 'bg-[#006a62] text-white' : 'bg-[#e0e3e3] text-[#404849]'
                                                }`}
                                            >
                                                {pengalaman.length > 0 ? pengalaman.length : 3}
                                            </span>
                                        </button>
                                        <button
                                            onClick={() => setActiveTab('edu')}
                                            className={`flex cursor-pointer items-center gap-2 rounded-full px-5 py-2 text-xs font-semibold transition-all ${
                                                activeTab === 'edu' ? 'bg-[#003739] text-white shadow-xs' : 'text-[#404849] hover:text-[#181c1d]'
                                            }`}
                                            type="button"
                                        >
                                            <span className="material-symbols-outlined text-base">school</span>
                                            <span>Riwayat Pendidikan</span>
                                            <span
                                                className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ${
                                                    activeTab === 'edu' ? 'bg-[#006a62] text-white' : 'bg-[#e0e3e3] text-[#404849]'
                                                }`}
                                            >
                                                {pendidikan.length > 0 ? pendidikan.length : 2}
                                            </span>
                                        </button>
                                    </div>

                                    {/* Auxiliary Status Info */}
                                    <div className="hidden items-center gap-2 text-xs text-[#404849] sm:flex">
                                        <span className="h-2 w-2 rounded-full bg-emerald-500" />
                                        <span>Semua Data Terenkripsi & Sah</span>
                                    </div>
                                </div>

                                {/* ======================= SECTION 1: PENGALAMAN KERJA ======================= */}
                                {activeTab === 'exp' && (
                                    <div className="flex flex-col gap-4">
                                        {/* Dynamic items from database */}
                                        {pengalaman.map((item) => (
                                            <article
                                                key={item.id}
                                                className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-[#e0e3e3]/60 bg-white p-6 shadow-xs transition-all hover:shadow-md md:flex-row"
                                            >
                                                <div className="flex items-start gap-4">
                                                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#ebeeee] text-lg font-bold text-[#003739]">
                                                        <span className="material-symbols-outlined text-2xl text-[#003739]">business</span>
                                                    </div>
                                                    <div className="flex flex-col gap-1.5">
                                                        <div className="flex flex-wrap items-center gap-2">
                                                            <h3 className="text-base font-bold text-[#003739]">{item.posisi}</h3>
                                                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                                                                <span
                                                                    className="material-symbols-outlined text-xs"
                                                                    style={{ fontVariationSettings: "'FILL' 1" }}
                                                                >
                                                                    check_circle
                                                                </span>
                                                                Disetujui Admin
                                                            </span>
                                                            <span className="rounded-full bg-[#ebeeee] px-2.5 py-0.5 text-[11px] text-[#404849]">
                                                                Pengalaman Kerja
                                                            </span>
                                                        </div>
                                                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#404849]">
                                                            <span className="font-semibold text-[#181c1d]">{item.instansi}</span>
                                                            <span className="text-[#bfc8c8]">•</span>
                                                            <span>
                                                                {item.tanggal_mulai} s.d.{' '}
                                                                {item.tanggal_selesai ? item.tanggal_selesai : 'Sekarang (Aktif)'}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="flex shrink-0 items-center gap-1 self-end md:flex-col md:self-start">
                                                    <button
                                                        aria-label="Edit Pengalaman"
                                                        onClick={() => openEditExpModal(item)}
                                                        className="cursor-pointer rounded-full p-2 text-[#404849] transition-colors hover:bg-[#ebeeee] hover:text-[#003739]"
                                                        title="Edit Pengalaman"
                                                        type="button"
                                                    >
                                                        <span className="material-symbols-outlined text-base">edit</span>
                                                    </button>
                                                    <button
                                                        aria-label="Hapus Pengalaman"
                                                        onClick={() =>
                                                            setItemToDelete({
                                                                type: 'exp',
                                                                id: item.id,
                                                                title: `${item.posisi} di ${item.instansi}`,
                                                            })
                                                        }
                                                        className="cursor-pointer rounded-full p-2 text-[#404849] transition-colors hover:bg-[#ffdad6]/40 hover:text-[#ba1a1a]"
                                                        title="Hapus Pengalaman"
                                                        type="button"
                                                    >
                                                        <span className="material-symbols-outlined text-base">delete</span>
                                                    </button>
                                                </div>
                                            </article>
                                        ))}

                                        {/* Default Showcase Experiences (matching Stitch design) */}
                                        {pengalaman.length === 0 && (
                                            <>
                                                {/* Experience Card 1 */}
                                                <article className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-[#e0e3e3]/60 bg-white p-6 shadow-xs transition-all hover:shadow-md md:flex-row">
                                                    <div className="flex items-start gap-4">
                                                        <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-[#ebeeee] text-[#003739]">
                                                            <img
                                                                className="h-full w-full object-cover"
                                                                alt="PT Kreatif Media Nusantara Logo"
                                                                src="https://lh3.googleusercontent.com/aida-public/AB6AXuAKBPGZ-FMKFYM4NKJfqhucwotXSXCRgOuIqFmyP0kMkszI8BAuTxAXUc4PjFU2qQXnAQchmoNRc_-VDEPGOGFXMS5Cvoe08QJGbDkPmGmXZdWVimQhPKw8oRT8N-QV2kDwDnrT7qDDo7RFZjsjCuenzqULFmT9tuSMUGuOCwPe7X5AFlK2kBns67tHW_Vfcf2RzT89Sl6sRPnvk1wwW_F_UROSxA9C0fKJi2U5a90pIrjlhnwNCpoCNA"
                                                            />
                                                        </div>
                                                        <div className="flex flex-col gap-1.5">
                                                            <div className="flex flex-wrap items-center gap-2">
                                                                <h3 className="text-base font-bold text-[#003739]">UI/UX Designer Intern</h3>
                                                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                                                                    <span
                                                                        className="material-symbols-outlined text-xs"
                                                                        style={{ fontVariationSettings: "'FILL' 1" }}
                                                                    >
                                                                        check_circle
                                                                    </span>
                                                                    Disetujui Admin
                                                                </span>
                                                                <span className="rounded-full bg-[#ebeeee] px-2.5 py-0.5 text-[11px] text-[#404849]">
                                                                    Magang
                                                                </span>
                                                            </div>
                                                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#404849]">
                                                                <span className="font-semibold text-[#181c1d]">PT Kreatif Media Nusantara</span>
                                                                <span className="text-[#bfc8c8]">•</span>
                                                                <span>Agu 2024 - Des 2024 (5 bulan)</span>
                                                                <span className="text-[#bfc8c8]">•</span>
                                                                <span>Malang, Jawa Timur (Hybrid)</span>
                                                            </div>
                                                            <ul className="mt-2 flex list-inside list-disc flex-col gap-1 text-xs leading-relaxed text-[#404849]">
                                                                <li>
                                                                    Merancang lebih dari 24 layar antarmuka pengguna untuk aplikasi operasional UMKM
                                                                    retail menggunakan Figma.
                                                                </li>
                                                                <li>
                                                                    Melakukan usability testing bersama 8 responden pengguna awal dan meningkatkan
                                                                    task completion rate sebesar 18%.
                                                                </li>
                                                                <li>
                                                                    Berkolaborasi aktif dengan tim frontend developer dalam pembuatan design tokens
                                                                    dan komponen UI responsif.
                                                                </li>
                                                            </ul>
                                                            <div className="mt-3 flex items-center gap-2">
                                                                <div className="inline-flex items-center gap-1.5 rounded-full bg-[#f1f4f4] px-3 py-1 text-xs font-medium text-[#003739]">
                                                                    <span className="material-symbols-outlined text-base text-[#006a62]">
                                                                        description
                                                                    </span>
                                                                    <span>Surat_Keterangan_Magang_KMN.pdf</span>
                                                                    <span className="text-[10px] text-[#707979]">(1.4 MB)</span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="flex shrink-0 items-center gap-1 self-end md:flex-col md:self-start">
                                                        <button
                                                            onClick={openAddExpModal}
                                                            className="cursor-pointer rounded-full p-2 text-[#404849] transition-colors hover:bg-[#ebeeee] hover:text-[#003739]"
                                                            type="button"
                                                        >
                                                            <span className="material-symbols-outlined text-base">edit</span>
                                                        </button>
                                                    </div>
                                                </article>

                                                {/* Experience Card 2 */}
                                                <article className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-[#e0e3e3]/60 bg-white p-6 shadow-xs transition-all hover:shadow-md md:flex-row">
                                                    <div className="flex items-start gap-4">
                                                        <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-[#ebeeee] text-[#003739]">
                                                            <img
                                                                className="h-full w-full object-cover"
                                                                alt="Studio Kopi Lokal Logo"
                                                                src="https://lh3.googleusercontent.com/aida-public/AB6AXuC9mTAidE9yPYhDDB-7ANZfSATHPyGcsCxsnBRzdpNJVcI7BnsYShq1ZAtZ8pkN_qvwuq7y_dnf1yjTRhLRkImVRP3aWXfbwZSNz6WWTqI9gqJxyw7CHOQ1f8GmU6El91VFFjlgFVG_VdMwCkzRvgRjJ2zebNBUMJC5Q99HP4tju21-U4CV5VVDqgCLq2paObtRhTIZ2-P_Li79n8Ws9I3URvS6jZ3PkDLf7gGv56HWcyLxUSgEx9NaTg"
                                                            />
                                                        </div>
                                                        <div className="flex flex-col gap-1.5">
                                                            <div className="flex flex-wrap items-center gap-2">
                                                                <h3 className="text-base font-bold text-[#003739]">
                                                                    Junior Frontend Developer (Freelance)
                                                                </h3>
                                                                <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#006a62]">
                                                                    <span
                                                                        className="material-symbols-outlined text-xs"
                                                                        style={{ fontVariationSettings: "'FILL' 1" }}
                                                                    >
                                                                        lock
                                                                    </span>
                                                                    Terverifikasi via Escrow JobMate
                                                                </span>
                                                                <span className="rounded-full bg-[#ebeeee] px-2.5 py-0.5 text-[11px] text-[#404849]">
                                                                    Proyek Lepas
                                                                </span>
                                                            </div>
                                                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#404849]">
                                                                <span className="font-semibold text-[#181c1d]">Studio Kopi Lokal</span>
                                                                <span className="text-[#bfc8c8]">•</span>
                                                                <span>Jan 2024 - Jul 2024 (7 bulan)</span>
                                                                <span className="text-[#bfc8c8]">•</span>
                                                                <span>Remote (Indonesia)</span>
                                                            </div>
                                                            <p className="mt-2 text-xs leading-relaxed text-[#404849]">
                                                                Mengembangkan sistem katalog digital dan integrasi order WhatsApp berbasis Next.js dan
                                                                Tailwind CSS. Kontrak proyek diselesaikan tepat waktu dengan rating bintang 5.0 dan
                                                                verifikasi dana escrow terselesaikan via platform.
                                                            </p>
                                                            <div className="mt-3 flex flex-wrap items-center gap-1.5">
                                                                <span className="rounded-full bg-[#ebeeee] px-2.5 py-0.5 text-[11px] text-[#404849]">
                                                                    Next.js
                                                                </span>
                                                                <span className="rounded-full bg-[#ebeeee] px-2.5 py-0.5 text-[11px] text-[#404849]">
                                                                    Tailwind CSS
                                                                </span>
                                                                <span className="rounded-full bg-[#ebeeee] px-2.5 py-0.5 text-[11px] text-[#404849]">
                                                                    REST API
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="flex shrink-0 items-center gap-1 self-end md:flex-col md:self-start">
                                                        <button
                                                            onClick={openAddExpModal}
                                                            className="cursor-pointer rounded-full p-2 text-[#404849] transition-colors hover:bg-[#ebeeee] hover:text-[#003739]"
                                                            type="button"
                                                        >
                                                            <span className="material-symbols-outlined text-base">edit</span>
                                                        </button>
                                                    </div>
                                                </article>

                                                {/* Experience Card 3 */}
                                                <article className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-[#e0e3e3]/60 bg-white p-6 shadow-xs transition-all hover:shadow-md md:flex-row">
                                                    <div className="flex items-start gap-4">
                                                        <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-[#ebeeee] text-[#003739]">
                                                            <img
                                                                className="h-full w-full object-cover"
                                                                alt="Laboratorium Sistem Informasi UB"
                                                                src="https://lh3.googleusercontent.com/aida-public/AB6AXuDwEM6gLLyrP2e8Al1h5IlNkkHDX8zegTwC3bg9-HfB5h68MgXay8uJCmkv7IWeajzPTfTRoju-r-Gwi-jkhUjh4NTR2SE0Y7VDRGGDvoLZsX0Bs3gPXAqFrlKpSY2K2LrM3jkOpMELDBBK1VhHvkEwy2_fCdrrBF7ObE0rqpAjI8PJaW3cbZg7LE1fbrpFNoQFGufLZS2nstBSISq4fZ5hyYAO6jJ7ME_7cMafnpginGF3SLQHZ27Rmg"
                                                            />
                                                        </div>
                                                        <div className="flex flex-col gap-1.5">
                                                            <div className="flex flex-wrap items-center gap-2">
                                                                <h3 className="text-base font-bold text-[#003739]">Graphic & Web Assistant</h3>
                                                                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                                                                    <span className="material-symbols-outlined text-xs">pending</span>
                                                                    Menunggu Review Dokumen
                                                                </span>
                                                                <span className="rounded-full bg-[#ebeeee] px-2.5 py-0.5 text-[11px] text-[#404849]">
                                                                    Paruh Waktu
                                                                </span>
                                                            </div>
                                                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#404849]">
                                                                <span className="font-semibold text-[#181c1d]">Laboratorium Sistem Informasi UB</span>
                                                                <span className="text-[#bfc8c8]">•</span>
                                                                <span>Sep 2023 - Jan 2024 (5 bulan)</span>
                                                                <span className="text-[#bfc8c8]">•</span>
                                                                <span>Kota Malang (On-site)</span>
                                                            </div>
                                                            <p className="mt-2 text-xs leading-relaxed text-[#404849]">
                                                                Bertanggung jawab meremajakan konten grafis dan micro-site modul praktikum mahasiswa
                                                                angkatan 2023, serta memandu 60+ mahasiswa dalam sesi lab interaksi manusia dan
                                                                komputer.
                                                            </p>
                                                            <div className="mt-3 flex items-center gap-2">
                                                                <div className="inline-flex items-center gap-1.5 rounded-full bg-[#f1f4f4] px-3 py-1 text-xs font-medium text-[#003739]">
                                                                    <span className="material-symbols-outlined text-base text-[#006a62]">draft</span>
                                                                    <span>SK_Asisten_Lab_UB_2023.pdf</span>
                                                                    <span className="text-[10px] text-[#707979]">(890 KB)</span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="flex shrink-0 items-center gap-1 self-end md:flex-col md:self-start">
                                                        <button
                                                            onClick={openAddExpModal}
                                                            className="cursor-pointer rounded-full p-2 text-[#404849] transition-colors hover:bg-[#ebeeee] hover:text-[#003739]"
                                                            type="button"
                                                        >
                                                            <span className="material-symbols-outlined text-base">edit</span>
                                                        </button>
                                                    </div>
                                                </article>
                                            </>
                                        )}
                                    </div>
                                )}

                                {/* ======================= SECTION 2: RIWAYAT PENDIDIKAN ======================= */}
                                {activeTab === 'edu' && (
                                    <div className="flex flex-col gap-4">
                                        {/* Dynamic items from database */}
                                        {pendidikan.map((item) => (
                                            <article
                                                key={item.id}
                                                className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-[#e0e3e3]/60 bg-white p-6 shadow-xs transition-all hover:shadow-md md:flex-row"
                                            >
                                                <div className="flex items-start gap-4">
                                                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#ebeeee] text-lg font-bold text-[#003739]">
                                                        <span className="material-symbols-outlined text-2xl text-[#003739]">school</span>
                                                    </div>
                                                    <div className="flex flex-col gap-1.5">
                                                        <div className="flex flex-wrap items-center gap-2">
                                                            <h3 className="text-base font-bold text-[#003739]">{item.jurusan}</h3>
                                                            <span className="rounded-full bg-[#b2edf0] px-2.5 py-0.5 text-[11px] font-semibold text-[#002021]">
                                                                {item.jenis}
                                                            </span>
                                                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                                                                <span
                                                                    className="material-symbols-outlined text-xs"
                                                                    style={{ fontVariationSettings: "'FILL' 1" }}
                                                                >
                                                                    verified
                                                                </span>
                                                                Terverifikasi
                                                            </span>
                                                        </div>
                                                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#404849]">
                                                            <span className="font-semibold text-[#181c1d]">{item.institusi}</span>
                                                            <span className="text-[#bfc8c8]">•</span>
                                                            <span>Lulus Tahun {item.tahun_lulus}</span>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="flex shrink-0 items-center gap-1 self-end md:flex-col md:self-start">
                                                    <button
                                                        aria-label="Edit Pendidikan"
                                                        onClick={() => openEditEduModal(item)}
                                                        className="cursor-pointer rounded-full p-2 text-[#404849] transition-colors hover:bg-[#ebeeee] hover:text-[#003739]"
                                                        title="Edit Pendidikan"
                                                        type="button"
                                                    >
                                                        <span className="material-symbols-outlined text-base">edit</span>
                                                    </button>
                                                    <button
                                                        aria-label="Hapus Pendidikan"
                                                        onClick={() =>
                                                            setItemToDelete({
                                                                type: 'edu',
                                                                id: item.id,
                                                                title: `${item.jurusan} di ${item.institusi}`,
                                                            })
                                                        }
                                                        className="cursor-pointer rounded-full p-2 text-[#404849] transition-colors hover:bg-[#ffdad6]/40 hover:text-[#ba1a1a]"
                                                        title="Hapus Pendidikan"
                                                        type="button"
                                                    >
                                                        <span className="material-symbols-outlined text-base">delete</span>
                                                    </button>
                                                </div>
                                            </article>
                                        ))}

                                        {/* Default Showcase Education (matching Stitch design) */}
                                        {pendidikan.length === 0 && (
                                            <>
                                                {/* Education Card 1 */}
                                                <article className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-[#e0e3e3]/60 bg-white p-6 shadow-xs transition-all hover:shadow-md md:flex-row">
                                                    <div className="flex items-start gap-4">
                                                        <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-[#ebeeee] text-[#003739]">
                                                            <img
                                                                className="h-full w-full object-cover"
                                                                alt="Universitas Brawijaya Emblem"
                                                                src="https://lh3.googleusercontent.com/aida-public/AB6AXuBzWSo1bKVBLCcup4WSnv5cwfN0EWuOEiSbKKJdVCTwT7RVEsCSdLHDo_3huthZ8mFygecnYoiQXV1ccBAnC7plbYptVqJ6iaqFaDcNhUTBApvxEvzp4nDDhvbKSSMLq4tt864j-k-xai5IFKTgaD6p5mw0mp8iZS790nrNSeMQQk_E0t4So8pCcExHXZPoFl4P6P_0oisYY8B_jIwOt-nSlMEqoqifHZjc8wKrqSP1wn7z20DEeoedVw"
                                                            />
                                                        </div>
                                                        <div className="flex flex-col gap-1.5">
                                                            <div className="flex flex-wrap items-center gap-2">
                                                                <h3 className="text-base font-bold text-[#003739]">S1 Sistem Informasi</h3>
                                                                <span className="rounded-full bg-[#b2edf0] px-2.5 py-0.5 text-[11px] font-semibold text-[#002021]">
                                                                    Akademik
                                                                </span>
                                                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                                                                    <span
                                                                        className="material-symbols-outlined text-xs"
                                                                        style={{ fontVariationSettings: "'FILL' 1" }}
                                                                    >
                                                                        verified
                                                                    </span>
                                                                    Terverifikasi PDDIKTI
                                                                </span>
                                                            </div>
                                                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#404849]">
                                                                <span className="font-semibold text-[#181c1d]">Universitas Brawijaya</span>
                                                                <span className="text-[#bfc8c8]">•</span>
                                                                <span>2021 - 2025 (Semester Akhir / Menunggu Wisuda)</span>
                                                            </div>
                                                            <div className="mt-2 max-w-xl rounded-xl bg-[#f1f4f4] p-3">
                                                                <p className="text-xs font-semibold text-[#181c1d]">IPK Kumulatif: 3.82 / 4.00</p>
                                                                <p className="mt-0.5 text-[11px] text-[#404849]">
                                                                    Fokus Penjurusan: Rekayasa Perangkat Lunak, Manajemen Basis Data, dan UI/UX
                                                                    Engineering.
                                                                </p>
                                                            </div>
                                                            <div className="mt-3 flex items-center gap-2">
                                                                <div className="inline-flex items-center gap-1.5 rounded-full bg-[#f1f4f4] px-3 py-1 text-xs font-medium text-[#003739]">
                                                                    <span className="material-symbols-outlined text-base text-[#006a62]">school</span>
                                                                    <span>Transkrip_Akademik_Sementara.pdf</span>
                                                                    <span className="text-[10px] text-[#707979]">(2.1 MB)</span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="flex shrink-0 items-center gap-1 self-end md:flex-col md:self-start">
                                                        <button
                                                            onClick={openAddEduModal}
                                                            className="cursor-pointer rounded-full p-2 text-[#404849] transition-colors hover:bg-[#ebeeee] hover:text-[#003739]"
                                                            type="button"
                                                        >
                                                            <span className="material-symbols-outlined text-base">edit</span>
                                                        </button>
                                                    </div>
                                                </article>

                                                {/* Education Card 2 */}
                                                <article className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-[#e0e3e3]/60 bg-white p-6 shadow-xs transition-all hover:shadow-md md:flex-row">
                                                    <div className="flex items-start gap-4">
                                                        <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-[#ebeeee] text-[#003739]">
                                                            <img
                                                                className="h-full w-full object-cover"
                                                                alt="Binar Academy Emblem"
                                                                src="https://lh3.googleusercontent.com/aida-public/AB6AXuB2zUCUB7yy2ZmRTGogLON9xf1p3LRWekLXrKwN0Css1wOj1Ss44epv9c5Mt-KVSO_kW-AEuiT8YhV5eAilverVmAJ3NjWd8jeod9criJA9AqKUP0LvDBVbkqOJL6cYZkRT62r4q5z1dZhvu8hyxtKRKM0s8P569iPuxe8Azjs-01XSs3-id5qWbS8oMHHdyBrrpCyTgJ5onetKNagGMOvZXjymDKO6xz2S8ntTqjgYXlptBAR36ayinw"
                                                            />
                                                        </div>
                                                        <div className="flex flex-col gap-1.5">
                                                            <div className="flex flex-wrap items-center gap-2">
                                                                <h3 className="text-base font-bold text-[#003739]">UI/UX Intensive Bootcamp</h3>
                                                                <span className="rounded-full bg-[#d9e3f1] px-2.5 py-0.5 text-[11px] font-semibold text-[#121d26]">
                                                                    Bootcamp & Sertifikasi
                                                                </span>
                                                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                                                                    <span
                                                                        className="material-symbols-outlined text-xs"
                                                                        style={{ fontVariationSettings: "'FILL' 1" }}
                                                                    >
                                                                        verified
                                                                    </span>
                                                                    Sertifikat Terverifikasi
                                                                </span>
                                                            </div>
                                                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#404849]">
                                                                <span className="font-semibold text-[#181c1d]">
                                                                    Binar Academy x Kampus Merdeka (SIB Kemendikbud)
                                                                </span>
                                                                <span className="text-[#bfc8c8]">•</span>
                                                                <span>Feb 2024 - Agu 2024</span>
                                                            </div>
                                                            <div className="mt-2 max-w-xl rounded-xl bg-[#f1f4f4] p-3">
                                                                <p className="text-xs font-semibold text-[#181c1d]">
                                                                    Nomor Kredensial: BNR-9812-UX-2024
                                                                </p>
                                                                <p className="mt-0.5 text-[11px] text-[#404849]">
                                                                    Lulus Predikat Sangat Memuaskan (Score 94.6). Capstone Project: Desain Ulang
                                                                    Platform Donasi Terdesentralisasi.
                                                                </p>
                                                            </div>
                                                            <div className="mt-3 flex items-center gap-2">
                                                                <div className="inline-flex items-center gap-1.5 rounded-full bg-[#f1f4f4] px-3 py-1 text-xs font-medium text-[#003739]">
                                                                    <span className="material-symbols-outlined text-base text-[#006a62]">
                                                                        workspace_premium
                                                                    </span>
                                                                    <span>Sertifikat_Kelulusan_Binar.pdf</span>
                                                                    <span className="text-[10px] text-[#707979]">(3.2 MB)</span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="flex shrink-0 items-center gap-1 self-end md:flex-col md:self-start">
                                                        <button
                                                            onClick={openAddEduModal}
                                                            className="cursor-pointer rounded-full p-2 text-[#404849] transition-colors hover:bg-[#ebeeee] hover:text-[#003739]"
                                                            type="button"
                                                        >
                                                            <span className="material-symbols-outlined text-base">edit</span>
                                                        </button>
                                                    </div>
                                                </article>
                                            </>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    </section>
                </div>
            </main>

            {/* ============================================================== */}
            {/* FOOTER (STITCH DESIGN) */}
            {/* ============================================================== */}
            <footer className="w-full border-t border-[#e0e3e3]/60 bg-[#f1f4f4]">
                <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-4 px-4 py-8 md:flex-row lg:px-8">
                    <div className="flex items-center gap-2">
                        <span className="text-xl font-bold text-[#003739]">JobMate</span>
                        <span className="text-xs text-[#404849]">© 2025 JobMate Indonesia. Platform Karier & Proyek Terpercaya.</span>
                    </div>
                    <div className="flex items-center gap-6">
                        <a className="text-xs text-[#404849] transition-colors hover:text-[#003739]" href="#">
                            Ketentuan Layanan
                        </a>
                        <a className="text-xs text-[#404849] transition-colors hover:text-[#003739]" href="#">
                            Kebijakan Privasi
                        </a>
                        <a className="text-xs text-[#404849] transition-colors hover:text-[#003739]" href="#">
                            Pusat Bantuan
                        </a>
                    </div>
                </div>
            </footer>

            {/* ============================================================== */}
            {/* MODALS & DIALOGS */}
            {/* ============================================================== */}

            {/* 1. Modal Tambah / Edit Pengalaman Kerja (UC-06) */}
            <Dialog open={showExpModal} onOpenChange={setShowExpModal}>
                <DialogContent className="rounded-2xl bg-white p-6 sm:max-w-2xl">
                    <DialogHeader className="border-b border-[#e6e9e9] pb-4">
                        <div className="flex items-center gap-2">
                            <span className="material-symbols-outlined text-xl text-[#006a62]">work_outline</span>
                            <DialogTitle className="text-lg font-bold text-[#003739]">
                                {editingExp ? 'Sunting Pengalaman Kerja' : 'Tambah Pengalaman Kerja Baru'}
                            </DialogTitle>
                        </div>
                        <DialogDescription className="mt-1 text-xs text-[#404849]">
                            Lengkapi data posisi dan instansi untuk verifikasi durasi pengalaman talenta.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={submitExpForm} className="mt-4 flex flex-col gap-4">
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            <div className="flex flex-col gap-1.5">
                                <label className="text-xs font-semibold text-[#181c1d]" htmlFor="posisi">
                                    Posisi / Peran <span className="text-[#ba1a1a]">*</span>
                                </label>
                                <input
                                    id="posisi"
                                    type="text"
                                    required
                                    placeholder="mis. Junior UI Designer"
                                    value={expForm.posisi}
                                    onChange={(e) => setExpForm('posisi', e.target.value)}
                                    className="h-11 w-full rounded-xl border border-[#bfc8c8] bg-white px-3.5 text-sm text-[#181c1d] focus:border-[#003739] focus:outline-hidden"
                                />
                                <InputError message={expErrors.posisi} />
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <label className="text-xs font-semibold text-[#181c1d]" htmlFor="instansi">
                                    Nama Instansi / Klien <span className="text-[#ba1a1a]">*</span>
                                </label>
                                <input
                                    id="instansi"
                                    type="text"
                                    required
                                    placeholder="mis. PT Kreatif Media Nusantara"
                                    value={expForm.instansi}
                                    onChange={(e) => setExpForm('instansi', e.target.value)}
                                    className="h-11 w-full rounded-xl border border-[#bfc8c8] bg-white px-3.5 text-sm text-[#181c1d] focus:border-[#003739] focus:outline-hidden"
                                />
                                <InputError message={expErrors.instansi} />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            <div className="flex flex-col gap-1.5">
                                <label className="text-xs font-semibold text-[#181c1d]" htmlFor="tanggal_mulai">
                                    Tanggal Mulai <span className="text-[#ba1a1a]">*</span>
                                </label>
                                <input
                                    id="tanggal_mulai"
                                    type="date"
                                    required
                                    value={expForm.tanggal_mulai}
                                    onChange={(e) => setExpForm('tanggal_mulai', e.target.value)}
                                    className="h-11 w-full rounded-xl border border-[#bfc8c8] bg-white px-3.5 text-sm text-[#181c1d] focus:border-[#003739] focus:outline-hidden"
                                />
                                <InputError message={expErrors.tanggal_mulai} />
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <label className="text-xs font-semibold text-[#181c1d]" htmlFor="tanggal_selesai">
                                    Tanggal Selesai
                                </label>
                                <input
                                    id="tanggal_selesai"
                                    type="date"
                                    disabled={isCurrentlyWorking}
                                    value={isCurrentlyWorking ? '' : expForm.tanggal_selesai}
                                    onChange={(e) => setExpForm('tanggal_selesai', e.target.value)}
                                    className={`h-11 w-full rounded-xl border border-[#bfc8c8] px-3.5 text-sm text-[#181c1d] focus:border-[#003739] focus:outline-hidden ${
                                        isCurrentlyWorking ? 'cursor-not-allowed bg-[#ebeeee] opacity-50' : 'bg-white'
                                    }`}
                                />
                                <InputError message={expErrors.tanggal_selesai} />
                            </div>
                        </div>

                        {/* Checkbox Masih Aktif */}
                        <label className="-mt-1 flex cursor-pointer items-center gap-2 select-none">
                            <input
                                type="checkbox"
                                checked={isCurrentlyWorking}
                                onChange={(e) => setIsCurrentlyWorking(e.target.checked)}
                                className="h-4 w-4 rounded-sm text-[#006a62] accent-[#006a62]"
                            />
                            <span className="text-xs text-[#181c1d]">Saya masih aktif bekerja di posisi ini hingga sekarang</span>
                        </label>

                        {/* Modal Footer */}
                        <DialogFooter className="mt-4 flex justify-end gap-2 border-t border-[#e6e9e9] pt-4">
                            <DialogClose asChild>
                                <button
                                    type="button"
                                    className="rounded-full border border-[#bfc8c8] px-5 py-2 text-xs font-semibold text-[#404849] hover:bg-[#ebeeee]"
                                >
                                    Batal
                                </button>
                            </DialogClose>
                            <button
                                type="submit"
                                disabled={expProcessing}
                                className="rounded-full bg-[#006a62] px-6 py-2 text-xs font-semibold text-white transition-all hover:bg-[#005049] disabled:opacity-50"
                            >
                                {expProcessing ? 'Menyimpan...' : 'Simpan Pengalaman'}
                            </button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* 2. Modal Tambah / Edit Riwayat Pendidikan */}
            <Dialog open={showEduModal} onOpenChange={setShowEduModal}>
                <DialogContent className="rounded-2xl bg-white p-6 sm:max-w-xl">
                    <DialogHeader className="border-b border-[#e6e9e9] pb-4">
                        <div className="flex items-center gap-2">
                            <span className="material-symbols-outlined text-xl text-[#006a62]">school</span>
                            <DialogTitle className="text-lg font-bold text-[#003739]">
                                {editingEdu ? 'Sunting Riwayat Pendidikan' : 'Tambah Riwayat Pendidikan Baru'}
                            </DialogTitle>
                        </div>
                        <DialogDescription className="mt-1 text-xs text-[#404849]">
                            Lengkapi institusi, jurusan, dan tahun kelulusan Anda.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={submitEduForm} className="mt-4 flex flex-col gap-4">
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-semibold text-[#181c1d]" htmlFor="institusi">
                                Nama Institusi / Universitas <span className="text-[#ba1a1a]">*</span>
                            </label>
                            <input
                                id="institusi"
                                type="text"
                                required
                                placeholder="mis. Universitas Brawijaya"
                                value={eduForm.institusi}
                                onChange={(e) => setEduForm('institusi', e.target.value)}
                                className="h-11 w-full rounded-xl border border-[#bfc8c8] bg-white px-3.5 text-sm text-[#181c1d] focus:border-[#003739] focus:outline-hidden"
                            />
                            <InputError message={eduErrors.institusi} />
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-semibold text-[#181c1d]" htmlFor="jurusan">
                                Jurusan / Program Studi <span className="text-[#ba1a1a]">*</span>
                            </label>
                            <input
                                id="jurusan"
                                type="text"
                                required
                                placeholder="mis. S1 Sistem Informasi"
                                value={eduForm.jurusan}
                                onChange={(e) => setEduForm('jurusan', e.target.value)}
                                className="h-11 w-full rounded-xl border border-[#bfc8c8] bg-white px-3.5 text-sm text-[#181c1d] focus:border-[#003739] focus:outline-hidden"
                            />
                            <InputError message={eduErrors.jurusan} />
                        </div>

                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            <div className="flex flex-col gap-1.5">
                                <label className="text-xs font-semibold text-[#181c1d]" htmlFor="tahun_lulus">
                                    Tahun Kelulusan <span className="text-[#ba1a1a]">*</span>
                                </label>
                                <input
                                    id="tahun_lulus"
                                    type="number"
                                    required
                                    min="1950"
                                    max={new Date().getFullYear() + 10}
                                    value={eduForm.tahun_lulus}
                                    onChange={(e) => setEduForm('tahun_lulus', parseInt(e.target.value) || 0)}
                                    className="h-11 w-full rounded-xl border border-[#bfc8c8] bg-white px-3.5 text-sm text-[#181c1d] focus:border-[#003739] focus:outline-hidden"
                                />
                                <InputError message={eduErrors.tahun_lulus} />
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <label className="text-xs font-semibold text-[#181c1d]" htmlFor="jenis">
                                    Jenis Pendidikan <span className="text-[#ba1a1a]">*</span>
                                </label>
                                <select
                                    id="jenis"
                                    value={eduForm.jenis}
                                    onChange={(e) => setEduForm('jenis', e.target.value)}
                                    className="h-11 w-full rounded-xl border border-[#bfc8c8] bg-white px-3.5 text-sm text-[#181c1d] focus:border-[#003739] focus:outline-hidden"
                                >
                                    <option value="Formal">Akademik Formal</option>
                                    <option value="Non-Formal">Bootcamp & Sertifikasi</option>
                                    <option value="Kursus">Pelatihan / Kursus</option>
                                </select>
                                <InputError message={eduErrors.jenis} />
                            </div>
                        </div>

                        <DialogFooter className="mt-4 flex justify-end gap-2 border-t border-[#e6e9e9] pt-4">
                            <DialogClose asChild>
                                <button
                                    type="button"
                                    className="rounded-full border border-[#bfc8c8] px-5 py-2 text-xs font-semibold text-[#404849] hover:bg-[#ebeeee]"
                                >
                                    Batal
                                </button>
                            </DialogClose>
                            <button
                                type="submit"
                                disabled={eduProcessing}
                                className="rounded-full bg-[#006a62] px-6 py-2 text-xs font-semibold text-white transition-all hover:bg-[#005049] disabled:opacity-50"
                            >
                                {eduProcessing ? 'Menyimpan...' : 'Simpan Pendidikan'}
                            </button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* 3. Modal Konfirmasi Hapus (UC-06 Delete Dialog) */}
            <Dialog open={Boolean(itemToDelete)} onOpenChange={(open) => !open && setItemToDelete(null)}>
                <DialogContent className="rounded-2xl bg-white p-6 sm:max-w-md">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#ffdad6]/40 text-[#ba1a1a]">
                        <span className="material-symbols-outlined text-2xl">warning</span>
                    </div>
                    <DialogHeader className="mt-2">
                        <DialogTitle className="text-base font-bold text-[#181c1d]">
                            Hapus Riwayat {itemToDelete?.type === 'exp' ? 'Pengalaman' : 'Pendidikan'}?
                        </DialogTitle>
                        <DialogDescription className="mt-1 text-xs leading-relaxed text-[#404849]">
                            Apakah Anda yakin ingin menghapus <strong>{itemToDelete?.title}</strong>? Tindakan ini akan mengurangi akumulasi durasi
                            pengalaman Anda dan dapat memengaruhi batas kuota lamaran harian serta status level kompetensi.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="mt-4 flex justify-end gap-2">
                        <button
                            type="button"
                            onClick={() => setItemToDelete(null)}
                            className="rounded-full border border-[#bfc8c8] px-5 py-2 text-xs font-semibold text-[#404849] hover:bg-[#ebeeee]"
                        >
                            Batal
                        </button>
                        <button
                            type="button"
                            onClick={confirmDelete}
                            className="rounded-full bg-[#ba1a1a] px-5 py-2 text-xs font-semibold text-white shadow-xs transition-all hover:bg-[#93000a]"
                        >
                            Hapus
                        </button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
