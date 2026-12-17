/**
 * Rincian keputusan Bagi Dana (revisi PBI-M6-05): milestone Done, porsi Freelancer, biaya layanan
 * Freelancer, dana diterima Freelancer, biaya layanan Klien yang ditahan platform, refund Klien, dan total.
 * Nominal datang dari server sebagai string desimal; di sini hanya diformat untuk tampilan.
 */

import { garis, pemisah, teksSekunder } from '@/components/modul6/theme';
import { formatRupiah } from '@/components/pembayaran/tagihan-ui';

/** Kebijakan biaya Klien (ACC PM Galih, 15 Desember 2026); sama dengan TagihanEscrowService::KEBIJAKAN_BIAYA_KLIEN. */
const KEBIJAKAN_BIAYA_KLIEN =
    'Biaya layanan Klien atas bagian pekerjaan yang sudah selesai tetap ditahan platform karena layanan sudah diberikan. Biaya layanan Klien atas bagian yang belum dikerjakan dikembalikan bersama sisa harga.';

export type RincianBagiDana = {
    porsi_freelancer: string;
    biaya_freelancer: string;
    diterima_freelancer: string;
    biaya_klien_ditahan: string;
    porsi_klien: string;
    total: string;
    milestone: { id: number; judul: string; bobot_nominal: string }[];
};

function Baris({ label, nilai, tebal = false }: { label: string; nilai: string; tebal?: boolean }) {
    return (
        <div className="flex items-center justify-between gap-4 py-2.5">
            <dt className={`text-sm ${teksSekunder}`}>{label}</dt>
            <dd className={`text-right text-sm tabular-nums ${tebal ? 'font-semibold' : ''}`}>{nilai}</dd>
        </div>
    );
}

export function RincianBagiDanaTabel({ rincian }: { rincian: RincianBagiDana }) {
    return (
        <div className="flex flex-col gap-3">
            <div>
                <div className={`text-xs font-medium ${teksSekunder}`}>Milestone Done ({rincian.milestone.length})</div>
                <ul className={`mt-1 ${pemisah}`}>
                    {rincian.milestone.map((m) => (
                        <li key={m.id} className="flex items-center justify-between gap-4 py-2 text-sm">
                            <span>{m.judul}</span>
                            <span className="tabular-nums">{formatRupiah(m.bobot_nominal)}</span>
                        </li>
                    ))}
                </ul>
            </div>
            <dl className={`border-t ${garis} ${pemisah}`}>
                <Baris label="Porsi Freelancer (bobot milestone Done)" nilai={formatRupiah(rincian.porsi_freelancer)} />
                <Baris label="Biaya layanan Freelancer" nilai={`− ${formatRupiah(rincian.biaya_freelancer)}`} />
                <Baris label="Diterima Freelancer (dompet)" nilai={formatRupiah(rincian.diterima_freelancer)} tebal />
                <Baris label="Biaya layanan Klien ditahan platform (bagian selesai)" nilai={formatRupiah(rincian.biaya_klien_ditahan)} />
                <Baris label="Refund ke Klien (simulasi)" nilai={formatRupiah(rincian.porsi_klien)} tebal />
                <Baris label="Total escrow" nilai={formatRupiah(rincian.total)} />
            </dl>
            <p className={`text-xs leading-relaxed ${teksSekunder}`}>{KEBIJAKAN_BIAYA_KLIEN}</p>
        </div>
    );
}
