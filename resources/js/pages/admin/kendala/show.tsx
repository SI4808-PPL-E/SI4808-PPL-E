import InputError from '@/components/input-error';
import { StatusLaporanBadge } from '@/components/kendala/status-laporan-badge';
import { formatRupiah, formatWaktu, StatusTagihanBadge } from '@/components/pembayaran/tagihan-ui';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { type ReactNode, useState } from 'react';

type Laporan = {
    id: number;
    pelapor: string;
    kategori: string;
    deskripsi: string;
    status: string;
    keputusan: string | null;
    tanggapan_admin: string | null;
    dibuat: string | null;
    diperbarui: string | null;
};

type Tinjauan = {
    proyek: { id: number; status: string | null; harga: string; tgl_mulai: string | null; klien: string; freelancer: string };
    tagihan: {
        id: number;
        status: string;
        total: string;
        waktu_bayar: string | null;
        waktu_lepas: string | null;
        waktu_kembali: string | null;
    } | null;
    milestone: {
        per_status: { status: string; jumlah: number }[];
        daftar: { urutan: number; status: string | null; jumlah_bukti: number }[];
    };
    jumlah_diskusi: number;
};

type Peristiwa = {
    id: number;
    waktu: string | null;
    peristiwa: string;
    entitas: string;
    status_lama: string | null;
    status_baru: string | null;
    keputusan: string | null;
    pelaku: string;
};

type Props = {
    laporan: Laporan;
    tinjauan: Tinjauan;
    timeline: Peristiwa[];
    izin: { proses: boolean; putuskan: boolean };
    opsiKeputusan: string[];
    minTanggapan: number;
};

type Dialogku = 'proses' | 'putuskan' | null;

function Baris({ label, nilai }: { label: string; nilai: ReactNode }) {
    return (
        <div className="flex items-center justify-between gap-4 py-2">
            <dt className="text-muted-foreground text-sm">{label}</dt>
            <dd className="text-right text-sm tabular-nums">{nilai}</dd>
        </div>
    );
}

