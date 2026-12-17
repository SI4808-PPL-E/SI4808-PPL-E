/**
 * Badge status dan keputusan laporan kendala (PBI-M6-05), dipakai halaman Klien/Freelancer dan Admin.
 */

import { badge, warnaBadge } from '@/components/modul6/theme';

export type StatusLaporan = 'Dilaporkan' | 'Diproses' | 'Selesai';

const warnaStatus: Record<StatusLaporan, string> = {
    Dilaporkan: warnaBadge.kuning,
    Diproses: warnaBadge.biru,
    Selesai: warnaBadge.hijau,
};

export function StatusLaporanBadge({ status, keputusan = null }: { status: string; keputusan?: string | null }) {
    const warna = warnaStatus[status as StatusLaporan] ?? warnaBadge.abu;

    return (
        <span className="inline-flex flex-wrap items-center gap-1.5">
            <span className={`${badge} ${warna}`}>{status}</span>
            {keputusan && (
                <span
                    className={`${badge} ${
                        keputusan === 'Kembalikan Dana' ? warnaBadge.ungu : keputusan === 'Bagi Dana' ? warnaBadge.toska : warnaBadge.abu
                    }`}
                >
                    {keputusan}
                </span>
            )}
        </span>
    );
}
