import InputError from '@/components/input-error';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, router, useForm } from '@inertiajs/react';
import {
    AlertTriangle,
    BadgeCheck,
    CheckCircle2,
    Clock3,
    FileText,
    GraduationCap,
    ShieldCheck,
    XCircle,
} from 'lucide-react';
import { FormEventHandler, useState } from 'react';

type DokumenPersyaratan = {
    id: number;
    nama: string;
    tipe: 'wajib' | 'kelompok' | 'opsional';
    kelompok_alternatif: string | null;
};

type Persyaratan = {
    akademik: DokumenPersyaratan[];
    profesional: DokumenPersyaratan[];
};

type DokumenTerlampir = {
    id: number;
    jenis: string;
    nama_berkas: string;
};

type Pengajuan = {
    id: number;
    jalur: string;
    jalur_label: string;
    status: string;
    alasan_penolakan: string | null;
    diajukan_pada: string | null;
    waktu_tinjau: string | null;
    dokumen: DokumenTerlampir[];
};

type Props = {
    status_verifikasi: string;
    bisa_mengajukan: boolean;
    pengajuan: Pengajuan | null;
    persyaratan: Persyaratan;
};

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Verifikasi Akun', href: '/verifikasi' }];

const LABEL_STATUS: Record<string, string> = {
    Pending: 'Menunggu Peninjauan',
    Approved: 'Disetujui',
    Rejected: 'Ditolak',
    Dibatalkan: 'Dibatalkan',
};

const WARNA_STATUS: Record<string, string> = {
    Pending: 'bg-amber-100 text-amber-800 border-amber-200',
    Approved: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    Rejected: 'bg-red-100 text-red-800 border-red-200',
    Dibatalkan: 'bg-gray-100 text-gray-600 border-gray-200',
};

const LABEL_TIPE: Record<DokumenPersyaratan['tipe'], string> = {
    wajib: 'Wajib',
    kelompok: 'Pilih salah satu',
    opsional: 'Opsional',
};

function formatTanggal(iso: string | null): string {
    if (!iso) return '-';
    return new Date(iso).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });
}