export default function TinjauKendala({ laporan, tinjauan, timeline, izin, opsiKeputusan, minTanggapan }: Props) {
    const { errors } = usePage<{ errors: Record<string, string> }>().props;
    const [dialog, setDialog] = useState<Dialogku>(null);
    const [memproses, setMemproses] = useState(false);
    const form = useForm({ keputusan: '', tanggapan_admin: '', konfirmasi: true });

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Tangani Kendala', href: '/admin/kendala' },
        { title: `LK-${laporan.id}`, href: `/admin/kendala/${laporan.id}` },
    ];

    const proses = () => {
        router.patch(
            route('admin.kendala.proses', laporan.id),
            { konfirmasi: true },
            {
                preserveScroll: true,
                onStart: () => setMemproses(true),
                onFinish: () => {
                    setMemproses(false);
                    setDialog(null);
                },
            },
        );
    };

    const putuskan = () => {
        form.patch(route('admin.kendala.putuskan', laporan.id), {
            preserveScroll: true,
            onFinish: () => setDialog(null),
        });
    };

    const tanggapanCukup = form.data.tanggapan_admin.trim().length >= minTanggapan;
    const refund = form.data.keputusan === 'Kembalikan Dana';
    const pesanGalat = errors.laporan ?? errors.keputusan ?? errors.konfirmasi;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Tinjau Kendala LK-${laporan.id}`} />

            <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-4">
                <div className="flex flex-col gap-1">
                    <Link href={route('admin.kendala.index')} className="text-muted-foreground text-sm hover:underline">
                        ← Kembali ke antrean
                    </Link>
                    <div className="flex flex-wrap items-center gap-3">
                        <h1 className="text-xl font-semibold">Laporan LK-{laporan.id}</h1>
                        <StatusLaporanBadge status={laporan.status} keputusan={laporan.keputusan} />
                    </div>
                    <p className="text-muted-foreground text-sm">
                        Dilaporkan oleh {laporan.pelapor} · {formatWaktu(laporan.dibuat)}
                    </p>
                </div>

                {pesanGalat && <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{pesanGalat}</div>}

                <section className="rounded-xl border p-5">
                    <h2 className="text-sm font-semibold">{laporan.kategori}</h2>
                    <p className="mt-3 text-sm whitespace-pre-line">{laporan.deskripsi}</p>
                </section>

                <div className="grid gap-6 md:grid-cols-2">
                    <section className="rounded-xl border p-5">
                        <h2 className="mb-2 text-sm font-semibold">Proyek #{tinjauan.proyek.id}</h2>
                        <dl className="divide-y">
                            <Baris label="Status proyek" nilai={tinjauan.proyek.status ?? '-'} />
                            <Baris label="Klien" nilai={tinjauan.proyek.klien} />
                            <Baris label="Freelancer" nilai={tinjauan.proyek.freelancer} />
                            <Baris label="Harga disepakati" nilai={formatRupiah(tinjauan.proyek.harga)} />
                            <Baris label="Mulai" nilai={formatWaktu(tinjauan.proyek.tgl_mulai)} />
                        </dl>
                    </section>

                    <section className="rounded-xl border p-5">
                        <h2 className="mb-2 text-sm font-semibold">Tagihan escrow</h2>
                        {tinjauan.tagihan ? (
                            <dl className="divide-y">
                                <Baris label="Tagihan" nilai={`INV-${tinjauan.tagihan.id}`} />
                                <Baris label="Status" nilai={<StatusTagihanBadge status={tinjauan.tagihan.status} />} />
                                <Baris label="Total" nilai={formatRupiah(tinjauan.tagihan.total)} />
                                <Baris label="Disetor" nilai={formatWaktu(tinjauan.tagihan.waktu_bayar)} />
                                {tinjauan.tagihan.waktu_lepas && <Baris label="Dilepas" nilai={formatWaktu(tinjauan.tagihan.waktu_lepas)} />}
                                {tinjauan.tagihan.waktu_kembali && <Baris label="Dikembalikan" nilai={formatWaktu(tinjauan.tagihan.waktu_kembali)} />}
                            </dl>
                        ) : (
                            <div className="text-muted-foreground rounded-lg border border-dashed p-6 text-center text-sm">
                                Proyek ini belum memiliki tagihan escrow.
                            </div>
                        )}
                    </section>
                </div>

                <section className="rounded-xl border p-5">
                    <h2 className="text-sm font-semibold">Ringkasan pengerjaan</h2>
                    <p className="text-muted-foreground mt-1 text-xs">
                        Isi bukti kerja dan percakapan diskusi hanya dapat dibaca partisipan proyek. Admin melihat ringkasan jumlah.
                    </p>

                    <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-6">
                        {tinjauan.milestone.per_status.map((s) => (
                            <div key={s.status} className="rounded-lg border p-3">
                                <div className="text-muted-foreground text-xs">{s.status}</div>
                                <div className="text-lg font-semibold tabular-nums">{s.jumlah}</div>
                            </div>
                        ))}
                        <div className="rounded-lg border p-3">
                            <div className="text-muted-foreground text-xs">Pesan diskusi</div>
                            <div className="text-lg font-semibold tabular-nums">{tinjauan.jumlah_diskusi}</div>
                        </div>
                    </div>

                    {tinjauan.milestone.daftar.length === 0 ? (
                        <div className="text-muted-foreground mt-4 rounded-lg border border-dashed p-6 text-center text-sm">
                            Proyek ini belum memiliki milestone.
                        </div>
                    ) : (
                        <table className="mt-4 w-full text-left text-sm">
                            <thead className="text-muted-foreground text-xs">
                                <tr>
                                    <th className="py-2 font-semibold">Milestone</th>
                                    <th className="py-2 font-semibold">Status</th>
                                    <th className="py-2 text-right font-semibold">Jumlah bukti</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {tinjauan.milestone.daftar.map((m) => (
                                    <tr key={m.urutan}>
                                        <td className="py-2">Milestone {m.urutan}</td>
                                        <td className="py-2">{m.status ?? '-'}</td>
                                        <td className="py-2 text-right tabular-nums">{m.jumlah_bukti}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </section>

                <section className="rounded-xl border p-5">
                    <h2 className="mb-4 text-sm font-semibold">Timeline transaksi</h2>
                    {timeline.length === 0 ? (
                        <div className="text-muted-foreground rounded-lg border border-dashed p-6 text-center text-sm">
                            Belum ada peristiwa tercatat untuk proyek ini.
                        </div>
                    ) : (
                        <ol className="relative border-l pl-5">
                            {timeline.map((p) => (
                                <li key={p.id} className="mb-5 last:mb-0">
                                    <span className="bg-primary absolute -left-[5px] mt-1.5 h-2.5 w-2.5 rounded-full" />
                                    <div className="text-sm font-medium">
                                        {p.peristiwa}
                                        {p.keputusan ? `: ${p.keputusan}` : ''}
                                    </div>
                                    <div className="text-muted-foreground text-xs">
                                        {p.entitas}
                                        {p.status_baru ? ` · ${p.status_lama ? `${p.status_lama} → ` : ''}${p.status_baru}` : ''}
                                    </div>
                                    <div className="text-muted-foreground text-xs">
                                        {p.pelaku} · {formatWaktu(p.waktu)}
                                    </div>
                                </li>
                            ))}
                        </ol>
                    )}
                </section>

                {laporan.status === 'Selesai' ? (
                    <section className="rounded-xl border p-5">
                        <h2 className="mb-2 text-sm font-semibold">Keputusan: {laporan.keputusan}</h2>
                        <p className="text-sm whitespace-pre-line">{laporan.tanggapan_admin}</p>
                        <p className="text-muted-foreground mt-2 text-xs">Diputuskan {formatWaktu(laporan.diperbarui)}</p>
                    </section>
                ) : izin.proses ? (
                    <section className="flex flex-col gap-3 rounded-xl border p-5 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-muted-foreground text-sm">Tandai laporan sebagai Diproses sebelum memberi keputusan.</p>
                        <Button onClick={() => setDialog('proses')}>Proses Laporan</Button>
                    </section>
                ) : (
                    izin.putuskan && (
                        <section className="flex flex-col gap-4 rounded-xl border p-5">
                            <h2 className="text-sm font-semibold">Keputusan</h2>
                            <div className="grid gap-2 sm:grid-cols-2">
                                {opsiKeputusan.map((k) => (
                                    <label
                                        key={k}
                                        className={`flex cursor-pointer flex-col gap-1 rounded-lg border p-3 text-sm ${
                                            form.data.keputusan === k ? 'border-primary ring-primary/30 ring-2' : ''
                                        }`}
                                    >
                                        <span className="flex items-center gap-2 font-medium">
                                            <input
                                                type="radio"
                                                name="keputusan"
                                                value={k}
                                                checked={form.data.keputusan === k}
                                                onChange={() => form.setData('keputusan', k)}
                                            />
                                            {k}
                                        </span>
                                        <span className="text-muted-foreground text-xs">
                                            {k === 'Kembalikan Dana'
                                                ? 'Proyek dihentikan dan dana escrow dikembalikan ke Klien.'
                                                : 'Laporan ditutup, proyek berlanjut, dana tetap ditahan.'}
                                        </span>
                                    </label>
                                ))}
                            </div>
                            <InputError message={form.errors.keputusan} />

                            <div className="grid gap-2">
                                <Label htmlFor="tanggapan_admin">Tanggapan keputusan</Label>
                                <Textarea
                                    id="tanggapan_admin"
                                    rows={4}
                                    maxLength={2000}
                                    value={form.data.tanggapan_admin}
                                    onChange={(e) => form.setData('tanggapan_admin', e.target.value)}
                                    placeholder={`Wajib diisi, minimal ${minTanggapan} karakter. Tanggapan terlihat oleh Klien dan Freelancer.`}
                                />
                                <InputError message={form.errors.tanggapan_admin} />
                            </div>

                            <div className="flex justify-end">
                                <Button disabled={!form.data.keputusan || !tanggapanCukup} onClick={() => setDialog('putuskan')}>
                                    Simpan Keputusan
                                </Button>
                            </div>
                        </section>
                    )
                )}
            </div>

            <Dialog open={dialog !== null} onOpenChange={(buka) => !buka && !memproses && !form.processing && setDialog(null)}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>{dialog === 'proses' ? 'Proses laporan ini?' : `Putuskan: ${form.data.keputusan}?`}</DialogTitle>
                        <DialogDescription>
                            {dialog === 'proses'
                                ? 'Status laporan berubah menjadi Diproses dan terlihat oleh Klien serta Freelancer.'
                                : refund
                                  ? `Proyek #${tinjauan.proyek.id} akan dihentikan dan dana escrow ${formatRupiah(tinjauan.tagihan?.total)} dikembalikan ke Klien (simulasi). Keputusan tidak dapat diubah.`
                                  : 'Laporan ditutup dan proyek berlanjut. Dana tetap ditahan di escrow. Keputusan tidak dapat diubah.'}
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" disabled={memproses || form.processing} onClick={() => setDialog(null)}>
                            Kembali
                        </Button>
                        <Button
                            variant={dialog === 'putuskan' && refund ? 'destructive' : 'default'}
                            disabled={memproses || form.processing}
                            onClick={dialog === 'proses' ? proses : putuskan}
                        >
                            {memproses || form.processing ? 'Memproses...' : dialog === 'proses' ? 'Ya, proses' : 'Ya, simpan keputusan'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
