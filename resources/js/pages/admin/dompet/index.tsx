import { formatRupiah, formatWaktu, Paginasi, type Paginated } from '@/components/pembayaran/tagihan-ui';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';

type BarisDompet = {
    id: number;
    freelancer: string;
    email: string | null;
    saldo: string;
    jumlah_mutasi: number;
    diperbarui: string | null;
};

type Ringkasan = {
    jumlah_dompet: number;
    total_saldo: string;
    total_dilepas: string;
    jumlah_pelepasan: number;
    total_ditarik: string;
    jumlah_penarikan: number;
};

type Props = {
    ringkasan: Ringkasan;
    dompet: Paginated<BarisDompet>;
};

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Pantau Dompet', href: '/admin/dompet' }];

/**
 * PBI-M6-04 — Pemantauan dompet dan pelepasan dana (Admin, read-only).
 */
export default function PantauDompet({ ringkasan, dompet }: Props) {
    const kartu = [
        { label: 'Saldo beredar', nilai: ringkasan.total_saldo, catatan: `${ringkasan.jumlah_dompet} dompet` },
        { label: 'Total dana dilepas', nilai: ringkasan.total_dilepas, catatan: `${ringkasan.jumlah_pelepasan} pelepasan` },
        { label: 'Total ditarik', nilai: ringkasan.total_ditarik, catatan: `${ringkasan.jumlah_penarikan} penarikan` },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Pantau Dompet" />

            <div className="flex flex-col gap-6 p-4">
                <div>
                    <h1 className="text-xl font-semibold">Pantau Dompet</h1>
                    <p className="text-muted-foreground text-sm">
                        Saldo dompet Freelancer, dana escrow yang sudah dilepas, dan penarikan (simulasi). Halaman ini hanya untuk pemantauan.
                    </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                    {kartu.map((k) => (
                        <div key={k.label} className="rounded-xl border p-4">
                            <div className="text-muted-foreground text-xs">{k.label}</div>
                            <div className="mt-2 text-lg font-semibold tabular-nums">{formatRupiah(k.nilai)}</div>
                            <div className="text-muted-foreground text-xs">{k.catatan}</div>
                        </div>
                    ))}
                </div>

                {dompet.data.length === 0 ? (
                    <div className="text-muted-foreground rounded-xl border border-dashed p-10 text-center text-sm">Belum ada dompet Freelancer.</div>
                ) : (
                    <div className="overflow-x-auto rounded-xl border">
                        <table className="w-full min-w-[640px] text-left text-sm">
                            <thead className="bg-muted/50 text-muted-foreground text-xs">
                                <tr>
                                    <th className="px-4 py-3 font-semibold">Freelancer</th>
                                    <th className="px-4 py-3 text-right font-semibold">Saldo</th>
                                    <th className="px-4 py-3 text-right font-semibold">Mutasi</th>
                                    <th className="px-4 py-3 font-semibold">Diperbarui</th>
                                    <th className="px-4 py-3" />
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {dompet.data.map((d) => (
                                    <tr key={d.id}>
                                        <td className="px-4 py-3">
                                            <div className="font-semibold">{d.freelancer}</div>
                                            {d.email && <div className="text-muted-foreground text-xs">{d.email}</div>}
                                        </td>
                                        <td className="px-4 py-3 text-right font-semibold tabular-nums">{formatRupiah(d.saldo)}</td>
                                        <td className="px-4 py-3 text-right tabular-nums">{d.jumlah_mutasi}</td>
                                        <td className="text-muted-foreground px-4 py-3">{formatWaktu(d.diperbarui)}</td>
                                        <td className="px-4 py-3 text-right">
                                            <Link href={route('admin.dompet.show', d.id)} className="text-sm font-medium underline">
                                                Lihat mutasi
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                <Paginasi data={dompet} />
            </div>
        </AppLayout>
    );
}
