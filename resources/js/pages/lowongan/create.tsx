import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, useForm } from '@inertiajs/react';
import {
    Briefcase,
    Calendar,
    CheckCircle2,
    DollarSign,
    GraduationCap,
    HelpCircle,
    Info,
    Layers,
    Save,
    Send,
    ShieldCheck,
    Sparkles,
} from 'lucide-react';
import React from 'react';

interface KategoriItem {
    id: number;
    nama: string;
    aktif: boolean;
}

interface CreateProps {
    kategori: KategoriItem[];
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
    {
        title: 'Lowongan',
        href: '#',
    },
    {
        title: 'Buat Lowongan',
        href: '/lowongan/buat',
    },
];

export default function CreateLowongan({ kategori }: CreateProps) {
    const today = new Date().toISOString().split('T')[0];

    const { data, setData, post, processing, errors, transform } = useForm({
        mode: 'Freelance',
        kategori_id: kategori.length > 0 ? String(kategori[0].id) : '',
        judul: '',
        deskripsi: '',
        anggaran_min: '',
        anggaran_maks: '',
        tenggat: '',
        action: 'publish',
    });

    const formatRupiah = (val: string | number) => {
        if (!val || isNaN(Number(val))) return 'Rp 0';
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            maximumFractionDigits: 0,
        }).format(Number(val));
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
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Buat Lowongan & Draf" />

            <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-4 md:p-8">
                {/* Header Section */}
                <div className="flex flex-col gap-2 border-b pb-5">
                    <div className="flex flex-wrap items-center gap-2">
                        <h1 className="text-2xl font-extrabold tracking-tight md:text-3xl">
                            Buat Lowongan Baru
                        </h1>
                        <span className="rounded-full bg-emerald-100 px-3 py-0.5 text-xs font-semibold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                            PBI-M3-01 / UC-11
                        </span>
                        <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
                            Khusus Klien
                        </span>
                    </div>
                    <p className="text-sm text-muted-foreground md:text-base">
                        Publikasikan peluang proyek freelance atau lowongan karier untuk talenta mahasiswa dan fresh graduate terverifikasi.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                    {/* Main Form Column (8 cols) */}
                    <form className="flex flex-col gap-6 lg:col-span-8">
                        {/* 1. Mode Selection Card */}
                        <Card>
                            <CardHeader className="pb-3">
                                <CardTitle className="flex items-center gap-2 text-base font-bold">
                                    <Layers className="h-4 w-4 text-primary" />
                                    Mode Lowongan
                                </CardTitle>
                                <CardDescription>
                                    Pilih jenis skema kerja yang ditawarkan kepada pelamar.
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                    <button
                                        type="button"
                                        onClick={() => setData('mode', 'Freelance')}
                                        className={`flex flex-col items-start rounded-xl border p-4 text-left transition-all ${
                                            data.mode === 'Freelance'
                                                ? 'border-primary bg-primary/5 ring-2 ring-primary/20'
                                                : 'border-border hover:bg-muted/50'
                                        }`}
                                    >
                                        <div className="flex w-full items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <Briefcase className="h-5 w-5 text-primary" />
                                                <span className="font-semibold text-foreground">Mode Freelance</span>
                                            </div>
                                            {data.mode === 'Freelance' && (
                                                <CheckCircle2 className="h-4 w-4 text-primary" />
                                            )}
                                        </div>
                                        <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
                                            Proyek berbasis hasil kerja, tenggat fleksibel, serta terlindungi simulasi escrow dan milestone.
                                        </p>
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => setData('mode', 'Karier')}
                                        className={`flex flex-col items-start rounded-xl border p-4 text-left transition-all ${
                                            data.mode === 'Karier'
                                                ? 'border-primary bg-primary/5 ring-2 ring-primary/20'
                                                : 'border-border hover:bg-muted/50'
                                        }`}
                                    >
                                        <div className="flex w-full items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <GraduationCap className="h-5 w-5 text-primary" />
                                                <span className="font-semibold text-foreground">Mode Karier</span>
                                            </div>
                                            {data.mode === 'Karier' && (
                                                <CheckCircle2 className="h-4 w-4 text-primary" />
                                            )}
                                        </div>
                                        <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
                                            Peluang magang, part-time, atau fresh graduate dengan komitmen jam kerja tetap.
                                        </p>
                                    </button>
                                </div>
                                <InputError message={errors.mode} className="mt-2" />
                            </CardContent>
                        </Card>

                        {/* 2. Informasi Utama Lowongan */}
                        <Card>
                            <CardHeader className="pb-3">
                                <CardTitle className="text-base font-bold">
                                    Informasi & Detail Pekerjaan
                                </CardTitle>
                                <CardDescription>
                                    Berikan deskripsi yang jelas agar menarik kandidat yang paling tepat.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {/* Kategori Keahlian */}
                                <div className="space-y-1.5">
                                    <Label htmlFor="kategori_id">
                                        Kategori Keahlian <span className="text-red-500">*</span>
                                    </Label>
                                    <select
                                        id="kategori_id"
                                        value={data.kategori_id}
                                        onChange={(e) => setData('kategori_id', e.target.value)}
                                        className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                                    >
                                        <option value="" disabled>-- Pilih Kategori Keahlian --</option>
                                        {kategori.map((kat) => (
                                            <option key={kat.id} value={kat.id}>
                                                {kat.nama}
                                            </option>
                                        ))}
                                    </select>
                                    <InputError message={errors.kategori_id} />
                                </div>

                                {/* Judul Lowongan */}
                                <div className="space-y-1.5">
                                    <Label htmlFor="judul">
                                        Judul Lowongan <span className="text-red-500">*</span>
                                    </Label>
                                    <Input
                                        id="judul"
                                        type="text"
                                        value={data.judul}
                                        onChange={(e) => setData('judul', e.target.value)}
                                        placeholder="Contoh: Redesain UI/UX Aplikasi Kasir Toko Kelontong UMKM"
                                    />
                                    <InputError message={errors.judul} />
                                </div>

                                {/* Deskripsi */}
                                <div className="space-y-1.5">
                                    <Label htmlFor="deskripsi">
                                        Deskripsi Lengkap & Kebutuhan <span className="text-red-500">*</span>
                                    </Label>
                                    <textarea
                                        id="deskripsi"
                                        rows={6}
                                        value={data.deskripsi}
                                        onChange={(e) => setData('deskripsi', e.target.value)}
                                        placeholder="Jelaskan ruang lingkup proyek, target deliverables, teknologi yang dibutuhkan, dan ekspektasi komunikasi..."
                                        className="w-full rounded-md border border-input bg-background p-3 text-sm shadow-xs focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                                    />
                                    <InputError message={errors.deskripsi} />
                                </div>
                            </CardContent>
                        </Card>

                        {/* 3. Anggaran & Tenggat Waktu */}
                        <Card>
                            <CardHeader className="pb-3">
                                <CardTitle className="flex items-center gap-2 text-base font-bold">
                                    <DollarSign className="h-4 w-4 text-primary" />
                                    Anggaran & Tenggat Lamaran
                                </CardTitle>
                                <CardDescription>
                                    Tentukan rentang bayaran realistis dan batas akhir pendaftaran.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    {/* Anggaran Min */}
                                    <div className="space-y-1.5">
                                        <Label htmlFor="anggaran_min">
                                            Anggaran Minimum (Rp) <span className="text-red-500">*</span>
                                        </Label>
                                        <Input
                                            id="anggaran_min"
                                            type="number"
                                            min="0"
                                            step="50000"
                                            value={data.anggaran_min}
                                            onChange={(e) => setData('anggaran_min', e.target.value)}
                                            placeholder="500000"
                                        />
                                        <span className="text-xs text-muted-foreground block">
                                            Pratinjau: {formatRupiah(data.anggaran_min)}
                                        </span>
                                        <InputError message={errors.anggaran_min} />
                                    </div>

                                    {/* Anggaran Maks */}
                                    <div className="space-y-1.5">
                                        <Label htmlFor="anggaran_maks">
                                            Anggaran Maksimum (Rp) <span className="text-red-500">*</span>
                                        </Label>
                                        <Input
                                            id="anggaran_maks"
                                            type="number"
                                            min="0"
                                            step="50000"
                                            value={data.anggaran_maks}
                                            onChange={(e) => setData('anggaran_maks', e.target.value)}
                                            placeholder="1500000"
                                        />
                                        <span className="text-xs text-muted-foreground block">
                                            Pratinjau: {formatRupiah(data.anggaran_maks)}
                                        </span>
                                        <InputError message={errors.anggaran_maks} />
                                    </div>
                                </div>

                                {/* Tenggat Waktu */}
                                <div className="space-y-1.5 pt-2">
                                    <Label htmlFor="tenggat" className="flex items-center gap-1.5">
                                        <Calendar className="h-4 w-4 text-primary" />
                                        Tenggat Waktu Lamaran <span className="text-red-500">*</span>
                                    </Label>
                                    <Input
                                        id="tenggat"
                                        type="date"
                                        min={today}
                                        value={data.tenggat}
                                        onChange={(e) => setData('tenggat', e.target.value)}
                                        className="sm:w-64"
                                    />
                                    <p className="text-xs text-muted-foreground">
                                        Lowongan otomatis ditutup setelah tanggal tenggat waktu berakhir.
                                    </p>
                                    <InputError message={errors.tenggat} />
                                </div>
                            </CardContent>
                        </Card>

                        {/* Submit Action Buttons */}
                        <div className="flex flex-col-reverse items-center justify-end gap-3 sm:flex-row pt-2 pb-6">
                            <Button
                                type="button"
                                variant="outline"
                                disabled={processing}
                                onClick={handleSubmit('draf')}
                                className="w-full sm:w-auto flex items-center gap-2"
                            >
                                <Save className="h-4 w-4" />
                                <span>Simpan sebagai Draf</span>
                            </Button>

                            <Button
                                type="button"
                                disabled={processing}
                                onClick={handleSubmit('publish')}
                                className="w-full sm:w-auto flex items-center gap-2 bg-teal-700 hover:bg-teal-800 text-white"
                            >
                                <Send className="h-4 w-4" />
                                <span>Terbitkan Lowongan</span>
                            </Button>
                        </div>
                    </form>

                    {/* Sidebar Information / Guidance Column (4 cols) */}
                    <div className="flex flex-col gap-5 lg:col-span-4">
                        {/* Escrow Guarantee Card */}
                        <Card className="border-teal-200/80 bg-teal-50/50 dark:border-teal-900/40 dark:bg-teal-950/20">
                            <CardHeader className="pb-2">
                                <CardTitle className="flex items-center gap-2 text-sm font-bold text-teal-900 dark:text-teal-200">
                                    <ShieldCheck className="h-5 w-5 text-teal-700 dark:text-teal-400" />
                                    Simulasi Escrow JobMate
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="text-xs text-teal-800/90 dark:text-teal-300/90 space-y-2">
                                <p>
                                    Lowongan Anda dilindungi rekening bersama virtual (Escrow). Dana hanya akan dilepas setelah Anda menyetujui hasil kerja milestonenya.
                                </p>
                                <div className="rounded-md bg-white/70 p-2 text-[11px] font-medium text-teal-900 shadow-xs dark:bg-black/30 dark:text-teal-200">
                                    ✓ Bebas risiko penipuan proyek
                                    <br />
                                    ✓ Freelancer terseleksi & terverifikasi
                                </div>
                            </CardContent>
                        </Card>

                        {/* Aturan Perubahan Detail */}
                        <Card>
                            <CardHeader className="pb-2">
                                <CardTitle className="flex items-center gap-1.5 text-sm font-bold">
                                    <Info className="h-4 w-4 text-primary" />
                                    Ketentuan Penting
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3 text-xs text-muted-foreground">
                                <div className="flex items-start gap-2">
                                    <span className="font-bold text-foreground">1.</span>
                                    <span>
                                        <strong>Simpan Draf:</strong> Lowongan tidak akan tampil ke publik dan dapat Anda buka kembali untuk diedit atau dihapus kapan saja.
                                    </span>
                                </div>
                                <div className="flex items-start gap-2">
                                    <span className="font-bold text-foreground">2.</span>
                                    <span>
                                        <strong>Terbit:</strong> Lowongan langsung aktif dan tampil di halaman pencarian publik (UC-13).
                                    </span>
                                </div>
                                <div className="flex items-start gap-2">
                                    <span className="font-bold text-foreground">3.</span>
                                    <span>
                                        Detail lowongan <em>hanya dapat diubah sebelum ada pelamar pertama</em> yang masuk.
                                    </span>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Tips Sukses Rekrutmen */}
                        <Card className="bg-muted/40">
                            <CardHeader className="pb-2">
                                <CardTitle className="flex items-center gap-1.5 text-sm font-bold">
                                    <Sparkles className="h-4 w-4 text-amber-500" />
                                    Tips Sukses Lowongan
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2 text-xs text-muted-foreground">
                                <p>
                                    • Cantumkan estimasi waktu pengerjaan yang wajar.
                                </p>
                                <p>
                                    • Sebutkan software atau tools utama yang dibutuhkan (misal: Figma, Tailwind CSS).
                                </p>
                                <p>
                                    • Anggaran yang transparan menarik 3x lebih banyak proposal berkualitas tinggi.
                                </p>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}

