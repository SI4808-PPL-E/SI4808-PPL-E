import {
    kartu,
    kartuKosong,
    pemisah,
    pilAktif,
    pilNonaktif,
    tabelBaris,
    tabelKepala,
    tautan,
    teksSekunder,
    tombolUtama,
} from '@/components/modul6/theme';
import { ArsipTagihanDialog } from '@/components/pembayaran/arsip-tagihan-dialog';
import { formatRupiah, formatWaktu, Paginasi, type Paginated, StatusTagihanBadge } from '@/components/pembayaran/tagihan-ui';
import JobMateProyekShell from '@/components/proyek/jobmate-proyek-shell';
import { Button } from '@/components/ui/button';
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
    dapat_disetor: boolean;
    dapat_diarsipkan: boolean;
};

type Props = {
    tagihan: Paginated<BarisTagihan>;
    peran: 'Klien' | 'Freelancer';
    filter: { status: string | null };
    daftarStatus: string[];
};

export default function DaftarTagihan({ tagihan, peran, filter, daftarStatus }: Props) {
    const isKlien = peran === 'Klien';
    const [akanDiarsipkan, setAkanDiarsipkan] = useState<BarisTagihan | null>(null);
    const opsiFilter: (string | null)[] = [null, ...daftarStatus];
    const kelasPil = (aktif: boolean) => (aktif ? pilAktif : pilNonaktif);

    return (
        <JobMateProyekShell activeNav="proyek" themeVariant="arctic">
            <Head title="Tagihan Escrow" />

            <div className="mx-auto w-full max-w-[1280px] flex-1 px-5 pt-6 pb-16 sm:px-8 lg:pr-12 lg:pl-16">
                <div className="flex flex-col gap-6">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight sm:text-[28px]">Tagihan Escrow</h1>
                        <p className={`mt-1 text-sm ${teksSekunder}`}>
                            {isKlien
                                ? 'Setor dana proyek sebelum batas waktu agar proyek dapat dimulai. Seluruh transaksi bersifat simulasi.'
                                : 'Pantau status pendanaan proyek Anda. Proyek berjalan setelah Klien menyetor dana ke escrow.'}
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-2" role="group" aria-label="Filter status tagihan">
                        {opsiFilter.map((s) => (
                            <Link
                                key={s ?? 'semua'}
                                href={route('tagihan.index', s ? { status: s } : {})}
                                preserveScroll
                                aria-current={filter.status === s ? 'true' : undefined}
                                className={kelasPil(filter.status === s)}
                            >
                                {s ?? 'Semua'}
                            </Link>
                        ))}
                    </div>

                    <p className={`text-xs ${teksSekunder}`} role="status">
                        Menampilkan {tagihan.data.length} dari {tagihan.total} tagihan
                        {filter.status ? ` berstatus ${filter.status}` : ''}.
                    </p>

                    {tagihan.data.length === 0 ? (
                        <div className={kartuKosong}>
                            {filter.status
                                ? `Tidak ada tagihan berstatus ${filter.status}. Pilih "Semua" untuk melihat seluruh riwayat.`
                                : 'Belum ada tagihan. Tagihan terbit otomatis saat lamaran Freelance dikonfirmasi.'}
                        </div>
                    ) : (
                        <div className={`overflow-x-auto ${kartu}`}>
                            <table className="w-full min-w-[640px] text-left text-sm">
                                <thead className={tabelKepala}>
                                    <tr>
                                        <th className="px-5 py-3.5 font-semibold">Tagihan</th>
                                        <th className="px-5 py-3.5 font-semibold">{isKlien ? 'Freelancer' : 'Klien'}</th>
                                        <th className="px-5 py-3.5 text-right font-semibold">Total</th>
                                        <th className="px-5 py-3.5 font-semibold">Batas Setoran</th>
                                        <th className="px-5 py-3.5 font-semibold">Status</th>
                                        <th scope="col" className="px-5 py-3.5 text-right font-semibold">
                                            Aksi
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className={pemisah}>
                                    {tagihan.data.map((t) => (
                                        <tr key={t.id} className={tabelBaris}>
                                            <td className="px-5 py-4">
                                                <div className="font-semibold">INV-{t.id}</div>
                                                <div className={`text-xs ${teksSekunder}`}>Proyek #{t.proyek_id}</div>
                                            </td>
                                            <td className="px-5 py-4">{t.mitra}</td>
                                            <td className="px-5 py-4 text-right font-semibold whitespace-nowrap tabular-nums">
                                                {formatRupiah(t.total)}
                                            </td>
                                            <td className={`px-5 py-4 ${teksSekunder}`}>{formatWaktu(t.jatuh_tempo)}</td>
                                            <td className="px-5 py-4">
                                                <StatusTagihanBadge status={t.status} lewatJatuhTempo={t.lewat_jatuh_tempo} />
                                            </td>
                                            <td className="px-5 py-4 text-right whitespace-nowrap">
                                                {t.dapat_disetor && (
                                                    <Button asChild className={`mr-3 min-h-11 ${tombolUtama}`}>
                                                        <Link
                                                            href={route('tagihan.show', { invoice: t.id, aksi: 'simulasi' })}
                                                            aria-label={`Simulasi Pembayaran INV-${t.id}`}
                                                        >
                                                            Simulasi Pembayaran
                                                        </Link>
                                                    </Button>
                                                )}
                                                {t.dapat_diarsipkan && (
                                                    <button
                                                        type="button"
                                                        onClick={() => setAkanDiarsipkan(t)}
                                                        className={`mr-4 text-sm font-semibold hover:underline ${teksSekunder}`}
                                                    >
                                                        Arsipkan
                                                    </button>
                                                )}
                                                <Link href={route('tagihan.show', t.id)} className={`text-sm ${tautan}`}>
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
