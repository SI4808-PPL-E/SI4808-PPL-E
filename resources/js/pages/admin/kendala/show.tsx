import InputError from '@/components/input-error';
import { type RincianBagiDana, RincianBagiDanaTabel } from '@/components/kendala/rincian-bagi-dana';
import { StatusLaporanBadge } from '@/components/kendala/status-laporan-badge';
import {
    garis,
    inputan,
    kartu,
    kartuKosong,
    dialog as kelasDialog,
    tautan as kelasTautan,
    kotakGalat,
    latarAdmin,
    panel,
    pemisah,
    pilihan,
    teksAksen,
    teksSekunder,
    tombolBahaya,
    tombolGaris,
    tombolUtama,
} from '@/components/modul6/theme';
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
    bagi_dana: RincianBagiDana | null;
    dibuat: string | null;
    diperbarui: string | null;
};

type PratinjauBagiDana = RincianBagiDana & { alasan_tolak: string | null };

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
        daftar: { urutan: number; judul: string; status: string | null; jumlah_bukti: number; bukti: Bukti[] }[];
    };
    diskusi: (Pesan & { balasan: Pesan[] })[];
};

type Bukti = {
    id: number;
    catatan_freelancer: string | null;
    umpan_balik_klien: string | null;
    tautan: string | null;
    dikirim_pada: string | null;
    nama_unduhan: string | null;
    unduh_url: string | null;
};

type Pesan = {
    id: number;
    user: string;
    created_at: string | null;
    is_deleted: boolean;
    pesan?: string;
    diubah?: boolean;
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
    pratinjauBagiDana: PratinjauBagiDana | null;
    timeline: Peristiwa[];
    izin: { proses: boolean; putuskan: boolean };
    opsiKeputusan: string[];
    minTanggapan: number;
};

type Dialogku = 'proses' | 'putuskan' | null;

const keteranganOpsi: Record<string, string> = {
    'Kembalikan Dana': 'Proyek dihentikan dan dana escrow dikembalikan ke Klien.',
    'Lanjutkan Proyek': 'Laporan ditutup, proyek berlanjut, dana tetap ditahan.',
    'Bagi Dana':
        'Proyek dihentikan; Freelancer menerima nilai milestone Done, biaya layanan Klien atas bagian selesai ditahan platform, sisa harga dan biaya Klien atas bagian yang belum dikerjakan dikembalikan ke Klien.',
};

function Baris({ label, nilai }: { label: string; nilai: ReactNode }) {
    return (
        <div className="flex items-center justify-between gap-4 py-2.5">
            <dt className={`text-sm ${teksSekunder}`}>{label}</dt>
            <dd className="text-right text-sm tabular-nums">{nilai}</dd>
        </div>
    );
}

// Lapis kedua di samping server: hanya tautan HTTP(S) yang dijadikan link.
function tautanAman(tautan: string | null): string | null {
    if (!tautan) return null;

    try {
        return ['http:', 'https:'].includes(new URL(tautan).protocol) ? tautan : null;
    } catch {
        return null;
    }
}

function ItemPesan({ pesan }: { pesan: Pesan }) {
    return (
        <div className="text-sm">
            <div className={`text-xs ${teksSekunder}`}>
                {pesan.user} · {formatWaktu(pesan.created_at)}
                {pesan.diubah ? ' · diubah' : ''}
            </div>
            {pesan.is_deleted ? (
                <p className={`mt-1 italic ${teksSekunder}`}>Pesan ini telah dihapus.</p>
            ) : (
                <p className="mt-1 whitespace-pre-line">{pesan.pesan}</p>
            )}
        </div>
    );
}

