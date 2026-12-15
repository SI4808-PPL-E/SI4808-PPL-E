import { ArsipTagihanDialog } from '@/components/pembayaran/arsip-tagihan-dialog';
import { formatRupiah, formatWaktu, Paginasi, type Paginated, StatusTagihanBadge } from '@/components/pembayaran/tagihan-ui';
import JobMateProyekShell from '@/components/proyek/jobmate-proyek-shell';
import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';

type BarisTagihan = {
    id: number;
    proyek_id: number;
    mitra: string;
    total: string;
    status: string;
    jatuh_tempo: string | null;
    lewat_jatuh_tempo: boolean;
    dapat_diarsipkan: boolean;
};

type Props = {
    tagihan: Paginated<BarisTagihan>;
    peran: 'Klien' | 'Freelancer';
};

export default function DaftarTagihan({ tagihan, peran }: Props) {
    const isKlien = peran === 'Klien';
    const [akanDiarsipkan, setAkanDiarsipkan] = useState<BarisTagihan | null>(null);

    return (
        <JobMateProyekShell activeNav="proyek">
            <Head title="Tagihan Escrow" />

            <div className="mx-auto w-full max-w-[1280px] flex-1 px-5 pt-6 pb-16 sm:px-8 lg:pr-12 lg:pl-16">
                <div className="flex flex-col gap-6">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-[#0F1115] sm:text-[28px]">Tagihan Escrow</h1>
                        <p className="mt-1 text-sm text-[#5A6270]">
                            {isKlien
                                ? 'Setor dana proyek sebelum batas waktu agar proyek dapat dimulai. Seluruh transaksi bersifat simulasi.'
                                : 'Pantau status pendanaan proyek Anda. Proyek berjalan setelah Klien menyetor dana ke escrow.'}
                        </p>
                    </div>

                    {tagihan.data.length === 0 ? (
                        <div className="rounded-xl border border-dashed border-[#E5E7EB] p-10 text-center text-sm text-[#5A6270]">
                            Belum ada tagihan. Tagihan terbit otomatis saat lamaran Freelance dikonfirmasi.
                        </div>
                    ) : (
                        <div className="overflow-x-auto rounded-xl border border-[#E5E7EB]">
                            <table className="w-full min-w-[640px] text-left text-sm">
                                <thead className="bg-[#F9F9FB] text-xs text-[#5A6270]">
                                    <tr>
                                        <th className="px-4 py-3 font-semibold">Tagihan</th>
                                        <th className="px-4 py-3 font-semibold">{isKlien ? 'Freelancer' : 'Klien'}</th>
                                        <th className="px-4 py-3 text-right font-semibold">Total</th>
                                        <th className="px-4 py-3 font-semibold">Batas Setoran</th>
                                        <th className="px-4 py-3 font-semibold">Status</th>
                                        <th className="px-4 py-3" />
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#E5E7EB]">
                                    {tagihan.data.map((t) => (
                                        <tr key={t.id}>
                                            <td className="px-4 py-3">
                                                <div className="font-semibold text-[#0F1115]">INV-{t.id}</div>
                                                <div className="text-xs text-[#5A6270]">Proyek #{t.proyek_id}</div>
                                            </td>
                                            <td className="px-4 py-3 text-[#0F1115]">{t.mitra}</td>
                                            <td className="px-4 py-3 text-right font-semibold text-[#0F1115] tabular-nums">
                                                {formatRupiah(t.total)}
                                            </td>
                                            <td className="px-4 py-3 text-[#5A6270]">{formatWaktu(t.jatuh_tempo)}</td>
                                            <td className="px-4 py-3">
                                                <StatusTagihanBadge status={t.status} lewatJatuhTempo={t.lewat_jatuh_tempo} />
                                            </td>
                                            <td className="px-4 py-3 text-right whitespace-nowrap">
                                                {t.dapat_diarsipkan && (
                                                    <button
                                                        type="button"
                                                        onClick={() => setAkanDiarsipkan(t)}
                                                        className="mr-4 text-sm font-semibold text-[#5A6270] hover:underline"
                                                    >
                                                        Arsipkan
                                                    </button>
                                                )}
                                                <Link
                                                    href={route('tagihan.show', t.id)}
                                                    className="text-sm font-semibold text-[#003739] hover:underline"
                                                >
                                                    Rincian
                                                </Link>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    <Paginasi data={tagihan} />
                </div>
            </div>

            <ArsipTagihanDialog
                url={akanDiarsipkan ? route('tagihan.arsip', akanDiarsipkan.id) : null}
                judul={`Arsipkan tagihan INV-${akanDiarsipkan?.id ?? ''}?`}
                deskripsi="Tagihan yang dibatalkan akan disembunyikan dari daftar Anda. Data tidak dihapus dan rincian tetap tersimpan. Alasan dicatat di log aktivitas."
                labelAksi="Ya, arsipkan"
                wajibAlasan
                onClose={() => setAkanDiarsipkan(null)}
            />
        </JobMateProyekShell>
    );
}
