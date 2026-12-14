/**
 * Rincian keputusan Bagi Dana (revisi PBI-M6-05): milestone Done, porsi Freelancer, biaya layanan
 * Freelancer, dana diterima Freelancer, dan dana dikembalikan ke Klien.
 * Nominal datang dari server sebagai string desimal; di sini hanya diformat untuk tampilan.
 */

import { formatRupiah } from '@/components/pembayaran/tagihan-ui';

export type RincianBagiDana = {
    porsi_freelancer: string;
    biaya_freelancer: string;
    diterima_freelancer: string;
    porsi_klien: string;
    milestone: { id: number; judul: string; bobot_nominal: string }[];
};

function Baris({ label, nilai, tebal = false }: { label: string; nilai: string; tebal?: boolean }) {
    return (
        <div className="flex items-center justify-between gap-4 py-2">
            <dt className="text-muted-foreground text-sm">{label}</dt>
            <dd className={`text-right text-sm tabular-nums ${tebal ? 'font-semibold' : ''}`}>{nilai}</dd>
        </div>
    );
}

export function RincianBagiDanaTabel({ rincian }: { rincian: RincianBagiDana }) {
    return (
        <div className="flex flex-col gap-3">
            <div>
                <div className="text-muted-foreground text-xs">Milestone Done ({rincian.milestone.length})</div>
                <ul className="mt-1 divide-y">
                    {rincian.milestone.map((m) => (
                        <li key={m.id} className="flex items-center justify-between gap-4 py-1.5 text-sm">
                            <span>{m.judul}</span>
                            <span className="tabular-nums">{formatRupiah(m.bobot_nominal)}</span>
                        </li>
                    ))}
                </ul>
            </div>
            <dl className="divide-y border-t">
                <Baris label="Porsi Freelancer (bobot milestone Done)" nilai={formatRupiah(rincian.porsi_freelancer)} />
                <Baris label="Biaya layanan Freelancer" nilai={`− ${formatRupiah(rincian.biaya_freelancer)}`} />
                <Baris label="Diterima Freelancer (dompet)" nilai={formatRupiah(rincian.diterima_freelancer)} tebal />
                <Baris label="Dikembalikan ke Klien (simulasi)" nilai={formatRupiah(rincian.porsi_klien)} tebal />
            </dl>
        </div>
    );
}
