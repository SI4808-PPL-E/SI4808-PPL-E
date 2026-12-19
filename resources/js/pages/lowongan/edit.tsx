import JobMateProyekShell from '@/components/proyek/jobmate-proyek-shell';
import { Head, Link, useForm } from '@inertiajs/react';
import { AlertCircle, ArrowLeft, Briefcase, Building2, Calendar, CheckCircle2, Clock, Lock, Save, Send, Sparkles } from 'lucide-react';
import React, { useMemo } from 'react';

interface KategoriItem {
    id: number;
    nama: string;
    aktif?: boolean;
}

interface LowonganEditData {
    id: number;
    judul: string;
    deskripsi: string;
    mode: 'Freelance' | 'Karier';
    kategori_id: number;
    status: 'aktif' | 'draf' | 'ditutup' | 'dibatalkan';
    anggaran_min: number;
    anggaran_maks: number;
    tenggat: string;
    has_pelamar: boolean;
    pelamar_count: number;
    is_menjadi_proyek: boolean;
}

interface EditProps {
    lowongan: LowonganEditData;
    kategori: KategoriItem[];
}

export default function EditLowongan({ lowongan, kategori = [] }: EditProps) {
    const today = new Date().toISOString().split('T')[0];
    const safeKategori = useMemo(() => (Array.isArray(kategori) ? kategori : []), [kategori]);

    const { data, setData, put, processing, errors: fieldErrors } = useForm({
        mode: lowongan.mode,
        kategori_id: String(lowongan.kategori_id),
        judul: lowongan.judul,
        deskripsi: lowongan.deskripsi,
        anggaran_min: String(lowongan.anggaran_min),
        anggaran_maks: String(lowongan.anggaran_maks),
        tenggat: lowongan.tenggat || '',
        action: lowongan.status === 'draf' ? 'draf' : 'update',
    });
    const errors: typeof fieldErrors & { lowongan?: string } = fieldErrors;

    const isLocked = lowongan.has_pelamar;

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

    const handleSubmit = (e: React.FormEvent, actionType: 'draf' | 'publish' | 'update') => {
        e.preventDefault();
        if (isLocked) return;

        setData('action', actionType);
        put(`/lowongan/${lowongan.id}`);
    };

    return (
        <JobMateProyekShell activeNav="lowongan" themeVariant="arctic">
            <Head title={`Ubah Lowongan - ${lowongan.judul}`} />

            <div className="mx-auto w-full max-w-[1280px] flex-1 px-5 pt-6 pb-20 sm:px-8 lg:pr-12 lg:pl-16">
                {/* Back Link & Header */}
                <div className="mb-6 border-b border-[#D6E6F2] pb-6 dark:border-slate-800/80">
                    <Link
                        href="/lowongan/kelola"
                        className="mb-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0284C7] transition-colors hover:text-[#0369A1] dark:text-sky-400 dark:hover:text-sky-300"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        Kembali ke Manajemen Lowongan
                    </Link>

                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                        <div>
                            <div className="mb-1 flex items-center gap-2">
                                <span className="text-xs font-bold tracking-wider text-[#0284C7] uppercase dark:text-sky-400">PBI-M3-02 / UC-12</span>
                                <span className="text-slate-400">•</span>
                                <span className="text-xs font-medium text-[#475569] dark:text-slate-400">
                                    Status Asal: <strong className="text-[#0F172A] capitalize dark:text-slate-100">{lowongan.status}</strong>
                                </span>
                            </div>
                            <h1 className="text-2xl font-bold tracking-tight text-[#0F172A] dark:text-slate-100">Ubah Rincian Lowongan Kerja</h1>
                            <p className="mt-0.5 text-xs text-[#475569] dark:text-slate-400">
                                Perbarui informasi deskripsi, rentang anggaran, dan tenggat waktu lamaran.
                            </p>
                        </div>

                        <div className="flex items-center gap-2">
                            {isLocked ? (
                                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-700 dark:border-amber-800/50 dark:bg-amber-950/50 dark:text-amber-300">
                                    <Lock className="h-3.5 w-3.5" />
                                    Terkunci ({lowongan.pelamar_count} Pelamar)
                                </span>
                            ) : (
                                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:border-emerald-800/50 dark:bg-emerald-950/50 dark:text-emerald-300">
                                    <CheckCircle2 className="h-3.5 w-3.5" />
                                    Dapat Diubah
                                </span>
                            )}
                        </div>
                    </div>
                </div>

                {/* Banner Peringatan Kunci Pelamar (Aturan 3a) */}
                {isLocked && (
                    <div className="mb-6 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-800/50 dark:bg-amber-950/50">
                        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
                        <div>
                            <h4 className="text-sm font-bold text-amber-800 dark:text-amber-200">Perubahan Detail Tidak Diizinkan (Aturan 3a)</h4>
                            <p className="mt-0.5 text-xs leading-relaxed text-amber-700 dark:text-amber-300">
                                Lowongan ini telah memiliki <strong>{lowongan.pelamar_count} pelamar</strong> yang terdaftar. Sesuai ketentuan bisnis
                                JobMate (UC-12), informasi lowongan yang telah memiliki pelamar terkunci permanen demi transparansi penawaran harga
                                dan komitmen kontrak. Jika Anda ingin mengubah ketentuan pekerjaan, Anda dapat <strong>Menutup</strong> lowongan ini
                                dan membuat atau <strong>Menggandakan</strong> ke lowongan baru.
                            </p>
                        </div>
                    </div>
                )}

                {/* Global Error Banner */}
                {errors.lowongan && (
                    <div className="mb-6 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 dark:border-rose-800/50 dark:bg-rose-950/50">
                        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" />
                        <div>
                            <h4 className="text-sm font-bold text-rose-800 dark:text-rose-200">Validasi Gagal</h4>
                            <p className="mt-0.5 text-xs text-rose-700 dark:text-rose-300">{errors.lowongan}</p>
                        </div>
                    </div>
                )}

                {/* 2-Column Grid: Form & Live Preview */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                    {/* Left Column: Form Edit */}
                    <div className="space-y-6 lg:col-span-7">
                        <form className="space-y-6 rounded-2xl border border-[#D6E6F2] bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)] sm:p-6 dark:border-slate-800/80 dark:bg-[#0C1427]/85 dark:shadow-[0_4px_24px_rgba(2,6,23,0.45)] dark:backdrop-blur-md">
                            {/* Mode Lowongan Switcher */}
                            <div>
                                <label className="mb-2 block text-xs font-bold tracking-wider text-[#0F172A] uppercase dark:text-slate-100">
                                    Mode Pekerjaan <span className="text-rose-500">*</span>
                                </label>
                                <div className="grid grid-cols-2 gap-3">
                                    <button
                                        type="button"
                                        disabled={isLocked}
                                        onClick={() => setData('mode', 'Freelance')}
                                        className={`rounded-xl border p-4 text-left transition-all ${
                                            data.mode === 'Freelance'
                                                ? 'border-[#0284C7] bg-[#E0F2FE]/50 ring-1 ring-[#0284C7] dark:border-[#38BDF8] dark:bg-sky-950/40 dark:ring-[#38BDF8]'
                                                : 'border-[#DCE8F2] bg-white hover:bg-[#F5FAFD] dark:border-slate-800 dark:bg-[#080E1E]/60 dark:hover:bg-slate-900'
                                        } ${isLocked ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'}`}
                                    >
                                        <div className="mb-1 flex items-center gap-2">
                                            <Briefcase
                                                className={`h-4 w-4 ${
                                                    data.mode === 'Freelance'
                                                        ? 'text-[#0284C7] dark:text-[#38BDF8]'
                                                        : 'text-[#475569] dark:text-slate-400'
                                                }`}
                                            />
                                            <span className="text-sm font-bold text-[#0F172A] dark:text-slate-100">Mode Freelance</span>
                                        </div>
                                        <p className="text-[11px] leading-relaxed text-[#475569] dark:text-slate-400">
                                            Berbasis proyek &amp; milestone dengan perlindungan dana Escrow.
                                        </p>
                                    </button>

                                    <button
                                        type="button"
                                        disabled={isLocked}
                                        onClick={() => setData('mode', 'Karier')}
                                        className={`rounded-xl border p-4 text-left transition-all ${
                                            data.mode === 'Karier'
                                                ? 'border-[#0284C7] bg-[#E0F2FE]/50 ring-1 ring-[#0284C7] dark:border-[#38BDF8] dark:bg-sky-950/40 dark:ring-[#38BDF8]'
                                                : 'border-[#DCE8F2] bg-white hover:bg-[#F5FAFD] dark:border-slate-800 dark:bg-[#080E1E]/60 dark:hover:bg-slate-900'
                                        } ${isLocked ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'}`}
                                    >
                                        <div className="mb-1 flex items-center gap-2">
                                            <Building2
                                                className={`h-4 w-4 ${
                                                    data.mode === 'Karier'
                                                        ? 'text-[#0284C7] dark:text-[#38BDF8]'
                                                        : 'text-[#475569] dark:text-slate-400'
                                                }`}
                                            />
                                            <span className="text-sm font-bold text-[#0F172A] dark:text-slate-100">Mode Karier</span>
                                        </div>
                                        <p className="text-[11px] leading-relaxed text-[#475569] dark:text-slate-400">
                                            Perekrutan magang atau kerja penuh untuk mahasiswa &amp; lulusan.
                                        </p>
                                    </button>
                                </div>
                                {errors.mode && <p className="mt-1 text-xs text-rose-500">{errors.mode}</p>}
                            </div>

                            {/* Kategori Keahlian */}
                            <div>
                                <label className="mb-2 block text-xs font-bold tracking-wider text-[#0F172A] uppercase dark:text-slate-100">
                                    Kategori Keahlian <span className="text-rose-500">*</span>
                                </label>
                                <select
                                    disabled={isLocked}
                                    value={data.kategori_id}
                                    onChange={(e) => setData('kategori_id', e.target.value)}
                                    className={`w-full rounded-xl border border-[#DCE8F2] bg-[#F5FAFD] px-4 py-2.5 text-sm text-[#0F172A] transition-colors focus:border-[#0284C7] focus:bg-white focus:ring-2 focus:ring-[#0284C7]/15 focus:outline-none dark:border-slate-800 dark:bg-[#080E1E]/90 dark:text-slate-100 dark:focus:border-[#38BDF8] ${
                                        isLocked ? 'cursor-not-allowed opacity-60' : ''
                                    }`}
                                >
                                    <option value="">Pilih Kategori Keahlian</option>
                                    {safeKategori.map((k) => (
                                        <option key={k.id} value={k.id}>
                                            {k.nama}
                                        </option>
                                    ))}
                                </select>
                                {errors.kategori_id && <p className="mt-1 text-xs text-rose-500">{errors.kategori_id}</p>}
                            </div>

                            {/* Judul Lowongan */}
                            <div>
                                <label className="mb-2 block text-xs font-bold tracking-wider text-[#0F172A] uppercase dark:text-slate-100">
                                    Judul Lowongan <span className="text-rose-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    dusk="edit-judul-input"
                                    disabled={isLocked}
                                    value={data.judul}
                                    onChange={(e) => setData('judul', e.target.value)}
                                    placeholder="Contoh: Redesain Web UMKM Toko Baju &amp; Integrasi Checkout"
                                    className={`w-full rounded-xl border border-[#DCE8F2] bg-[#F5FAFD] px-4 py-2.5 text-sm text-[#0F172A] placeholder-slate-400 transition-colors focus:border-[#0284C7] focus:bg-white focus:ring-2 focus:ring-[#0284C7]/15 focus:outline-none dark:border-slate-800 dark:bg-[#080E1E]/90 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-[#38BDF8] ${
                                        isLocked ? 'cursor-not-allowed opacity-60' : ''
                                    }`}
                                />
                                {errors.judul && <p className="mt-1 text-xs text-rose-500">{errors.judul}</p>}
                            </div>

                            {/* Deskripsi Lowongan */}
                            <div>
                                <label className="mb-2 block text-xs font-bold tracking-wider text-[#0F172A] uppercase dark:text-slate-100">
                                    Deskripsi Pekerjaan &amp; Tanggung Jawab <span className="text-rose-500">*</span>
                                </label>
                                <textarea
                                    rows={6}
                                    disabled={isLocked}
                                    value={data.deskripsi}
                                    onChange={(e) => setData('deskripsi', e.target.value)}
                                    placeholder="Jelaskan kebutuhan pekerjaan, kualifikasi yang dicari, dan ekspektasi hasil deliverable..."
                                    className={`w-full rounded-xl border border-[#DCE8F2] bg-[#F5FAFD] px-4 py-2.5 text-sm leading-relaxed text-[#0F172A] placeholder-slate-400 transition-colors focus:border-[#0284C7] focus:bg-white focus:ring-2 focus:ring-[#0284C7]/15 focus:outline-none dark:border-slate-800 dark:bg-[#080E1E]/90 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-[#38BDF8] ${
                                        isLocked ? 'cursor-not-allowed opacity-60' : ''
                                    }`}
                                />
                                {errors.deskripsi && <p className="mt-1 text-xs text-rose-500">{errors.deskripsi}</p>}
                            </div>

                            {/* Rentang Anggaran */}
                            <div>
                                <label className="mb-2 block text-xs font-bold tracking-wider text-[#0F172A] uppercase dark:text-slate-100">
                                    Rentang Anggaran (IDR) <span className="text-rose-500">*</span>
                                </label>
                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <div>
                                        <span className="mb-1 block text-xs text-[#475569] dark:text-slate-400">Anggaran Minimum</span>
                                        <div className="relative">
                                            <span className="absolute top-1/2 left-3.5 -translate-y-1/2 text-xs font-bold text-[#475569] dark:text-slate-400">
                                                Rp
                                            </span>
                                            <input
                                                type="number"
                                                min="0"
                                                step="50000"
                                                disabled={isLocked}
                                                value={data.anggaran_min}
                                                onChange={(e) => setData('anggaran_min', e.target.value)}
                                                className={`w-full rounded-xl border border-[#DCE8F2] bg-[#F5FAFD] py-2.5 pr-4 pl-10 text-sm font-medium text-[#0F172A] transition-colors focus:border-[#0284C7] focus:bg-white focus:ring-2 focus:ring-[#0284C7]/15 focus:outline-none dark:border-slate-800 dark:bg-[#080E1E]/90 dark:text-slate-100 dark:focus:border-[#38BDF8] ${
                                                    isLocked ? 'cursor-not-allowed opacity-60' : ''
                                                }`}
                                            />
                                        </div>
                                        {errors.anggaran_min && <p className="mt-1 text-xs text-rose-500">{errors.anggaran_min}</p>}
                                    </div>

                                    <div>
                                        <span className="mb-1 block text-xs text-[#475569] dark:text-slate-400">Anggaran Maksimum</span>
                                        <div className="relative">
                                            <span className="absolute top-1/2 left-3.5 -translate-y-1/2 text-xs font-bold text-[#475569] dark:text-slate-400">
                                                Rp
                                            </span>
                                            <input
                                                type="number"
                                                min="0"
                                                step="50000"
                                                disabled={isLocked}
                                                value={data.anggaran_maks}
                                                onChange={(e) => setData('anggaran_maks', e.target.value)}
                                                className={`w-full rounded-xl border border-[#DCE8F2] bg-[#F5FAFD] py-2.5 pr-4 pl-10 text-sm font-medium text-[#0F172A] transition-colors focus:border-[#0284C7] focus:bg-white focus:ring-2 focus:ring-[#0284C7]/15 focus:outline-none dark:border-slate-800 dark:bg-[#080E1E]/90 dark:text-slate-100 dark:focus:border-[#38BDF8] ${
                                                    isLocked ? 'cursor-not-allowed opacity-60' : ''
                                                }`}
                                            />
                                        </div>
                                        {errors.anggaran_maks && <p className="mt-1 text-xs text-rose-500">{errors.anggaran_maks}</p>}
                                    </div>
                                </div>
                                {isBudgetConflict && (
                                    <p className="mt-2 text-xs font-medium text-rose-600 dark:text-rose-400">
                                        Perhatian: Anggaran maksimum tidak boleh lebih kecil dari anggaran minimum.
                                    </p>
                                )}
                            </div>

                            {/* Tenggat Waktu Lamaran */}
                            <div>
                                <label className="mb-2 block text-xs font-bold tracking-wider text-[#0F172A] uppercase dark:text-slate-100">
                                    Tenggat Waktu Lamaran <span className="text-rose-500">*</span>
                                </label>
                                <div className="relative">
                                    <Calendar className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#475569] dark:text-slate-400" />
                                    <input
                                        type="date"
                                        dusk="edit-tenggat-input"
                                        min={today}
                                        disabled={isLocked}
                                        value={data.tenggat}
                                        onChange={(e) => setData('tenggat', e.target.value)}
                                        className={`w-full rounded-xl border border-[#DCE8F2] bg-[#F5FAFD] py-2.5 pr-4 pl-10 text-sm text-[#0F172A] transition-colors focus:border-[#0284C7] focus:bg-white focus:ring-2 focus:ring-[#0284C7]/15 focus:outline-none dark:border-slate-800 dark:bg-[#080E1E]/90 dark:text-slate-100 dark:focus:border-[#38BDF8] ${
                                            isLocked ? 'cursor-not-allowed opacity-60' : ''
                                        }`}
                                    />
                                </div>
                                {errors.tenggat && <p className="mt-1 text-xs text-rose-500">{errors.tenggat}</p>}
                            </div>

                            {/* Action Buttons */}
                            {!isLocked && (
                                <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#D6E6F2] pt-4 dark:border-slate-800/80">
                                    <Link
                                        href="/lowongan/kelola"
                                        className="rounded-full border border-[#CBDCEB] bg-white px-5 py-2.5 text-sm font-semibold text-[#0F172A] transition-colors hover:border-[#0284C7] hover:bg-[#F0F8FF] hover:text-[#0284C7] dark:border-slate-700/80 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:border-sky-500/60 dark:hover:text-sky-300"
                                    >
                                        Batal
                                    </Link>

                                    {lowongan.status === 'draf' ? (
                                        <>
                                            <button
                                                type="button"
                                                dusk="edit-simpan-draf"
                                                disabled={processing}
                                                onClick={(e) => handleSubmit(e, 'draf')}
                                                className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#CBDCEB] bg-white px-5 py-2.5 text-sm font-semibold text-[#0F172A] transition-colors hover:border-[#0284C7] hover:bg-[#F0F8FF] hover:text-[#0284C7] dark:border-slate-700/80 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:border-sky-500/60 dark:hover:text-sky-300"
                                            >
                                                <Save className="h-4 w-4 text-[#475569] dark:text-slate-400" />
                                                Simpan Draf
                                            </button>
                                            <button
                                                type="button"
                                                dusk="edit-terbitkan-sekarang"
                                                disabled={processing}
                                                onClick={(e) => handleSubmit(e, 'publish')}
                                                className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#0284C7] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0369A1] dark:bg-[#0EA5E9] dark:text-slate-950 dark:hover:bg-[#38BDF8]"
                                            >
                                                <Send className="h-4 w-4" />
                                                Terbitkan Sekarang
                                            </button>
                                        </>
                                    ) : (
                                        <button
                                            type="button"
                                            dusk="edit-simpan-perubahan"
                                            disabled={processing}
                                            onClick={(e) => handleSubmit(e, 'update')}
                                            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#0284C7] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0369A1] dark:bg-[#0EA5E9] dark:text-slate-950 dark:hover:bg-[#38BDF8]"
                                        >
                                            <Save className="h-4 w-4" />
                                            Simpan Perubahan
                                        </button>
                                    )}
                                </div>
                            )}
                        </form>
                    </div>

                    {/* Right Column: Live Pratinjau Kartu */}
                    <div className="space-y-6 lg:col-span-5">
                        <div className="sticky top-24 space-y-4 rounded-2xl border border-[#D6E6F2] bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)] dark:border-slate-800/80 dark:bg-[#0C1427]/85 dark:shadow-[0_4px_24px_rgba(2,6,23,0.45)] dark:backdrop-blur-md">
                            <div className="flex items-center justify-between border-b border-[#D6E6F2] pb-3 dark:border-slate-800/80">
                                <div className="flex items-center gap-2">
                                    <Sparkles className="h-4 w-4 text-[#0284C7] dark:text-[#38BDF8]" />
                                    <span className="text-xs font-bold tracking-wider text-[#0F172A] uppercase dark:text-slate-100">
                                        Pratinjau Langsung
                                    </span>
                                </div>
                                <span className="text-[11px] text-[#475569] dark:text-slate-400">
                                    {lowongan.status === 'draf' ? 'Status: Draf' : 'Status: Aktif'}
                                </span>
                            </div>

                            <div className="space-y-3 rounded-xl border border-[#DCE8F2] bg-[#F5FAFD] p-4 dark:border-slate-800 dark:bg-[#080E1E]/90">
                                <div className="flex items-center gap-2">
                                    <span className="rounded-full border border-[#BAE6FD] bg-[#E0F2FE] px-2.5 py-0.5 text-[10px] font-bold text-[#0369A1] dark:border-sky-800/50 dark:bg-sky-950/60 dark:text-sky-300">
                                        {data.mode === 'Freelance' ? 'Mode Freelance' : 'Mode Karier'}
                                    </span>
                                    <span className="rounded-full border border-[#DCE8F2] bg-white px-2.5 py-0.5 text-[10px] font-medium text-[#475569] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
                                        {currentCategoryName}
                                    </span>
                                </div>

                                <h3 className="line-clamp-2 text-sm font-bold text-[#0F172A] dark:text-slate-100">
                                    {data.judul || 'Judul lowongan Anda akan tampil di sini'}
                                </h3>

                                <p className="line-clamp-3 text-xs leading-relaxed text-[#475569] dark:text-slate-400">
                                    {data.deskripsi ||
                                        'Rincian deskripsi pekerjaan yang Anda masukkan di form kiri akan langsung terlihat oleh calon pelamar di sini.'}
                                </p>

                                <div className="flex items-center justify-between border-t border-[#DCE8F2] pt-2 text-xs dark:border-slate-800">
                                    <div>
                                        <span className="block text-[10px] text-[#475569] dark:text-slate-400">Anggaran Ditawarkan</span>
                                        <strong className="text-[#0F172A] dark:text-slate-100">
                                            {formatRupiah(data.anggaran_min)} &ndash; {formatRupiah(data.anggaran_maks)}
                                        </strong>
                                    </div>
                                    <div className="text-right">
                                        <span className="block text-[10px] text-[#475569] dark:text-slate-400">Sisa Waktu</span>
                                        <span className="flex items-center justify-end gap-1 font-semibold text-[#0284C7] dark:text-[#38BDF8]">
                                            <Clock className="h-3 w-3" />
                                            {daysRemaining !== null ? `${daysRemaining} hari lagi` : 'Belum ditentukan'}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="rounded-xl border border-[#DCE8F2] bg-[#F5FAFD] p-3 text-[11px] leading-relaxed text-[#475569] dark:border-slate-800 dark:bg-[#080E1E]/90 dark:text-slate-400">
                                💡 <strong className="text-[#0F172A] dark:text-slate-200">Tips JobMate:</strong> Menentukan anggaran realistis dan
                                tenggat waktu yang cukup dapat meningkatkan kualitas proposal dari talenta terverifikasi hingga 40%.
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </JobMateProyekShell>
    );
}
