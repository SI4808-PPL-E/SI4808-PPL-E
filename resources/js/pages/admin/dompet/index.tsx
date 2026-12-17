import { kartu, kartuKosong, latarAdmin, pemisah, tabelBaris, tabelKepala, tautan, teksAksen, teksSekunder } from '@/components/modul6/theme';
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
    const daftarKartu = [
        { label: 'Saldo beredar', nilai: ringkasan.total_saldo, catatan: `${ringkasan.jumlah_dompet} dompet` },
        { label: 'Total dana dilepas', nilai: ringkasan.total_dilepas, catatan: `${ringkasan.jumlah_pelepasan} pelepasan` },
        { label: 'Total ditarik', nilai: ringkasan.total_ditarik, catatan: `${ringkasan.jumlah_penarikan} penarikan` },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Pantau Dompet" />

            <div className={latarAdmin}>
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Pantau Dompet</h1>
                    <p className={`mt-1 text-sm ${teksSekunder}`}>
                        Saldo dompet Freelancer, dana escrow yang sudah dilepas, dan penarikan (simulasi). Halaman ini hanya untuk pemantauan.
                    </p>
                </div>

                <div className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-4">
                    {daftarKartu.map((k) => (
                        <div key={k.label} className={`${kartu} p-5`}>
                            <div className={`text-xs font-medium ${teksSekunder}`}>{k.label}</div>
                            <div className={`mt-2 text-2xl font-bold tracking-tight break-words tabular-nums ${teksAksen}`}>
                                {formatRupiah(k.nilai)}
                            </div>
                            <div className={`text-xs ${teksSekunder}`}>{k.catatan}</div>
                        </div>
                    ))}
                </div>

                {dompet.data.length === 0 ? (
                    <div className={kartuKosong}>Belum ada dompet Freelancer.</div>
                ) : (
                    <div className={`overflow-x-auto ${kartu}`}>
                        <table className="w-full min-w-[640px] text-left text-sm">
                            <thead className={tabelKepala}>
                                <tr>
                                    <th className="px-5 py-3.5 font-semibold">Freelancer</th>
                                    <th className="px-5 py-3.5 text-right font-semibold">Saldo</th>
                                    <th className="px-5 py-3.5 text-right font-semibold">Mutasi</th>
                                    <th className="px-5 py-3.5 font-semibold">Diperbarui</th>
                                    <th className="px-5 py-3.5" />
                                </tr>
                            </thead>
                            <tbody className={pemisah}>
                                {dompet.data.map((d) => (
                                    <tr key={d.id} className={tabelBaris}>
                                        <td className="px-5 py-4">
                                            <div className="font-semibold">{d.freelancer}</div>
                                            {d.email && <div className={`text-xs ${teksSekunder}`}>{d.email}</div>}
                                        </td>
                                        <td className="px-5 py-4 text-right font-semibold tabular-nums">{formatRupiah(d.saldo)}</td>
                                        <td className="px-5 py-4 text-right tabular-nums">{d.jumlah_mutasi}</td>
                                        <td className={`px-5 py-4 ${teksSekunder}`}>{formatWaktu(d.diperbarui)}</td>
                                        <td className="px-5 py-4 text-right">
                                            <Link href={route('admin.dompet.show', d.id)} className={`text-sm whitespace-nowrap ${tautan}`}>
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
