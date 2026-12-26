import KonfirmasiDialog from '@/components/konfirmasi-dialog';
import { formatTanggal } from '@/components/modul2/format';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { BarChart3, Download, FileText, Save, Trash2 } from 'lucide-react';
import { type FormEventHandler, useState } from 'react';

type TrendPoint = { tanggal: string; jumlah: number };
type StatusCounts = Record<string, number>;
type Metric = { total: number; status: StatusCounts };
type FunnelStage = {
    key: string;
    label: string;
    jumlah: number;
    konversi_dari_sebelumnya: number | null;
};
type SavedReport = {
    id: number;
    nama: string;
    filter: { mode_lowongan?: string | null };
    periode: { dari: string; sampai: string };
};
type Analytics = {
    periode: { dari: string; sampai: string };
    filter: { mode_lowongan: string | null };
    ringkasan: {
        pendaftar: number;
        hasil_verifikasi: StatusCounts;
        lowongan: Metric;
        lamaran: Metric;
        proyek: Metric;
    };
    funnel: FunnelStage[];
    tren: Record<string, TrendPoint[]>;
    escrow: { status: string; jumlah: string; jumlah_tagihan: number; pesan: string };
};
type Props = { analitik: Analytics; laporanTersimpan: SavedReport[] };

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Analitik Platform', href: '/admin/analitik' }];
const metrik = [
    { key: 'pendaftar', label: 'Pendaftar' },
    { key: 'hasil_verifikasi', label: 'Hasil verifikasi' },
    { key: 'lowongan', label: 'Lowongan' },
    { key: 'lamaran', label: 'Lamaran masuk' },
    { key: 'proyek', label: 'Proyek' },
] as const;

/** Server hanya mengirim hari yang punya data; hari lain diisi nol agar garis tidak menyambung lompatan tanggal. */
function lengkapiHari(points: TrendPoint[], { dari, sampai }: Analytics['periode']): TrendPoint[] {
    const jumlah = new Map(points.map((point) => [point.tanggal, point.jumlah]));
    const hasil: TrendPoint[] = [];
    for (let hari = Date.parse(dari); hari <= Date.parse(sampai); hari += 86_400_000) {
        const tanggal = new Date(hari).toISOString().slice(0, 10);
        hasil.push({ tanggal, jumlah: jumlah.get(tanggal) ?? 0 });
    }
    return hasil;
}

function TrendChart({ title, data, periode }: { title: string; data: TrendPoint[]; periode: Analytics['periode'] }) {
    const points = data.length ? lengkapiHari(data, periode) : [];
    if (points.length === 0) {
        return <p className="text-ws-soft py-14 text-center text-sm">Belum ada data pada periode ini.</p>;
    }

    const width = 760;
    const height = 220;
    const padding = 28;
    const maximum = Math.max(1, ...points.map((point) => point.jumlah));
    const chartPoints = points
        .map((point, index) => {
            const x = padding + (index / Math.max(points.length - 1, 1)) * (width - padding * 2);
            const y = height - padding - (point.jumlah / maximum) * (height - padding * 2);
            return `${x},${y}`;
        })
        .join(' ');

    return (
        <div>
            <svg
                role="img"
                aria-label={`${title}, tren harian dari ${points[0].tanggal} sampai ${points[points.length - 1].tanggal}`}
                viewBox={`0 0 ${width} ${height}`}
                className="h-52 w-full"
                preserveAspectRatio="none"
            >
                <line
                    x1={padding}
                    y1={height - padding}
                    x2={width - padding}
                    y2={height - padding}
                    stroke="var(--ws-edge)"
                    vectorEffect="non-scaling-stroke"
                />
                <polygon
                    points={`${padding},${height - padding} ${chartPoints} ${width - padding},${height - padding}`}
                    fill="var(--ws-action)"
                    opacity="0.1"
                />
                <polyline
                    points={chartPoints}
                    fill="none"
                    stroke="var(--ws-action)"
                    strokeWidth="2.5"
                    strokeLinejoin="round"
                    vectorEffect="non-scaling-stroke"
                />
                {points.length === 1 && (
                    <circle
                        cx={padding}
                        cy={height - padding - (points[0].jumlah / maximum) * (height - padding * 2)}
                        r="5"
                        fill="var(--ws-action)"
                    />
                )}
            </svg>
            <div className="text-ws-soft flex justify-between gap-3 text-xs">
                <span>{formatTanggal(points[0].tanggal)}</span>
                <span>Tertinggi {Math.max(...points.map((point) => point.jumlah)).toLocaleString('id-ID')} per hari</span>
                <span>{formatTanggal(points[points.length - 1].tanggal)}</span>
            </div>
        </div>
    );
}

