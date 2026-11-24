import InputError from '@/components/input-error';
import { formatRentangBulan, formatTanggal, formatTanggalWaktu, formatUkuran } from '@/components/modul2/format';
import { StatusPill, toneUntukStatus } from '@/components/modul2/status-pill';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type SharedData } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { ArrowLeft, Download, FileText, History } from 'lucide-react';
import { type FormEventHandler } from 'react';

type PengajuanDetail = {
    id: number;
    nomor: string;
    jalur: string;
    jalur_label: string;
    status: string;
    freelancer: string | null;
    email: string | null;
    total_bulan_pengalaman: number;
    jumlah_dokumen: number;
    diajukan_pada: string | null;
    hari_menunggu: number | null;
    waktu_tinjau: string | null;
    reviewer: string | null;
    alasan_penolakan: string | null;
};

type Freelancer = {
    nama: string | null;
    email: string | null;
    bio: string | null;
    total_bulan_pengalaman: number;
    status_verifikasi: string | null;
    tingkat: string | null;
    tingkat_id: number | null;
};

type Dokumen = {
    id: number;
    jenis: string;
    wajib: boolean;
    kelompok_alternatif: string | null;
    nama_berkas: string;
    ukuran_byte: number | null;
    ada_berkas: boolean;
    kedaluwarsa: string | null;
};

type Riwayat = {
    aksi: string;
    waktu: string | null;
    oleh: string | null;
    status: string | null;
    alasan: string | null;
};

type Tingkat = {
    id: number;
    nama: string;
    rentang_bulan_min: number;
    rentang_bulan_max: number | null;
    kuota_lamaran_harian: number;
};

type Props = {
    pengajuan: PengajuanDetail;
    freelancer: Freelancer;
    dokumen: Dokumen[];
    riwayat: Riwayat[];
    tingkat: Tingkat[];
};

const labelAksi: Record<string, string> = {
    SETUJUI_VERIFIKASI: 'Pengajuan disetujui',
    TOLAK_VERIFIKASI: 'Pengajuan ditolak',
};

const kelasTombolUtama =
    'bg-jm-solid inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#003739] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-jm-accent focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60';
const kelasTombolTolak =
    'inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-red-300 bg-red-50 px-4 py-2 text-sm font-semibold text-red-800 transition-colors hover:bg-red-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 dark:border-red-900 dark:bg-red-950 dark:text-red-200 dark:hover:bg-red-900';
const kelasSelect =
    'border-jm-line bg-jm-panel text-jm-ink focus-visible:ring-jm-accent min-h-11 w-full rounded-lg border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:outline-none';

