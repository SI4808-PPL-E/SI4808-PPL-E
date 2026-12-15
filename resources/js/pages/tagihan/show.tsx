import { type RincianBagiDana, RincianBagiDanaTabel } from '@/components/kendala/rincian-bagi-dana';
import { ArsipTagihanDialog } from '@/components/pembayaran/arsip-tagihan-dialog';
import { formatPersen, formatRupiah, formatWaktu, StatusTagihanBadge } from '@/components/pembayaran/tagihan-ui';
import JobMateProyekShell from '@/components/proyek/jobmate-proyek-shell';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';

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
    jatuh_tempo: string | null;
    waktu_bayar: string | null;
    waktu_lepas: string | null;
    waktu_kembali: string | null;
    waktu_batal: string | null;
    diarsipkan_pada: string | null;
    lewat_jatuh_tempo: boolean;
    bagi_dana: (RincianBagiDana & { laporan_id: number }) | null;
};

type Props = {
    tagihan: Tagihan;
    izin: { setor: boolean; batal: boolean; arsip: boolean };
};

type Aksi = 'setor' | 'batal' | null;

function Baris({ label, nilai, tebal = false }: { label: string; nilai: string; tebal?: boolean }) {
    return (
        <div className="flex items-center justify-between gap-4 py-2.5">
            <dt className="text-sm text-[#5A6270]">{label}</dt>
            <dd className={`text-right text-sm tabular-nums ${tebal ? 'text-base font-bold text-[#0F1115]' : 'text-[#0F1115]'}`}>{nilai}</dd>
        </div>
    );
}

export default function RincianTagihan({ tagihan, izin }: Props) {
    const { errors } = usePage<{ errors: Record<string, string> }>().props;
    const [aksi, setAksi] = useState<Aksi>(null);
    const [memproses, setMemproses] = useState(false);
    const [arsipDibuka, setArsipDibuka] = useState(false);

    const jalankan = () => {
        if (!aksi) return;
        const opsi = {
            preserveScroll: true,
            onStart: () => setMemproses(true),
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

    const pesanGalat = errors.tagihan ?? errors.konfirmasi;

    return (
        <JobMateProyekShell activeNav="proyek">
            <Head title={`Tagihan INV-${tagihan.id}`} />

            <div className="mx-auto w-full max-w-[880px] flex-1 px-5 pt-6 pb-16 sm:px-8">
                <div className="flex flex-col gap-6">
                    <div className="flex flex-col gap-1">
                        <Link href={route('tagihan.index')} className="text-sm text-[#5A6270] hover:text-[#0F1115]">
                            ← Kembali ke daftar tagihan
                        </Link>
                        <div className="flex flex-wrap items-center gap-3">
                            <h1 className="text-2xl font-bold tracking-tight text-[#0F1115]">Tagihan INV-{tagihan.id}</h1>
                            <StatusTagihanBadge status={tagihan.status} lewatJatuhTempo={tagihan.lewat_jatuh_tempo} />
                            {tagihan.diarsipkan_pada && (
                                <span className="inline-flex items-center rounded-full border border-gray-200 bg-white px-2.5 py-0.5 text-xs font-semibold text-gray-600">
                                    Diarsipkan
                                </span>
                            )}
                        </div>
                        <p className="text-sm text-[#5A6270]">
                            Proyek #{tagihan.proyek_id} · {tagihan.klien} dan {tagihan.freelancer}
                            {tagihan.status_proyek ? ` · Status proyek: ${tagihan.status_proyek}` : ''}
                        </p>
                    </div>

                    {pesanGalat && <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{pesanGalat}</div>}

                    {tagihan.lewat_jatuh_tempo && (
                        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                            Batas waktu setoran sudah lewat. Tagihan dan proyek akan dibatalkan otomatis oleh sistem.
                        </div>
                    )}

                    <section className="rounded-xl border border-[#E5E7EB] p-5">
                        <h2 className="mb-2 text-sm font-semibold text-[#0F1115]">Rincian Pembayaran</h2>
                        <dl className="divide-y divide-[#E5E7EB]">
                            <Baris label="Nominal proyek" nilai={formatRupiah(tagihan.nominal_proyek)} />
                            <Baris
                                label={`Biaya layanan Klien (${formatPersen(tagihan.persen_biaya_klien)})`}
                                nilai={formatRupiah(tagihan.biaya_klien)}
                            />
                            <Baris label="Total setoran" nilai={formatRupiah(tagihan.total)} tebal />
                        </dl>
                        <p className="mt-3 text-xs text-[#5A6270]">
                            Biaya layanan Freelancer ({formatPersen(tagihan.persen_biaya_freelancer)} = {formatRupiah(tagihan.biaya_freelancer)})
                            dipotong dari nominal proyek saat dana dilepas, bukan ditagihkan ke Klien.
                        </p>
                    </section>

                    {tagihan.bagi_dana && (
                        <section className="rounded-xl border border-[#E5E7EB] p-5">
                            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                                <h2 className="text-sm font-semibold text-[#0F1115]">Rincian Bagi Dana</h2>
                                <Link href={route('kendala.show', tagihan.bagi_dana.laporan_id)} className="text-xs text-[#5A6270] underline">
                                    Lihat laporan LK-{tagihan.bagi_dana.laporan_id}
                                </Link>
                            </div>
                            <p className="mb-3 text-xs text-[#5A6270]">Dana escrow dibagi atas keputusan Admin pada laporan kendala.</p>
                            <RincianBagiDanaTabel rincian={tagihan.bagi_dana} />
                        </section>
                    )}

                    <section className="rounded-xl border border-[#E5E7EB] p-5">
                        <h2 className="mb-2 text-sm font-semibold text-[#0F1115]">Waktu</h2>
                        <dl className="divide-y divide-[#E5E7EB]">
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
                                <Button variant="outline" onClick={() => setArsipDibuka(true)}>
                                    Arsipkan Tagihan
                                </Button>
                            )}
                            {izin.batal && (
                                <Button variant="outline" onClick={() => setAksi('batal')}>
                                    Batalkan Tagihan
                                </Button>
                            )}
                            {izin.setor && <Button onClick={() => setAksi('setor')}>Setor Dana (Simulasi)</Button>}
                        </div>
                    )}
                </div>
            </div>

            <Dialog open={aksi !== null} onOpenChange={(buka) => !buka && !memproses && setAksi(null)}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>{aksi === 'setor' ? 'Setor dana ke escrow?' : 'Batalkan tagihan?'}</DialogTitle>
                        <DialogDescription>
                            {aksi === 'setor'
                                ? `Dana ${formatRupiah(tagihan.total)} akan ditahan di escrow (simulasi) dan proyek langsung berstatus Berjalan.`
                                : 'Tagihan dibatalkan dan proyek ikut dibatalkan. Tindakan ini tidak dapat diurungkan.'}
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" disabled={memproses} onClick={() => setAksi(null)}>
                            Kembali
                        </Button>
                        <Button variant={aksi === 'batal' ? 'destructive' : 'default'} disabled={memproses} onClick={jalankan}>
                            {memproses ? 'Memproses...' : aksi === 'setor' ? 'Ya, setor dana' : 'Ya, batalkan'}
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
