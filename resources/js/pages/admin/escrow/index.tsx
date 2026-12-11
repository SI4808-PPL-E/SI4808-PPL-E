import { formatRupiah, formatWaktu, Paginasi, type Paginated, StatusTagihanBadge } from '@/components/pembayaran/tagihan-ui';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';

type BarisTagihan = {
    id: number;
    proyek_id: number;
    klien: string;
    freelancer: string;
    total: string;
    status: string;
    jatuh_tempo: string | null;
    waktu_bayar: string | null;
    lewat_jatuh_tempo: boolean;
};

type Ringkasan = { status: string; jumlah: number; total: string };

type Props = {
    tagihan: Paginated<BarisTagihan>;
    ringkasan: Ringkasan[];
    filter: { status: string | null };
    daftarStatus: string[];
};

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Pantau Escrow', href: '/admin/escrow' }];

export default function PantauEscrow({ tagihan, ringkasan, filter, daftarStatus }: Props) {
    const opsiFilter: (string | null)[] = [null, ...daftarStatus];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Pantau Escrow" />

            <div className="flex flex-col gap-6 p-4">
                <div>
                    <h1 className="text-xl font-semibold">Pantau Escrow</h1>
                    <p className="text-muted-foreground text-sm">
                        Ringkasan dan daftar seluruh tagihan escrow (simulasi). Halaman ini hanya untuk pemantauan.
                    </p>
                </div>

                <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
                    {ringkasan.map((r) => (
                        <div key={r.status} className="rounded-xl border p-4">
                            <StatusTagihanBadge status={r.status} />
                            <div className="mt-3 text-lg font-semibold tabular-nums">{formatRupiah(r.total)}</div>
                            <div className="text-muted-foreground text-xs">{r.jumlah} tagihan</div>
                        </div>
                    ))}
                </div>

                <div className="flex flex-wrap gap-2">
                    {opsiFilter.map((s) => {
                        const aktif = filter.status === s;
                        return (
                            <Link
                                key={s ?? 'semua'}
                                href={route('admin.escrow.index', s ? { status: s } : {})}
                                preserveScroll
                                className={`rounded-full border px-3 py-1 text-sm ${aktif ? 'bg-primary text-primary-foreground' : ''}`}
                            >
                                {s ?? 'Semua'}
                            </Link>
                        );
                    })}
                </div>

                {tagihan.data.length === 0 ? (
                    <div className="text-muted-foreground rounded-xl border border-dashed p-10 text-center text-sm">Tidak ada tagihan.</div>
                ) : (
                    <div className="overflow-x-auto rounded-xl border">
                        <table className="w-full min-w-[760px] text-left text-sm">
                            <thead className="bg-muted/50 text-muted-foreground text-xs">
                                <tr>
                                    <th className="px-4 py-3 font-semibold">Tagihan</th>
                                    <th className="px-4 py-3 font-semibold">Klien</th>
                                    <th className="px-4 py-3 font-semibold">Freelancer</th>
                                    <th className="px-4 py-3 text-right font-semibold">Total</th>
                                    <th className="px-4 py-3 font-semibold">Batas Setoran</th>
                                    <th className="px-4 py-3 font-semibold">Disetor</th>
                                    <th className="px-4 py-3 font-semibold">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {tagihan.data.map((t) => (
                                    <tr key={t.id}>
                                        <td className="px-4 py-3">
                                            <div className="font-semibold">INV-{t.id}</div>
                                            <div className="text-muted-foreground text-xs">Proyek #{t.proyek_id}</div>
                                        </td>
                                        <td className="px-4 py-3">{t.klien}</td>
                                        <td className="px-4 py-3">{t.freelancer}</td>
                                        <td className="px-4 py-3 text-right font-semibold tabular-nums">{formatRupiah(t.total)}</td>
                                        <td className="text-muted-foreground px-4 py-3">{formatWaktu(t.jatuh_tempo)}</td>
                                        <td className="text-muted-foreground px-4 py-3">{formatWaktu(t.waktu_bayar)}</td>
                                        <td className="px-4 py-3">
                                            <StatusTagihanBadge status={t.status} lewatJatuhTempo={t.lewat_jatuh_tempo} />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                <Paginasi data={tagihan} />
            </div>
        </AppLayout>
    );
}
