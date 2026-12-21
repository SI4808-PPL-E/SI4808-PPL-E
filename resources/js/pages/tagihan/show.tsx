import { type RincianBagiDana, RincianBagiDanaTabel } from '@/components/kendala/rincian-bagi-dana';
import {
    badge,
    dialog,
    kartu,
    kotakGalat,
    kotakPeringatan,
    pemisah,
    tautan,
    teksAksen,
    teksSekunder,
    tombolBahaya,
    tombolGaris,
    tombolUtama,
    warnaBadge,
} from '@/components/modul6/theme';
import { ArsipTagihanDialog } from '@/components/pembayaran/arsip-tagihan-dialog';
import { ProgresEscrow } from '@/components/pembayaran/progres-escrow';
import { formatPersen, formatRupiah, formatWaktu, StatusTagihanBadge } from '@/components/pembayaran/tagihan-ui';
import JobMateProyekShell from '@/components/proyek/jobmate-proyek-shell';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Head, Link, router, usePage, usePoll } from '@inertiajs/react';
import { useEffect, useState } from 'react';

const INTERVAL_POLLING_MS = 15_000;
const STATUS_BELUM_FINAL = ['Belum Dibayar', 'Dana Ditahan'];

type Tagihan = {
    id: number;
    proyek_id: number;
    status_proyek: string | null;
    klien: string;
    freelancer: string;
    nominal_proyek: string;
    persen_biaya_klien: string;
    biaya_klien: string;
    persen_biaya_freelancer: string;
    biaya_freelancer: string;
    total: string;
    status: string;
    waktu_terbit: string | null;
    jatuh_tempo: string | null;
    waktu_bayar: string | null;
    waktu_lepas: string | null;
    waktu_kembali: string | null;
    waktu_batal: string | null;
    diarsipkan_pada: string | null;
    lewat_jatuh_tempo: boolean;
    kendala_aktif: boolean;
    bagi_dana: (RincianBagiDana & { laporan_id: number }) | null;
};

type Props = {
    tagihan: Tagihan;
    izin: { setor: boolean; batal: boolean; arsip: boolean };
    buka_simulasi: boolean;
};

type Aksi = 'setor' | 'batal' | null;

function Baris({ label, nilai, tebal = false }: { label: string; nilai: string; tebal?: boolean }) {
    return (
        <div className="flex items-center justify-between gap-4 py-2.5">
            <dt className={`text-sm ${teksSekunder}`}>{label}</dt>
            <dd className={`text-right tabular-nums ${tebal ? `text-xl font-bold ${teksAksen}` : 'text-sm'}`}>{nilai}</dd>
        </div>
    );
}

