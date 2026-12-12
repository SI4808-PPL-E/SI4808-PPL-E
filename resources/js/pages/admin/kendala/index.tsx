import { StatusLaporanBadge } from '@/components/kendala/status-laporan-badge';
import { formatWaktu, Paginasi, type Paginated } from '@/components/pembayaran/tagihan-ui';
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

            <div className="flex flex-col gap-6 p-4">
                <div>
                    <h1 className="text-xl font-semibold">Tangani Kendala</h1>
                    <p className="text-muted-foreground text-sm">
                        Antrean laporan kendala. Laporan baru (Dilaporkan) tampil paling atas, laporan terlama lebih dulu.
                    </p>
                </div>

                <div className="grid grid-cols-3 gap-3">
                    {ringkasan.map((r) => (
                        <div key={r.status} className="rounded-xl border p-4">
                            <StatusLaporanBadge status={r.status} />
                            <div className="mt-3 text-lg font-semibold tabular-nums">{r.jumlah}</div>
                            <div className="text-muted-foreground text-xs">laporan</div>
                        </div>
                    ))}
                </div>

                <div className="flex flex-wrap gap-2">
                    {opsiFilter.map((s) => (
                        <Link
                            key={s ?? 'semua'}
                            href={route('admin.kendala.index', s ? { status: s } : {})}
                            preserveScroll
                            className={`rounded-full border px-3 py-1 text-sm ${filter.status === s ? 'bg-primary text-primary-foreground' : ''}`}
                        >
                            {s ?? 'Semua'}
                        </Link>
                    ))}
                </div>

                {laporan.data.length === 0 ? (
                    <div className="text-muted-foreground rounded-xl border border-dashed p-10 text-center text-sm">
                        {filter.status ? `Tidak ada laporan berstatus ${filter.status}.` : 'Belum ada laporan kendala.'}
                    </div>
                ) : (
                    <div className="overflow-x-auto rounded-xl border">
                        <table className="w-full min-w-[760px] text-left text-sm">
                            <thead className="bg-muted/50 text-muted-foreground text-xs">
                                <tr>
                                    <th className="px-4 py-3 font-semibold">Laporan</th>
                                    <th className="px-4 py-3 font-semibold">Pelapor (Klien)</th>
                                    <th className="px-4 py-3 font-semibold">Freelancer</th>
                                    <th className="px-4 py-3 font-semibold">Kategori</th>
                                    <th className="px-4 py-3 font-semibold">Dilaporkan</th>
                                    <th className="px-4 py-3 font-semibold">Status</th>
                                    <th className="px-4 py-3" />
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {laporan.data.map((l) => (
                                    <tr key={l.id}>
                                        <td className="px-4 py-3">
                                            <div className="font-semibold">LK-{l.id}</div>
                                            <div className="text-muted-foreground text-xs">Proyek #{l.proyek_id}</div>
                                        </td>
                                        <td className="px-4 py-3">{l.pelapor}</td>
                                        <td className="px-4 py-3">{l.freelancer}</td>
                                        <td className="px-4 py-3">{l.kategori}</td>
                                        <td className="text-muted-foreground px-4 py-3">{formatWaktu(l.dibuat)}</td>
                                        <td className="px-4 py-3">
                                            <StatusLaporanBadge status={l.status} keputusan={l.keputusan} />
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            <Link href={route('admin.kendala.show', l.id)} className="text-sm font-semibold hover:underline">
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
