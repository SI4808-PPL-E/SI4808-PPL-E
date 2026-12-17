/**
 * Tabel riwayat mutasi dompet (PBI-M6-04), dipakai halaman dompet Freelancer dan pemantauan Admin.
 * Nominal datang dari server sebagai string desimal; di sini hanya diformat untuk tampilan.
 */

import {
    kartu,
    kartuKosong,
    pemisah,
    tabelBaris,
    tabelKepala,
    tautan,
    teksAksen,
    teksGalat,
    teksSekunder,
    teksUtama,
} from '@/components/modul6/theme';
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
    const daftarKartu = [
        { label: 'Saldo aktif', nilai: ringkasan.saldo, tebal: true },
        { label: 'Total dana masuk', nilai: ringkasan.total_masuk, tebal: false },
        { label: 'Total ditarik', nilai: ringkasan.total_keluar, tebal: false },
    ];

    return (
        <div className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-4">
            {daftarKartu.map((k) => (
                <div key={k.label} className={`${kartu} p-5`}>
                    <div className={`text-xs font-medium ${teksSekunder}`}>{k.label}</div>
                    <div className={`mt-2 text-2xl font-bold tracking-tight break-words tabular-nums ${k.tebal ? teksAksen : teksUtama}`}>
                        {formatRupiah(k.nilai)}
                    </div>
                </div>
            ))}
        </div>
    );
}

export function MutasiDompetTabel({ mutasi, tautanTagihan = false, pesanKosong }: Props) {
    if (mutasi.data.length === 0) {
        return <div className={kartuKosong}>{pesanKosong}</div>;
    }

    return (
        <div className="flex flex-col gap-4">
            <div className={`overflow-x-auto ${kartu}`}>
                <table className="w-full min-w-[680px] text-left text-sm">
                    <thead className={tabelKepala}>
                        <tr>
                            <th className="px-5 py-3.5 font-semibold">Waktu</th>
                            <th className="px-5 py-3.5 font-semibold">Keterangan</th>
                            <th className="px-5 py-3.5 text-right font-semibold">Nominal</th>
                            <th className="px-5 py-3.5 text-right font-semibold">Saldo Sesudah</th>
                        </tr>
                    </thead>
                    <tbody className={pemisah}>
                        {mutasi.data.map((m) => {
                            const kredit = m.tipe === 'kredit';

                            return (
                                <tr key={m.id} className={tabelBaris}>
                                    <td className={`px-5 py-4 whitespace-nowrap ${teksSekunder}`}>{formatWaktu(m.waktu)}</td>
                                    <td className="px-5 py-4">
                                        <div className="flex flex-wrap items-center gap-2">
                                            {m.keterangan}
                                            {m.status_tagihan === 'Dibagi' && <StatusTagihanBadge status="Dibagi" />}
                                        </div>
                                        {m.invoice_id !== null &&
                                            (tautanTagihan ? (
                                                <Link href={route('tagihan.show', m.invoice_id)} className={`text-xs ${tautan}`}>
                                                    Lihat tagihan INV-{m.invoice_id}
                                                </Link>
                                            ) : (
                                                <span className={`text-xs ${teksSekunder}`}>
                                                    INV-{m.invoice_id} · Proyek #{m.proyek_id}
                                                </span>
                                            ))}
                                    </td>
                                    <td
                                        className={`px-5 py-4 text-right font-semibold whitespace-nowrap tabular-nums ${kredit ? 'text-emerald-700 dark:text-emerald-300' : teksGalat}`}
                                    >
                                        {kredit ? '+' : '−'} {formatRupiah(m.nominal)}
                                    </td>
                                    <td className="px-5 py-4 text-right whitespace-nowrap tabular-nums">{formatRupiah(m.saldo_sesudah)}</td>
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