export default function VerifikasiShow({ pengajuan, freelancer, dokumen, riwayat, tingkat }: Props) {
    const { props } = usePage<SharedData & { errors?: Record<string, string> }>();
    const errors = props.errors ?? {};

    const formSetujui = useForm({ tingkat_id: '' });
    const formTolak = useForm({ alasan: '' });
    const formTingkat = useForm({ tingkat_id: freelancer.tingkat_id ? String(freelancer.tingkat_id) : '' });

    const kirimSetujui: FormEventHandler = (event) => {
        event.preventDefault();
        formSetujui.post(`/admin/verifikasi/${pengajuan.id}/setujui`, { preserveScroll: true });
    };

    const kirimTolak: FormEventHandler = (event) => {
        event.preventDefault();
        formTolak.post(`/admin/verifikasi/${pengajuan.id}/tolak`, { preserveScroll: true });
    };

    const kirimTingkat: FormEventHandler = (event) => {
        event.preventDefault();
        formTingkat.put(`/admin/verifikasi/${pengajuan.id}/tingkat`, { preserveScroll: true });
    };

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Tinjau Verifikasi', href: '/admin/verifikasi' },
        { title: pengajuan.nomor, href: `/admin/verifikasi/${pengajuan.id}` },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Tinjau ${pengajuan.nomor}`} />

            <div className="bg-jm-surface text-jm-ink flex flex-col gap-6 p-4 md:p-6">
                <div className="flex flex-col gap-3">
                    <Link
                        href="/admin/verifikasi"
                        className="text-jm-ink-soft hover:text-jm-accent inline-flex w-fit items-center gap-1.5 text-sm font-medium"
                    >
                        <ArrowLeft className="size-4" aria-hidden="true" />
                        Kembali ke antrean
                    </Link>

                    <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-start">
                        <div className="flex flex-col gap-1.5">
                            <div className="flex flex-wrap items-center gap-2">
                                <h1 className="text-2xl font-bold tracking-tight">{pengajuan.freelancer ?? 'Profil tidak ditemukan'}</h1>
                                <StatusPill tone={toneUntukStatus(pengajuan.status)}>{pengajuan.status}</StatusPill>
                            </div>
                            <p className="text-jm-ink-soft text-sm">
                                <span className="font-mono">{pengajuan.nomor}</span> &middot; {pengajuan.jalur_label} &middot; diajukan{' '}
                                {formatTanggal(pengajuan.diajukan_pada)}
                                {pengajuan.hari_menunggu !== null ? ` (${pengajuan.hari_menunggu} hari menunggu)` : ''}
                            </p>
                            {pengajuan.waktu_tinjau !== null && (
                                <p className="text-jm-ink-soft text-sm">
                                    Ditinjau {formatTanggalWaktu(pengajuan.waktu_tinjau)}
                                    {pengajuan.reviewer ? ` oleh ${pengajuan.reviewer}` : ''}
                                </p>
                            )}
                        </div>
                    </div>
                </div>

                {pengajuan.status === 'Rejected' && pengajuan.alasan_penolakan && (
                    <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-900 dark:bg-red-950">
                        <p className="text-sm font-semibold text-red-900 dark:text-red-200">Alasan penolakan yang dilihat freelancer</p>
                        <p className="mt-1 text-sm leading-relaxed text-red-800 dark:text-red-300">{pengajuan.alasan_penolakan}</p>
                    </div>
                )}

                <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
                    <div className="flex flex-col gap-6">
                        <section aria-labelledby="ringkasan-pelamar" className="border-jm-line bg-jm-panel rounded-2xl border p-5">
                            <h2 id="ringkasan-pelamar" className="text-lg font-semibold">
                                Ringkasan pelamar
                            </h2>
                            <dl className="mt-4 grid gap-4 sm:grid-cols-2">
                                <div>
                                    <dt className="text-jm-ink-soft text-xs font-medium">Nama</dt>
                                    <dd className="text-sm font-semibold">{freelancer.nama ?? '-'}</dd>
                                </div>
                                <div>
                                    <dt className="text-jm-ink-soft text-xs font-medium">Email</dt>
                                    <dd className="truncate text-sm">{freelancer.email ?? '-'}</dd>
                                </div>
                                <div>
                                    <dt className="text-jm-ink-soft text-xs font-medium">Total pengalaman</dt>
                                    <dd className="text-sm font-semibold">{freelancer.total_bulan_pengalaman} bulan</dd>
                                </div>
                                <div>
                                    <dt className="text-jm-ink-soft text-xs font-medium">Status verifikasi</dt>
                                    <dd className="text-sm">
                                        {freelancer.status_verifikasi ?? '-'}
                                        {freelancer.tingkat ? ` · ${freelancer.tingkat}` : ''}
                                    </dd>
                                </div>
                            </dl>
                            {freelancer.bio && (
                                <p className="text-jm-ink-soft border-jm-line mt-4 border-t pt-4 text-sm leading-relaxed">{freelancer.bio}</p>
                            )}
                        </section>

                        <section aria-labelledby="daftar-dokumen" className="border-jm-line bg-jm-panel overflow-hidden rounded-2xl border">
                            <div className="border-jm-line border-b p-5">
                                <h2 id="daftar-dokumen" className="text-lg font-semibold">
                                    Dokumen yang diajukan
                                </h2>
                                <p className="text-jm-ink-soft text-sm">
                                    {dokumen.length} dokumen. Berkas disimpan di disk privat dan hanya dapat diunduh Admin.
                                </p>
                            </div>

                            {dokumen.length === 0 ? (
                                <p className="text-jm-ink-soft px-5 py-8 text-center text-sm">Pengajuan ini belum memiliki dokumen.</p>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full min-w-[640px] text-left text-sm">
                                        <thead className="bg-jm-panel-muted text-jm-ink-soft">
                                            <tr>
                                                <th scope="col" className="px-5 py-3 font-medium">
                                                    Jenis dokumen
                                                </th>
                                                <th scope="col" className="px-4 py-3 font-medium">
                                                    Kewajiban
                                                </th>
                                                <th scope="col" className="px-4 py-3 font-medium">
                                                    Berkas
                                                </th>
                                                <th scope="col" className="px-4 py-3 font-medium">
                                                    Masa berlaku
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-jm-line divide-y">
                                            {dokumen.map((item) => (
                                                <tr key={item.id}>
                                                    <td className="px-5 py-4">
                                                        <p className="font-semibold">{item.jenis}</p>
                                                        {item.kelompok_alternatif && (
                                                            <p className="text-jm-ink-soft text-xs">Kelompok {item.kelompok_alternatif}</p>
                                                        )}
                                                    </td>
                                                    <td className="px-4 py-4">
                                                        <span className="bg-jm-panel-muted text-jm-ink-soft rounded-md px-2 py-0.5 text-xs font-medium">
                                                            {item.wajib ? 'Wajib' : item.kelompok_alternatif ? 'Alternatif' : 'Opsional'}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-4">
                                                        <div className="flex items-center gap-2">
                                                            <FileText className="text-jm-accent size-4 shrink-0" aria-hidden="true" />
                                                            <div className="min-w-0">
                                                                <p className="max-w-[16rem] truncate font-medium">{item.nama_berkas}</p>
                                                                <p className="text-jm-ink-soft text-xs">{formatUkuran(item.ukuran_byte)}</p>
                                                            </div>
                                                            {item.ada_berkas ? (
                                                                <a
                                                                    href={`/admin/dokumen/${item.id}/unduh`}
                                                                    aria-label={`Unduh ${item.nama_berkas}`}
                                                                    className="text-jm-ink-soft hover:bg-jm-panel-muted hover:text-jm-accent ml-auto inline-flex size-9 shrink-0 items-center justify-center rounded-lg"
                                                                >
                                                                    <Download className="size-4" aria-hidden="true" />
                                                                </a>
                                                            ) : (
                                                                <span className="text-jm-ink-soft ml-auto text-xs">Tidak ada berkas</span>
                                                            )}
                                                        </div>
                                                    </td>
                                                    <td className="text-jm-ink-soft px-4 py-4 text-sm">{formatTanggal(item.kedaluwarsa)}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </section>

                        <section aria-labelledby="riwayat-keputusan" className="border-jm-line bg-jm-panel rounded-2xl border p-5">
                            <h2 id="riwayat-keputusan" className="flex items-center gap-2 text-lg font-semibold">
                                <History className="text-jm-accent size-5" aria-hidden="true" />
                                Riwayat keputusan
                            </h2>
                            {riwayat.length === 0 ? (
                                <p className="text-jm-ink-soft mt-3 text-sm">Belum ada keputusan yang tercatat untuk pengajuan ini.</p>
                            ) : (
                                <ol className="border-jm-line mt-4 flex flex-col gap-4 border-l pl-4">
                                    {riwayat.map((log, indeks) => (
                                        <li key={`${log.aksi}-${indeks}`} className="relative">
                                            <span className="bg-jm-accent absolute top-1.5 -left-[1.4rem] size-2.5 rounded-full" aria-hidden="true" />
                                            <p className="text-sm font-semibold">{labelAksi[log.aksi] ?? log.aksi}</p>
                                            <p className="text-jm-ink-soft text-xs">
                                                {formatTanggalWaktu(log.waktu)}
                                                {log.oleh ? ` · ${log.oleh}` : ''}
                                            </p>
                                            {log.alasan && <p className="text-jm-ink-soft mt-1 text-sm">{log.alasan}</p>}
                                        </li>
                                    ))}
                                </ol>
                            )}
                        </section>
                    </div>

                    <aside className="flex flex-col gap-4 lg:sticky lg:top-4">
                        {pengajuan.status === 'Pending' && (
                            <>
                                <form onSubmit={kirimSetujui} className="border-jm-line bg-jm-panel flex flex-col gap-3 rounded-2xl border p-5">
                                    <h2 className="text-base font-semibold">Setujui pengajuan</h2>
                                    <p className="text-jm-ink-soft text-sm">
                                        Tingkat harus sesuai total pengalaman {freelancer.total_bulan_pengalaman} bulan. Keputusan menetapkan tingkat
                                        pada profil freelancer.
                                    </p>

                                    {tingkat.length === 0 ? (
                                        <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
                                            Master tingkat pengalaman belum tersedia. Hubungi Admin konfigurasi sebelum menyetujui pengajuan.
                                        </p>
                                    ) : (
                                        <>
                                            <label htmlFor="tingkat-setujui" className="text-sm font-medium">
                                                Tingkat pengalaman
                                            </label>
                                            <select
                                                id="tingkat-setujui"
                                                className={kelasSelect}
                                                value={formSetujui.data.tingkat_id}
                                                onChange={(event) => formSetujui.setData('tingkat_id', event.target.value)}
                                                required
                                            >
                                                <option value="">Pilih tingkat</option>
                                                {tingkat.map((item) => (
                                                    <option key={item.id} value={item.id}>
                                                        {item.nama} · {formatRentangBulan(item.rentang_bulan_min, item.rentang_bulan_max)} · kuota{' '}
                                                        {item.kuota_lamaran_harian}/hari
                                                    </option>
                                                ))}
                                            </select>
                                            <InputError message={errors.tingkat_id ?? formSetujui.errors.tingkat_id} />
                                            <button type="submit" className={kelasTombolUtama} disabled={formSetujui.processing}>
                                                {formSetujui.processing ? 'Menyimpan...' : 'Setujui dan tetapkan tingkat'}
                                            </button>
                                        </>
                                    )}
                                </form>

                                <form onSubmit={kirimTolak} className="border-jm-line bg-jm-panel flex flex-col gap-3 rounded-2xl border p-5">
                                    <h2 className="text-base font-semibold">Tolak pengajuan</h2>
                                    <p className="text-jm-ink-soft text-sm">
                                        Alasan wajib diisi dan akan terlihat oleh freelancer pada halaman verifikasi mereka.
                                    </p>
                                    <label htmlFor="alasan-tolak" className="text-sm font-medium">
                                        Alasan penolakan
                                    </label>
                                    <textarea
                                        id="alasan-tolak"
                                        rows={4}
                                        className={kelasSelect}
                                        value={formTolak.data.alasan}
                                        onChange={(event) => formTolak.setData('alasan', event.target.value)}
                                        placeholder="Contoh: foto KTM buram dan masa berlaku tidak terbaca."
                                        aria-invalid={Boolean(errors.alasan ?? formTolak.errors.alasan)}
                                        aria-describedby={(errors.alasan ?? formTolak.errors.alasan) ? 'alasan-tolak-error' : undefined}
                                        required
                                    />
                                    <InputError id="alasan-tolak-error" role="alert" message={errors.alasan ?? formTolak.errors.alasan} />
                                    <button type="submit" className={kelasTombolTolak} disabled={formTolak.processing}>
                                        {formTolak.processing ? 'Menyimpan...' : 'Tolak dengan alasan ini'}
                                    </button>
                                </form>
                            </>
                        )}

                        {pengajuan.status === 'Approved' && (
                            <form onSubmit={kirimTingkat} className="border-jm-line bg-jm-panel flex flex-col gap-3 rounded-2xl border p-5">
                                <h2 className="text-base font-semibold">Tingkat pengalaman</h2>
                                <p className="text-jm-ink-soft text-sm">
                                    Pengajuan sudah disetujui. Perubahan tingkat tercatat di log audit dengan nilai lama dan baru.
                                </p>
                                {freelancer.tingkat && (
                                    <p className="text-jm-ink-soft text-sm">
                                        Tingkat saat ini: <span className="text-jm-ink font-semibold">{freelancer.tingkat}</span>
                                    </p>
                                )}
                                <label htmlFor="tingkat-ubah" className="text-sm font-medium">
                                    Ubah ke tingkat
                                </label>
                                <select
                                    id="tingkat-ubah"
                                    className={kelasSelect}
                                    value={formTingkat.data.tingkat_id}
                                    onChange={(event) => formTingkat.setData('tingkat_id', event.target.value)}
                                    aria-invalid={Boolean(errors.tingkat_id ?? formTingkat.errors.tingkat_id)}
                                    aria-describedby={(errors.tingkat_id ?? formTingkat.errors.tingkat_id) ? 'tingkat-ubah-error' : undefined}
                                    required
                                >
                                    {tingkat.map((item) => (
                                        <option key={item.id} value={item.id}>
                                            {item.nama} · {formatRentangBulan(item.rentang_bulan_min, item.rentang_bulan_max)}
                                        </option>
                                    ))}
                                </select>
                                <InputError id="tingkat-ubah-error" role="alert" message={errors.tingkat_id ?? formTingkat.errors.tingkat_id} />
                                <button type="submit" className={kelasTombolUtama} disabled={formTingkat.processing}>
                                    {formTingkat.processing ? 'Menyimpan...' : 'Simpan tingkat'}
                                </button>
                            </form>
                        )}

                        {pengajuan.status === 'Dibatalkan' && (
                            <div className="border-jm-line bg-jm-panel-muted text-jm-ink-soft rounded-2xl border p-5 text-sm">
                                Pengajuan ini dibatalkan oleh freelancer sebelum ditinjau, sehingga tidak ada keputusan Admin yang perlu diambil.
                            </div>
                        )}
                    </aside>
                </div>
            </div>
        </AppLayout>
    );
}
