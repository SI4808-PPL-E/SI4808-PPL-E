import InputError from '@/components/input-error';
import JobMateProyekShell from '@/components/proyek/jobmate-proyek-shell';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Head, router, useForm } from '@inertiajs/react';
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

const LABEL_STATUS: Record<string, string> = {
    Pending: 'Menunggu Peninjauan',
    Approved: 'Disetujui',
    Rejected: 'Ditolak',
    Dibatalkan: 'Dibatalkan',
};

const WARNA_STATUS: Record<string, string> = {
    Pending: 'border-amber-200 bg-amber-50 text-amber-800',
    Approved: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    Rejected: 'border-rose-200 bg-rose-50 text-rose-800',
    Dibatalkan: 'border-[var(--fp-line)] bg-[var(--fp-panel)] text-[var(--fp-muted)]',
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

    const {
        data,
        setData,
        post,
        processing,
        errors: fieldErrors,
        reset,
    } = useForm<{
        jalur: string;
        dokumen: Record<string, File | null>;
    }>({
        jalur: 'akademik',
        dokumen: {},
    });
    const errors: typeof fieldErrors & Partial<Record<`dokumen.${number}`, string>> = fieldErrors;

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
        <JobMateProyekShell activeNav="akun">
            <Head title="Verifikasi Identitas - JobMate" />

            <div className="freelancer-arctic-content jm-home jm-page flex-1">
                <div className="flex flex-col gap-7">
                    {/* Header + Status Pill */}
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight text-[var(--fp-text)] sm:text-[28px]">Verifikasi Identitas</h1>
                            <p className="mt-1 max-w-2xl text-sm text-[var(--fp-muted)]">
                                Ajukan verifikasi dokumen melalui jalur akademik atau profesional mandiri. Berkas Anda disimpan secara privat dan
                                ditinjau oleh Admin.
                            </p>
                        </div>

                        <div className="inline-flex items-center gap-2 self-start rounded-full border border-[var(--fp-line)] bg-[var(--fp-base)] px-4 py-2 text-xs sm:self-auto">
                            <span
                                className={`material-symbols-outlined text-[18px] ${sudahTerverifikasi ? 'text-emerald-600' : 'text-[var(--fp-link)]'}`}
                                style={{ fontVariationSettings: "'FILL' 1" }}
                                aria-hidden="true"
                            >
                                verified
                            </span>
                            <span className="text-[var(--fp-muted)]">Status:</span>
                            <span className="font-bold text-[var(--fp-text)]">{status_verifikasi}</span>
                        </div>
                    </div>

                    {/* Detail pengajuan terakhir */}
                    {pengajuan && (
                        <section className="overflow-hidden rounded-2xl border border-[var(--fp-line)] bg-[var(--fp-panel)]">
                            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--fp-line)] px-6 py-4">
                                <div>
                                    <h2 className="text-base font-bold text-[var(--fp-text)]">Pengajuan #{pengajuan.id}</h2>
                                    <p className="mt-0.5 text-xs text-[var(--fp-muted)]">
                                        {pengajuan.jalur_label} · Diajukan {formatTanggal(pengajuan.diajukan_pada)}
                                    </p>
                                </div>
                                <span
                                    className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                                        WARNA_STATUS[pengajuan.status] ?? WARNA_STATUS.Dibatalkan
                                    }`}
                                >
                                    {LABEL_STATUS[pengajuan.status] ?? pengajuan.status}
                                </span>
                            </div>

                            {pengajuan.status === 'Rejected' && pengajuan.alasan_penolakan && (
                                <div className="mx-6 mt-5 flex gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4">
                                    <span className="material-symbols-outlined mt-0.5 text-[20px] text-rose-600" aria-hidden="true">
                                        warning
                                    </span>
                                    <div>
                                        <p className="text-sm font-bold text-rose-900">Alasan Penolakan</p>
                                        <p className="mt-1 text-sm text-rose-800">{pengajuan.alasan_penolakan}</p>
                                    </div>
                                </div>
                            )}

                            {pengajuan.status === 'Pending' && (
                                <div className="mx-6 mt-5 flex gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
                                    <span className="material-symbols-outlined mt-0.5 text-[20px] text-amber-600" aria-hidden="true">
                                        schedule
                                    </span>
                                    <p className="text-sm text-amber-900">
                                        Pengajuan Anda sedang ditinjau Admin. Anda dapat membatalkan selama status masih menunggu peninjauan.
                                    </p>
                                </div>
                            )}

                            <ul className="divide-y divide-[var(--fp-base)] px-6 py-2">
                                {pengajuan.dokumen.map((dokumen) => (
                                    <li key={dokumen.id} className="flex items-center gap-3 py-3.5">
                                        <span
                                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--fp-tint)] text-[var(--fp-link)]"
                                            aria-hidden="true"
                                        >
                                            <span className="material-symbols-outlined text-[18px]">description</span>
                                        </span>
                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-semibold text-[var(--fp-text)]">{dokumen.jenis}</p>
                                            <p className="truncate text-xs text-[var(--fp-muted)]">{dokumen.nama_berkas}</p>
                                        </div>
                                    </li>
                                ))}
                            </ul>

                            {pengajuan.status === 'Pending' && (
                                <div className="border-t border-[var(--fp-line)] px-6 py-4">
                                    <button
                                        type="button"
                                        onClick={() => setKonfirmasiBatal(true)}
                                        className="cursor-pointer rounded-full border border-rose-200 bg-[var(--fp-panel)] px-4 py-2 text-sm font-semibold text-rose-700 transition-colors hover:bg-rose-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600"
                                    >
                                        Batalkan Pengajuan
                                    </button>
                                </div>
                            )}
                        </section>
                    )}

                    {/* Form pengajuan baru */}
                    {bisa_mengajukan ? (
                        <section className="rounded-2xl border border-[var(--fp-line)] bg-[var(--fp-panel)]">
                            <div className="border-b border-[var(--fp-line)] px-6 py-5">
                                <h2 className="text-base font-bold text-[var(--fp-text)]">Ajukan Verifikasi Baru</h2>
                                <p className="mt-1 text-sm text-[var(--fp-muted)]">
                                    Pilih jalur verifikasi, lalu unggah dokumen persyaratan (PDF, JPG, atau PNG, maksimal 5 MB per berkas).
                                </p>
                            </div>

                            <form onSubmit={submit} className="flex flex-col gap-6 p-6">
                                <div className="grid gap-3 sm:grid-cols-2">
                                    <button
                                        type="button"
                                        onClick={() => pilihJalur('akademik')}
                                        className={`flex cursor-pointer items-start gap-3.5 rounded-2xl border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--fp-focus)] ${
                                            jalur === 'akademik'
                                                ? 'border-[var(--fp-outline)] bg-[var(--fp-tint)]'
                                                : 'border-[var(--fp-line)] bg-[var(--fp-panel)] hover:border-[var(--fp-line)] hover:bg-[var(--fp-base)]'
                                        }`}
                                    >
                                        <span
                                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                                                jalur === 'akademik'
                                                    ? 'bg-[var(--fp-brand)] text-white'
                                                    : 'bg-[var(--fp-panel)] text-[var(--fp-muted)]'
                                            }`}
                                            aria-hidden="true"
                                        >
                                            <span className="material-symbols-outlined text-[20px]">school</span>
                                        </span>
                                        <span>
                                            <span className="block text-sm font-bold text-[var(--fp-text)]">Jalur Akademik</span>
                                            <span className="mt-1 block text-xs leading-relaxed text-[var(--fp-muted)]">
                                                KTM, SKL, atau ijazah. Unggah minimal satu dokumen dari kelompok identitas akademik.
                                            </span>
                                        </span>
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => pilihJalur('profesional')}
                                        className={`flex cursor-pointer items-start gap-3.5 rounded-2xl border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--fp-focus)] ${
                                            jalur === 'profesional'
                                                ? 'border-[var(--fp-outline)] bg-[var(--fp-tint)]'
                                                : 'border-[var(--fp-line)] bg-[var(--fp-panel)] hover:border-[var(--fp-line)] hover:bg-[var(--fp-base)]'
                                        }`}
                                    >
                                        <span
                                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                                                jalur === 'profesional'
                                                    ? 'bg-[var(--fp-brand)] text-white'
                                                    : 'bg-[var(--fp-panel)] text-[var(--fp-muted)]'
                                            }`}
                                            aria-hidden="true"
                                        >
                                            <span className="material-symbols-outlined text-[20px]">workspace_premium</span>
                                        </span>
                                        <span>
                                            <span className="block text-sm font-bold text-[var(--fp-text)]">Jalur Profesional Mandiri</span>
                                            <span className="mt-1 block text-xs leading-relaxed text-[var(--fp-muted)]">
                                                Sertifikat pelatihan atau portofolio awal. Unggah minimal satu dokumen bukti.
                                            </span>
                                        </span>
                                    </button>
                                </div>
                                <InputError message={errors.jalur} />

                                <div className="flex flex-col gap-3">
                                    {dokumenJalur.map((jenis) => (
                                        <label
                                            key={jenis.id}
                                            className="flex flex-col gap-2.5 rounded-xl border border-[var(--fp-line)] bg-[var(--fp-base)]/60 p-4 transition-colors hover:border-[var(--fp-line)]"
                                        >
                                            <span className="flex flex-wrap items-center gap-2">
                                                <span className="text-sm font-semibold text-[var(--fp-text)]">{jenis.nama}</span>
                                                <span
                                                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold tracking-wide uppercase ${
                                                        jenis.tipe === 'wajib'
                                                            ? 'bg-[var(--fp-brand)] text-white'
                                                            : jenis.tipe === 'kelompok'
                                                              ? 'bg-[var(--fp-tint)] text-[var(--fp-link)]'
                                                              : 'bg-[var(--fp-base)] text-[var(--fp-muted)]'
                                                    }`}
                                                >
                                                    {LABEL_TIPE[jenis.tipe]}
                                                </span>
                                            </span>
                                            {jenis.tipe === 'kelompok' && (
                                                <span className="text-xs text-[var(--fp-muted)]">
                                                    Kelompok {jenis.kelompok_alternatif?.replace(/_/g, ' ')}. Cukup unggah salah satu dokumen.
                                                </span>
                                            )}
                                            <input
                                                type="file"
                                                accept=".pdf,.jpg,.jpeg,.png"
                                                onChange={(event) => pilihBerkas(jenis.id, event.target.files?.[0] ?? null)}
                                                className="text-xs text-[var(--fp-muted)] file:mr-3 file:cursor-pointer file:rounded-full file:border-0 file:bg-[var(--fp-brand)] file:px-4 file:py-2 file:text-xs file:font-semibold file:text-white file:transition-colors hover:file:bg-[var(--fp-brand-hover)]"
                                            />
                                            <InputError message={errors[`dokumen.${jenis.id}`]} />
                                        </label>
                                    ))}
                                    <InputError message={errors.dokumen} />
                                </div>

                                <div className="flex justify-end pt-1">
                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[var(--fp-brand)] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--fp-brand-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--fp-focus)] disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                                            check_circle
                                        </span>
                                        {processing ? 'Mengirim...' : 'Kirim Pengajuan'}
                                    </button>
                                </div>
                            </form>
                        </section>
                    ) : (
                        !pengajuan && (
                            <section className="flex items-center gap-4 rounded-2xl border border-[var(--fp-line)] bg-[var(--fp-base)] p-5">
                                <span
                                    className={`material-symbols-outlined text-[24px] ${sudahTerverifikasi ? 'text-emerald-600' : 'text-[var(--fp-muted)]'}`}
                                    aria-hidden="true"
                                >
                                    {sudahTerverifikasi ? 'verified' : 'info'}
                                </span>
                                <p className="text-sm text-[var(--fp-muted)]">
                                    {sudahTerverifikasi
                                        ? 'Akun Anda sudah terverifikasi. Tidak perlu mengajukan ulang.'
                                        : 'Anda tidak dapat mengajukan verifikasi saat ini.'}
                                </p>
                            </section>
                        )
                    )}
                </div>
            </div>

            {/* Dialog konfirmasi pembatalan pengajuan */}
            <Dialog open={konfirmasiBatal} onOpenChange={(open) => !open && setKonfirmasiBatal(false)}>
                <DialogContent className="freelancer-arctic-dialog border-[var(--fp-line)] bg-[var(--fp-panel)] text-[var(--fp-text)] sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="text-lg font-bold text-[var(--fp-text)]">Batalkan Pengajuan Verifikasi?</DialogTitle>
                        <DialogDescription className="text-sm text-[var(--fp-muted)]">
                            Pengajuan #{pengajuan?.id} akan dibatalkan dan Anda dapat mengajukan ulang dengan dokumen yang diperbaiki. Berkas yang
                            sudah diunggah tetap tersimpan.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-2">
                        <button
                            type="button"
                            onClick={() => setKonfirmasiBatal(false)}
                            className="cursor-pointer rounded-full border border-[var(--fp-line)] bg-[var(--fp-panel)] px-4 py-2 text-sm font-semibold text-[var(--fp-muted)] transition-colors hover:bg-[var(--fp-base)]"
                        >
                            Kembali
                        </button>
                        <button
                            type="button"
                            onClick={batalkan}
                            className="cursor-pointer rounded-full bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-rose-700"
                        >
                            Ya, Batalkan
                        </button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </JobMateProyekShell>
    );
}