function SavedReportRow({ report }: { report: SavedReport }) {
    const [konfirmasi, setKonfirmasi] = useState(false);
    const [menghapus, setMenghapus] = useState(false);
    const form = useForm({
        nama: report.nama,
        filter: { mode_lowongan: report.filter.mode_lowongan ?? null },
        periode: report.periode,
    });

    const update: FormEventHandler = (event) => {
        event.preventDefault();
        form.put(route('admin.analitik.laporan.perbarui', report.id), { preserveScroll: true });
    };
    const periodeError = Object.entries(form.errors).find(([field]) => field.startsWith('periode.'))?.[1];

    const remove = () => {
        router.delete(route('admin.analitik.laporan.hapus', report.id), {
            preserveScroll: true,
            onStart: () => setMenghapus(true),
            onFinish: () => {
                setMenghapus(false);
                setKonfirmasi(false);
            },
        });
    };

    return (
        <li className="border-ws-edge grid gap-3 border-t py-4">
            <form onSubmit={update} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(12rem,1fr)_10rem_10rem_10rem_auto] lg:items-end">
                <div className="grid gap-1">
                    <Label htmlFor={`laporan-${report.id}`}>Nama laporan</Label>
                    <Input
                        id={`laporan-${report.id}`}
                        className="min-h-11"
                        value={form.data.nama}
                        onChange={(event) => form.setData('nama', event.target.value)}
                        maxLength={120}
                        aria-invalid={Boolean(form.errors.nama)}
                    />
                    {form.errors.nama && <p className="text-destructive text-xs">{form.errors.nama}</p>}
                </div>
                <div className="grid gap-1">
                    <Label htmlFor={`laporan-dari-${report.id}`}>Dari tanggal</Label>
                    <Input
                        id={`laporan-dari-${report.id}`}
                        className="min-h-11"
                        type="date"
                        value={form.data.periode.dari}
                        onChange={(event) => form.setData('periode', { ...form.data.periode, dari: event.target.value })}
                    />
                </div>
                <div className="grid gap-1">
                    <Label htmlFor={`laporan-sampai-${report.id}`}>Sampai tanggal</Label>
                    <Input
                        id={`laporan-sampai-${report.id}`}
                        className="min-h-11"
                        type="date"
                        value={form.data.periode.sampai}
                        onChange={(event) => form.setData('periode', { ...form.data.periode, sampai: event.target.value })}
                    />
                </div>
                <div className="grid gap-1">
                    <Label htmlFor={`laporan-mode-${report.id}`}>Mode lowongan</Label>
                    <select
                        id={`laporan-mode-${report.id}`}
                        className="border-ws-edge bg-ws-paper text-ws-ink min-h-11 rounded-xl border px-3 text-sm"
                        value={form.data.filter.mode_lowongan ?? ''}
                        onChange={(event) => form.setData('filter', { mode_lowongan: event.target.value || null })}
                    >
                        <option value="">Semua mode</option>
                        <option value="Freelance">Freelance</option>
                        <option value="Karier">Karier</option>
                    </select>
                </div>
                <Button type="submit" variant="outline" className="min-h-11" disabled={form.processing}>
                    Simpan perubahan
                </Button>
                {periodeError && (
                    <p role="alert" className="text-destructive text-xs sm:col-span-2 lg:col-span-5">
                        {periodeError}
                    </p>
                )}
            </form>
            <div className="flex flex-wrap items-center gap-2">
                <Link
                    href={route('admin.analitik.laporan.buka', report.id)}
                    className="text-ws-action focus-visible:ring-ring min-h-11 rounded px-2 py-2 text-sm font-semibold underline-offset-4 hover:underline focus-visible:ring-2"
                >
                    Buka laporan
                </Link>
                <Button
                    type="button"
                    variant="outline"
                    className="text-ws-danger min-h-11"
                    onClick={() => setKonfirmasi(true)}
                    aria-label={`Hapus laporan ${report.nama}`}
                >
                    <Trash2 aria-hidden="true" />
                    Hapus
                </Button>
            </div>
            <KonfirmasiDialog
                open={konfirmasi}
                judul={`Hapus laporan "${report.nama}"?`}
                deskripsi="Konfigurasi laporan dihapus permanen. Data analitik di dalamnya tidak ikut terhapus."
                labelAksi="Ya, hapus"
                memproses={menghapus}
                onKonfirmasi={remove}
                onTutup={() => setKonfirmasi(false)}
            />
        </li>
    );
}