export default function RincianTagihan({ tagihan, izin, buka_simulasi }: Props) {
    const { errors } = usePage<{ errors: Record<string, string> }>().props;
    const [aksi, setAksi] = useState<Aksi>(buka_simulasi && izin.setor ? 'setor' : null);
    const [memproses, setMemproses] = useState(false);
    const [arsipDibuka, setArsipDibuka] = useState(false);
    // Reload parsial mengosongkan props.errors, jadi galat aksi disimpan agar tidak hilang saat polling.
    const [galatAksi, setGalatAksi] = useState<Record<string, string>>({});

    // izin ikut dimuat agar tombol aksi selalu sesuai status terbaru.
    const { start, stop } = usePoll(INTERVAL_POLLING_MS, { only: ['tagihan', 'izin'] }, { autoStart: false });
    const belumFinal = STATUS_BELUM_FINAL.includes(tagihan.status);

    useEffect(() => {
        if (belumFinal) {
            start();
        } else {
            stop();
        }
    }, [belumFinal, start, stop]);

    const jalankan = () => {
        if (!aksi || (aksi === 'setor' && !izin.setor)) return;
        const opsi = {
            preserveScroll: true,
            onStart: () => {
                setMemproses(true);
                setGalatAksi({});
            },
            onError: setGalatAksi,
            onFinish: () => {
                setMemproses(false);
                setAksi(null);
            },
        };

        if (aksi === 'setor') {
            router.post(route('tagihan.setor', tagihan.id), { konfirmasi: true }, opsi);
        } else {
            router.patch(route('tagihan.batal', tagihan.id), { konfirmasi: true }, opsi);
        }
    };

    const pesanGalat = errors.tagihan ?? errors.konfirmasi ?? galatAksi.tagihan ?? galatAksi.konfirmasi;

    return (
        <JobMateProyekShell activeNav="proyek" themeVariant="arctic">
            <Head title={`Tagihan INV-${tagihan.id}`} />

            <div className="mx-auto w-full max-w-[880px] flex-1 px-5 pt-6 pb-16 sm:px-8">
                <div className="flex flex-col gap-6">
                    <div className="flex flex-col gap-1">
                        <Link href={route('tagihan.index')} className={`text-sm ${tautan}`}>
                            ← Kembali ke daftar tagihan
                        </Link>
                        <div className="flex flex-wrap items-center gap-3">
                            <h1 className="text-2xl font-bold tracking-tight">Tagihan INV-{tagihan.id}</h1>
                            <StatusTagihanBadge status={tagihan.status} lewatJatuhTempo={tagihan.lewat_jatuh_tempo} />
                            {tagihan.diarsipkan_pada && <span className={`${badge} ${warnaBadge.abu}`}>Diarsipkan</span>}
                        </div>
                        <p className={`text-sm ${teksSekunder}`}>
                            Proyek #{tagihan.proyek_id} · {tagihan.klien} dan {tagihan.freelancer}
                            {tagihan.status_proyek ? ` · Status proyek: ${tagihan.status_proyek}` : ''}
                        </p>
                    </div>

                    {pesanGalat && <div className={kotakGalat}>{pesanGalat}</div>}

                    {tagihan.lewat_jatuh_tempo && (
                        <div className={kotakPeringatan}>
                            Batas waktu setoran sudah lewat. Tagihan dan proyek akan dibatalkan otomatis oleh sistem.
                        </div>
                    )}

                    <ProgresEscrow tagihan={tagihan} />

                    <section className={`${kartu} p-5 sm:p-6`}>
                        <h2 className="mb-2 text-base font-semibold">Rincian Pembayaran</h2>
                        <dl className={pemisah}>
                            <Baris label="Nominal proyek" nilai={formatRupiah(tagihan.nominal_proyek)} />
                            <Baris
                                label={`Biaya layanan Klien (${formatPersen(tagihan.persen_biaya_klien)})`}
                                nilai={formatRupiah(tagihan.biaya_klien)}
                            />
                            <Baris label="Total setoran" nilai={formatRupiah(tagihan.total)} tebal />
                        </dl>
                        <p className={`mt-3 text-xs leading-relaxed ${teksSekunder}`}>
                            Biaya layanan Freelancer ({formatPersen(tagihan.persen_biaya_freelancer)} = {formatRupiah(tagihan.biaya_freelancer)})
                            dipotong dari nominal proyek saat dana dilepas, bukan ditagihkan ke Klien.
                        </p>
                    </section>

                    {tagihan.bagi_dana && (
                        <section className={`${kartu} p-5 sm:p-6`}>
                            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                                <h2 className="text-base font-semibold">Rincian Bagi Dana</h2>
                                <Link href={route('kendala.show', tagihan.bagi_dana.laporan_id)} className={`text-xs ${tautan}`}>
                                    Lihat laporan LK-{tagihan.bagi_dana.laporan_id}
                                </Link>
                            </div>
                            <p className={`mb-3 text-xs ${teksSekunder}`}>Dana escrow dibagi atas keputusan Admin pada laporan kendala.</p>
                            <RincianBagiDanaTabel rincian={tagihan.bagi_dana} />
                        </section>
                    )}

                    <section className={`${kartu} p-5 sm:p-6`}>
                        <h2 className="mb-2 text-base font-semibold">Waktu</h2>
                        <dl className={pemisah}>
                            <Baris label="Batas setoran" nilai={formatWaktu(tagihan.jatuh_tempo)} />
                            {tagihan.waktu_bayar && <Baris label="Disetor" nilai={formatWaktu(tagihan.waktu_bayar)} />}
                            {tagihan.waktu_lepas && <Baris label="Dana dilepas" nilai={formatWaktu(tagihan.waktu_lepas)} />}
                            {tagihan.waktu_kembali && (
                                <Baris
                                    label={tagihan.status === 'Dibagi' ? 'Dana dibagi' : 'Dana dikembalikan'}
                                    nilai={formatWaktu(tagihan.waktu_kembali)}
                                />
                            )}
                            {tagihan.waktu_batal && <Baris label="Dibatalkan" nilai={formatWaktu(tagihan.waktu_batal)} />}
                            {tagihan.diarsipkan_pada && <Baris label="Diarsipkan" nilai={formatWaktu(tagihan.diarsipkan_pada)} />}
                        </dl>
                    </section>

                    {(izin.setor || izin.batal || izin.arsip) && (
                        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                            {izin.arsip && (
                                <Button variant="outline" className={tombolGaris} onClick={() => setArsipDibuka(true)}>
                                    Arsipkan Tagihan
                                </Button>
                            )}
                            {izin.batal && (
                                <Button variant="outline" className={tombolGaris} onClick={() => setAksi('batal')}>
                                    Batalkan Tagihan
                                </Button>
                            )}
                            {izin.setor && (
                                <Button className={tombolUtama} onClick={() => setAksi('setor')}>
                                    Simulasi Pembayaran
                                </Button>
                            )}
                        </div>
                    )}
                </div>
            </div>

            <Dialog
                open={aksi !== null && (aksi !== 'setor' || izin.setor || memproses)}
                onOpenChange={(buka) => !buka && !memproses && setAksi(null)}
            >
                <DialogContent className={`${dialog} sm:max-w-md`}>
                    <DialogHeader>
                        <DialogTitle>{aksi === 'setor' ? 'Konfirmasi simulasi pembayaran' : 'Batalkan tagihan?'}</DialogTitle>
                        <DialogDescription className={teksSekunder}>
                            {aksi === 'setor'
                                ? `Dana virtual ${formatRupiah(tagihan.total)} akan ditahan di escrow dan proyek berubah menjadi Berjalan. Tidak ada uang sungguhan yang ditagih.`
                                : 'Tagihan dibatalkan dan proyek ikut dibatalkan. Tindakan ini tidak dapat diurungkan.'}
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-2 sm:gap-0">
                        <Button variant="outline" className={tombolGaris} disabled={memproses} onClick={() => setAksi(null)}>
                            Kembali
                        </Button>
                        <Button
                            variant={aksi === 'batal' ? 'destructive' : 'default'}
                            className={aksi === 'batal' ? tombolBahaya : tombolUtama}
                            disabled={memproses || (aksi === 'setor' && !izin.setor)}
                            onClick={jalankan}
                        >
                            {memproses ? 'Memproses...' : aksi === 'setor' ? 'Ya, simulasikan pembayaran' : 'Ya, batalkan'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <ArsipTagihanDialog
                url={arsipDibuka ? route('tagihan.arsip', tagihan.id) : null}
                judul={`Arsipkan tagihan INV-${tagihan.id}?`}
                deskripsi="Tagihan disembunyikan dari daftar tagihan Anda. Data tidak dihapus dan rincian tetap tersimpan. Alasan dicatat di log aktivitas."
                labelAksi="Ya, arsipkan"
                wajibAlasan
                onClose={() => setArsipDibuka(false)}
            />
        </JobMateProyekShell>
    );
}
