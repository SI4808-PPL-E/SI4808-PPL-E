import JobMateDashboardLayout from '@/layouts/JobMateDashboardLayout';
import { type SharedData } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import {
    AlertCircle,
    ArrowLeft,
    Bold,
    Briefcase,
    Calendar,
    CheckCircle2,
    ChevronRight,
    Clock,
    HelpCircle,
    History,
    Info,
    Italic,
    Lightbulb,
    Link as LinkIcon,
    List,
    ListOrdered,
    Plus,
    Rocket,
    Shield,
    ShieldCheck,
    X,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';

interface KategoriItem {
    id: number;
    nama: string;
    aktif?: boolean;
}

interface CreateProps {
    kategori: KategoriItem[];
}

export default function CreateLowongan({ kategori = [] }: CreateProps) {
    const { auth } = usePage<SharedData>().props;
    const today = new Date().toISOString().split('T')[0];

    const safeKategori = useMemo(() => (Array.isArray(kategori) ? kategori : []), [kategori]);

    // Client display info from logged-in user
    const clientName = auth?.user?.name || 'Klien UMKM Terpercaya';
    const clientInitial = clientName
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((n) => n[0]?.toUpperCase())
        .join('') || 'KM';

    // Form state
    const { data, setData, post, processing, errors, transform } = useForm({
        mode: 'Freelance',
        kategori_id: safeKategori.length > 0 ? String(safeKategori[0].id) : '',
        judul: '',
        deskripsi: '',
        anggaran_min: '',
        anggaran_maks: '',
        tenggat: '',
        action: 'publish',
    });

    // Interactive Skill Tags state (custom tags added by client)
    const [skillTags, setSkillTags] = useState<string[]>(['Figma', 'Mobile App', 'Wireframing']);
    const [newTagInput, setNewTagInput] = useState('');
    const [showTagInput, setShowTagInput] = useState(false);

    // Dynamic conflict warning between budget min and max
    const isBudgetConflict = useMemo(() => {
        if (!data.anggaran_min || !data.anggaran_maks) return false;
        const min = Number(data.anggaran_min);
        const max = Number(data.anggaran_maks);
        return !isNaN(min) && !isNaN(max) && max < min;
    }, [data.anggaran_min, data.anggaran_maks]);

    // Format currency to IDR
    const formatRupiah = (val: string | number) => {
        if (!val || isNaN(Number(val))) return 'Rp 0';
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            maximumFractionDigits: 0,
        }).format(Number(val));
    };

    // Calculate days remaining from chosen deadline
    const daysRemaining = useMemo(() => {
        if (!data.tenggat) return null;
        const target = new Date(data.tenggat);
        const now = new Date();
        now.setHours(0, 0, 0, 0);
        const diffTime = target.getTime() - now.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays >= 0 ? diffDays : 0;
    }, [data.tenggat]);

    // Active category name
    const currentCategoryName = useMemo(() => {
        const found = safeKategori.find((k) => String(k.id) === String(data.kategori_id));
        return found ? found.nama : 'Kategori Keahlian';
    }, [data.kategori_id, safeKategori]);

    // Tag handlers
    const handleAddTag = () => {
        const trimmed = newTagInput.trim();
        if (trimmed && !skillTags.includes(trimmed)) {
            setSkillTags([...skillTags, trimmed]);
            setNewTagInput('');
            setShowTagInput(false);
        }
    };

    const handleRemoveTag = (tagToRemove: string) => {
        setSkillTags(skillTags.filter((t) => t !== tagToRemove));
    };

    // Textarea toolbar formatting helpers
    const handleInsertFormatting = (prefix: string, suffix: string = '') => {
        const textarea = document.getElementById('textarea-deskripsi') as HTMLTextAreaElement | null;
        if (!textarea) return;

        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const selected = data.deskripsi.substring(start, end);
        const replacement = `${prefix}${selected || 'teks'}${suffix}`;

        const updated = data.deskripsi.substring(0, start) + replacement + data.deskripsi.substring(end);
        setData('deskripsi', updated);

        setTimeout(() => {
            textarea.focus();
            textarea.setSelectionRange(start + prefix.length, start + prefix.length + (selected.length || 4));
        }, 0);
    };

    // Submit handler
    const handleSubmit = (actionType: 'draf' | 'publish') => (e: React.FormEvent) => {
        e.preventDefault();
        transform((formValues) => ({
            ...formValues,
            action: actionType,
        }));
        post('/lowongan', {
            preserveScroll: true,
        });
    };

    return (
        <JobMateDashboardLayout title="Buat Lowongan Pekerjaan Baru - JobMate" activeNav="lowongan">
            <Head>
                <link rel="preconnect" href="https://fonts.googleapis.com" />
                <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
                <link
                    href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap"
                    rel="stylesheet"
                />
            </Head>

            {/* ========================================================= */}
            {/* SUB-BAR: BREADCRUMBS & AUTO-SAVE INDICATOR                */}
            {/* ========================================================= */}
            <div className="border-b border-gray-200/80 bg-white/70 backdrop-blur-sm px-4 py-3 sm:px-6 lg:px-8">
                <div className="mx-auto flex max-w-7xl items-center justify-between text-xs">
                    <nav className="flex items-center space-x-2 text-[#404849]">
                        <Link href="/dashboard" className="transition hover:text-[#006a62]">
                            Beranda
                        </Link>
                        <ChevronRight className="h-3 w-3 text-gray-400" />
                        <Link href="/lowongan" className="transition hover:text-[#006a62]">
                            Kelola Lowongan
                        </Link>
                        <ChevronRight className="h-3 w-3 text-gray-400" />
                        <span className="font-semibold text-[#003739]">
                            Buat Lowongan Baru (UC-11)
                        </span>
                    </nav>

                    <div className="hidden sm:flex items-center gap-2 text-[11px] font-medium text-[#404849]">
                        <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                        <span>Tersimpan Otomatis (Lokal)</span>
                    </div>
                </div>
            </div>

            {/* ========================================================= */}
            {/* PAGE HEADER: TITLE & CONTEXT                              */}
            {/* ========================================================= */}
            <section className="mx-auto max-w-7xl px-4 pt-8 pb-6 sm:px-6 lg:px-8">
                <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between border-b border-gray-200/60 pb-6">
                    <div>
                        <div className="inline-flex items-center gap-2 rounded-full bg-[#0b4f52]/10 px-3 py-1 text-xs font-bold text-[#0b4f52]">
                            <Briefcase className="h-3.5 w-3.5" />
                            <span>MODUL KLIEN UMKM • UC-11</span>
                        </div>
                        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#181c1d] sm:text-3xl">
                            Buat Lowongan Pekerjaan Baru
                        </h1>
                        <p className="mt-1 text-xs text-[#404849] sm:text-sm max-w-2xl">
                            Publikasikan kebutuhan proyek atau posisi magang/karier untuk menjangkau ribuan talenta mahasiswa terverifikasi dengan sistem pembayaran aman bergaransi Escrow.
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        <Link
                            href="/lowongan"
                            className="inline-flex items-center gap-1.5 rounded-xl border border-gray-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#404849] shadow-sm hover:bg-[#f1f4f4] transition"
                        >
                            <History className="h-3.5 w-3.5 text-[#006a62]" />
                            <span>Riwayat Draf</span>
                        </Link>
                        <button
                            type="button"
                            onClick={() => alert('Panduan Singkat:\n1. Tentukan judul spesifik.\n2. Tulis kriteria deliverables yang jelas.\n3. Berikan rentang anggaran realistis.\n4. Dana Anda diamankan 100% di Escrow.')}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-gray-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#404849] shadow-sm hover:bg-[#f1f4f4] transition"
                        >
                            <HelpCircle className="h-3.5 w-3.5 text-[#006a62]" />
                            <span>Panduan Buat Brief</span>
                        </button>
                    </div>
                </div>
            </section>

            {/* ========================================================= */}
            {/* MAIN CONTENT: 2-COLUMN SPLIT (FORM 65% + PREVIEW 35%)     */}
            {/* ========================================================= */}
            <div className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">

                    {/* ===================================================== */}
                    {/* LEFT COLUMN: FORM CARD (~65% / lg:col-span-8)         */}
                    {/* ===================================================== */}
                    <div className="space-y-6 lg:col-span-8">
                        <form onSubmit={(e) => e.preventDefault()} className="space-y-6">

                            {/* ------------------------------------------------- */}
                            {/* LANGKAH 1 DARI 4: PILIH JALUR & SKEMA KERJA       */}
                            {/* ------------------------------------------------- */}
                            <div className="rounded-2xl border border-gray-200/80 bg-white p-6 shadow-sm">
                                <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0b4f52] text-xs font-bold text-white">
                                            1
                                        </div>
                                        <div>
                                            <h2 className="text-base font-bold text-[#181c1d]">
                                                Pilih Jalur & Skema Kerja
                                            </h2>
                                            <p className="text-xs text-[#404849]">
                                                Sesuaikan jenis kontrak proyek atau lowongan karier Anda
                                            </p>
                                        </div>
                                    </div>
                                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 border border-emerald-200">
                                        <ShieldCheck className="h-3 w-3" />
                                        Escrow Protected
                                    </span>
                                </div>

                                <div className="mt-5 space-y-4">
                                    {/* Segmented Toggle Pills */}
                                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                        <button
                                            type="button"
                                            onClick={() => setData('mode', 'Freelance')}
                                            className={`relative flex flex-col items-start rounded-2xl p-4 text-left transition border-2 ${
                                                data.mode === 'Freelance'
                                                    ? 'border-[#0b4f52] bg-[#0b4f52]/5 text-[#003739]'
                                                    : 'border-gray-200 bg-white hover:border-gray-300 text-[#404849]'
                                            }`}
                                        >
                                            <div className="flex w-full items-center justify-between">
                                                <span className="flex items-center gap-2 text-sm font-bold">
                                                    <Briefcase className="h-4 w-4 text-[#006a62]" />
                                                    Mode Freelance
                                                </span>
                                                {data.mode === 'Freelance' && (
                                                    <CheckCircle2 className="h-4 w-4 text-[#006a62]" />
                                                )}
                                            </div>
                                            <p className="mt-1 text-xs text-[#404849] leading-relaxed">
                                                Proyek berbasis hasil (output/deliverables) dan milestone dengan pembayaran aman lewat escrow.
                                            </p>
                                            <span className="mt-3 inline-block rounded-md bg-[#7bf7e8]/40 px-2 py-0.5 text-[10px] font-bold text-[#003739]">
                                                Proyek Singkat & Escrow
                                            </span>
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => setData('mode', 'Karier')}
                                            className={`relative flex flex-col items-start rounded-2xl p-4 text-left transition border-2 ${
                                                data.mode === 'Karier'
                                                    ? 'border-[#0b4f52] bg-[#0b4f52]/5 text-[#003739]'
                                                    : 'border-gray-200 bg-white hover:border-gray-300 text-[#404849]'
                                            }`}
                                        >
                                            <div className="flex w-full items-center justify-between">
                                                <span className="flex items-center gap-2 text-sm font-bold">
                                                    <Rocket className="h-4 w-4 text-[#006a62]" />
                                                    Mode Karier
                                                </span>
                                                {data.mode === 'Karier' && (
                                                    <CheckCircle2 className="h-4 w-4 text-[#006a62]" />
                                                )}
                                            </div>
                                            <p className="mt-1 text-xs text-[#404849] leading-relaxed">
                                                Perekrutan posisi magang, part-time, atau fresh graduate jangka panjang di UMKM Anda.
                                            </p>
                                            <span className="mt-3 inline-block rounded-md bg-gray-100 px-2 py-0.5 text-[10px] font-bold text-[#404849]">
                                                Magang & Kontrak Kerja
                                            </span>
                                        </button>
                                    </div>

                                    {/* Escrow Notice Box */}
                                    <div className="flex items-start gap-3 rounded-xl bg-[#0b4f52]/5 p-3.5 border border-[#0b4f52]/15 text-xs text-[#003739]">
                                        <ShieldCheck className="h-5 w-5 shrink-0 text-[#006a62] mt-0.5" />
                                        <div>
                                            <span className="font-bold">Jaminan Rekening Bersama Escrow JobMate: </span>
                                            Dana Anda hanya akan dicairkan ke talenta setelah hasil pekerjaan Anda setujui (deliverable approval). Bebas risiko wanprestasi.
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* ------------------------------------------------- */}
                            {/* LANGKAH 2 DARI 4: SPESIFIKASI KEBUTUHAN PROYEK    */}
                            {/* ------------------------------------------------- */}
                            <div className="rounded-2xl border border-gray-200/80 bg-white p-6 shadow-sm space-y-5">
                                <div className="flex items-center gap-3 border-b border-gray-100 pb-4">
                                    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0b4f52] text-xs font-bold text-white">
                                        2
                                    </div>
                                    <div>
                                        <h2 className="text-base font-bold text-[#181c1d]">
                                            Spesifikasi Kebutuhan Proyek
                                        </h2>
                                        <p className="text-xs text-[#404849]">
                                            Tuliskan detail pekerjaan agar talenta memahami ekspektasi Anda
                                        </p>
                                    </div>
                                </div>

                                {/* Judul Lowongan */}
                                <div>
                                    <div className="flex items-center justify-between">
                                        <label htmlFor="input-judul" className="text-xs font-bold text-[#181c1d]">
                                            Judul Lowongan Pekerjaan <span className="text-[#ba1a1a]">*</span>
                                        </label>
                                        <span className="text-[11px] text-[#404849]">
                                            Maks. 255 karakter
                                        </span>
                                    </div>
                                    <input
                                        id="input-judul"
                                        type="text"
                                        value={data.judul}
                                        onChange={(e) => setData('judul', e.target.value)}
                                        placeholder="Contoh: Redesign UI/UX Aplikasi Kasir Toko Kelontong Berbasis Mobile"
                                        className={`mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm transition focus:outline-none focus:ring-2 ${
                                            errors.judul
                                                ? 'border-[#ba1a1a] bg-red-50/30 text-[#ba1a1a] focus:ring-[#ba1a1a]'
                                                : 'border-gray-300 focus:border-[#006a62] focus:ring-[#006a62]/20'
                                        }`}
                                    />
                                    {errors.judul && (
                                        <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-[#ba1a1a]">
                                            <AlertCircle className="h-3.5 w-3.5" />
                                            {errors.judul}
                                        </p>
                                    )}
                                </div>

                                {/* Kategori Keahlian & Tags */}
                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <div>
                                        <label htmlFor="select-kategori" className="text-xs font-bold text-[#181c1d]">
                                            Kategori Keahlian Utama <span className="text-[#ba1a1a]">*</span>
                                        </label>
                                        <select
                                            id="select-kategori"
                                            value={data.kategori_id}
                                            onChange={(e) => setData('kategori_id', e.target.value)}
                                            className="mt-1.5 w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-sm transition focus:border-[#006a62] focus:outline-none focus:ring-2 focus:ring-[#006a62]/20"
                                        >
                                            {safeKategori.length === 0 ? (
                                                <option value="">Memuat kategori...</option>
                                            ) : (
                                                safeKategori.map((kat) => (
                                                    <option key={kat.id} value={kat.id}>
                                                        {kat.nama}
                                                    </option>
                                                ))
                                            )}
                                        </select>
                                        {errors.kategori_id && (
                                            <p className="mt-1.5 text-xs text-[#ba1a1a]">{errors.kategori_id}</p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="text-xs font-bold text-[#181c1d]">
                                            Keahlian Spesifik (Skill Tags)
                                        </label>
                                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5 rounded-xl border border-gray-300 p-2 min-h-[44px] bg-white">
                                            {skillTags.map((tag) => (
                                                <span
                                                    key={tag}
                                                    className="inline-flex items-center gap-1 rounded-lg bg-[#0b4f52]/10 px-2 py-1 text-xs font-medium text-[#0b4f52]"
                                                >
                                                    {tag}
                                                    <button
                                                        type="button"
                                                        onClick={() => handleRemoveTag(tag)}
                                                        className="hover:text-red-600 transition"
                                                    >
                                                        <X className="h-3 w-3" />
                                                    </button>
                                                </span>
                                            ))}

                                            {showTagInput ? (
                                                <div className="flex items-center gap-1">
                                                    <input
                                                        type="text"
                                                        value={newTagInput}
                                                        onChange={(e) => setNewTagInput(e.target.value)}
                                                        onKeyDown={(e) => {
                                                            if (e.key === 'Enter') {
                                                                e.preventDefault();
                                                                handleAddTag();
                                                            }
                                                        }}
                                                        placeholder="Ketik & Enter"
                                                        className="h-7 w-24 rounded border border-gray-300 px-1.5 text-xs focus:border-[#006a62] focus:outline-none"
                                                        autoFocus
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={handleAddTag}
                                                        className="rounded bg-[#006a62] px-2 py-1 text-[11px] font-bold text-white"
                                                    >
                                                        +
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => setShowTagInput(false)}
                                                        className="text-gray-400 hover:text-gray-600"
                                                    >
                                                        <X className="h-3.5 w-3.5" />
                                                    </button>
                                                </div>
                                            ) : (
                                                <button
                                                    type="button"
                                                    onClick={() => setShowTagInput(true)}
                                                    className="inline-flex items-center gap-1 rounded-lg border border-dashed border-gray-300 px-2 py-1 text-xs text-[#404849] hover:border-[#006a62] hover:text-[#006a62] transition"
                                                >
                                                    <Plus className="h-3 w-3" />
                                                    Tambah Tag
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Deskripsi Pekerjaan */}
                                <div>
                                    <div className="flex items-center justify-between">
                                        <label htmlFor="textarea-deskripsi" className="text-xs font-bold text-[#181c1d]">
                                            Deskripsi Pekerjaan & Output Kebutuhan <span className="text-[#ba1a1a]">*</span>
                                        </label>
                                        <span className={`text-[11px] ${data.deskripsi.length > 2000 ? 'text-[#ba1a1a] font-bold' : 'text-[#404849]'}`}>
                                            {data.deskripsi.length} / 2000 karakter
                                        </span>
                                    </div>

                                    {/* Formatting Toolbar */}
                                    <div className="mt-1.5 flex items-center gap-1 rounded-t-xl border border-b-0 border-gray-300 bg-[#f1f4f4] px-2 py-1.5 text-xs text-[#404849]">
                                        <button
                                            type="button"
                                            onClick={() => handleInsertFormatting('**', '**')}
                                            title="Tebal (Bold)"
                                            className="rounded p-1 hover:bg-gray-200 transition"
                                        >
                                            <Bold className="h-3.5 w-3.5" />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleInsertFormatting('*', '*')}
                                            title="Miring (Italic)"
                                            className="rounded p-1 hover:bg-gray-200 transition"
                                        >
                                            <Italic className="h-3.5 w-3.5" />
                                        </button>
                                        <span className="h-3 w-[1px] bg-gray-300 mx-1" />
                                        <button
                                            type="button"
                                            onClick={() => handleInsertFormatting('\n- ')}
                                            title="Poin Bullet"
                                            className="rounded p-1 hover:bg-gray-200 transition"
                                        >
                                            <List className="h-3.5 w-3.5" />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleInsertFormatting('\n1. ')}
                                            title="Penomoran"
                                            className="rounded p-1 hover:bg-gray-200 transition"
                                        >
                                            <ListOrdered className="h-3.5 w-3.5" />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleInsertFormatting('[Tautan](', ')')}
                                            title="Tautan Link"
                                            className="rounded p-1 hover:bg-gray-200 transition"
                                        >
                                            <LinkIcon className="h-3.5 w-3.5" />
                                        </button>
                                    </div>

                                    <textarea
                                        id="textarea-deskripsi"
                                        rows={6}
                                        value={data.deskripsi}
                                        onChange={(e) => setData('deskripsi', e.target.value)}
                                        placeholder="Jelaskan ruang lingkup proyek, target deliverables, kriteria hasil, dan spesifikasi teknologi yang diharapkan..."
                                        className={`w-full rounded-b-xl border px-3.5 py-2.5 text-sm transition focus:outline-none focus:ring-2 ${
                                            errors.deskripsi
                                                ? 'border-[#ba1a1a] bg-red-50/30 text-[#ba1a1a] focus:ring-[#ba1a1a]'
                                                : 'border-gray-300 focus:border-[#006a62] focus:ring-[#006a62]/20'
                                        }`}
                                    />
                                    {errors.deskripsi && (
                                        <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-[#ba1a1a]">
                                            <AlertCircle className="h-3.5 w-3.5" />
                                            {errors.deskripsi}
                                        </p>
                                    )}
                                </div>
                            </div>

                            {/* ------------------------------------------------- */}
                            {/* LANGKAH 3 DARI 4: ANGGARAN & KETENTUAN ESCROW     */}
                            {/* ------------------------------------------------- */}
                            <div className="rounded-2xl border border-gray-200/80 bg-white p-6 shadow-sm space-y-5">
                                <div className="flex items-center gap-3 border-b border-gray-100 pb-4">
                                    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0b4f52] text-xs font-bold text-white">
                                        3
                                    </div>
                                    <div>
                                        <h2 className="text-base font-bold text-[#181c1d]">
                                            Anggaran & Ketentuan Escrow
                                        </h2>
                                        <p className="text-xs text-[#404849]">
                                            Tentukan rentang imbalan yang wajar sesuai standar keahlian
                                        </p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    {/* Anggaran Min */}
                                    <div>
                                        <label htmlFor="input-anggaran-min" className="text-xs font-bold text-[#181c1d]">
                                            Anggaran Minimal (IDR) <span className="text-[#ba1a1a]">*</span>
                                        </label>
                                        <div className="relative mt-1.5">
                                            <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-xs font-bold text-gray-500">
                                                Rp
                                            </span>
                                            <input
                                                id="input-anggaran-min"
                                                type="number"
                                                min={0}
                                                step={50000}
                                                value={data.anggaran_min}
                                                onChange={(e) => setData('anggaran_min', e.target.value)}
                                                placeholder="1.000.000"
                                                className="w-full rounded-xl border border-gray-300 pl-11 pr-3.5 py-2.5 text-sm transition focus:border-[#006a62] focus:outline-none focus:ring-2 focus:ring-[#006a62]/20"
                                            />
                                        </div>
                                        {errors.anggaran_min && (
                                            <p className="mt-1 text-xs text-[#ba1a1a]">{errors.anggaran_min}</p>
                                        )}
                                    </div>

                                    {/* Anggaran Maks */}
                                    <div>
                                        <label htmlFor="input-anggaran-maks" className="text-xs font-bold text-[#181c1d]">
                                            Anggaran Maksimal (IDR) <span className="text-[#ba1a1a]">*</span>
                                        </label>
                                        <div className="relative mt-1.5">
                                            <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-xs font-bold text-gray-500">
                                                Rp
                                            </span>
                                            <input
                                                id="input-anggaran-maks"
                                                type="number"
                                                min={0}
                                                step={50000}
                                                value={data.anggaran_maks}
                                                onChange={(e) => setData('anggaran_maks', e.target.value)}
                                                placeholder="3.500.000"
                                                className={`w-full rounded-xl border pl-11 pr-3.5 py-2.5 text-sm transition focus:outline-none focus:ring-2 ${
                                                    isBudgetConflict
                                                        ? 'border-[#ba1a1a] bg-red-50/20 text-[#ba1a1a] focus:ring-[#ba1a1a]'
                                                        : 'border-gray-300 focus:border-[#006a62] focus:ring-[#006a62]/20'
                                                }`}
                                            />
                                        </div>
                                        {errors.anggaran_maks && (
                                            <p className="mt-1 text-xs text-[#ba1a1a]">{errors.anggaran_maks}</p>
                                        )}
                                    </div>
                                </div>

                                {/* Dynamic Conflict Warning */}
                                {isBudgetConflict && (
                                    <div className="flex items-center gap-2 rounded-xl bg-red-50 p-3 text-xs font-semibold text-[#ba1a1a] border border-red-200">
                                        <AlertCircle className="h-4 w-4 shrink-0" />
                                        <span>
                                            Anggaran maksimal ({formatRupiah(data.anggaran_maks)}) tidak boleh lebih kecil dari anggaran minimal ({formatRupiah(data.anggaran_min)}).
                                        </span>
                                    </div>
                                )}

                                {/* Escrow Fee Info */}
                                <div className="flex items-center justify-between rounded-xl bg-[#f1f4f4] px-4 py-3 text-xs text-[#404849]">
                                    <span className="flex items-center gap-1.5">
                                        <Info className="h-3.5 w-3.5 text-[#006a62]" />
                                        Biaya Layanan Escrow & Proteksi (5%)
                                    </span>
                                    <span className="font-semibold text-[#003739]">
                                        Ditanggung Bersama Transaksi
                                    </span>
                                </div>
                            </div>

                            {/* ------------------------------------------------- */}
                            {/* LANGKAH 4 DARI 4: TENGGAT & KUALIFIKASI           */}
                            {/* ------------------------------------------------- */}
                            <div className="rounded-2xl border border-gray-200/80 bg-white p-6 shadow-sm space-y-5">
                                <div className="flex items-center gap-3 border-b border-gray-100 pb-4">
                                    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0b4f52] text-xs font-bold text-white">
                                        4
                                    </div>
                                    <div>
                                        <h2 className="text-base font-bold text-[#181c1d]">
                                            Tenggat Pendaftaran & Kualifikasi
                                        </h2>
                                        <p className="text-xs text-[#404849]">
                                            Atur batas waktu penerimaan proposal dari pelamar
                                        </p>
                                    </div>
                                </div>

                                <div>
                                    <div className="flex items-center justify-between">
                                        <label htmlFor="input-tenggat" className="text-xs font-bold text-[#181c1d]">
                                            Tenggat Batas Pendaftaran <span className="text-[#ba1a1a]">*</span>
                                        </label>
                                        {daysRemaining !== null && (
                                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-700 border border-amber-200">
                                                <Clock className="h-3 w-3" />
                                                {daysRemaining === 0 ? 'Hari ini terakhir' : `${daysRemaining} hari tersisa`}
                                            </span>
                                        )}
                                    </div>
                                    <input
                                        id="input-tenggat"
                                        type="date"
                                        min={today}
                                        value={data.tenggat}
                                        onChange={(e) => setData('tenggat', e.target.value)}
                                        className="mt-1.5 w-full rounded-xl border border-gray-300 px-3.5 py-2.5 text-sm transition focus:border-[#006a62] focus:outline-none focus:ring-2 focus:ring-[#006a62]/20"
                                    />
                                    {errors.tenggat && (
                                        <p className="mt-1.5 text-xs text-[#ba1a1a]">{errors.tenggat}</p>
                                    )}
                                </div>

                                <div className="space-y-3 pt-2">
                                    <label className="flex items-start gap-2.5 cursor-pointer text-xs text-[#404849]">
                                        <input
                                            type="checkbox"
                                            defaultChecked
                                            className="mt-0.5 h-4 w-4 rounded border-gray-300 text-[#006a62] focus:ring-[#006a62]"
                                        />
                                        <span>
                                            Hanya terima proposal dari mahasiswa dengan identitas & status kampus terverifikasi (KTM/PDDikti).
                                        </span>
                                    </label>
                                    <label className="flex items-start gap-2.5 cursor-pointer text-xs text-[#404849]">
                                        <input
                                            type="checkbox"
                                            defaultChecked
                                            className="mt-0.5 h-4 w-4 rounded border-gray-300 text-[#006a62] focus:ring-[#006a62]"
                                        />
                                        <span>
                                            Saya setuju mematuhi Perjanjian Kerja Bersama & Sistem Penyelesaian Sengketa Escrow JobMate.
                                        </span>
                                    </label>
                                </div>
                            </div>

                            {/* ------------------------------------------------- */}
                            {/* ACTION BUTTONS FOOTER                             */}
                            {/* ------------------------------------------------- */}
                            <div className="flex flex-col-reverse sm:flex-row items-center justify-between gap-3 rounded-2xl bg-white p-5 border border-gray-200/80 shadow-sm">
                                <Link
                                    href="/lowongan"
                                    className="flex items-center gap-1.5 text-xs font-semibold text-[#404849] hover:text-[#181c1d] transition"
                                >
                                    <ArrowLeft className="h-4 w-4" />
                                    Batal & Kembali ke Daftar
                                </Link>

                                <div className="flex w-full sm:w-auto items-center gap-3">
                                    <button
                                        type="button"
                                        disabled={processing}
                                        onClick={handleSubmit('draf')}
                                        className="flex-1 sm:flex-none rounded-xl border border-gray-300 bg-white px-5 py-2.5 text-xs font-bold text-[#404849] shadow-sm hover:bg-[#f1f4f4] transition disabled:opacity-50"
                                    >
                                        Simpan sebagai Draf
                                    </button>

                                    <button
                                        type="button"
                                        disabled={processing || isBudgetConflict}
                                        onClick={handleSubmit('publish')}
                                        className="flex-1 sm:flex-none flex items-center justify-center gap-2 rounded-xl bg-[#006a62] hover:bg-[#005049] px-6 py-2.5 text-xs font-bold text-white shadow-md transition disabled:opacity-50"
                                    >
                                        <Rocket className="h-4 w-4" />
                                        <span>{processing ? 'Menerbitkan...' : 'Terbitkan Lowongan'}</span>
                                    </button>
                                </div>
                            </div>

                        </form>
                    </div>

                    {/* ===================================================== */}
                    {/* RIGHT COLUMN: STICKY LIVE PREVIEW & TIPS (~35%)       */}
                    {/* ===================================================== */}
                    <div className="space-y-6 lg:col-span-4">
                        <div className="sticky top-24 space-y-6">

                            {/* ------------------------------------------------- */}
                            {/* LIVE PREVIEW CARD                                 */}
                            {/* ------------------------------------------------- */}
                            <div className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-sm space-y-4">
                                <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                                    <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#006a62]">
                                        <span className="h-2 w-2 rounded-full bg-[#006a62] animate-ping" />
                                        Pratinjau Langsung (Live Preview)
                                    </span>
                                    <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                                        {data.mode === 'Freelance' ? 'Proyek Freelance' : 'Lowongan Karier'}
                                    </span>
                                </div>

                                <div>
                                    <h3 className="text-base font-extrabold text-[#181c1d] leading-snug line-clamp-2">
                                        {data.judul.trim() || 'Judul Lowongan Anda Akan Muncul Di Sini'}
                                    </h3>
                                    <div className="mt-2 flex items-center gap-2 text-xs text-[#404849]">
                                        <div className="flex h-5 w-5 items-center justify-center rounded-full bg-[#7bf7e8] font-bold text-[#003739] text-[10px]">
                                            {clientInitial}
                                        </div>
                                        <span className="font-medium text-[#181c1d] truncate max-w-[150px]">
                                            {clientName}
                                        </span>
                                        <span>•</span>
                                        <span className="text-[#006a62] font-semibold">
                                            {currentCategoryName}
                                        </span>
                                    </div>
                                </div>

                                <p className="text-xs text-[#404849] line-clamp-3 leading-relaxed border-t border-gray-100 pt-3">
                                    {data.deskripsi.trim() || 'Deskripsi lengkap pekerjaan dan kriteria deliverables yang Anda susun akan dirangkum di kartu ini agar calon pelamar dapat meninjau dengan cepat.'}
                                </p>

                                {/* Tags preview */}
                                <div className="flex flex-wrap gap-1">
                                    {skillTags.slice(0, 3).map((tag) => (
                                        <span
                                            key={tag}
                                            className="rounded-md bg-[#f1f4f4] px-2 py-0.5 text-[10px] font-medium text-[#404849]"
                                        >
                                            {tag}
                                        </span>
                                    ))}
                                    {skillTags.length > 3 && (
                                        <span className="text-[10px] text-gray-400 self-center">
                                            +{skillTags.length - 3} lainnya
                                        </span>
                                    )}
                                </div>

                                {/* Budget & Deadline Info */}
                                <div className="rounded-xl bg-[#f1f4f4] p-3 text-xs space-y-1.5 border border-gray-200/60">
                                    <div className="flex items-center justify-between">
                                        <span className="text-[#404849]">Rentang Anggaran:</span>
                                        <span className="font-extrabold text-[#003739]">
                                            {formatRupiah(data.anggaran_min)} - {formatRupiah(data.anggaran_maks)}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between text-[11px]">
                                        <span className="text-[#404849] flex items-center gap-1">
                                            <Calendar className="h-3 w-3 text-gray-400" />
                                            Tenggat Pendaftaran:
                                        </span>
                                        <span className="font-medium text-[#181c1d]">
                                            {data.tenggat || 'Belum ditentukan'}
                                        </span>
                                    </div>
                                </div>

                                <div className="pt-1">
                                    <button
                                        type="button"
                                        disabled
                                        className="w-full rounded-xl bg-[#006a62]/10 py-2 text-center text-xs font-bold text-[#006a62]"
                                    >
                                        Kirim Lamaran & Proposal (Tampilan Talenta)
                                    </button>
                                </div>
                            </div>

                            {/* ------------------------------------------------- */}
                            {/* TIPS LOWONGAN MENARIK                             */}
                            {/* ------------------------------------------------- */}
                            <div className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-sm space-y-3">
                                <div className="flex items-center gap-2 text-xs font-bold text-[#181c1d]">
                                    <Lightbulb className="h-4 w-4 text-amber-500" />
                                    <span>Tips Lowongan Menarik</span>
                                </div>

                                <ul className="space-y-2.5 text-xs text-[#404849]">
                                    <li className="flex items-start gap-2.5">
                                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#b2edf0] text-[10px] font-bold text-[#003739]">
                                            1
                                        </span>
                                        <span>
                                            <strong className="text-[#181c1d]">Tulis Judul Spesifik:</strong> Sebutkan peran dan output langsung (misal: "Desain UI Aplikasi Mobile").
                                        </span>
                                    </li>
                                    <li className="flex items-start gap-2.5">
                                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#b2edf0] text-[10px] font-bold text-[#003739]">
                                            2
                                        </span>
                                        <span>
                                            <strong className="text-[#181c1d]">Jabarkan Deliverables:</strong> Buat daftar file atau hasil yang wajib diserahkan di akhir.
                                        </span>
                                    </li>
                                    <li className="flex items-start gap-2.5">
                                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#b2edf0] text-[10px] font-bold text-[#003739]">
                                            3
                                        </span>
                                        <span>
                                            <strong className="text-[#181c1d]">Anggaran Realistis:</strong> Anggaran yang kompetitif memicu antrean talenta terbaik kampus.
                                        </span>
                                    </li>
                                </ul>

                                <div className="border-t border-gray-100 pt-3">
                                    <button
                                        type="button"
                                        onClick={() => alert('Tim konsultan JobMate siap membantu UMKM menyusun brief proyek berkualitas. Hubungi kami via email support@jobmate.test.')}
                                        className="w-full text-center text-xs font-semibold text-[#006a62] hover:underline"
                                    >
                                        Butuh Bantuan Menyusun Brief? Hubungi Tim UMKM
                                    </button>
                                </div>
                            </div>

                            {/* ------------------------------------------------- */}
                            {/* BANNER UMKM TRUST                                 */}
                            {/* ------------------------------------------------- */}
                            <div className="rounded-2xl bg-[#0b4f52] p-4 text-white shadow-sm flex items-center gap-3.5">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#7bf7e8] text-[#003739]">
                                    <Shield className="h-5 w-5" />
                                </div>
                                <div className="text-xs">
                                    <div className="font-bold text-white">100% Amanah & Terverifikasi</div>
                                    <div className="text-[#b2edf0] text-[11px] mt-0.5 leading-snug">
                                        Seluruh transaksi terlindungi protokol escrow JobMate tanpa biaya tersembunyi.
                                    </div>
                                </div>
                            </div>

                        </div>
                    </div>

                </div>
            </div>
        </JobMateDashboardLayout>
    );
}
