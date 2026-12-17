import { type RincianBagiDana, RincianBagiDanaTabel } from '@/components/kendala/rincian-bagi-dana';
import { StatusLaporanBadge } from '@/components/kendala/status-laporan-badge';
import { garis, kartu, kartuKosong, tautan, teksSekunder } from '@/components/modul6/theme';
import { formatWaktu } from '@/components/pembayaran/tagihan-ui';
import JobMateProyekShell from '@/components/proyek/jobmate-proyek-shell';
import { Head, Link } from '@inertiajs/react';

type Laporan = {
    id: number;
    proyek_id: number;
    status_proyek: string | null;
    mitra: string;
    kategori: string;
    deskripsi: string;
    status: string;
    keputusan: string | null;
    tanggapan_admin: string | null;
    bagi_dana: RincianBagiDana | null;
    dibuat: string | null;
    diperbarui: string | null;
};

type Props = {
    laporan: Laporan;
    peran: 'Klien' | 'Freelancer';
};

const keteranganKeputusan: Record<string, string> = {
    'Kembalikan Dana': 'Proyek dihentikan dan dana escrow dikembalikan ke Klien (simulasi).',
    'Lanjutkan Proyek': 'Proyek dilanjutkan seperti biasa dan dana tetap ditahan di escrow.',
    'Bagi Dana':
        'Proyek dihentikan. Freelancer menerima nilai milestone yang sudah Done (dipotong biaya layanan Freelancer). Biaya layanan Klien atas bagian yang sudah selesai ditahan platform; sisa harga beserta biaya Klien atas bagian yang belum dikerjakan dikembalikan ke Klien (simulasi).',
};

export default function RincianLaporanKendala({ laporan, peran }: Props) {
    return (
        <JobMateProyekShell activeNav="proyek" themeVariant="arctic">
            <Head title={`Laporan Kendala LK-${laporan.id}`} />

            <div className="mx-auto w-full max-w-[880px] flex-1 px-5 pt-6 pb-16 sm:px-8">
                <div className="flex flex-col gap-6">
                    <div className="flex flex-col gap-1">
                        <Link href={route('kendala.index')} className={`text-sm ${tautan}`}>
                            ← Kembali ke daftar laporan
                        </Link>
                        <div className="flex flex-wrap items-center gap-3">
                            <h1 className="text-2xl font-bold tracking-tight">Laporan LK-{laporan.id}</h1>
                            <StatusLaporanBadge status={laporan.status} keputusan={laporan.keputusan} />
                        </div>
                        <p className={`text-sm ${teksSekunder}`}>
                            Proyek #{laporan.proyek_id} · {peran === 'Klien' ? 'Freelancer' : 'Klien'}: {laporan.mitra}
                            {laporan.status_proyek ? ` · Status proyek: ${laporan.status_proyek}` : ''}
                        </p>
                    </div>

                    <section className={`${kartu} p-5 sm:p-6`}>
                        <h2 className="text-base font-semibold">{laporan.kategori}</h2>
                        <p className={`mt-1 text-xs ${teksSekunder}`}>Dilaporkan {formatWaktu(laporan.dibuat)}</p>
                        <p className="mt-3 text-sm whitespace-pre-line">{laporan.deskripsi}</p>
                    </section>

                    <section className={`${kartu} p-5 sm:p-6`}>
                        <h2 className="mb-2 text-base font-semibold">Tanggapan Admin</h2>
                        {laporan.status === 'Selesai' && laporan.keputusan ? (
                            <div className="flex flex-col gap-2">
                                <p className="text-sm font-semibold">Keputusan: {laporan.keputusan}</p>
                                <p className={`text-xs leading-relaxed ${teksSekunder}`}>{keteranganKeputusan[laporan.keputusan]}</p>
                                <p className="text-sm whitespace-pre-line">{laporan.tanggapan_admin}</p>
                                <p className={`text-xs leading-relaxed ${teksSekunder}`}>Diputuskan {formatWaktu(laporan.diperbarui)}</p>
                                {laporan.bagi_dana && (
                                    <div className={`mt-2 border-t pt-4 ${garis}`}>
                                        <h3 className="mb-2 text-sm font-semibold">Rincian Bagi Dana</h3>
                                        <RincianBagiDanaTabel rincian={laporan.bagi_dana} />
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className={kartuKosong}>
                                {laporan.status === 'Diproses'
                                    ? 'Admin sedang meninjau laporan ini. Keputusan dan tanggapan akan tampil di sini.'
                                    : 'Laporan menunggu ditinjau Admin.'}
                            </div>
                        )}
                    </section>
                </div>
            </div>
        </JobMateProyekShell>
    );
}