export default function TinjauKendala({ laporan, tinjauan, pratinjauBagiDana, timeline, izin, opsiKeputusan, minTanggapan }: Props) {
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
    const bagiDana = form.data.keputusan === 'Bagi Dana';
    const bagiDanaValid = pratinjauBagiDana !== null && pratinjauBagiDana.alasan_tolak === null;
    const alasanBagiDana = pratinjauBagiDana?.alasan_tolak ?? 'Bagi Dana hanya tersedia untuk proyek Berjalan dengan tagihan Dana Ditahan.';
    const pesanGalat = errors.laporan ?? errors.keputusan ?? errors.konfirmasi;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Tinjau Kendala LK-${laporan.id}`} />

            <div className={latarAdmin}>
                <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
                    <div className="flex flex-col gap-1">
                        <Link href={route('admin.kendala.index')} className={`text-sm ${kelasTautan}`}>
                            ← Kembali ke antrean
                        </Link>
                        <div className="flex flex-wrap items-center gap-3">
                            <h1 className="text-2xl font-bold tracking-tight">Laporan LK-{laporan.id}</h1>
                            <StatusLaporanBadge status={laporan.status} keputusan={laporan.keputusan} />
                        </div>
                        <p className={`text-sm ${teksSekunder}`}>
                            Dilaporkan oleh {laporan.pelapor} · {formatWaktu(laporan.dibuat)}
                        </p>
                    </div>

                    {pesanGalat && <div className={kotakGalat}>{pesanGalat}</div>}

                    <section className={`${kartu} p-5 sm:p-6`}>
                        <h2 className="text-base font-semibold">{laporan.kategori}</h2>
                        <p className="mt-3 text-sm whitespace-pre-line">{laporan.deskripsi}</p>
                    </section>

                    <div className="grid gap-6 md:grid-cols-2">
                        <section className={`${kartu} p-5 sm:p-6`}>
                            <h2 className="mb-2 text-base font-semibold">Proyek #{tinjauan.proyek.id}</h2>
                            <dl className={pemisah}>
                                <Baris label="Status proyek" nilai={tinjauan.proyek.status ?? '-'} />
                                <Baris label="Klien" nilai={tinjauan.proyek.klien} />
                                <Baris label="Freelancer" nilai={tinjauan.proyek.freelancer} />
                                <Baris label="Harga disepakati" nilai={formatRupiah(tinjauan.proyek.harga)} />
                                <Baris label="Mulai" nilai={formatWaktu(tinjauan.proyek.tgl_mulai)} />
                            </dl>
                        </section>

                        <section className={`${kartu} p-5 sm:p-6`}>
                            <h2 className="mb-2 text-base font-semibold">Tagihan escrow</h2>
                            {tinjauan.tagihan ? (
                                <dl className={pemisah}>
                                    <Baris label="Tagihan" nilai={`INV-${tinjauan.tagihan.id}`} />
                                    <Baris label="Status" nilai={<StatusTagihanBadge status={tinjauan.tagihan.status} />} />
                                    <Baris label="Total" nilai={formatRupiah(tinjauan.tagihan.total)} />
                                    <Baris label="Disetor" nilai={formatWaktu(tinjauan.tagihan.waktu_bayar)} />
                                    {tinjauan.tagihan.waktu_lepas && <Baris label="Dilepas" nilai={formatWaktu(tinjauan.tagihan.waktu_lepas)} />}
                                    {tinjauan.tagihan.waktu_kembali && (
                                        <Baris label="Dikembalikan" nilai={formatWaktu(tinjauan.tagihan.waktu_kembali)} />
                                    )}
                                </dl>
                            ) : (
                                <div className={kartuKosong}>Proyek ini belum memiliki tagihan escrow.</div>
                            )}
                        </section>
                    </div>

                    <section className={`${kartu} p-5 sm:p-6`}>
                        <h2 className="text-base font-semibold">Bukti kerja & timeline pengerjaan</h2>
                        <p className={`mt-1 text-xs ${teksSekunder}`}>
                            Read-only, terbatas pada proyek kasus ini. Data ditampilkan sesuai kondisi saat ini; data yang sudah dihapus tidak
                            dipulihkan.
                        </p>

                        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
                            {tinjauan.milestone.per_status.map((s) => (
                                <div key={s.status} className={`${panel} p-3`}>
                                    <div className={`text-xs ${teksSekunder}`}>{s.status}</div>
                                    <div className={`text-xl font-bold tabular-nums ${teksAksen}`}>{s.jumlah}</div>
                                </div>
                            ))}
                        </div>

                        {tinjauan.milestone.daftar.length === 0 ? (
                            <div className={`mt-4 ${kartuKosong}`}>Proyek ini belum memiliki milestone.</div>
                        ) : (
                            <ol className="mt-4 flex flex-col gap-4">
                                {tinjauan.milestone.daftar.map((m) => (
                                    <li key={m.urutan} className={`${panel} p-4`}>
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <span className="text-sm font-medium">
                                                {m.urutan}. {m.judul}
                                            </span>
                                            <span className={`text-xs ${teksSekunder}`}>
                                                {m.status ?? '-'} · {m.jumlah_bukti} bukti
                                            </span>
                                        </div>

                                        {m.bukti.length === 0 ? (
                                            <p className={`mt-2 text-xs ${teksSekunder}`}>Belum ada bukti kerja.</p>
                                        ) : (
                                            <ul className={`mt-3 border-t ${garis} ${pemisah}`}>
                                                {m.bukti.map((b) => {
                                                    const tautan = tautanAman(b.tautan);

                                                    return (
                                                        <li key={b.id} className="flex flex-col gap-1 py-3 text-sm">
                                                            <span className={`text-xs ${teksSekunder}`}>Dikirim {formatWaktu(b.dikirim_pada)}</span>
                                                            {b.catatan_freelancer && <p className="whitespace-pre-line">{b.catatan_freelancer}</p>}
                                                            {b.umpan_balik_klien && (
                                                                <p className={`whitespace-pre-line ${teksSekunder}`}>
                                                                    Umpan balik Klien: {b.umpan_balik_klien}
                                                                </p>
                                                            )}
                                                            <div className="flex flex-wrap gap-4">
                                                                {b.unduh_url && (
                                                                    <a href={b.unduh_url} className={kelasTautan}>
                                                                        Unduh {b.nama_unduhan}
                                                                    </a>
                                                                )}
                                                                {tautan && (
                                                                    <a
                                                                        href={tautan}
                                                                        target="_blank"
                                                                        rel="noopener noreferrer nofollow"
                                                                        className={`break-all ${kelasTautan}`}
                                                                    >
                                                                        {tautan}
                                                                    </a>
                                                                )}
                                                            </div>
                                                        </li>
                                                    );
                                                })}
                                            </ul>
                                        )}
                                    </li>
                                ))}
                            </ol>
                        )}
                    </section>

                    <section className={`${kartu} p-5 sm:p-6`}>
                        <h2 className="text-base font-semibold">Diskusi proyek</h2>
                        <p className={`mt-1 text-xs ${teksSekunder}`}>Read-only. Admin tidak dapat mengirim pesan di diskusi proyek.</p>

                        {tinjauan.diskusi.length === 0 ? (
                            <div className={`mt-4 ${kartuKosong}`}>Belum ada pesan diskusi pada proyek ini.</div>
                        ) : (
                            <ul className={`mt-4 ${pemisah}`}>
                                {tinjauan.diskusi.map((p) => (
                                    <li key={p.id} className="py-3">
                                        <ItemPesan pesan={p} />
                                        {p.balasan.length > 0 && (
                                            <ul className={`mt-3 flex flex-col gap-3 border-l-2 pl-4 ${garis}`}>
                                                {p.balasan.map((b) => (
                                                    <li key={b.id}>
                                                        <ItemPesan pesan={b} />
                                                    </li>
                                                ))}
                                            </ul>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>

                    <section className={`${kartu} p-5 sm:p-6`}>
                        <h2 className="mb-4 text-base font-semibold">Timeline transaksi</h2>
                        {timeline.length === 0 ? (
                            <div className={kartuKosong}>Belum ada peristiwa tercatat untuk proyek ini.</div>
                        ) : (
                            <ol className={`relative border-l pl-5 ${garis}`}>
                                {timeline.map((p) => (
                                    <li key={p.id} className="mb-5 last:mb-0">
                                        <span className="absolute -left-[5px] mt-1.5 h-2.5 w-2.5 rounded-full bg-[#0284C7] ring-4 ring-[#E0F2FE] dark:bg-[#38BDF8] dark:ring-sky-950" />
                                        <div className="text-sm font-medium">
                                            {p.peristiwa}
                                            {p.keputusan ? `: ${p.keputusan}` : ''}
                                        </div>
                                        <div className={`text-xs ${teksSekunder}`}>
                                            {p.entitas}
                                            {p.status_baru ? ` · ${p.status_lama ? `${p.status_lama} → ` : ''}${p.status_baru}` : ''}
                                        </div>
                                        <div className={`text-xs ${teksSekunder}`}>
                                            {p.pelaku} · {formatWaktu(p.waktu)}
                                        </div>
                                    </li>
                                ))}
                            </ol>
                        )}
                    </section>

                    {laporan.status === 'Selesai' ? (
                        <section className={`${kartu} p-5 sm:p-6`}>
                            <h2 className="mb-2 text-base font-semibold">Keputusan: {laporan.keputusan}</h2>
                            <p className="text-sm whitespace-pre-line">{laporan.tanggapan_admin}</p>
                            <p className={`mt-2 text-xs ${teksSekunder}`}>Diputuskan {formatWaktu(laporan.diperbarui)}</p>
                            {laporan.bagi_dana && (
                                <div className={`mt-4 border-t pt-4 ${garis}`}>
                                    <h3 className="mb-2 text-sm font-semibold">Rincian Bagi Dana</h3>
                                    <RincianBagiDanaTabel rincian={laporan.bagi_dana} />
                                </div>
                            )}
                        </section>
                    ) : izin.proses ? (
                        <section className={`flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6 ${kartu}`}>
                            <p className={`text-sm ${teksSekunder}`}>Tandai laporan sebagai Diproses sebelum memberi keputusan.</p>
                            <Button className={tombolUtama} onClick={() => setDialog('proses')}>
                                Proses Laporan
                            </Button>
                        </section>
                    ) : (
                        izin.putuskan && (
                            <section className={`flex flex-col gap-4 p-5 sm:p-6 ${kartu}`}>
                                <h2 className="text-base font-semibold">Keputusan</h2>
                                <div className="grid gap-3 sm:grid-cols-3">
                                    {opsiKeputusan.map((k) => {
                                        const nonaktif = k === 'Bagi Dana' && !bagiDanaValid;

                                        return (
                                            <label
                                                key={k}
                                                className={`flex flex-col gap-1 rounded-xl border p-4 text-sm transition-colors ${
                                                    nonaktif
                                                        ? 'cursor-not-allowed border-dashed bg-[#F5FAFD] dark:bg-[#080E1E]/60'
                                                        : 'cursor-pointer hover:bg-[#F0F8FF] dark:hover:bg-sky-950/30'
                                                } ${form.data.keputusan === k ? 'border-[#0284C7] ring-2 ring-[#0284C7]/30 dark:border-[#38BDF8]' : 'border-[#CBDCEB] dark:border-slate-700/80'}`}
                                            >
                                                <span className="flex items-center gap-2 font-medium">
                                                    <input
                                                        type="radio"
                                                        className={pilihan}
                                                        name="keputusan"
                                                        value={k}
                                                        disabled={nonaktif}
                                                        checked={form.data.keputusan === k}
                                                        onChange={() => form.setData('keputusan', k)}
                                                    />
                                                    {k}
                                                </span>
                                                <span className={`text-xs ${teksSekunder}`}>{nonaktif ? alasanBagiDana : keteranganOpsi[k]}</span>
                                            </label>
                                        );
                                    })}
                                </div>
                                <InputError message={form.errors.keputusan} />

                                {bagiDana && bagiDanaValid && pratinjauBagiDana && (
                                    <div className={`${panel} p-4 sm:p-5`}>
                                        <h3 className="text-sm font-semibold">Pratinjau Bagi Dana</h3>
                                        <p className={`mt-1 mb-3 text-xs ${teksSekunder}`}>
                                            Dari total escrow {formatRupiah(pratinjauBagiDana.total)}. Dihitung dari status milestone saat ini dan
                                            dihitung ulang oleh server saat keputusan disimpan.
                                        </p>
                                        <RincianBagiDanaTabel rincian={pratinjauBagiDana} />
                                    </div>
                                )}

                                <div className="grid gap-2">
                                    <Label htmlFor="tanggapan_admin">Tanggapan keputusan</Label>
                                    <Textarea
                                        id="tanggapan_admin"
                                        className={inputan}
                                        rows={4}
                                        maxLength={2000}
                                        value={form.data.tanggapan_admin}
                                        onChange={(e) => form.setData('tanggapan_admin', e.target.value)}
                                        placeholder={`Wajib diisi, minimal ${minTanggapan} karakter. Tanggapan terlihat oleh Klien dan Freelancer.`}
                                    />
                                    <InputError message={form.errors.tanggapan_admin} />
                                </div>

                                <div className="flex justify-end">
                                    <Button
                                        className={tombolUtama}
                                        disabled={!form.data.keputusan || !tanggapanCukup}
                                        onClick={() => setDialog('putuskan')}
                                    >
                                        Simpan Keputusan
                                    </Button>
                                </div>
                            </section>
                        )
                    )}
                </div>
            </div>

            <Dialog open={dialog !== null} onOpenChange={(buka) => !buka && !memproses && !form.processing && setDialog(null)}>
                <DialogContent className={`${kelasDialog} sm:max-w-md`}>
                    <DialogHeader>
                        <DialogTitle>{dialog === 'proses' ? 'Proses laporan ini?' : `Putuskan: ${form.data.keputusan}?`}</DialogTitle>
                        <DialogDescription className={teksSekunder}>
                            {dialog === 'proses'
                                ? 'Status laporan berubah menjadi Diproses dan terlihat oleh Klien serta Freelancer.'
                                : refund
                                  ? `Proyek #${tinjauan.proyek.id} akan dihentikan dan dana escrow ${formatRupiah(tinjauan.tagihan?.total)} dikembalikan ke Klien (simulasi). Keputusan tidak dapat diubah.`
                                  : bagiDana
                                    ? `Proyek #${tinjauan.proyek.id} akan dihentikan. Freelancer menerima ${formatRupiah(pratinjauBagiDana?.diterima_freelancer)} ke dompet (setelah biaya layanan), biaya layanan Klien ${formatRupiah(pratinjauBagiDana?.biaya_klien_ditahan)} atas bagian selesai ditahan platform, dan ${formatRupiah(pratinjauBagiDana?.porsi_klien)} dikembalikan ke Klien (simulasi). Keputusan tidak dapat diubah.`
                                    : 'Laporan ditutup dan proyek berlanjut. Dana tetap ditahan di escrow. Keputusan tidak dapat diubah.'}
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-2 sm:gap-0">
                        <Button variant="outline" className={tombolGaris} disabled={memproses || form.processing} onClick={() => setDialog(null)}>
                            Kembali
                        </Button>
                        <Button
                            variant={dialog === 'putuskan' && (refund || bagiDana) ? 'destructive' : 'default'}
                            className={dialog === 'putuskan' && (refund || bagiDana) ? tombolBahaya : tombolUtama}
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
