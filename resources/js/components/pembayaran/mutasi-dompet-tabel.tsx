/**
 * Tabel riwayat mutasi dompet (PBI-M6-04), dipakai halaman dompet Freelancer dan pemantauan Admin.
 * Nominal datang dari server sebagai string desimal; di sini hanya diformat untuk tampilan.
 */

import { formatRupiah, formatWaktu, Paginasi, type Paginated, StatusTagihanBadge } from '@/components/pembayaran/tagihan-ui';
import { Link } from '@inertiajs/react';

export type MutasiDompet = {
    id: number;
    tipe: 'kredit' | 'debit';
    nominal: string;
    saldo_sesudah: string;
    keterangan: string;
    invoice_id: number | null;
    proyek_id: number | null;
    status_tagihan: string | null;
    waktu: string | null;
};

export type RingkasanDompet = {
    saldo: string;
    total_masuk: string;
    total_keluar: string;
};

type Props = {
    mutasi: Paginated<MutasiDompet>;
    /** Tautan ke rincian tagihan hanya untuk peserta proyek (rute tagihan bukan untuk Admin). */
    tautanTagihan?: boolean;
    pesanKosong: string;
};

export function KartuRingkasanDompet({ ringkasan }: { ringkasan: RingkasanDompet }) {
    const kartu = [
        { label: 'Saldo aktif', nilai: ringkasan.saldo, tebal: true },
        { label: 'Total dana masuk', nilai: ringkasan.total_masuk, tebal: false },
        { label: 'Total ditarik', nilai: ringkasan.total_keluar, tebal: false },
    ];

    return (
        <div className="grid gap-3 sm:grid-cols-3">
            {kartu.map((k) => (
                <div key={k.label} className="rounded-xl border border-[#E5E7EB] bg-white p-5">
                    <div className="text-xs text-[#5A6270]">{k.label}</div>
                    <div className={`mt-2 tabular-nums ${k.tebal ? 'text-2xl font-bold text-[#0F1115]' : 'text-lg font-semibold text-[#0F1115]'}`}>
                        {formatRupiah(k.nilai)}
                    </div>
                </div>
            ))}
        </div>
    );
}

export function MutasiDompetTabel({ mutasi, tautanTagihan = false, pesanKosong }: Props) {
    if (mutasi.data.length === 0) {
        return <div className="rounded-xl border border-dashed border-[#E5E7EB] p-10 text-center text-sm text-[#5A6270]">{pesanKosong}</div>;
    }

    return (
        <div className="flex flex-col gap-3">
            <div className="overflow-x-auto rounded-xl border border-[#E5E7EB]">
                <table className="w-full min-w-[680px] text-left text-sm">
                    <thead className="bg-[#F9FAFB] text-xs text-[#5A6270]">
                        <tr>
                            <th className="px-4 py-3 font-semibold">Waktu</th>
                            <th className="px-4 py-3 font-semibold">Keterangan</th>
                            <th className="px-4 py-3 text-right font-semibold">Nominal</th>
                            <th className="px-4 py-3 text-right font-semibold">Saldo Sesudah</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5E7EB]">
                        {mutasi.data.map((m) => {
                            const kredit = m.tipe === 'kredit';

                            return (
                                <tr key={m.id}>
                                    <td className="px-4 py-3 whitespace-nowrap text-[#5A6270]">{formatWaktu(m.waktu)}</td>
                                    <td className="px-4 py-3">
                                        <div className="flex flex-wrap items-center gap-2 text-[#0F1115]">
                                            {m.keterangan}
                                            {m.status_tagihan === 'Dibagi' && <StatusTagihanBadge status="Dibagi" />}
                                        </div>
                                        {m.invoice_id !== null &&
                                            (tautanTagihan ? (
                                                <Link href={route('tagihan.show', m.invoice_id)} className="text-xs text-[#5A6270] underline">
                                                    Lihat tagihan INV-{m.invoice_id}
                                                </Link>
                                            ) : (
                                                <span className="text-xs text-[#5A6270]">
                                                    INV-{m.invoice_id} · Proyek #{m.proyek_id}
                                                </span>
                                            ))}
                                    </td>
                                    <td
                                        className={`px-4 py-3 text-right font-semibold whitespace-nowrap tabular-nums ${kredit ? 'text-emerald-700' : 'text-red-700'}`}
                                    >
                                        {kredit ? '+' : '−'} {formatRupiah(m.nominal)}
                                    </td>
                                    <td className="px-4 py-3 text-right whitespace-nowrap text-[#0F1115] tabular-nums">
                                        {formatRupiah(m.saldo_sesudah)}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
            <Paginasi data={mutasi} />
        </div>
    );
}
