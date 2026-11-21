import JobMateProyekShell from '@/components/proyek/jobmate-proyek-shell';
import { type SharedData } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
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

    const clientName = auth?.user?.name || 'Klien UMKM';
    const clientInitial =
        clientName
            .split(' ')
            .filter(Boolean)
            .slice(0, 2)
            .map((n) => n[0]?.toUpperCase())
            .join('') || 'KM';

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

    const [skillTags, setSkillTags] = useState<string[]>(['Figma', 'Web App', 'UI/UX']);
    const [newTagInput, setNewTagInput] = useState('');
    const [showTagInput, setShowTagInput] = useState(false);

    const isBudgetConflict = useMemo(() => {
        if (!data.anggaran_min || !data.anggaran_maks) return false;
        const min = Number(data.anggaran_min);
        const max = Number(data.anggaran_maks);
        return !Number.isNaN(min) && !Number.isNaN(max) && max < min;
    }, [data.anggaran_min, data.anggaran_maks]);

    const formatRupiah = (val: string | number) => {
        if (!val || Number.isNaN(Number(val))) return 'Rp 0';
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            maximumFractionDigits: 0,
        }).format(Number(val));
    };

    const daysRemaining = useMemo(() => {
        if (!data.tenggat) return null;
        const target = new Date(data.tenggat);
        const now = new Date();
        now.setHours(0, 0, 0, 0);
        const diffTime = target.getTime() - now.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays >= 0 ? diffDays : 0;
    }, [data.tenggat]);

    const currentCategoryName = useMemo(() => {
        const found = safeKategori.find((k) => String(k.id) === String(data.kategori_id));
        return found ? found.nama : 'Kategori Keahlian';
    }, [data.kategori_id, safeKategori]);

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
        <JobMateProyekShell activeNav="lowongan">
            <Head title="Buat Lowongan Baru - JobMate" />

            <div className="mx-auto w-full max-w-[1280px] flex-1 px-5 pt-6 pb-20 sm:px-8 lg:pr-12 lg:pl-16">
                <div className="flex flex-col gap-8">
                    {/* Header */}
                    <div className="flex flex-col justify-between gap-4 border-b border-[#E5E7EB] pb-6 sm:flex-row sm:items-end">
                        <div>
                            <Link
                                href={route('lamaran.pelamar.lowongan')}
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5A6270] transition-colors hover:text-[#6D28D9]"
                            >
                                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                                    arrow_back
                                </span>
                                <span>Kembali ke Pelamar &amp; Lowongan Saya</span>
                            </Link>
                            <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#0F1115] sm:text-[28px]">
                                Buat Lowongan Pekerjaan Baru
                            </h1>
                            <p className="mt-1 max-w-2xl text-sm text-[#5A6270]">
                                Publikasikan kebutuhan proyek freelance atau posisi karier untuk menjangkau talenta mahasiswa dan lulusan baru
                                terverifikasi.
                            </p>
                        </div>

                        <Link
                            href={route('lamaran.pelamar.lowongan')}
                            className="inline-flex items-center gap-1.5 self-start rounded-full border border-[#E5E7EB] bg-white px-4 py-2 text-xs font-semibold text-[#0F1115] transition-colors hover:border-[#C4B5FD] hover:bg-[#F5F3FF] hover:text-[#6D28D9] sm:self-auto"
                        >
                            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                                folder_open
                            </span>
                            <span>Lowongan Saya</span>
                        </Link>
                    </div>

                    {/* 2-Column Split: Form (8) + Sticky Live Preview (4) */}
                    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                        <div className="space-y-6 lg:col-span-8">
                            <form onSubmit={(e) => e.preventDefault()} className="space-y-6">
                                {/* Langkah 1: Mode Kerja */}
                                <section className="rounded-2xl border border-[#E5E7EB] bg-white p-6">
                                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F3F4F6] pb-4">
                                        <div className="flex items-center gap-3">
                                            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#7C3AED] text-xs font-bold text-white">
                                                1
                                            </span>
                                            <div>
                                                <h2 className="text-base font-bold text-[#0F1115]">Pilih Jalur &amp; Skema Kerja</h2>
                                                <p className="text-xs text-[#5A6270]">Sesuaikan jenis kontrak proyek atau lowongan karier Anda</p>
                                            </div>
                                        </div>
                                        <span className="inline-flex items-center gap-1 rounded-full border border-[#DDD6FE] bg-[#F5F3FF] px-3 py-1 text-[11px] font-semibold text-[#6D28D9]">
                                            <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                                                verified_user
                                            </span>
                                            Escrow Protected
                                        </span>
                                    </div>

                                    <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                                        <button
                                            type="button"
                                            onClick={() => setData('mode', 'Freelance')}
                                            className={`flex cursor-pointer flex-col items-start rounded-2xl border p-4 text-left transition-colors ${
                                                data.mode === 'Freelance'
                                                    ? 'border-[#7C3AED] bg-[#F5F3FF]'
                                                    : 'border-[#E5E7EB] bg-white hover:border-[#D1D5DB] hover:bg-[#F9F9FB]'
                                            }`}
                                        >
                                            <div className="flex w-full items-center justify-between">
                                                <span className="inline-flex items-center gap-2 text-sm font-bold text-[#0F1115]">
                                                    <span className="material-symbols-outlined text-[18px] text-[#7C3AED]" aria-hidden="true">
                                                        work_outline
                                                    </span>
                                                    Mode Freelance
                                                </span>
                                                {data.mode === 'Freelance' && (
                                                    <span
                                                        className="material-symbols-outlined text-[18px] text-[#7C3AED]"
                                                        style={{ fontVariationSettings: "'FILL' 1" }}
                                                        aria-hidden="true"
                                                    >
                                                        check_circle
                                                    </span>
                                                )}
                                            </div>
                                            <p className="mt-1.5 text-xs leading-relaxed text-[#5A6270]">
                                                Proyek berbasis hasil (deliverables) dan milestone dengan pembayaran aman lewat escrow.
                                            </p>
                                            <span className="mt-3 inline-block rounded-full bg-white px-2.5 py-0.5 text-[10px] font-semibold text-[#6D28D9] ring-1 ring-[#DDD6FE]">
                                                Proyek Singkat &amp; Escrow
                                            </span>
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => setData('mode', 'Karier')}
                                            className={`flex cursor-pointer flex-col items-start rounded-2xl border p-4 text-left transition-colors ${
                                                data.mode === 'Karier'
                                                    ? 'border-[#7C3AED] bg-[#F5F3FF]'
                                                    : 'border-[#E5E7EB] bg-white hover:border-[#D1D5DB] hover:bg-[#F9F9FB]'
                                            }`}
                                        >
                                            <div className="flex w-full items-center justify-between">
                                                <span className="inline-flex items-center gap-2 text-sm font-bold text-[#0F1115]">
                                                    <span className="material-symbols-outlined text-[18px] text-[#7C3AED]" aria-hidden="true">
                                                        rocket_launch
                                                    </span>
                                                    Mode Karier
                                                </span>
                                                {data.mode === 'Karier' && (
                                                    <span
                                                        className="material-symbols-outlined text-[18px] text-[#7C3AED]"
                                                        style={{ fontVariationSettings: "'FILL' 1" }}
                                                        aria-hidden="true"
                                                    >
                                                        check_circle
                                                    </span>
                                                )}
                                            </div>
                                            <p className="mt-1.5 text-xs leading-relaxed text-[#5A6270]">
                                                Perekrutan posisi magang, paruh waktu, atau lulusan baru jangka panjang di organisasi Anda.
                                            </p>
                                            <span className="mt-3 inline-block rounded-full bg-[#F6F6F9] px-2.5 py-0.5 text-[10px] font-semibold text-[#5A6270]">
                                                Magang &amp; Kontrak Kerja
                                            </span>
                                        </button>
                                    </div>
                                </section>

                                {/* Langkah 2: Spesifikasi */}
                                <section className="space-y-5 rounded-2xl border border-[#E5E7EB] bg-white p-6">
                                    <div className="flex items-center gap-3 border-b border-[#F3F4F6] pb-4">
                                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#7C3AED] text-xs font-bold text-white">
                                            2
                                        </span>
                                        <div>
                                            <h2 className="text-base font-bold text-[#0F1115]">Spesifikasi Kebutuhan Proyek</h2>
                                            <p className="text-xs text-[#5A6270]">Tuliskan detail pekerjaan agar talenta memahami ekspektasi Anda</p>
                                        </div>
                                    </div>

                                    {/* Judul */}
                                    <div>
                                        <div className="flex items-center justify-between">
                                            <label htmlFor="input-judul" className="text-xs font-semibold text-[#0F1115]">
                                                Judul Lowongan Pekerjaan <span className="text-rose-600">*</span>
                                            </label>
                                            <span className="text-[11px] text-[#5A6270]">Maks. 255 karakter</span>
                                        </div>
                                        <input
                                            id="input-judul"
                                            type="text"
                                            value={data.judul}
                                            onChange={(e) => setData('judul', e.target.value)}
                                            placeholder="Contoh: Redesign UI/UX Aplikasi Kasir Toko Berbasis Mobile"
                                            className={`mt-1.5 w-full rounded-xl border bg-[#F9F9FB] px-3.5 py-2.5 text-sm text-[#0F1115] placeholder-[#9CA3AF] transition-colors focus:bg-white focus:ring-2 focus:outline-none ${
                                                errors.judul
                                                    ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/15'
                                                    : 'border-[#E5E7EB] focus:border-[#7C3AED] focus:ring-[#7C3AED]/15'
                                            }`}
                                        />
                                        {errors.judul && <p className="mt-1.5 text-xs font-medium text-rose-600">{errors.judul}</p>}
                                    </div>

                                    {/* Kategori & Skill Tags */}
                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                        <div>
                                            <label htmlFor="select-kategori" className="text-xs font-semibold text-[#0F1115]">
                                                Kategori Keahlian Utama <span className="text-rose-600">*</span>
                                            </label>
                                            <select
                                                id="select-kategori"
                                                value={data.kategori_id}
                                                onChange={(e) => setData('kategori_id', e.target.value)}
                                                className="mt-1.5 w-full rounded-xl border border-[#E5E7EB] bg-[#F9F9FB] px-3.5 py-2.5 text-sm text-[#0F1115] transition-colors focus:border-[#7C3AED] focus:bg-white focus:ring-2 focus:ring-[#7C3AED]/15 focus:outline-none"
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
                                            {errors.kategori_id && <p className="mt-1.5 text-xs text-rose-600">{errors.kategori_id}</p>}
                                        </div>

                                        <div>
                                            <span className="block text-xs font-semibold text-[#0F1115]">Label Keahlian (Pratinjau)</span>
                                            <div className="mt-1.5 flex min-h-[42px] flex-wrap items-center gap-1.5 rounded-xl border border-[#E5E7EB] bg-[#F9F9FB] p-2">
                                                {skillTags.map((tag) => (
                                                    <span
                                                        key={tag}
                                                        className="inline-flex items-center gap-1 rounded-full bg-[#F5F3FF] px-2.5 py-0.5 text-xs font-semibold text-[#6D28D9]"
                                                    >
                                                        {tag}
                                                        <button
                                                            type="button"
                                                            onClick={() => handleRemoveTag(tag)}
                                                            aria-label={`Hapus label ${tag}`}
                                                            className="cursor-pointer text-[#6D28D9] hover:text-rose-600"
                                                        >
                                                            <span className="material-symbols-outlined text-[13px]" aria-hidden="true">
                                                                close
                                                            </span>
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
                                                            className="h-7 w-24 rounded-lg border border-[#E5E7EB] bg-white px-2 text-xs focus:border-[#7C3AED] focus:outline-none"
                                                            autoFocus
                                                        />
                                                        <button
                                                            type="button"
                                                            onClick={handleAddTag}
                                                            className="cursor-pointer rounded-lg bg-[#7C3AED] px-2 py-1 text-[11px] font-bold text-white"
                                                        >
                                                            +
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <button
                                                        type="button"
                                                        onClick={() => setShowTagInput(true)}
                                                        className="inline-flex cursor-pointer items-center gap-0.5 rounded-full border border-dashed border-[#D1D5DB] px-2.5 py-0.5 text-xs font-medium text-[#5A6270] transition-colors hover:border-[#7C3AED] hover:text-[#6D28D9]"
                                                    >
                                                        <span>+ Tambah</span>
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Deskripsi */}
                                    <div>
                                        <div className="flex items-center justify-between">
                                            <label htmlFor="textarea-deskripsi" className="text-xs font-semibold text-[#0F1115]">
                                                Deskripsi Pekerjaan &amp; Output Kebutuhan <span className="text-rose-600">*</span>
                                            </label>
                                            <span
                                                className={`text-[11px] tabular-nums ${
                                                    data.deskripsi.length > 2000 ? 'font-bold text-rose-600' : 'text-[#5A6270]'
                                                }`}
                                            >
                                                {data.deskripsi.length} / 2000 karakter
                                            </span>
                                        </div>

                                        <div className="mt-1.5 flex items-center gap-1 rounded-t-xl border border-b-0 border-[#E5E7EB] bg-[#F6F6F9] px-2 py-1.5 text-[#5A6270]">
                                            <button
                                                type="button"
                                                onClick={() => handleInsertFormatting('**', '**')}
                                                title="Tebal"
                                                className="cursor-pointer rounded-lg p-1.5 transition-colors hover:bg-white hover:text-[#0F1115]"
                                            >
                                                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                                                    format_bold
                                                </span>
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleInsertFormatting('*', '*')}
                                                title="Miring"
                                                className="cursor-pointer rounded-lg p-1.5 transition-colors hover:bg-white hover:text-[#0F1115]"
                                            >
                                                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                                                    format_italic
                                                </span>
                                            </button>
                                            <span className="mx-1 h-4 w-px bg-[#E5E7EB]" aria-hidden="true" />
                                            <button
                                                type="button"
                                                onClick={() => handleInsertFormatting('\n- ')}
                                                title="Daftar Poin"
                                                className="cursor-pointer rounded-lg p-1.5 transition-colors hover:bg-white hover:text-[#0F1115]"
                                            >
                                                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                                                    format_list_bulleted
                                                </span>
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleInsertFormatting('\n1. ')}
                                                title="Penomoran"
                                                className="cursor-pointer rounded-lg p-1.5 transition-colors hover:bg-white hover:text-[#0F1115]"
                                            >
                                                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                                                    format_list_numbered
                                                </span>
                                            </button>
                                        </div>

                                        <textarea
                                            id="textarea-deskripsi"
                                            rows={6}
                                            value={data.deskripsi}
                                            onChange={(e) => setData('deskripsi', e.target.value)}
                                            placeholder="Jelaskan ruang lingkup proyek, target deliverables, kriteria hasil, dan spesifikasi yang diharapkan..."
                                            className={`w-full rounded-b-xl border bg-[#F9F9FB] px-3.5 py-2.5 text-sm text-[#0F1115] placeholder-[#9CA3AF] transition-colors focus:bg-white focus:ring-2 focus:outline-none ${
                                                errors.deskripsi
                                                    ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/15'
                                                    : 'border-[#E5E7EB] focus:border-[#7C3AED] focus:ring-[#7C3AED]/15'
                                            }`}
                                        />
                                        {errors.deskripsi && <p className="mt-1.5 text-xs font-medium text-rose-600">{errors.deskripsi}</p>}
                                    </div>
                                </section>

                                {/* Langkah 3: Anggaran */}
                                <section className="space-y-5 rounded-2xl border border-[#E5E7EB] bg-white p-6">
                                    <div className="flex items-center gap-3 border-b border-[#F3F4F6] pb-4">
                                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#7C3AED] text-xs font-bold text-white">
                                            3
                                        </span>
                                        <div>
                                            <h2 className="text-base font-bold text-[#0F1115]">Rentang Anggaran</h2>
                                            <p className="text-xs text-[#5A6270]">Tentukan estimasi imbalan yang sesuai dengan ruang lingkup kerja</p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                        <div>
                                            <label htmlFor="input-anggaran-min" className="text-xs font-semibold text-[#0F1115]">
                                                Anggaran Minimal (IDR) <span className="text-rose-600">*</span>
                                            </label>
                                            <div className="relative mt-1.5">
                                                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-xs font-bold text-[#5A6270]">
                                                    Rp
                                                </span>
                                                <input
                                                    id="input-anggaran-min"
                                                    type="number"
                                                    min={0}
                                                    step={50000}
                                                    value={data.anggaran_min}
                                                    onChange={(e) => setData('anggaran_min', e.target.value)}
                                                    placeholder="1000000"
                                                    className="w-full rounded-xl border border-[#E5E7EB] bg-[#F9F9FB] py-2.5 pr-3.5 pl-10 text-sm text-[#0F1115] tabular-nums transition-colors focus:border-[#7C3AED] focus:bg-white focus:ring-2 focus:ring-[#7C3AED]/15 focus:outline-none"
                                                />
                                            </div>
                                            {errors.anggaran_min && <p className="mt-1 text-xs text-rose-600">{errors.anggaran_min}</p>}
                                        </div>

                                        <div>
                                            <label htmlFor="input-anggaran-maks" className="text-xs font-semibold text-[#0F1115]">
                                                Anggaran Maksimal (IDR) <span className="text-rose-600">*</span>
                                            </label>
                                            <div className="relative mt-1.5">
                                                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-xs font-bold text-[#5A6270]">
                                                    Rp
                                                </span>
                                                <input
                                                    id="input-anggaran-maks"
                                                    type="number"
                                                    min={0}
                                                    step={50000}
                                                    value={data.anggaran_maks}
                                                    onChange={(e) => setData('anggaran_maks', e.target.value)}
                                                    placeholder="3500000"
                                                    className={`w-full rounded-xl border bg-[#F9F9FB] py-2.5 pr-3.5 pl-10 text-sm text-[#0F1115] tabular-nums transition-colors focus:bg-white focus:ring-2 focus:outline-none ${
                                                        isBudgetConflict
                                                            ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/15'
                                                            : 'border-[#E5E7EB] focus:border-[#7C3AED] focus:ring-[#7C3AED]/15'
                                                    }`}
                                                />
                                            </div>
                                            {errors.anggaran_maks && <p className="mt-1 text-xs text-rose-600">{errors.anggaran_maks}</p>}
                                        </div>
                                    </div>

                                    {isBudgetConflict && (
                                        <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-800">
                                            Anggaran maksimal ({formatRupiah(data.anggaran_maks)}) tidak boleh lebih kecil dari anggaran minimal (
                                            {formatRupiah(data.anggaran_min)}).
                                        </div>
                                    )}
                                </section>

                                {/* Langkah 4: Tenggat */}
                                <section className="space-y-4 rounded-2xl border border-[#E5E7EB] bg-white p-6">
                                    <div className="flex items-center gap-3 border-b border-[#F3F4F6] pb-4">
                                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#7C3AED] text-xs font-bold text-white">
                                            4
                                        </span>
                                        <div>
                                            <h2 className="text-base font-bold text-[#0F1115]">Tenggat Pendaftaran</h2>
                                            <p className="text-xs text-[#5A6270]">Atur batas waktu penerimaan lamaran dari talenta</p>
                                        </div>
                                    </div>

                                    <div>
                                        <div className="flex items-center justify-between">
                                            <label htmlFor="input-tenggat" className="text-xs font-semibold text-[#0F1115]">
                                                Tenggat Batas Pendaftaran <span className="text-rose-600">*</span>
                                            </label>
                                            {daysRemaining !== null && (
                                                <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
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
                                            className="mt-1.5 w-full rounded-xl border border-[#E5E7EB] bg-[#F9F9FB] px-3.5 py-2.5 text-sm text-[#0F1115] transition-colors focus:border-[#7C3AED] focus:bg-white focus:ring-2 focus:ring-[#7C3AED]/15 focus:outline-none"
                                        />
                                        {errors.tenggat && <p className="mt-1.5 text-xs text-rose-600">{errors.tenggat}</p>}
                                    </div>
                                </section>

                                {/* Footer Actions */}
                                <div className="flex flex-col-reverse items-center justify-between gap-3 rounded-2xl border border-[#E5E7EB] bg-white p-5 sm:flex-row">
                                    <Link
                                        href={route('lamaran.pelamar.lowongan')}
                                        className="text-xs font-semibold text-[#5A6270] transition-colors hover:text-[#0F1115]"
                                    >
                                        Batal
                                    </Link>

                                    <div className="flex w-full items-center gap-3 sm:w-auto">
                                        <button
                                            type="button"
                                            disabled={processing}
                                            onClick={handleSubmit('draf')}
                                            className="flex-1 cursor-pointer rounded-full border border-[#E5E7EB] bg-white px-5 py-2.5 text-xs font-semibold text-[#0F1115] transition-colors hover:bg-[#F9F9FB] disabled:opacity-50 sm:flex-none"
                                        >
                                            Simpan sebagai Draf
                                        </button>

                                        <button
                                            type="button"
                                            disabled={processing || isBudgetConflict}
                                            onClick={handleSubmit('publish')}
                                            className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#7C3AED] px-6 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#6D28D9] disabled:opacity-50 sm:flex-none"
                                        >
                                            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                                                rocket_launch
                                            </span>
                                            <span>{processing ? 'Menerbitkan...' : 'Terbitkan Lowongan'}</span>
                                        </button>
                                    </div>
                                </div>
                            </form>
                        </div>

                        {/* Right Column: Sticky Live Preview */}
                        <aside className="space-y-6 lg:col-span-4">
                            <div className="sticky top-8 space-y-5">
                                <div className="space-y-4 rounded-2xl border border-[#E5E7EB] bg-white p-5">
                                    <div className="flex items-center justify-between border-b border-[#F3F4F6] pb-3">
                                        <span className="text-xs font-bold tracking-wider text-[#6D28D9] uppercase">Pratinjau Langsung</span>
                                        <span className="rounded-full bg-[#F5F3FF] px-2.5 py-0.5 text-[10px] font-semibold text-[#6D28D9]">
                                            {data.mode === 'Freelance' ? 'Proyek Freelance' : 'Lowongan Karier'}
                                        </span>
                                    </div>

                                    <div>
                                        <h3 className="line-clamp-2 text-base font-bold text-[#0F1115]">
                                            {data.judul.trim() || 'Judul Lowongan Anda Akan Muncul di Sini'}
                                        </h3>
                                        <div className="mt-2 flex items-center gap-2 text-xs text-[#5A6270]">
                                            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#7C3AED] text-[10px] font-bold text-white">
                                                {clientInitial}
                                            </span>
                                            <span className="max-w-[140px] truncate font-medium text-[#0F1115]">{clientName}</span>
                                            <span>·</span>
                                            <span className="font-semibold text-[#6D28D9]">{currentCategoryName}</span>
                                        </div>
                                    </div>

                                    <p className="line-clamp-3 border-t border-[#F3F4F6] pt-3 text-xs leading-relaxed text-[#5A6270]">
                                        {data.deskripsi.trim() ||
                                            'Deskripsi lengkap pekerjaan dan kriteria deliverables yang Anda susun akan tampil di sini.'}
                                    </p>

                                    <div className="flex flex-wrap gap-1.5">
                                        {skillTags.slice(0, 4).map((tag) => (
                                            <span
                                                key={tag}
                                                className="rounded-full bg-[#F6F6F9] px-2.5 py-0.5 text-[10px] font-medium text-[#5A6270]"
                                            >
                                                {tag}
                                            </span>
                                        ))}
                                    </div>

                                    <div className="space-y-1.5 rounded-xl border border-[#E5E7EB] bg-[#F9F9FB] p-3.5 text-xs">
                                        <div className="flex items-center justify-between">
                                            <span className="text-[#5A6270]">Rentang Anggaran</span>
                                            <span className="font-bold text-[#0F1115] tabular-nums">
                                                {formatRupiah(data.anggaran_min)} - {formatRupiah(data.anggaran_maks)}
                                            </span>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <span className="text-[#5A6270]">Tenggat Pendaftaran</span>
                                            <span className="font-medium text-[#0F1115]">{data.tenggat || 'Belum ditentukan'}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-3 rounded-2xl border border-[#E5E7EB] bg-[#F9F9FB] p-5">
                                    <p className="text-xs font-bold text-[#0F1115]">Tips menyusun brief yang jelas</p>
                                    <ul className="space-y-2 text-xs leading-relaxed text-[#5A6270]">
                                        <li>1. Tulis judul spesifik sesuai peran dan hasil yang dibutuhkan.</li>
                                        <li>2. Jabarkan daftar deliverables serta kriteria persetujuan.</li>
                                        <li>3. Cantumkan rentang anggaran yang realistis sesuai ruang lingkup.</li>
                                    </ul>
                                </div>
                            </div>
                        </aside>
                    </div>
                </div>
            </div>
        </JobMateProyekShell>
    );
}
