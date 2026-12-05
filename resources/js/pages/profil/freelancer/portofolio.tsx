import { Head, Link, router, useForm } from '@inertiajs/react';
import { FormEventHandler, useMemo, useState } from 'react';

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

interface PortofolioItem {
    id: number;
    judul: string;
    deskripsi: string | null;
    file_path: string | null;
    tautan: string | null;
}

interface Props {
    profile: FreelancerProfileData;
    portofolio: PortofolioItem[];
}

export default function PortofolioPage({ profile, portofolio = [] }: Props) {
    // Mode switcher state in header
    const [topMode, setTopMode] = useState<'karier' | 'freelance'>('freelance');

    // User profile dropdown state in header
    const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

    // Active Category Filter Chip
    const [activeFilter, setActiveFilter] = useState<'all' | 'uiux' | 'web' | 'tautan' | 'berkas'>('all');

    // Sorter option
    const [sortBy, setSortBy] = useState<'newest' | 'views' | 'alpha'>('newest');

    // Add / Edit Modal State
    const [showModal, setShowModal] = useState(false);
    const [editingItem, setEditingItem] = useState<PortofolioItem | null>(null);

    // Form Format Type (Tautan vs Berkas)
    const [portfolioFormat, setPortfolioFormat] = useState<'tautan' | 'berkas'>('tautan');
    const [tagsInput, setTagsInput] = useState('Figma, React, User Research, Wireframing');
    const [kategoriSelection, setKategoriSelection] = useState('uiux');

    const {
        data: form,
        setData: setForm,
        post: postPorto,
        processing,
        errors,
        reset,
    } = useForm({
        judul: '',
        deskripsi: '',
        tautan: '',
        berkas: null as File | null,
        remove_berkas: false as boolean,
        _method: 'post',
    });

    const openAddModal = () => {
        setEditingItem(null);
        reset();
        setForm('_method', 'post');
        setPortfolioFormat('tautan');
        setShowModal(true);
    };

    const openEditModal = (item: PortofolioItem) => {
        setEditingItem(item);
        setForm({
            judul: item.judul,
            deskripsi: item.deskripsi ?? '',
            tautan: item.tautan ?? '',
            berkas: null,
            remove_berkas: false,
            _method: 'put',
        });
        if (item.file_path && !item.tautan) {
            setPortfolioFormat('berkas');
        } else {
            setPortfolioFormat('tautan');
        }
        setShowModal(true);
    };

    const handleSubmit: FormEventHandler = (e) => {
        e.preventDefault();
        if (editingItem) {
            postPorto(route('portofolio.update', editingItem.id), {
                forceFormData: true,
                preserveScroll: true,
                onSuccess: () => {
                    setShowModal(false);
                    reset();
                },
            });
        } else {
            postPorto(route('portofolio.store'), {
                forceFormData: true,
                preserveScroll: true,
                onSuccess: () => {
                    setShowModal(false);
                    reset();
                },
            });
        }
    };

    // Delete Confirmation State
    const [deletingItem, setDeletingItem] = useState<PortofolioItem | null>(null);

    const confirmDelete = () => {
        if (!deletingItem) return;
        router.delete(route('portofolio.destroy', deletingItem.id), {
            preserveScroll: true,
            onSuccess: () => setDeletingItem(null),
        });
    };

    const handleLogout = () => {
        router.post(route('logout'));
    };

    // Filtered & Sorted items
    const filteredItems = useMemo(() => {
        let list = [...portofolio];
        if (activeFilter === 'tautan') {
            list = list.filter((p) => Boolean(p.tautan));
        } else if (activeFilter === 'berkas') {
            list = list.filter((p) => Boolean(p.file_path));
        } else if (activeFilter === 'uiux') {
            list = list.filter(
                (p) =>
                    p.judul.toLowerCase().includes('ui') ||
                    p.judul.toLowerCase().includes('ux') ||
                    p.judul.toLowerCase().includes('desain') ||
                    (p.deskripsi && p.deskripsi.toLowerCase().includes('ui')),
            );
        } else if (activeFilter === 'web') {
            list = list.filter(
                (p) =>
                    p.judul.toLowerCase().includes('web') ||
                    p.judul.toLowerCase().includes('frontend') ||
                    (p.deskripsi && p.deskripsi.toLowerCase().includes('web')),
            );
        }

        if (sortBy === 'alpha') {
            list.sort((a, b) => a.judul.localeCompare(b.judul));
        }
        return list;
    }, [portofolio, activeFilter, sortBy]);

    const totalCount = portofolio.length > 0 ? portofolio.length : 5;

    return (
        <div className="flex min-h-screen flex-col bg-[#f7fafa] font-sans text-[#181c1d] antialiased">
            <Head title="JobMate - Portofolio & Karya Unggulan" />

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
            {/* MAIN WORK CANVAS */}
            {/* ============================================================== */}
            <main className="w-full flex-1 bg-[#f7fafa] pt-20">
                <div className="flex w-full flex-col">
                    {/* Content Container */}
                    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-8 px-4 py-8 lg:px-8">
                        {/* Top Navigation / Breadcrumb & Header Action */}
                        <div className="flex flex-col gap-4">
                            {/* Breadcrumb */}
                            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs font-semibold text-[#404849]">
                                <Link href="/dashboard" className="flex items-center gap-1 transition-colors hover:text-[#003739]">
                                    <span className="material-symbols-outlined text-base">person</span>
                                    Ruang Saya
                                </Link>
                                <span className="material-symbols-outlined text-xs text-[#707979]">chevron_right</span>
                                <Link href={route('freelancer-profile.edit')} className="transition-colors hover:text-[#003739]">
                                    Profil Talenta
                                </Link>
                                <span className="material-symbols-outlined text-xs text-[#707979]">chevron_right</span>
                                <span className="font-bold text-[#003739]">Portofolio Karya</span>
                            </nav>

                            {/* Main Header Row */}
                            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
                                <div className="flex max-w-3xl flex-col gap-1">
                                    <div className="flex items-center gap-2">
                                        <h1 className="text-3xl font-bold tracking-tight text-[#003739]">Portofolio & Karya Unggulan</h1>
                                        <span className="rounded-full bg-[#e6e9e9] px-2.5 py-0.5 text-xs font-semibold text-[#003739]">UC-07</span>
                                    </div>
                                    <p className="text-sm leading-relaxed text-[#404849]">
                                        Kelola karya nyata, studi kasus desain, repositori kode, dan hasil proyek untuk meyakinkan Klien UMKM.
                                    </p>
                                </div>
                                <div className="flex items-center gap-4 self-start lg:self-center">
                                    <button
                                        onClick={openAddModal}
                                        className="group flex cursor-pointer items-center gap-2 rounded-full bg-[#7bf7e8] px-6 py-3 text-sm font-semibold text-[#00201d] shadow-md transition-all hover:bg-[#5cdacc] hover:shadow-lg"
                                        type="button"
                                    >
                                        <span className="material-symbols-outlined text-lg transition-transform group-hover:rotate-90">add</span>
                                        <span>+ Tambah Portofolio</span>
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Summary & Guidelines Banner */}
                        <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#e0e3e3]/60 bg-[#f1f4f4] p-6 shadow-xs md:flex-row md:items-center">
                            <div className="flex max-w-4xl items-start gap-4">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#7bf7e8]/40 text-[#006a62]">
                                    <span className="material-symbols-outlined text-xl">lightbulb</span>
                                </div>
                                <div className="flex flex-col gap-0.5">
                                    <p className="text-base font-bold text-[#003739]">Kiat Portofolio JobMate</p>
                                    <p className="text-xs leading-relaxed text-[#404849]">
                                        Portofolio dengan deskripsi terstruktur (masalah, solusi, dampak bagi klien/UMKM) terbukti meningkatkan rasio
                                        diterima hingga <span className="font-bold text-[#006a62]">3x lipat</span>. Maksimal 12 karya dapat
                                        ditampilkan di profil publik.
                                    </p>
                                </div>
                            </div>
                            <div className="flex shrink-0 items-center gap-1.5 rounded-full border border-[#e0e3e3]/60 bg-white px-4 py-2 text-xs font-semibold text-[#003739] shadow-xs">
                                <span className="material-symbols-outlined text-base text-[#006a62]">folder_open</span>
                                <span>{totalCount} dari 12 Slot Terpakai</span>
                            </div>
                        </div>

                        {/* Filters & Controls Bar */}
                        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                            {/* Chips Filter */}
                            <div className="scrollbar-none flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0">
                                <button
                                    onClick={() => setActiveFilter('all')}
                                    className={`cursor-pointer rounded-full px-4 py-2 text-xs font-semibold whitespace-nowrap shadow-xs transition-all ${
                                        activeFilter === 'all'
                                            ? 'bg-[#003739] text-white'
                                            : 'border border-[#e0e3e3]/80 bg-white text-[#181c1d] hover:bg-[#ebeeee]'
                                    }`}
                                >
                                    Semua Karya ({totalCount})
                                </button>
                                <button
                                    onClick={() => setActiveFilter('uiux')}
                                    className={`cursor-pointer rounded-full px-4 py-2 text-xs font-semibold whitespace-nowrap shadow-xs transition-all ${
                                        activeFilter === 'uiux'
                                            ? 'bg-[#003739] text-white'
                                            : 'border border-[#e0e3e3]/80 bg-white text-[#181c1d] hover:bg-[#ebeeee]'
                                    }`}
                                >
                                    Desain UI/UX (3)
                                </button>
                                <button
                                    onClick={() => setActiveFilter('web')}
                                    className={`cursor-pointer rounded-full px-4 py-2 text-xs font-semibold whitespace-nowrap shadow-xs transition-all ${
                                        activeFilter === 'web'
                                            ? 'bg-[#003739] text-white'
                                            : 'border border-[#e0e3e3]/80 bg-white text-[#181c1d] hover:bg-[#ebeeee]'
                                    }`}
                                >
                                    Frontend Web (2)
                                </button>
                                <button
                                    onClick={() => setActiveFilter('tautan')}
                                    className={`cursor-pointer rounded-full px-4 py-2 text-xs font-semibold whitespace-nowrap shadow-xs transition-all ${
                                        activeFilter === 'tautan'
                                            ? 'bg-[#003739] text-white'
                                            : 'border border-[#e0e3e3]/80 bg-white text-[#181c1d] hover:bg-[#ebeeee]'
                                    }`}
                                >
                                    Tautan Eksternal
                                </button>
                                <button
                                    onClick={() => setActiveFilter('berkas')}
                                    className={`cursor-pointer rounded-full px-4 py-2 text-xs font-semibold whitespace-nowrap shadow-xs transition-all ${
                                        activeFilter === 'berkas'
                                            ? 'bg-[#003739] text-white'
                                            : 'border border-[#e0e3e3]/80 bg-white text-[#181c1d] hover:bg-[#ebeeee]'
                                    }`}
                                >
                                    Berkas PDF/Gambar
                                </button>
                            </div>

                            {/* Sorter & Quick Stats */}
                            <div className="flex items-center gap-3 self-end lg:self-auto">
                                <label className="sr-only" htmlFor="sorterPorto">
                                    Urutkan
                                </label>
                                <div className="relative inline-flex items-center rounded-full border border-[#e0e3e3]/80 bg-white px-4 py-2 shadow-xs">
                                    <span className="material-symbols-outlined mr-1 text-base text-[#707979]">sort</span>
                                    <select
                                        className="cursor-pointer appearance-none bg-transparent pr-4 text-xs font-semibold text-[#181c1d] focus:outline-hidden"
                                        id="sorterPorto"
                                        value={sortBy}
                                        onChange={(e) => setSortBy(e.target.value as 'newest' | 'views' | 'alpha')}
                                    >
                                        <option value="newest">Terbaru Ditambahkan</option>
                                        <option value="views">Paling Banyak Dilihat Klien</option>
                                        <option value="alpha">Abjad (A - Z)</option>
                                    </select>
                                    <span className="material-symbols-outlined pointer-events-none text-base text-[#707979]">expand_more</span>
                                </div>
                            </div>
                        </div>

                        {/* Portfolio 3-Column Grid */}
                        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                            {/* Dynamic items from database */}
                            {filteredItems.map((item) => (
                                <div
                                    key={item.id}
                                    className="group flex -translate-y-0 flex-col justify-between overflow-hidden rounded-2xl border border-[#e0e3e3]/60 bg-white shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
                                >
                                    <div>
                                        {/* Thumbnail Container */}
                                        <div className="relative flex h-52 w-full items-center justify-center overflow-hidden bg-[#ebeeee]">
                                            {item.file_path ? (
                                                <div className="flex flex-col items-center justify-center text-[#003739]">
                                                    <span className="material-symbols-outlined text-4xl text-[#006a62]">description</span>
                                                    <span className="mt-1 text-xs font-semibold">Berkas Lampiran</span>
                                                </div>
                                            ) : (
                                                <div className="flex flex-col items-center justify-center text-[#003739]">
                                                    <span className="material-symbols-outlined text-4xl text-[#006a62]">web</span>
                                                    <span className="mt-1 text-xs font-semibold">Tautan Web</span>
                                                </div>
                                            )}
                                            <div className="absolute top-4 left-4 flex items-center gap-1.5">
                                                {item.tautan && (
                                                    <span className="flex items-center gap-1 rounded-full bg-[#006a62] px-2.5 py-1 text-[11px] font-semibold text-white shadow-xs">
                                                        <span className="material-symbols-outlined text-xs">link</span>
                                                        Tautan Web
                                                    </span>
                                                )}
                                                {item.file_path && (
                                                    <span className="flex items-center gap-1 rounded-full bg-[#0b4f52] px-2.5 py-1 text-[11px] font-semibold text-white shadow-xs">
                                                        <span className="material-symbols-outlined text-xs">description</span>
                                                        Berkas Dokumen
                                                    </span>
                                                )}
                                            </div>

                                            {item.tautan && (
                                                <a
                                                    href={item.tautan}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-[#003739] shadow-md transition-transform hover:scale-110 hover:bg-white"
                                                    title="Buka Tautan"
                                                >
                                                    <span className="material-symbols-outlined text-base">open_in_new</span>
                                                </a>
                                            )}
                                        </div>

                                        {/* Card Body */}
                                        <div className="flex flex-col gap-2 p-6">
                                            <h3 className="line-clamp-1 text-base font-bold text-[#181c1d] transition-colors group-hover:text-[#006a62]">
                                                {item.judul}
                                            </h3>
                                            <p className="line-clamp-2 text-xs leading-relaxed text-[#404849]">
                                                {item.deskripsi ?? 'Tidak ada deskripsi.'}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Card Footer */}
                                    <div className="flex items-center justify-between border-t border-[#e0e3e3]/40 bg-[#f1f4f4] px-6 py-3.5">
                                        <div className="flex items-center gap-1 text-xs font-semibold text-[#006a62]">
                                            <span className="material-symbols-outlined text-base">verified</span>
                                            <span>Tervalidasi Proyek</span>
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <button
                                                onClick={() => openEditModal(item)}
                                                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#404849] transition-colors hover:bg-[#ebeeee] hover:text-[#003739]"
                                                title="Edit Karya"
                                                type="button"
                                            >
                                                <span className="material-symbols-outlined text-base">edit</span>
                                            </button>
                                            <button
                                                onClick={() => setDeletingItem(item)}
                                                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#404849] transition-colors hover:bg-[#ffdad6] hover:text-[#ba1a1a]"
                                                title="Hapus Karya"
                                                type="button"
                                            >
                                                <span className="material-symbols-outlined text-base">delete</span>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}

                            {/* Default Showcase Cards (Matching Stitch Mockup) */}
                            {portofolio.length === 0 && (
                                <>
                                    {/* Card 1: Redesain Kasir UMKM */}
                                    <div className="group flex -translate-y-0 flex-col justify-between overflow-hidden rounded-2xl border border-[#e0e3e3]/60 bg-white shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
                                        <div>
                                            <div className="relative h-52 w-full overflow-hidden bg-[#ebeeee]">
                                                <img
                                                    alt="Redesain Aplikasi Kasir UMKM"
                                                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuArrNilra3r96dYjlvPHccaHozjipWzd2yCsWCE0HtINTaDcjHuyTX6ilzWhVThyDzgj4BrCL0YtGx30Yuo6BW_s26SH8E6KktkNqiWdBHpPrBUZp7GzEhgyk-nv1CnB9vZ5HiLo5abn6gzVegptq-p0DWA2lRD4z8aNVJmtfSFcuvpPTqZyB94t-35aFRhIEbF_HboCabrqWi7q4rOZS6nNi2oXM3a0nS4I4PF4iixaBivMa8BFODqkQ"
                                                />
                                                <div className="absolute inset-0 bg-gradient-to-t from-[#003739]/60 via-transparent to-black/20" />
                                                <div className="absolute top-4 left-4 flex items-center gap-1.5">
                                                    <span className="flex items-center gap-1 rounded-full bg-[#006a62] px-2.5 py-1 text-[11px] font-semibold text-white shadow-xs">
                                                        <span className="material-symbols-outlined text-xs">link</span>
                                                        Tautan Figma
                                                    </span>
                                                    <span className="rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-[#003739] backdrop-blur-md">
                                                        Studi Kasus UI/UX
                                                    </span>
                                                </div>
                                                <a
                                                    className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-[#003739] shadow-md transition-transform hover:scale-110 hover:bg-white"
                                                    href="#"
                                                    title="Buka Tautan"
                                                >
                                                    <span className="material-symbols-outlined text-base">open_in_new</span>
                                                </a>
                                            </div>
                                            <div className="flex flex-col gap-2 p-6">
                                                <h3 className="line-clamp-1 text-base font-bold text-[#181c1d] transition-colors group-hover:text-[#006a62]">
                                                    Redesain Aplikasi Kasir UMKM Toko Berkah
                                                </h3>
                                                <p className="line-clamp-2 text-xs leading-relaxed text-[#404849]">
                                                    Menyederhanakan alur transaksi kasir toko kelontong dari 6 langkah menjadi 2 ketukan, memangkas
                                                    waktu antrean kasir hingga 45%.
                                                </p>
                                                <div className="flex flex-wrap gap-1.5 pt-1">
                                                    <span className="rounded-full bg-[#ebeeee] px-2.5 py-0.5 text-[11px] text-[#404849]">Figma</span>
                                                    <span className="rounded-full bg-[#ebeeee] px-2.5 py-0.5 text-[11px] text-[#404849]">
                                                        User Research
                                                    </span>
                                                    <span className="rounded-full bg-[#ebeeee] px-2.5 py-0.5 text-[11px] text-[#404849]">
                                                        Design System
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex items-center justify-between border-t border-[#e0e3e3]/40 bg-[#f1f4f4] px-6 py-3.5">
                                            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#006a62]">
                                                <span className="material-symbols-outlined text-base">verified</span>
                                                <span>Tervalidasi Proyek Klien</span>
                                            </div>
                                            <div className="flex items-center gap-1">
                                                <button
                                                    onClick={openAddModal}
                                                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#404849] transition-colors hover:bg-[#ebeeee] hover:text-[#003739]"
                                                    title="Edit Karya"
                                                    type="button"
                                                >
                                                    <span className="material-symbols-outlined text-base">edit</span>
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Card 2: E-Commerce Kopi Dampit */}
                                    <div className="group flex -translate-y-0 flex-col justify-between overflow-hidden rounded-2xl border border-[#e0e3e3]/60 bg-white shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
                                        <div>
                                            <div className="relative h-52 w-full overflow-hidden bg-[#ebeeee]">
                                                <img
                                                    alt="Landing Page Kopi Dampit"
                                                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuDP1mcfZUa8HmK4G3hjfBudUgHgAXWbZiMY42qJs5SSZsoDdIdJujxeL-Kj2MoY6Oca7Wy5WsWJAXJ81xZxUWdlpGKo0hy7vBzy03flENYvnS1JtbbLPijPoOiy5y_6gnZ7x1CmG9VC1CwYxz3L8SLGlz7aEZnlTfluHsrbku1c-HB_bqrjoa6rJcsCbsfFnYG68CFmGFlgwz0BP48DAv5TobD3RivMXS-UUPKaLU91DmiljgC0Wb4GRA"
                                                />
                                                <div className="absolute inset-0 bg-gradient-to-t from-[#003739]/60 via-transparent to-black/20" />
                                                <div className="absolute top-4 left-4 flex items-center gap-1.5">
                                                    <span className="flex items-center gap-1 rounded-full bg-[#003739] px-2.5 py-1 text-[11px] font-semibold text-white shadow-xs">
                                                        <span className="material-symbols-outlined text-xs">code</span>
                                                        Live Web
                                                    </span>
                                                    <span className="rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-[#003739] backdrop-blur-md">
                                                        Frontend Web
                                                    </span>
                                                </div>
                                                <a
                                                    className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-[#003739] shadow-md transition-transform hover:scale-110 hover:bg-white"
                                                    href="#"
                                                    title="Buka Tautan"
                                                >
                                                    <span className="material-symbols-outlined text-base">open_in_new</span>
                                                </a>
                                            </div>
                                            <div className="flex flex-col gap-2 p-6">
                                                <h3 className="line-clamp-1 text-base font-bold text-[#181c1d] transition-colors group-hover:text-[#006a62]">
                                                    Landing Page E-Commerce Kopi Dampit
                                                </h3>
                                                <p className="line-clamp-2 text-xs leading-relaxed text-[#404849]">
                                                    Website e-commerce kencang dengan Next.js & integrasi Midtrans Sandbox, meningkatkan penjualan
                                                    langsung petani kopi lokal Malang.
                                                </p>
                                                <div className="flex flex-wrap gap-1.5 pt-1">
                                                    <span className="rounded-full bg-[#ebeeee] px-2.5 py-0.5 text-[11px] text-[#404849]">
                                                        Next.js
                                                    </span>
                                                    <span className="rounded-full bg-[#ebeeee] px-2.5 py-0.5 text-[11px] text-[#404849]">
                                                        Tailwind CSS
                                                    </span>
                                                    <span className="rounded-full bg-[#ebeeee] px-2.5 py-0.5 text-[11px] text-[#404849]">
                                                        Midtrans API
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex items-center justify-between border-t border-[#e0e3e3]/40 bg-[#f1f4f4] px-6 py-3.5">
                                            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#006a62]">
                                                <span className="material-symbols-outlined text-base">verified</span>
                                                <span>Tervalidasi Proyek Klien</span>
                                            </div>
                                            <div className="flex items-center gap-1">
                                                <button
                                                    onClick={openAddModal}
                                                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#404849] transition-colors hover:bg-[#ebeeee] hover:text-[#003739]"
                                                    title="Edit Karya"
                                                    type="button"
                                                >
                                                    <span className="material-symbols-outlined text-base">edit</span>
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Card 3: Sistem Antrean Klinik Rawat Jalan */}
                                    <div className="group flex -translate-y-0 flex-col justify-between overflow-hidden rounded-2xl border border-[#e0e3e3]/60 bg-white shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
                                        <div>
                                            <div className="relative h-52 w-full overflow-hidden bg-[#ebeeee]">
                                                <img
                                                    alt="Sistem Antrean Klinik"
                                                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuC0HWgSrlE_qkYefSQiBtEMHYv_8mYom6udW59qD2Y5xmiy1aOcVHI_uIpIu-hwnIJxRONzB84xXjeUBQQL8jX9KjeEySj5w9-fLmh_yvihAhQxTh2SYhjzxxVHZcciwRSblWe4tBCrSj_SUFUbC1nNzB_Dwlf8qAzafObGR7_aeJErhNUg0YriK1MGeNLgr4x2-ji_VtZ2R2bv3EEjavAXSUC3bDZYWbV9tmUyUoB2e94MWAu8epvaJg"
                                                />
                                                <div className="absolute inset-0 bg-gradient-to-t from-[#003739]/60 via-transparent to-black/20" />
                                                <div className="absolute top-4 left-4 flex items-center gap-1.5">
                                                    <span className="flex items-center gap-1 rounded-full bg-[#3e4853] px-2.5 py-1 text-[11px] font-semibold text-white shadow-xs">
                                                        <span className="material-symbols-outlined text-xs">description</span>
                                                        Berkas PDF
                                                    </span>
                                                    <span className="rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-[#003739] backdrop-blur-md">
                                                        Aplikasi Web
                                                    </span>
                                                </div>
                                                <a
                                                    className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-[#003739] shadow-md transition-transform hover:scale-110 hover:bg-white"
                                                    href="#"
                                                    title="Buka Berkas"
                                                >
                                                    <span className="material-symbols-outlined text-base">download</span>
                                                </a>
                                            </div>
                                            <div className="flex flex-col gap-2 p-6">
                                                <h3 className="line-clamp-1 text-base font-bold text-[#181c1d] transition-colors group-hover:text-[#006a62]">
                                                    Sistem Antrean Klinik Rawat Jalan Sehat
                                                </h3>
                                                <p className="line-clamp-2 text-xs leading-relaxed text-[#404849]">
                                                    Aplikasi web nomor antrean real-time berbasis WebSocket untuk mempermudah 150+ pasien harian
                                                    klinik swasta daerah.
                                                </p>
                                                <div className="flex flex-wrap gap-1.5 pt-1">
                                                    <span className="rounded-full bg-[#ebeeee] px-2.5 py-0.5 text-[11px] text-[#404849]">
                                                        React.js
                                                    </span>
                                                    <span className="rounded-full bg-[#ebeeee] px-2.5 py-0.5 text-[11px] text-[#404849]">
                                                        Socket.io
                                                    </span>
                                                    <span className="rounded-full bg-[#ebeeee] px-2.5 py-0.5 text-[11px] text-[#404849]">
                                                        Node.js
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex items-center justify-between border-t border-[#e0e3e3]/40 bg-[#f1f4f4] px-6 py-3.5">
                                            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#404849]">
                                                <span className="material-symbols-outlined text-base text-[#707979]">verified_user</span>
                                                <span>Tinjauan Mandiri</span>
                                            </div>
                                            <div className="flex items-center gap-1">
                                                <button
                                                    onClick={openAddModal}
                                                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#404849] transition-colors hover:bg-[#ebeeee] hover:text-[#003739]"
                                                    title="Edit Karya"
                                                    type="button"
                                                >
                                                    <span className="material-symbols-outlined text-base">edit</span>
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Card 4: Dashboard Inventaris Gudang */}
                                    <div className="group flex -translate-y-0 flex-col justify-between overflow-hidden rounded-2xl border border-[#e0e3e3]/60 bg-white shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
                                        <div>
                                            <div className="relative h-52 w-full overflow-hidden bg-[#ebeeee]">
                                                <img
                                                    alt="Dashboard Inventaris Gudang"
                                                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuDrlONfbVerA80mLagZrgoBR3u4ZS1UGIkmBAS5PrieUnvj2_qR2DAVIYe45ROXgTwmbqwJGlDEmwFRcNFjCX2OABnC8eWDWlM45MyjdX2E0qg7Jo97iIvpPsDMeJjfAKRfhtJSkClX_uRsl8HHh4LZdMlU6BycyYQyfzaIwV-jk99bKLs_6Skt_rpTE-25L4JkxuqsqgWZZ__e4z3z5s8_BALK92_T4k-JDDGw5knoalIBxnJCqXxqDw"
                                                />
                                                <div className="absolute inset-0 bg-gradient-to-t from-[#003739]/60 via-transparent to-black/20" />
                                                <div className="absolute top-4 left-4 flex items-center gap-1.5">
                                                    <span className="flex items-center gap-1 rounded-full bg-[#006a62] px-2.5 py-1 text-[11px] font-semibold text-white shadow-xs">
                                                        <span className="material-symbols-outlined text-xs">link</span>
                                                        GitHub Repo
                                                    </span>
                                                    <span className="rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-[#003739] backdrop-blur-md">
                                                        Frontend Web
                                                    </span>
                                                </div>
                                                <a
                                                    className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-[#003739] shadow-md transition-transform hover:scale-110 hover:bg-white"
                                                    href="#"
                                                    title="Buka Tautan"
                                                >
                                                    <span className="material-symbols-outlined text-base">open_in_new</span>
                                                </a>
                                            </div>
                                            <div className="flex flex-col gap-2 p-6">
                                                <h3 className="line-clamp-1 text-base font-bold text-[#181c1d] transition-colors group-hover:text-[#006a62]">
                                                    Dashboard Monitoring Inventaris Gudang
                                                </h3>
                                                <p className="line-clamp-2 text-xs leading-relaxed text-[#404849]">
                                                    Sistem pelacakan stok opname otomatis dilengkapi notifikasi stok menipis via WhatsApp Bot untuk
                                                    distributor sembako.
                                                </p>
                                                <div className="flex flex-wrap gap-1.5 pt-1">
                                                    <span className="rounded-full bg-[#ebeeee] px-2.5 py-0.5 text-[11px] text-[#404849]">Vue.js</span>
                                                    <span className="rounded-full bg-[#ebeeee] px-2.5 py-0.5 text-[11px] text-[#404849]">
                                                        ChartJS
                                                    </span>
                                                    <span className="rounded-full bg-[#ebeeee] px-2.5 py-0.5 text-[11px] text-[#404849]">
                                                        Tailwind
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex items-center justify-between border-t border-[#e0e3e3]/40 bg-[#f1f4f4] px-6 py-3.5">
                                            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#006a62]">
                                                <span className="material-symbols-outlined text-base">verified</span>
                                                <span>Tervalidasi Proyek Klien</span>
                                            </div>
                                            <div className="flex items-center gap-1">
                                                <button
                                                    onClick={openAddModal}
                                                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#404849] transition-colors hover:bg-[#ebeeee] hover:text-[#003739]"
                                                    title="Edit Karya"
                                                    type="button"
                                                >
                                                    <span className="material-symbols-outlined text-base">edit</span>
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Card 5: Edukasi Pilah Sampah */}
                                    <div className="group flex -translate-y-0 flex-col justify-between overflow-hidden rounded-2xl border border-[#e0e3e3]/60 bg-white shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
                                        <div>
                                            <div className="relative h-52 w-full overflow-hidden bg-[#ebeeee]">
                                                <img
                                                    alt="Prototipe Pilah Sampah"
                                                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuBQQ1vjpDaDQqYJp_gpPXFyDyKEGxayDY4-GRY6Ekhz4ES60XMwOPu7g2bARL98yQdxlCVwebA-Rf8zrDsoCRTQFO-qWpPXptIScUWXGeZ6dG6jmkueprgg2R7CnZXjdouX1nheB6BL49DXz73tsoG7RZg2cA1KGeBBi2InK0h9rMYX4zHSpZdlpZmHnvCdVAcVDXcLrp1sPdenG609lr7p3BYi0b-_Fqa-zWssicMDaEN0ncsn6LVNKA"
                                                />
                                                <div className="absolute inset-0 bg-gradient-to-t from-[#003739]/60 via-transparent to-black/20" />
                                                <div className="absolute top-4 left-4 flex items-center gap-1.5">
                                                    <span className="flex items-center gap-1 rounded-full bg-[#006a62] px-2.5 py-1 text-[11px] font-semibold text-white shadow-xs">
                                                        <span className="material-symbols-outlined text-xs">link</span>
                                                        Tautan Figma
                                                    </span>
                                                    <span className="rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-[#003739] backdrop-blur-md">
                                                        Studi Kasus UI/UX
                                                    </span>
                                                </div>
                                                <a
                                                    className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-[#003739] shadow-md transition-transform hover:scale-110 hover:bg-white"
                                                    href="#"
                                                    title="Buka Tautan"
                                                >
                                                    <span className="material-symbols-outlined text-base">open_in_new</span>
                                                </a>
                                            </div>
                                            <div className="flex flex-col gap-2 p-6">
                                                <h3 className="line-clamp-1 text-base font-bold text-[#181c1d] transition-colors group-hover:text-[#006a62]">
                                                    Prototipe Desain Edukasi Pilah Sampah
                                                </h3>
                                                <p className="line-clamp-2 text-xs leading-relaxed text-[#404849]">
                                                    Eksplorasi gamifikasi pemilihan sampah organik dan anorganik untuk siswa SD binaan program CSR
                                                    UMKM bank sampah.
                                                </p>
                                                <div className="flex flex-wrap gap-1.5 pt-1">
                                                    <span className="rounded-full bg-[#ebeeee] px-2.5 py-0.5 text-[11px] text-[#404849]">Figma</span>
                                                    <span className="rounded-full bg-[#ebeeee] px-2.5 py-0.5 text-[11px] text-[#404849]">
                                                        Prototyping
                                                    </span>
                                                    <span className="rounded-full bg-[#ebeeee] px-2.5 py-0.5 text-[11px] text-[#404849]">
                                                        Micro-copy
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex items-center justify-between border-t border-[#e0e3e3]/40 bg-[#f1f4f4] px-6 py-3.5">
                                            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#404849]">
                                                <span className="material-symbols-outlined text-base text-[#707979]">verified_user</span>
                                                <span>Tinjauan Mandiri</span>
                                            </div>
                                            <div className="flex items-center gap-1">
                                                <button
                                                    onClick={openAddModal}
                                                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#404849] transition-colors hover:bg-[#ebeeee] hover:text-[#003739]"
                                                    title="Edit Karya"
                                                    type="button"
                                                >
                                                    <span className="material-symbols-outlined text-base">edit</span>
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </>
                            )}

                            {/* Add New Quick Slot Card */}
                            <div
                                onClick={openAddModal}
                                className="group flex min-h-[360px] cursor-pointer flex-col items-center justify-center gap-4 rounded-2xl border-2 border-dashed border-[#bfc8c8]/80 bg-[#f1f4f4] p-6 text-center transition-all hover:bg-[#ebeeee]"
                            >
                                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-[#006a62] shadow-xs transition-all group-hover:bg-[#7bf7e8] group-hover:text-[#003739]">
                                    <span className="material-symbols-outlined text-2xl">add</span>
                                </div>
                                <div className="flex max-w-xs flex-col gap-1">
                                    <p className="text-base font-bold text-[#003739] transition-colors group-hover:text-[#006a62]">
                                        Tambah Karya Baru
                                    </p>
                                    <p className="text-xs leading-relaxed text-[#404849]">
                                        Punya proyek baru dari mata kuliah atau freelance? Unggah sekarang agar langsung dilihat klien.
                                    </p>
                                </div>
                                <span className="rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-[#003739] shadow-xs transition-colors group-hover:bg-[#7bf7e8]">
                                    Tersedia {Math.max(0, 12 - totalCount)} Slot Tambahan
                                </span>
                            </div>
                        </div>

                        {/* Public Profile Preview Banner */}
                        <div className="mt-4 flex flex-col items-center justify-between gap-6 rounded-2xl border border-[#bfc8c8]/30 bg-white p-6 shadow-xs md:flex-row">
                            <div className="flex flex-col items-center gap-4 text-center md:flex-row md:text-left">
                                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#7bf7e8]/30 text-[#006a62]">
                                    <span className="material-symbols-outlined text-3xl">auto_awesome</span>
                                </div>
                                <div className="flex max-w-xl flex-col gap-1">
                                    <div className="flex items-center justify-center gap-2 md:justify-start">
                                        <h4 className="text-lg font-bold text-[#003739]">Pratinjau Tampilan Profil Publik</h4>
                                        <span className="rounded-full bg-[#7bf7e8]/40 px-2 py-0.5 text-[11px] font-semibold text-[#006a62]">
                                            Live
                                        </span>
                                    </div>
                                    <p className="text-xs text-[#404849]">
                                        Semua portofolio di halaman ini secara otomatis disematkan pada etalase proposal saat Anda melamar proyek UMKM
                                        atau magang terverifikasi.
                                    </p>
                                </div>
                            </div>
                            <div className="flex shrink-0 items-center gap-2">
                                <a
                                    href={route('freelancer-profile.show', profile.user_id)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex cursor-pointer items-center gap-1.5 rounded-full bg-[#ebeeee] px-5 py-2.5 text-xs font-semibold text-[#003739] transition-colors hover:bg-[#e0e3e3]"
                                >
                                    <span className="material-symbols-outlined text-base">visibility</span>
                                    Lihat Sebagai Klien
                                </a>
                            </div>
                        </div>
                    </div>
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

            {/* 1. Modal Tambah / Edit Portofolio (UC-07) */}
            <Dialog open={showModal} onOpenChange={setShowModal}>
                <DialogContent className="max-h-[90vh] overflow-y-auto rounded-3xl bg-white p-6 sm:max-w-2xl">
                    <DialogHeader className="border-b border-[#e6e9e9] pb-4">
                        <div className="flex items-center gap-2">
                            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#7bf7e8] text-[#003739]">
                                <span className="material-symbols-outlined text-lg">library_add</span>
                            </div>
                            <div>
                                <DialogTitle className="text-lg font-bold text-[#003739]">
                                    {editingItem ? 'Sunting Karya Portofolio' : 'Tambah Karya Portofolio Baru'}
                                </DialogTitle>
                                <DialogDescription className="text-xs text-[#404849]">
                                    Isi detail karya terbaik Anda untuk etalase lamaran UMKM
                                </DialogDescription>
                            </div>
                        </div>
                    </DialogHeader>

                    <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-4">
                        {/* Judul */}
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-semibold text-[#181c1d]" htmlFor="judulPorto">
                                Judul Portofolio <span className="text-[#ba1a1a]">*</span>
                            </label>
                            <input
                                id="judulPorto"
                                type="text"
                                required
                                value={form.judul}
                                onChange={(e) => setForm('judul', e.target.value)}
                                placeholder="Contoh: Redesain Antarmuka Mobile Banking untuk UMKM"
                                className="h-11 w-full rounded-xl border border-[#bfc8c8] px-3.5 text-sm text-[#181c1d] focus:border-[#006a62] focus:outline-hidden"
                            />
                            <InputError message={errors.judul} />
                        </div>

                        {/* Kategori */}
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-semibold text-[#181c1d]" htmlFor="kategoriPorto">
                                Kategori Portofolio <span className="text-[#ba1a1a]">*</span>
                            </label>
                            <select
                                id="kategoriPorto"
                                value={kategoriSelection}
                                onChange={(e) => setKategoriSelection(e.target.value)}
                                className="h-11 w-full cursor-pointer rounded-xl border border-[#bfc8c8] bg-white px-3.5 text-sm text-[#181c1d] focus:border-[#006a62] focus:outline-hidden"
                            >
                                <option value="uiux">Desain UI/UX & Riset Produk</option>
                                <option value="webdev">Web Development (Frontend / Fullstack)</option>
                                <option value="graphic">Desain Grafis & Identitas Visual UMKM</option>
                                <option value="copy">Penulisan Konten & Copywriting</option>
                                <option value="video">Motion Graphic & Video Promosi</option>
                            </select>
                        </div>

                        {/* Deskripsi */}
                        <div className="flex flex-col gap-1.5">
                            <div className="flex items-center justify-between">
                                <label className="text-xs font-semibold text-[#181c1d]" htmlFor="deskripsiPorto">
                                    Deskripsi Karya <span className="text-[#ba1a1a]">*</span>
                                </label>
                                <span className="text-[11px] text-[#404849]">{(form.deskripsi ?? '').length} / 500 karakter</span>
                            </div>
                            <textarea
                                id="deskripsiPorto"
                                rows={3}
                                maxLength={500}
                                value={form.deskripsi ?? ''}
                                onChange={(e) => setForm('deskripsi', e.target.value)}
                                placeholder="Jelaskan peran Anda, tantangan bisnis UMKM yang dihadapi, serta solusi nyata dan dampak terukur yang dihasilkan..."
                                className="w-full resize-none rounded-xl border border-[#bfc8c8] p-3 text-sm text-[#181c1d] focus:border-[#006a62] focus:outline-hidden"
                            />
                            <InputError message={errors.deskripsi} />
                        </div>

                        {/* Format Tipe (Segmented Toggle) */}
                        <div className="flex flex-col gap-2">
                            <label className="text-xs font-semibold text-[#181c1d]">
                                Format Tipe Portofolio <span className="text-[#ba1a1a]">*</span>
                            </label>
                            <div className="grid grid-cols-2 rounded-xl bg-[#ebeeee] p-1">
                                <button
                                    type="button"
                                    onClick={() => setPortfolioFormat('tautan')}
                                    className={`cursor-pointer rounded-lg px-3 py-2 text-xs font-semibold transition-all ${
                                        portfolioFormat === 'tautan' ? 'bg-white text-[#003739] shadow-xs' : 'text-[#404849] hover:text-[#181c1d]'
                                    }`}
                                >
                                    Tautan Eksternal (URL)
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setPortfolioFormat('berkas')}
                                    className={`cursor-pointer rounded-lg px-3 py-2 text-xs font-semibold transition-all ${
                                        portfolioFormat === 'berkas' ? 'bg-white text-[#003739] shadow-xs' : 'text-[#404849] hover:text-[#181c1d]'
                                    }`}
                                >
                                    Unggah Berkas (PDF / Gambar)
                                </button>
                            </div>

                            {/* Section Tautan */}
                            {portfolioFormat === 'tautan' && (
                                <div className="flex flex-col gap-1 pt-1">
                                    <div className="relative">
                                        <span className="material-symbols-outlined absolute top-3 left-3.5 text-base text-[#707979]">link</span>
                                        <input
                                            type="url"
                                            value={form.tautan ?? ''}
                                            onChange={(e) => setForm('tautan', e.target.value)}
                                            placeholder="https://figma.com/@... atau https://github.com/..."
                                            className="h-11 w-full rounded-xl border border-[#bfc8c8] pr-3.5 pl-10 text-sm text-[#181c1d] focus:border-[#006a62] focus:outline-hidden"
                                        />
                                    </div>
                                    <p className="text-[11px] text-[#404849]">Pastikan tautan Figma atau repositori dapat diakses secara publik.</p>
                                    <InputError message={errors.tautan} />
                                </div>
                            )}

                            {/* Section Berkas */}
                            {portfolioFormat === 'berkas' && (
                                <div className="flex flex-col gap-2 pt-1">
                                    <div className="flex w-full cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-[#bfc8c8] bg-[#f1f4f4]/60 p-4 text-center transition-colors hover:border-[#006a62]">
                                        <span className="material-symbols-outlined text-2xl text-[#006a62]">cloud_upload</span>
                                        <input
                                            type="file"
                                            accept=".pdf,.jpg,.jpeg,.png"
                                            onChange={(e) => setForm('berkas', e.target.files?.[0] ?? null)}
                                            className="text-xs text-[#404849]"
                                        />
                                        <p className="text-[11px] text-[#404849]">Maksimal 5 MB (format PDF, JPG, PNG).</p>
                                    </div>
                                    <InputError message={errors.berkas} />
                                </div>
                            )}
                        </div>

                        {/* Tag Keterampilan */}
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-semibold text-[#181c1d]" htmlFor="tagTools">
                                Teknologi & Keterampilan (Pisahkan dengan koma)
                            </label>
                            <input
                                id="tagTools"
                                type="text"
                                value={tagsInput}
                                onChange={(e) => setTagsInput(e.target.value)}
                                placeholder="Contoh: Figma, React, User Research, Wireframing"
                                className="h-11 w-full rounded-xl border border-[#bfc8c8] px-3.5 text-sm text-[#181c1d] focus:border-[#006a62] focus:outline-hidden"
                            />
                        </div>

                        {/* Modal Footer Actions */}
                        <DialogFooter className="mt-4 flex justify-end gap-2 border-t border-[#e6e9e9] pt-4">
                            <DialogClose asChild>
                                <button
                                    type="button"
                                    className="rounded-full border border-[#bfc8c8] px-5 py-2.5 text-xs font-semibold text-[#404849] hover:bg-[#ebeeee]"
                                >
                                    Batal
                                </button>
                            </DialogClose>
                            <button
                                type="submit"
                                disabled={processing}
                                className="flex cursor-pointer items-center gap-1.5 rounded-full bg-[#006a62] px-6 py-2.5 text-xs font-semibold text-white shadow-xs transition-all hover:bg-[#005049] disabled:opacity-50"
                            >
                                <span className="material-symbols-outlined text-base">save</span>
                                <span>{processing ? 'Menyimpan...' : 'Simpan Portofolio'}</span>
                            </button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* 2. Modal Konfirmasi Hapus Portofolio (UC-07) */}
            <Dialog open={Boolean(deletingItem)} onOpenChange={(open) => !open && setDeletingItem(null)}>
                <DialogContent className="rounded-3xl bg-white p-6 sm:max-w-md">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#ffdad6] text-[#ba1a1a]">
                        <span className="material-symbols-outlined text-2xl">delete_forever</span>
                    </div>
                    <DialogHeader className="mt-2">
                        <DialogTitle className="text-lg font-bold text-[#181c1d]">Hapus Karya dari Portofolio?</DialogTitle>
                        <DialogDescription className="mt-1 text-xs leading-relaxed text-[#404849]">
                            Karya <strong className="text-[#181c1d]">&ldquo;{deletingItem?.judul}&rdquo;</strong> akan dihapus permanen dari etalase
                            profil Anda. Klien tidak akan dapat melihat studi kasus ini saat meninjau proposal lamaran Anda.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="mt-4 flex justify-end gap-2">
                        <button
                            type="button"
                            onClick={() => setDeletingItem(null)}
                            className="rounded-full border border-[#bfc8c8] px-5 py-2.5 text-xs font-semibold text-[#404849] hover:bg-[#ebeeee]"
                        >
                            Batal
                        </button>
                        <button
                            type="button"
                            onClick={confirmDelete}
                            className="rounded-full bg-[#ba1a1a] px-6 py-2.5 text-xs font-semibold text-white shadow-xs transition-all hover:bg-[#93000a]"
                        >
                            Hapus Permanen
                        </button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
