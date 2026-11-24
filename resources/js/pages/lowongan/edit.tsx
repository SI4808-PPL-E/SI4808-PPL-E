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

    const { data, setData, put, processing, errors } = useForm({
        mode: lowongan.mode,
        kategori_id: String(lowongan.kategori_id),
        judul: lowongan.judul,
        deskripsi: lowongan.deskripsi,
        anggaran_min: String(lowongan.anggaran_min),
        anggaran_maks: String(lowongan.anggaran_maks),
        tenggat: lowongan.tenggat || '',
        action: lowongan.status === 'draf' ? 'draf' : 'update',
    });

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
        <JobMateProyekShell activeNav="lowongan">
            <Head title={`Ubah Lowongan - ${lowongan.judul}`} />

            <div className="mx-auto w-full max-w-[1280px] flex-1 px-5 pt-6 pb-20 sm:px-8 lg:pr-12 lg:pl-16">
                {/* Back Link & Header */}
                <div className="mb-6 border-b border-[#E4E4E7] pb-6">
                    <Link
                        href="/lowongan/kelola"
                        className="mb-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#006a62] transition-colors hover:text-[#005049]"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        Kembali ke Manajemen Lowongan
                    </Link>

                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                        <div>
                            <div className="mb-1 flex items-center gap-2">
                                <span className="text-xs font-bold tracking-wider text-[#006a62] uppercase">PBI-M3-02 / UC-12</span>
                                <span className="text-[#A1A1AA]">•</span>
                                <span className="text-xs font-medium text-[#71717A]">
                                    Status Asal: <strong className="capitalize">{lowongan.status}</strong>
                                </span>
                            </div>
                            <h1 className="text-2xl font-extrabold tracking-tight text-[#0F1115]">Ubah Rincian Lowongan Kerja</h1>
                            <p className="mt-0.5 text-xs text-[#52525B]">
                                Perbarui informasi deskripsi, rentang anggaran, dan tenggat waktu lamaran.
                            </p>
                        </div>

                        <div className="flex items-center gap-2">
                            {isLocked ? (
                                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-800">
                                    <Lock className="h-3.5 w-3.5 text-amber-600" />
                                    Terkunci ({lowongan.pelamar_count} Pelamar)
                                </span>
                            ) : (
                                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                                    Dapat Diubah
                                </span>
                            )}
                        </div>
                    </div>
                </div>

                {/* Banner Peringatan Kunci Pelamar (Aturan 3a) */}
                {isLocked && (
                    <div className="mb-6 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4">
                        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
                        <div>
                            <h4 className="text-sm font-bold text-amber-900">Perubahan Detail Tidak Diizinkan (Aturan 3a)</h4>
                            <p className="mt-0.5 text-xs leading-relaxed text-amber-800">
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
                    <div className="mb-6 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4">
                        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
                        <div>
                            <h4 className="text-sm font-bold text-rose-900">Validasi Gagal</h4>
                            <p className="mt-0.5 text-xs text-rose-700">{errors.lowongan}</p>
                        </div>
                    </div>
                )}

                {/* 2-Column Grid: Form & Live Preview */}
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                    {/* Left Column: Form Edit */}
                    <div className="space-y-6 lg:col-span-7">
                        <form className="space-y-6 rounded-2xl border border-[#E4E4E7] bg-white p-6 shadow-xs sm:p-8">
                            {/* Mode Lowongan Switcher */}
                            <div>
                                <label className="mb-2 block text-xs font-bold tracking-wider text-[#0F1115] uppercase">
                                    Mode Pekerjaan <span className="text-rose-500">*</span>
                                </label>
                                <div className="grid grid-cols-2 gap-3">
                                    <button
                                        type="button"
                                        disabled={isLocked}
                                        onClick={() => setData('mode', 'Freelance')}
                                        className={`rounded-xl border p-4 text-left transition-all ${
                                            data.mode === 'Freelance'
                                                ? 'border-[#006a62] bg-[#006a62]/5 ring-1 ring-[#006a62]'
                                                : 'border-[#E4E4E7] bg-white hover:bg-neutral-50'
                                        } ${isLocked ? 'cursor-not-allowed opacity-60' : ''}`}
                                    >
                                        <div className="mb-1 flex items-center gap-2">
                                            <Briefcase className={`h-4 w-4 ${data.mode === 'Freelance' ? 'text-[#006a62]' : 'text-[#71717A]'}`} />
                                            <span className="text-sm font-bold text-[#0F1115]">Mode Freelance</span>
                                        </div>
                                        <p className="text-[11px] leading-relaxed text-[#52525B]">
                                            Berbasis proyek &amp; milestone dengan perlindungan dana Escrow.
                                        </p>
                                    </button>

                                    <button
                                        type="button"
                                        disabled={isLocked}
                                        onClick={() => setData('mode', 'Karier')}
                                        className={`rounded-xl border p-4 text-left transition-all ${
                                            data.mode === 'Karier'
                                                ? 'border-[#006a62] bg-[#006a62]/5 ring-1 ring-[#006a62]'
                                                : 'border-[#E4E4E7] bg-white hover:bg-neutral-50'
                                        } ${isLocked ? 'cursor-not-allowed opacity-60' : ''}`}
                                    >
                                        <div className="mb-1 flex items-center gap-2">
                                            <Building2 className={`h-4 w-4 ${data.mode === 'Karier' ? 'text-[#006a62]' : 'text-[#71717A]'}`} />
                                            <span className="text-sm font-bold text-[#0F1115]">Mode Karier</span>
                                        </div>
                                        <p className="text-[11px] leading-relaxed text-[#52525B]">
                                            Perekrutan magang atau kerja penuh untuk mahasiswa &amp; lulusan.
                                        </p>
                                    </button>
                                </div>
                                {errors.mode && <p className="mt-1 text-xs text-rose-500">{errors.mode}</p>}
                            </div>

                            {/* Kategori Keahlian */}
                            <div>
                                <label className="mb-2 block text-xs font-bold tracking-wider text-[#0F1115] uppercase">
                                    Kategori Keahlian <span className="text-rose-500">*</span>
                                </label>
                                <select
                                    disabled={isLocked}
                                    value={data.kategori_id}
                                    onChange={(e) => setData('kategori_id', e.target.value)}
                                    className={`w-full rounded-xl border border-[#E4E4E7] bg-[#FAFAFC] px-4 py-2.5 text-sm text-[#0F1115] focus:bg-white focus:ring-2 focus:ring-[#006a62]/30 focus:outline-hidden ${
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
                                <label className="mb-2 block text-xs font-bold tracking-wider text-[#0F1115] uppercase">
                                    Judul Lowongan <span className="text-rose-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    disabled={isLocked}
                                    value={data.judul}
                                    onChange={(e) => setData('judul', e.target.value)}
                                    placeholder="Contoh: Redesain Web UMKM Toko Baju &amp; Integrasi Checkout"
                                    className={`w-full rounded-xl border border-[#E4E4E7] bg-[#FAFAFC] px-4 py-2.5 text-sm text-[#0F1115] focus:bg-white focus:ring-2 focus:ring-[#006a62]/30 focus:outline-hidden ${
                                        isLocked ? 'cursor-not-allowed opacity-60' : ''
                                    }`}
                                />
                                {errors.judul && <p className="mt-1 text-xs text-rose-500">{errors.judul}</p>}
                            </div>

                            {/* Deskripsi Lowongan */}
                            <div>
                                <label className="mb-2 block text-xs font-bold tracking-wider text-[#0F1115] uppercase">
                                    Deskripsi Pekerjaan &amp; Tanggung Jawab <span className="text-rose-500">*</span>
                                </label>
                                <textarea
                                    rows={6}
                                    disabled={isLocked}
                                    value={data.deskripsi}
                                    onChange={(e) => setData('deskripsi', e.target.value)}
                                    placeholder="Jelaskan kebutuhan pekerjaan, kualifikasi yang dicari, dan ekspektasi hasil deliverable..."
                                    className={`w-full rounded-xl border border-[#E4E4E7] bg-[#FAFAFC] px-4 py-2.5 text-sm leading-relaxed text-[#0F1115] focus:bg-white focus:ring-2 focus:ring-[#006a62]/30 focus:outline-hidden ${
                                        isLocked ? 'cursor-not-allowed opacity-60' : ''
                                    }`}
                                />
                                {errors.deskripsi && <p className="mt-1 text-xs text-rose-500">{errors.deskripsi}</p>}
                            </div>

                            {/* Rentang Anggaran */}
                            <div>
                                <label className="mb-2 block text-xs font-bold tracking-wider text-[#0F1115] uppercase">
                                    Rentang Anggaran (IDR) <span className="text-rose-500">*</span>
                                </label>
                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <div>
                                        <span className="mb-1 block text-xs text-[#71717A]">Anggaran Minimum</span>
                                        <div className="relative">
                                            <span className="absolute top-1/2 left-3.5 -translate-y-1/2 text-xs font-bold text-[#71717A]">Rp</span>
                                            <input
                                                type="number"
                                                min="0"
                                                step="50000"
                                                disabled={isLocked}
                                                value={data.anggaran_min}
                                                onChange={(e) => setData('anggaran_min', e.target.value)}
                                                className={`w-full rounded-xl border border-[#E4E4E7] bg-[#FAFAFC] py-2.5 pr-4 pl-10 text-sm font-medium text-[#0F1115] focus:bg-white focus:ring-2 focus:ring-[#006a62]/30 focus:outline-hidden ${
                                                    isLocked ? 'cursor-not-allowed opacity-60' : ''
                                                }`}
                                            />
                                        </div>
                                        {errors.anggaran_min && <p className="mt-1 text-xs text-rose-500">{errors.anggaran_min}</p>}
                                    </div>

                                    <div>
                                        <span className="mb-1 block text-xs text-[#71717A]">Anggaran Maksimum</span>
                                        <div className="relative">
                                            <span className="absolute top-1/2 left-3.5 -translate-y-1/2 text-xs font-bold text-[#71717A]">Rp</span>
                                            <input
                                                type="number"
                                                min="0"
                                                step="50000"
                                                disabled={isLocked}
                                                value={data.anggaran_maks}
                                                onChange={(e) => setData('anggaran_maks', e.target.value)}
                                                className={`w-full rounded-xl border border-[#E4E4E7] bg-[#FAFAFC] py-2.5 pr-4 pl-10 text-sm font-medium text-[#0F1115] focus:bg-white focus:ring-2 focus:ring-[#006a62]/30 focus:outline-hidden ${
                                                    isLocked ? 'cursor-not-allowed opacity-60' : ''
                                                }`}
                                            />
                                        </div>
                                        {errors.anggaran_maks && <p className="mt-1 text-xs text-rose-500">{errors.anggaran_maks}</p>}
                                    </div>
                                </div>
                                {isBudgetConflict && (
                                    <p className="mt-2 text-xs font-medium text-rose-500">
                                        Perhatian: Anggaran maksimum tidak boleh lebih kecil dari anggaran minimum.
                                    </p>
                                )}
                            </div>

                            {/* Tenggat Waktu Lamaran */}
                            <div>
                                <label className="mb-2 block text-xs font-bold tracking-wider text-[#0F1115] uppercase">
                                    Tenggat Waktu Lamaran <span className="text-rose-500">*</span>
                                </label>
                                <div className="relative">
                                    <Calendar className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#71717A]" />
                                    <input
                                        type="date"
                                        min={today}
                                        disabled={isLocked}
                                        value={data.tenggat}
                                        onChange={(e) => setData('tenggat', e.target.value)}
                                        className={`w-full rounded-xl border border-[#E4E4E7] bg-[#FAFAFC] py-2.5 pr-4 pl-10 text-sm text-[#0F1115] focus:bg-white focus:ring-2 focus:ring-[#006a62]/30 focus:outline-hidden ${
                                            isLocked ? 'cursor-not-allowed opacity-60' : ''
                                        }`}
                                    />
                                </div>
                                {errors.tenggat && <p className="mt-1 text-xs text-rose-500">{errors.tenggat}</p>}
                            </div>

                            {/* Action Buttons */}
                            {!isLocked && (
                                <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#E4E4E7] pt-4">
                                    <Link
                                        href="/lowongan/kelola"
                                        className="rounded-xl border border-[#E4E4E7] px-5 py-2.5 text-sm font-semibold text-[#0F1115] transition-colors hover:bg-neutral-50"
                                    >
                                        Batal
                                    </Link>

                                    {lowongan.status === 'draf' ? (
                                        <>
                                            <button
                                                type="button"
                                                disabled={processing}
                                                onClick={(e) => handleSubmit(e, 'draf')}
                                                className="inline-flex items-center gap-2 rounded-xl border border-[#E4E4E7] bg-white px-5 py-2.5 text-sm font-semibold text-[#0F1115] shadow-xs transition-colors hover:bg-neutral-50"
                                            >
                                                <Save className="h-4 w-4 text-[#71717A]" />
                                                Simpan Draf
                                            </button>
                                            <button
                                                type="button"
                                                disabled={processing}
                                                onClick={(e) => handleSubmit(e, 'publish')}
                                                className="inline-flex items-center gap-2 rounded-xl bg-[#006a62] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#005049]"
                                            >
                                                <Send className="h-4 w-4" />
                                                Terbitkan Sekarang
                                            </button>
                                        </>
                                    ) : (
                                        <button
                                            type="button"
                                            disabled={processing}
                                            onClick={(e) => handleSubmit(e, 'update')}
                                            className="inline-flex items-center gap-2 rounded-xl bg-[#006a62] px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#005049]"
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
                        <div className="sticky top-24 space-y-4 rounded-2xl border border-[#E4E4E7] bg-white p-6 shadow-xs">
                            <div className="flex items-center justify-between border-b border-[#E4E4E7] pb-3">
                                <div className="flex items-center gap-2">
                                    <Sparkles className="h-4 w-4 text-[#006a62]" />
                                    <span className="text-xs font-bold tracking-wider text-[#0F1115] uppercase">Pratinjau Langsung</span>
                                </div>
                                <span className="text-[11px] text-[#71717A]">{lowongan.status === 'draf' ? 'Status: Draf' : 'Status: Aktif'}</span>
                            </div>

                            <div className="space-y-3 rounded-xl border border-[#E4E4E7] bg-[#FAFAFC] p-4">
                                <div className="flex items-center gap-2">
                                    <span className="rounded-full border border-cyan-200 bg-cyan-50 px-2.5 py-0.5 text-[10px] font-bold text-cyan-800">
                                        {data.mode === 'Freelance' ? 'Mode Freelance' : 'Mode Karier'}
                                    </span>
                                    <span className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-[10px] font-medium text-[#52525B]">
                                        {currentCategoryName}
                                    </span>
                                </div>

                                <h3 className="line-clamp-2 text-sm font-bold text-[#0F1115]">
                                    {data.judul || 'Judul lowongan Anda akan tampil di sini'}
                                </h3>

                                <p className="line-clamp-3 text-xs leading-relaxed text-[#52525B]">
                                    {data.deskripsi ||
                                        'Rincian deskripsi pekerjaan yang Anda masukkan di form kiri akan langsung terlihat oleh calon pelamar di sini.'}
                                </p>

                                <div className="flex items-center justify-between border-t border-[#E4E4E7] pt-2 text-xs">
                                    <div>
                                        <span className="block text-[10px] text-[#71717A]">Anggaran Ditawarkan</span>
                                        <strong className="text-[#0F1115]">
                                            {formatRupiah(data.anggaran_min)} &ndash; {formatRupiah(data.anggaran_maks)}
                                        </strong>
                                    </div>
                                    <div className="text-right">
                                        <span className="block text-[10px] text-[#71717A]">Sisa Waktu</span>
                                        <span className="flex items-center justify-end gap-1 font-semibold text-[#006a62]">
                                            <Clock className="h-3 w-3" />
                                            {daysRemaining !== null ? `${daysRemaining} hari lagi` : 'Belum ditentukan'}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="rounded-xl border border-neutral-100 bg-neutral-50 p-3 text-[11px] leading-relaxed text-[#71717A]">
                                💡 <strong>Tips JobMate:</strong> Menentukan anggaran realistis dan tenggat waktu yang cukup dapat meningkatkan
                                kualitas proposal dari talenta terverifikasi hingga 40%.
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </JobMateProyekShell>
    );
}