export default function VerifikasiIndex({ status_verifikasi, bisa_mengajukan, pengajuan, persyaratan }: Props) {
    const [jalur, setJalur] = useState<'akademik' | 'profesional'>('akademik');
    const [konfirmasiBatal, setKonfirmasiBatal] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm<{
        jalur: string;
        dokumen: Record<string, File | null>;
    }>({
        jalur: 'akademik',
        dokumen: {},
    });

    const dokumenJalur = persyaratan[jalur] ?? [];

    const pilihJalur = (nilai: 'akademik' | 'profesional') => {
        setJalur(nilai);
        setData('jalur', nilai);
        reset('dokumen');
    };

    const pilihBerkas = (jenisId: number, file: File | null) => {
        setData('dokumen', { ...data.dokumen, [jenisId]: file });
    };

    const submit: FormEventHandler = (event) => {
        event.preventDefault();
        post(route('verifikasi.store'), {
            forceFormData: true,
            preserveScroll: true,
        });
    };

    const batalkan = () => {
        router.post(
            route('verifikasi.batal'),
            {},
            {
                preserveScroll: true,
                onFinish: () => setKonfirmasiBatal(false),
            },
        );
    };

    const sudahTerverifikasi = ['Approved', 'Verified', 'Terverifikasi'].includes(status_verifikasi);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Verifikasi Akun" />

            <div className="bg-jm-surface text-jm-ink flex flex-col gap-6 p-4 md:p-6">
                <header className="flex flex-col gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                        <ShieldCheck className="text-jm-accent size-6" aria-hidden="true" />
                        <h1 className="text-2xl font-bold tracking-tight">Verifikasi Akun</h1>
                        <span className="bg-jm-solid rounded-lg px-2 py-0.5 text-xs font-semibold text-white">UC-08</span>
                    </div>
                    <p className="text-jm-ink-soft max-w-3xl text-sm">
                        Ajukan verifikasi dokumen melalui jalur akademik atau profesional mandiri. Dokumen disimpan secara
                        privat dan ditinjau oleh Admin.
                    </p>
                </header>

                {/* Ringkasan status profil */}
                <section className="border-jm-line bg-jm-panel flex items-center gap-4 rounded-2xl border p-4">
                    <span className="bg-jm-panel-muted flex size-12 shrink-0 items-center justify-center rounded-xl">
                        <BadgeCheck className="text-jm-accent size-6" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                        <p className="text-jm-ink-soft text-xs font-semibold uppercase tracking-wide">Status Verifikasi Profil</p>
                        <p className="text-lg font-bold">{status_verifikasi}</p>
                    </div>
                </section>

                {/* Detail pengajuan terakhir */}
                {pengajuan && (
                    <section className="border-jm-line bg-jm-panel overflow-hidden rounded-2xl border">
                        <div className="border-jm-line flex flex-wrap items-center justify-between gap-3 border-b p-4">
                            <div>
                                <h2 className="text-base font-bold">Pengajuan #{pengajuan.id}</h2>
                                <p className="text-jm-ink-soft text-xs">
                                    {pengajuan.jalur_label} · Diajukan {formatTanggal(pengajuan.diajukan_pada)}
                                </p>
                            </div>
                            <span
                                className={`rounded-full border px-3 py-1 text-xs font-semibold ${WARNA_STATUS[pengajuan.status] ?? WARNA_STATUS.Dibatalkan}`}
                            >
                                {LABEL_STATUS[pengajuan.status] ?? pengajuan.status}
                            </span>
                        </div>

                        {pengajuan.status === 'Rejected' && pengajuan.alasan_penolakan && (
                            <div className="mx-4 mt-4 flex gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
                                <AlertTriangle className="mt-0.5 size-5 shrink-0 text-red-600" aria-hidden="true" />
                                <div>
                                    <p className="text-sm font-bold text-red-800">Alasan Penolakan</p>
                                    <p className="mt-1 text-sm text-red-700">{pengajuan.alasan_penolakan}</p>
                                </div>
                            </div>
                        )}

                        {pengajuan.status === 'Pending' && (
                            <div className="mx-4 mt-4 flex gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
                                <Clock3 className="mt-0.5 size-5 shrink-0 text-amber-600" aria-hidden="true" />
                                <p className="text-sm text-amber-800">
                                    Pengajuan Anda sedang ditinjau Admin. Anda dapat membatalkan selama status masih
                                    menunggu peninjauan.
                                </p>
                            </div>
                        )}

                        <ul className="divide-jm-line divide-y p-2">
                            {pengajuan.dokumen.map((dokumen) => (
                                <li key={dokumen.id} className="flex items-center gap-3 px-2 py-3">
                                    <FileText className="text-jm-ink-soft size-5 shrink-0" aria-hidden="true" />
                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-semibold">{dokumen.jenis}</p>
                                        <p className="text-jm-ink-soft truncate text-xs">{dokumen.nama_berkas}</p>
                                    </div>
                                </li>
                            ))}
                        </ul>

                        {pengajuan.status === 'Pending' && (
                            <div className="border-jm-line border-t p-4">
                                <button
                                    type="button"
                                    onClick={() => setKonfirmasiBatal(true)}
                                    className="rounded-xl border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-700 transition-colors hover:bg-red-50"
                                >
                                    Batalkan Pengajuan
                                </button>
                            </div>
                        )}
                    </section>
                )}

                {/* Form pengajuan baru */}
                {bisa_mengajukan ? (
                    <section className="border-jm-line bg-jm-panel rounded-2xl border">
                        <div className="border-jm-line border-b p-4">
                            <h2 className="text-base font-bold">Ajukan Verifikasi Baru</h2>
                            <p className="text-jm-ink-soft mt-1 text-xs">
                                Pilih jalur verifikasi, lalu unggah dokumen persyaratan (PDF/JPG/PNG, maks. 5 MB per berkas).
                            </p>
                        </div>

                        <form onSubmit={submit} className="flex flex-col gap-5 p-4">
                            <div className="grid gap-3 sm:grid-cols-2">
                                <button
                                    type="button"
                                    onClick={() => pilihJalur('akademik')}
                                    className={`flex items-start gap-3 rounded-xl border p-4 text-left transition-colors ${
                                        jalur === 'akademik'
                                            ? 'border-jm-accent bg-jm-panel-muted'
                                            : 'border-jm-line hover:border-jm-ink-soft'
                                    }`}
                                >
                                    <GraduationCap className="text-jm-accent mt-0.5 size-5 shrink-0" aria-hidden="true" />
                                    <span>
                                        <span className="block text-sm font-bold">Jalur Akademik</span>
                                        <span className="text-jm-ink-soft mt-1 block text-xs">
                                            KTM, SKL, atau ijazah — minimal satu dokumen dari kelompok identitas akademik.
                                        </span>
                                    </span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => pilihJalur('profesional')}
                                    className={`flex items-start gap-3 rounded-xl border p-4 text-left transition-colors ${
                                        jalur === 'profesional'
                                            ? 'border-jm-accent bg-jm-panel-muted'
                                            : 'border-jm-line hover:border-jm-ink-soft'
                                    }`}
                                >
                                    <BadgeCheck className="text-jm-accent mt-0.5 size-5 shrink-0" aria-hidden="true" />
                                    <span>
                                        <span className="block text-sm font-bold">Jalur Profesional Mandiri</span>
                                        <span className="text-jm-ink-soft mt-1 block text-xs">
                                            Sertifikat bootcamp atau portofolio awal — minimal satu dokumen bukti.
                                        </span>
                                    </span>
                                </button>
                            </div>
                            <InputError message={errors.jalur} />

                            <div className="flex flex-col gap-3">
                                {dokumenJalur.map((jenis) => (
                                    <label
                                        key={jenis.id}
                                        className="border-jm-line flex flex-col gap-2 rounded-xl border p-4"
                                    >
                                        <span className="flex flex-wrap items-center gap-2">
                                            <span className="text-sm font-semibold">{jenis.nama}</span>
                                            <span
                                                className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                                                    jenis.tipe === 'wajib'
                                                        ? 'bg-jm-solid text-white'
                                                        : jenis.tipe === 'kelompok'
                                                          ? 'bg-jm-mint text-jm-mint-ink'
                                                          : 'bg-jm-panel-muted text-jm-ink-soft'
                                                }`}
                                            >
                                                {LABEL_TIPE[jenis.tipe]}
                                            </span>
                                        </span>
                                        {jenis.tipe === 'kelompok' && (
                                            <span className="text-jm-ink-soft text-xs">
                                                Kelompok {jenis.kelompok_alternatif?.replace(/_/g, ' ')} — cukup unggah salah satu.
                                            </span>
                                        )}
                                        <input
                                            type="file"
                                            accept=".pdf,.jpg,.jpeg,.png"
                                            onChange={(event) => pilihBerkas(jenis.id, event.target.files?.[0] ?? null)}
                                            className="text-jm-ink-soft text-xs file:mr-3 file:rounded-lg file:border-0 file:bg-jm-solid file:px-3 file:py-2 file:text-xs file:font-semibold file:text-white"
                                        />
                                        <InputError message={errors[`dokumen.${jenis.id}`]} />
                                    </label>
                                ))}
                                <InputError message={errors.dokumen} />
                            </div>

                            <div className="flex justify-end">
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="bg-jm-solid hover:bg-jm-accent inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white transition-colors disabled:opacity-50"
                                >
                                    <CheckCircle2 className="size-4" aria-hidden="true" />
                                    {processing ? 'Mengirim...' : 'Kirim Pengajuan'}
                                </button>
                            </div>
                        </form>
                    </section>
                ) : (
                    !pengajuan && (
                        <section className="border-jm-line bg-jm-panel flex items-center gap-4 rounded-2xl border p-4">
                            <XCircle className="size-6 shrink-0 text-jm-ink-soft" aria-hidden="true" />
                            <p className="text-jm-ink-soft text-sm">
                                {sudahTerverifikasi
                                    ? 'Akun Anda sudah terverifikasi. Tidak perlu mengajukan ulang.'
                                    : 'Anda tidak dapat mengajukan verifikasi saat ini.'}
                            </p>
                        </section>
                    )
                )}
            </div>

            {/* Dialog konfirmasi pembatalan pengajuan */}
            <Dialog open={konfirmasiBatal} onOpenChange={(open) => !open && setKonfirmasiBatal(false)}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Batalkan Pengajuan Verifikasi?</DialogTitle>
                        <DialogDescription>
                            Pengajuan #{pengajuan?.id} akan dibatalkan dan Anda dapat mengajukan ulang dengan dokumen
                            yang diperbaiki. Berkas yang sudah diunggah tetap tersimpan.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-2">
                        <button
                            type="button"
                            onClick={() => setKonfirmasiBatal(false)}
                            className="rounded-xl border border-jm-line px-4 py-2 text-sm font-semibold text-jm-ink-soft hover:bg-jm-panel-muted"
                        >
                            Kembali
                        </button>
                        <button
                            type="button"
                            onClick={batalkan}
                            className="rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
                        >
                            Ya, Batalkan
                        </button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
