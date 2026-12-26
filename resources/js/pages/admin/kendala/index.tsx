import { StatusLaporanBadge } from '@/components/kendala/status-laporan-badge';
import {
    kartu,
    kartuKosong,
    latarAdmin,
    pemisah,
    pilAktif,
    pilNonaktif,
    tabelBaris,
    tabelKepala,
    tautan,
    teksAksen,
    teksSekunder,
} from '@/components/modul6/theme';
import { formatWaktuDuaBaris, Paginasi, type Paginated } from '@/components/pembayaran/tagihan-ui';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';

type BarisLaporan = {
    id: number;
    proyek_id: number;
    pelapor: string;
    freelancer: string;
    kategori: string;
    status: string;
    keputusan: string | null;
    dibuat: string | null;
};

type Ringkasan = { status: string; jumlah: number };

type Props = {
    laporan: Paginated<BarisLaporan>;
    ringkasan: Ringkasan[];
    filter: { status: string | null };
    daftarStatus: string[];
};

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Tangani Kendala', href: '/admin/kendala' }];

export default function AntreanKendala({ laporan, ringkasan, filter, daftarStatus }: Props) {
    const opsiFilter: (string | null)[] = [null, ...daftarStatus];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Tangani Kendala" />

            <div className={latarAdmin}>
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Tangani Kendala</h1>
                    <p className={`mt-1 text-sm ${teksSekunder}`}>
                        Antrean laporan kendala. Laporan baru (Dilaporkan) tampil paling atas, laporan terlama lebih dulu.
                    </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                    {ringkasan.map((r) => (
                        <div key={r.status} className={`flex flex-wrap items-center justify-between gap-3 p-5 sm:block ${kartu}`}>
                            <StatusLaporanBadge status={r.status} />
                            <div className="text-right sm:mt-3 sm:text-left">
                                <div className={`text-2xl font-bold tracking-tight tabular-nums ${teksAksen}`}>{r.jumlah}</div>
                                <div className={`text-xs ${teksSekunder}`}>laporan</div>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="flex flex-wrap gap-2">
                    {opsiFilter.map((s) => (
                        <Link
                            key={s ?? 'semua'}
                            href={route('admin.kendala.index', s ? { status: s } : {})}
                            preserveScroll
                            className={filter.status === s ? pilAktif : pilNonaktif}
                        >
                            {s ?? 'Semua'}
                        </Link>
                    ))}
                </div>

                {laporan.data.length === 0 ? (
                    <div className={kartuKosong}>
                        {filter.status ? `Tidak ada laporan berstatus ${filter.status}.` : 'Belum ada laporan kendala.'}
                    </div>
                ) : (
                    <div className={`overflow-x-auto ${kartu}`}>
                        <table className="w-full min-w-[760px] text-left text-sm">
                            <thead className={tabelKepala}>
                                <tr>
                                    <th className="px-5 py-3.5 font-semibold">Laporan</th>
                                    <th className="px-5 py-3.5 font-semibold">Pelapor (Klien)</th>
                                    <th className="px-5 py-3.5 font-semibold">Freelancer</th>
                                    <th className="px-5 py-3.5 font-semibold">Kategori</th>
                                    <th className="px-5 py-3.5 font-semibold">Dilaporkan</th>
                                    <th className="px-5 py-3.5 font-semibold">Status</th>
                                    <th className="px-5 py-3.5" />
                                </tr>
                            </thead>
                            <tbody className={pemisah}>
                                {laporan.data.map((l) => (
                                    <tr key={l.id} className={tabelBaris}>
                                        <td className="px-5 py-4">
                                            <div className="font-semibold">LK-{l.id}</div>
                                            <div className={`text-xs whitespace-nowrap ${teksSekunder}`}>Proyek #{l.proyek_id}</div>
                                        </td>
                                        <td className="px-5 py-4">{l.pelapor}</td>
                                        <td className="px-5 py-4">{l.freelancer}</td>
                                        <td className="px-5 py-4">{l.kategori}</td>
                                        <td className={`px-5 py-4 whitespace-pre ${teksSekunder}`}>{formatWaktuDuaBaris(l.dibuat)}</td>
                                        <td className="px-5 py-4">
                                            <StatusLaporanBadge status={l.status} keputusan={l.keputusan} />
                                        </td>
                                        <td className="px-5 py-4 text-right">
                                            <Link href={route('admin.kendala.show', l.id)} className={`text-sm ${tautan}`}>
                                                Tinjau
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                <Paginasi data={laporan} />
            </div>
        </AppLayout>
    );
}
