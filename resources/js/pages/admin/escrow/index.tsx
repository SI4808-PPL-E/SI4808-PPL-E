import {
    kartu,
    kartuKosong,
    latarAdmin,
    pemisah,
    pilAktif,
    pilNonaktif,
    tabelBaris,
    tabelKepala,
    teksAksen,
    teksSekunder,
    tombolGaris,
} from '@/components/modul6/theme';
import { ArsipTagihanDialog } from '@/components/pembayaran/arsip-tagihan-dialog';
import { formatRupiah, formatWaktu, formatWaktuDuaBaris, Paginasi, type Paginated, StatusTagihanBadge } from '@/components/pembayaran/tagihan-ui';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';

type BarisTagihan = {
    id: number;
    proyek_id: number;
    klien: string;
    freelancer: string;
    total: string;
    status: string;
    jatuh_tempo: string | null;
    waktu_bayar: string | null;
    lewat_jatuh_tempo: boolean;
    diarsipkan_pada: string | null;
    dapat_diarsipkan: boolean;
};

type Ringkasan = { status: string; jumlah: number; total: string };

type Props = {
    tagihan: Paginated<BarisTagihan>;
    ringkasan: Ringkasan[];
    filter: { status: string | null; arsip: boolean };
    daftarStatus: string[];
};

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Pantau Escrow', href: '/admin/escrow' }];

type Aksi = { jenis: 'arsip' | 'pulihkan'; tagihan: BarisTagihan } | null;

export default function PantauEscrow({ tagihan, ringkasan, filter, daftarStatus }: Props) {
    const opsiFilter: (string | null)[] = [null, ...daftarStatus];
    const [aksi, setAksi] = useState<Aksi>(null);
    const kelasPil = (aktif: boolean) => (aktif ? pilAktif : pilNonaktif);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Pantau Escrow" />

            <div className={latarAdmin}>
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Pantau Escrow</h1>
                    <p className={`mt-1 text-sm ${teksSekunder}`}>
                        Ringkasan dan daftar seluruh tagihan escrow (simulasi). Tagihan Dibatalkan dapat diarsipkan dan dipulihkan dari filter
                        Diarsipkan.
                    </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
                    {ringkasan.map((r) => (
                        <div key={r.status} className={`p-5 ${kartu}`}>
                            <StatusTagihanBadge status={r.status} />
                            <div className="mt-3">
                                <div className={`text-xl font-bold tracking-tight break-words tabular-nums ${teksAksen}`}>
                                    {formatRupiah(r.total)}
                                </div>
                                <div className={`text-xs ${teksSekunder}`}>{r.jumlah} tagihan</div>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="flex flex-wrap gap-2">
                    {opsiFilter.map((s) => {
                        const aktif = !filter.arsip && filter.status === s;
                        return (
                            <Link
                                key={s ?? 'semua'}
                                href={route('admin.escrow.index', s ? { status: s } : {})}
                                preserveScroll
                                className={kelasPil(aktif)}
                            >
                                {s ?? 'Semua'}
                            </Link>
                        );
                    })}
                    <Link href={route('admin.escrow.index', { arsip: 1 })} preserveScroll className={kelasPil(filter.arsip)}>
                        Diarsipkan
                    </Link>
                </div>

                {tagihan.data.length === 0 ? (
                    <div className={kartuKosong}>Tidak ada tagihan.</div>
                ) : (
                    <div className={`overflow-x-auto ${kartu}`}>
                        <table className="w-full min-w-[760px] text-left text-sm">
                            <thead className={tabelKepala}>
                                <tr>
                                    <th className="px-5 py-3.5 font-semibold">Tagihan</th>
                                    <th className="px-5 py-3.5 font-semibold">Klien</th>
                                    <th className="px-5 py-3.5 font-semibold">Freelancer</th>
                                    <th className="px-5 py-3.5 text-right font-semibold">Total</th>
                                    <th className="px-5 py-3.5 font-semibold">Batas Setoran</th>
                                    <th className="px-5 py-3.5 font-semibold">Disetor</th>
                                    <th className="px-5 py-3.5 font-semibold">Status</th>
                                    <th className="px-5 py-3.5 text-right font-semibold">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className={pemisah}>
                                {tagihan.data.map((t) => (
                                    <tr key={t.id} className={tabelBaris}>
                                        <td className="px-5 py-4">
                                            <div className="font-semibold">INV-{t.id}</div>
                                            <div className={`text-xs whitespace-nowrap ${teksSekunder}`}>Proyek #{t.proyek_id}</div>
                                        </td>
                                        <td className="min-w-32 px-5 py-4">{t.klien}</td>
                                        <td className="px-5 py-4">{t.freelancer}</td>
                                        <td className="px-5 py-4 text-right font-semibold whitespace-nowrap tabular-nums">{formatRupiah(t.total)}</td>
                                        <td className={`px-5 py-4 whitespace-pre ${teksSekunder}`}>{formatWaktuDuaBaris(t.jatuh_tempo)}</td>
                                        <td className={`px-5 py-4 whitespace-pre ${teksSekunder}`}>{formatWaktuDuaBaris(t.waktu_bayar)}</td>
                                        <td className="px-5 py-4">
                                            <StatusTagihanBadge status={t.status} lewatJatuhTempo={t.lewat_jatuh_tempo} />
                                            {t.diarsipkan_pada && (
                                                <div className={`mt-1 text-xs ${teksSekunder}`}>Diarsipkan {formatWaktu(t.diarsipkan_pada)}</div>
                                            )}
                                        </td>
                                        <td className="px-5 py-4 text-right">
                                            {t.dapat_diarsipkan && (
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    className={tombolGaris}
                                                    onClick={() => setAksi({ jenis: 'arsip', tagihan: t })}
                                                >
                                                    Arsipkan
                                                </Button>
                                            )}
                                            {t.diarsipkan_pada && (
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    className={tombolGaris}
                                                    onClick={() => setAksi({ jenis: 'pulihkan', tagihan: t })}
                                                >
                                                    Pulihkan
                                                </Button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                <Paginasi data={tagihan} />
            </div>

            <ArsipTagihanDialog
                url={aksi ? route(aksi.jenis === 'arsip' ? 'admin.escrow.arsip' : 'admin.escrow.pulihkan', aksi.tagihan.id) : null}
                judul={aksi?.jenis === 'pulihkan' ? `Pulihkan tagihan INV-${aksi.tagihan.id}?` : `Arsipkan tagihan INV-${aksi?.tagihan.id ?? ''}?`}
                deskripsi={
                    aksi?.jenis === 'pulihkan'
                        ? 'Tagihan kembali tampil di daftar Klien dan daftar default Admin.'
                        : 'Tagihan disembunyikan dari daftar Klien dan daftar default Admin. Data tidak dihapus. Alasan dicatat di log aktivitas.'
                }
                labelAksi={aksi?.jenis === 'pulihkan' ? 'Ya, pulihkan' : 'Ya, arsipkan'}
                wajibAlasan={aksi?.jenis === 'arsip'}
                onClose={() => setAksi(null)}
            />
        </AppLayout>
    );
}
