/**
 * Badge status dan keputusan laporan kendala (PBI-M6-05), dipakai halaman Klien/Freelancer dan Admin.
 */

export type StatusLaporan = 'Dilaporkan' | 'Diproses' | 'Selesai';

const warnaStatus: Record<StatusLaporan, string> = {
    Dilaporkan: 'bg-amber-100 text-amber-800 border-amber-200',
    Diproses: 'bg-sky-100 text-sky-800 border-sky-200',
    Selesai: 'bg-emerald-100 text-emerald-800 border-emerald-200',
};

export function StatusLaporanBadge({ status, keputusan = null }: { status: string; keputusan?: string | null }) {
    const warna = warnaStatus[status as StatusLaporan] ?? 'bg-gray-100 text-gray-700 border-gray-200';

    return (
        <span className="inline-flex flex-wrap items-center gap-1.5">
            <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${warna}`}>{status}</span>
            {keputusan && (
                <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                        keputusan === 'Kembalikan Dana'
                            ? 'border-violet-200 bg-violet-50 text-violet-700'
                            : keputusan === 'Bagi Dana'
                              ? 'border-teal-200 bg-teal-50 text-teal-700'
                              : 'border-gray-200 bg-gray-50 text-gray-700'
                    }`}
                >
                    {keputusan}
                </span>
            )}
        </span>
    );
}