export default function AnalitikIndex({ analitik, laporanTersimpan }: Props) {
    const [activeMetric, setActiveMetric] = useState<(typeof metrik)[number]['key']>('pendaftar');
    const filterForm = useForm({
        dari: analitik.periode.dari,
        sampai: analitik.periode.sampai,
        mode_lowongan: analitik.filter.mode_lowongan ?? '',
    });
    const saveForm = useForm({
        nama: '',
        filter: { mode_lowongan: analitik.filter.mode_lowongan },
        periode: analitik.periode,
    });

    const filter: FormEventHandler = (event) => {
        event.preventDefault();
        router.get(route('admin.analitik.index'), filterForm.data, { preserveState: true, preserveScroll: true });
    };

    const save: FormEventHandler = (event) => {
        event.preventDefault();
        saveForm.transform((data) => ({
            ...data,
            filter: { mode_lowongan: filterForm.data.mode_lowongan || null },
            periode: {
                dari: filterForm.data.dari,
                sampai: filterForm.data.sampai,
            },
        }));
        saveForm.post(route('admin.analitik.laporan.simpan'), {
            preserveScroll: true,
            onFinish: () => saveForm.transform((data) => data),
        });
    };

    const trendKey = activeMetric === 'hasil_verifikasi' ? 'hasil_verifikasi' : activeMetric;
    const total = (key: (typeof metrik)[number]['key']) =>
        key === 'pendaftar'
            ? analitik.ringkasan.pendaftar
            : key === 'hasil_verifikasi'
              ? Object.values(analitik.ringkasan.hasil_verifikasi).reduce((sum, count) => sum + count, 0)
              : analitik.ringkasan[key].total;
    const statusBreakdown: Array<{ title: string; counts: StatusCounts }> = [
        { title: 'Hasil verifikasi', counts: analitik.ringkasan.hasil_verifikasi },
        { title: 'Status lowongan', counts: analitik.ringkasan.lowongan.status },
        { title: 'Status lamaran', counts: analitik.ringkasan.lamaran.status },
        { title: 'Status proyek', counts: analitik.ringkasan.proyek.status },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Analitik Platform" />

            <div className="flex flex-col gap-7">
                <header className="flex flex-col gap-2">
                    <div className="flex items-center gap-3">
                        <BarChart3 className="text-ws-action size-6" aria-hidden="true" />
                        <h1 className="text-2xl font-bold tracking-tight">Analitik Platform</h1>
                    </div>
                    <p className="text-ws-soft max-w-3xl text-sm">
                        Ringkasan aktivitas platform berdasarkan periode yang dipilih. Data transaksi tidak direkayasa jika sumber belum terhubung.
                    </p>
                </header>

                <section className="border-ws-edge bg-ws-paper rounded-2xl border p-5">
                    <form onSubmit={filter} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto_auto] lg:items-end">
                        <div className="grid gap-1">
                            <Label htmlFor="analitik-dari">Dari tanggal</Label>
                            <Input
                                id="analitik-dari"
                                className="min-h-11"
                                type="date"
                                value={filterForm.data.dari}
                                onChange={(event) => filterForm.setData('dari', event.target.value)}
                                required
                            />
                        </div>
                        <div className="grid gap-1">
                            <Label htmlFor="analitik-sampai">Sampai tanggal</Label>
                            <Input
                                id="analitik-sampai"
                                className="min-h-11"
                                type="date"
                                value={filterForm.data.sampai}
                                onChange={(event) => filterForm.setData('sampai', event.target.value)}
                                required
                            />
                        </div>
                        <div className="grid gap-1">
                            <Label htmlFor="analitik-mode">Mode lowongan</Label>
                            <select
                                id="analitik-mode"
                                className="border-ws-edge bg-ws-paper text-ws-ink min-h-11 rounded-xl border px-3 text-sm"
                                value={filterForm.data.mode_lowongan}
                                onChange={(event) => filterForm.setData('mode_lowongan', event.target.value)}
                            >
                                <option value="">Semua mode</option>
                                <option value="Freelance">Freelance</option>
                                <option value="Karier">Karier</option>
                            </select>
                        </div>
                        <Button type="submit" className="min-h-11" disabled={filterForm.processing}>
                            Terapkan
                        </Button>
                        <a
                            href={route('admin.analitik.ekspor', filterForm.data)}
                            className="border-ws-edge hover:bg-ws-tint inline-flex min-h-11 items-center justify-center gap-2 rounded-full border px-4 text-sm font-medium"
                        >
                            <Download className="size-4" aria-hidden="true" />
                            Ekspor CSV
                        </a>
                    </form>
                    {(filterForm.errors.dari || filterForm.errors.sampai) && (
                        <p role="alert" className="text-destructive mt-3 text-sm">
                            {filterForm.errors.dari ?? filterForm.errors.sampai}
                        </p>
                    )}
                </section>

                <section aria-label="Ringkasan analitik" className="grid grid-cols-2 gap-3 xl:grid-cols-5">
                    {metrik.map(({ key, label }) => (
                        <button
                            key={key}
                            type="button"
                            onClick={() => setActiveMetric(key)}
                            aria-pressed={activeMetric === key}
                            className={`border-ws-edge bg-ws-paper rounded-2xl border p-5 text-left transition-colors focus-visible:ring-2 ${
                                activeMetric === key ? 'border-ws-action ring-ws-action/25 ring-2' : 'hover:bg-ws-tint'
                            }`}
                        >
                            <span className="text-ws-soft text-xs font-medium">{label}</span>
                            <span className="mt-2 block text-2xl font-bold tabular-nums">{total(key).toLocaleString('id-ID')}</span>
                        </button>
                    ))}
                </section>

                <section className="border-ws-edge bg-ws-paper rounded-2xl border p-5">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 className="text-lg font-bold">Tren harian</h2>
                            <p className="text-ws-soft text-sm">{metrik.find((item) => item.key === activeMetric)?.label}</p>
                        </div>
                        <span className="text-ws-soft text-xs">
                            {formatTanggal(analitik.periode.dari)} sampai {formatTanggal(analitik.periode.sampai)}
                        </span>
                    </div>
                    <TrendChart
                        title={metrik.find((item) => item.key === activeMetric)?.label ?? 'Aktivitas'}
                        data={analitik.tren[trendKey]}
                        periode={analitik.periode}
                    />
                </section>

                <section className="grid gap-4 lg:grid-cols-2">
                    {statusBreakdown.map(({ title, counts }) => (
                        <div key={title} className="border-ws-edge bg-ws-paper overflow-hidden rounded-2xl border">
                            <h2 className="px-6 pt-5 pb-1 text-base font-bold">{title}</h2>
                            {Object.keys(counts).length > 0 ? (
                                <table className="w-full text-left text-sm">
                                    <thead className="text-ws-soft">
                                        <tr>
                                            <th className="px-4 py-2 font-medium">Status</th>
                                            <th className="px-4 py-2 text-right font-medium">Jumlah</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {Object.entries(counts).map(([status, amount]) => (
                                            <tr key={status} className="border-ws-edge border-t">
                                                <td className="px-4 py-2">{status}</td>
                                                <td className="px-4 py-2 text-right tabular-nums">{amount.toLocaleString('id-ID')}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            ) : (
                                <p className="text-ws-soft px-6 pt-2 pb-5 text-sm">Tidak ada data pada periode ini.</p>
                            )}
                        </div>
                    ))}
                </section>

                <section className="border-ws-edge bg-ws-paper overflow-hidden rounded-2xl border">
                    <div className="px-6 py-5">
                        <h2 className="text-lg font-bold">Dari lamaran ke hasil kerja</h2>
                        <p className="text-ws-soft mt-1 text-sm">
                            Cohort berdasarkan tanggal lamaran. Jumlah dan status adalah kondisi saat ini, bukan riwayat pada tanggal tersebut.
                        </p>
                    </div>
                    {analitik.funnel[0]?.jumlah ? (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[560px] text-left text-sm">
                                <thead className="bg-ws-tint text-ws-soft">
                                    <tr>
                                        <th scope="col" className="px-4 py-3 font-medium">
                                            Tahap
                                        </th>
                                        <th scope="col" className="px-4 py-3 text-right font-medium">
                                            Jumlah
                                        </th>
                                        <th scope="col" className="px-4 py-3 text-right font-medium">
                                            Dari tahap sebelumnya
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-ws-edge divide-y">
                                    {analitik.funnel.map((tahap, index) => (
                                        <tr key={tahap.key}>
                                            <th scope="row" className="px-4 py-3 font-medium">
                                                {tahap.label}
                                            </th>
                                            <td className="px-4 py-3 text-right tabular-nums">{tahap.jumlah.toLocaleString('id-ID')}</td>
                                            <td className="px-4 py-3 text-right tabular-nums">
                                                {index === 0
                                                    ? 'Tahap awal'
                                                    : tahap.konversi_dari_sebelumnya === null
                                                      ? 'Belum ada data'
                                                      : `${tahap.konversi_dari_sebelumnya.toLocaleString('id-ID', { maximumFractionDigits: 1 })}%`}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <p className="text-ws-soft px-6 pb-5 text-sm">
                            Belum ada lamaran pada periode yang dipilih, jadi funnel belum dapat dihitung.
                        </p>
                    )}
                </section>

                <section className="border-ws-edge bg-ws-paper rounded-2xl border p-5">
                    <h2 className="mb-4 text-lg font-bold">Perputaran escrow simulasi</h2>
                    {analitik.escrow.jumlah_tagihan === 0 ? (
                        <p role="status" className="rounded-xl bg-amber-50 p-4 text-sm text-amber-900">
                            {analitik.escrow.pesan}
                        </p>
                    ) : (
                        <div className="flex flex-wrap items-baseline gap-3">
                            <p className="text-2xl font-bold tabular-nums">
                                {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(
                                    Number(analitik.escrow.jumlah),
                                )}
                            </p>
                            <p className="text-ws-soft text-sm">{analitik.escrow.jumlah_tagihan} tagihan disetor pada periode ini</p>
                        </div>
                    )}
                </section>

                <section className="border-ws-edge bg-ws-paper rounded-2xl border p-5">
                    <div className="mb-4 flex items-center gap-2">
                        <FileText className="text-ws-action size-5" aria-hidden="true" />
                        <h2 className="text-lg font-bold">Laporan tersimpan</h2>
                    </div>
                    <form onSubmit={save} className="grid gap-3 sm:grid-cols-[minmax(12rem,1fr)_auto] sm:items-end">
                        <div className="grid gap-1">
                            <Label htmlFor="laporan-baru">Nama laporan baru</Label>
                            <Input
                                id="laporan-baru"
                                className="min-h-11"
                                value={saveForm.data.nama}
                                onChange={(event) => saveForm.setData('nama', event.target.value)}
                                maxLength={120}
                                required
                                aria-invalid={Boolean(saveForm.errors.nama)}
                            />
                            {saveForm.errors.nama && <p className="text-destructive text-xs">{saveForm.errors.nama}</p>}
                        </div>
                        <Button type="submit" className="min-h-11" disabled={saveForm.processing}>
                            <Save aria-hidden="true" />
                            Simpan konfigurasi
                        </Button>
                    </form>
                    {laporanTersimpan.length > 0 ? (
                        <ul className="mt-4">
                            {laporanTersimpan.map((report) => (
                                <SavedReportRow key={report.id} report={report} />
                            ))}
                        </ul>
                    ) : (
                        <p className="text-ws-soft mt-4 text-sm">Belum ada laporan tersimpan.</p>
                    )}
                </section>
            </div>
        </AppLayout>
    );
}
