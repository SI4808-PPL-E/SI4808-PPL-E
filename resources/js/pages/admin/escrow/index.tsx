import { ArsipTagihanDialog } from '@/components/pembayaran/arsip-tagihan-dialog';
import { formatRupiah, formatWaktu, Paginasi, type Paginated, StatusTagihanBadge } from '@/components/pembayaran/tagihan-ui';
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
    const kelasPil = (aktif: boolean) => `rounded-full border px-3 py-1 text-sm ${aktif ? 'bg-primary text-primary-foreground' : ''}`;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Pantau Escrow" />

            <div className="flex flex-col gap-6 p-4">
                <div>
                    <h1 className="text-xl font-semibold">Pantau Escrow</h1>
                    <p className="text-muted-foreground text-sm">
                        Ringkasan dan daftar seluruh tagihan escrow (simulasi). Tagihan Dibatalkan dapat diarsipkan dan dipulihkan dari filter
                        Diarsipkan.
                    </p>
                </div>

                <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
                    {ringkasan.map((r) => (
                        <div key={r.status} className="rounded-xl border p-4">
                            <StatusTagihanBadge status={r.status} />
                            <div className="mt-3 text-lg font-semibold tabular-nums">{formatRupiah(r.total)}</div>
                            <div className="text-muted-foreground text-xs">{r.jumlah} tagihan</div>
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
                    <div className="text-muted-foreground rounded-xl border border-dashed p-10 text-center text-sm">Tidak ada tagihan.</div>
                ) : (
                    <div className="overflow-x-auto rounded-xl border">
                        <table className="w-full min-w-[760px] text-left text-sm">
                            <thead className="bg-muted/50 text-muted-foreground text-xs">
                                <tr>
                                    <th className="px-4 py-3 font-semibold">Tagihan</th>
                                    <th className="px-4 py-3 font-semibold">Klien</th>
                                    <th className="px-4 py-3 font-semibold">Freelancer</th>
                                    <th className="px-4 py-3 text-right font-semibold">Total</th>
                                    <th className="px-4 py-3 font-semibold">Batas Setoran</th>
                                    <th className="px-4 py-3 font-semibold">Disetor</th>
                                    <th className="px-4 py-3 font-semibold">Status</th>
                                    <th className="px-4 py-3 text-right font-semibold">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {tagihan.data.map((t) => (
                                    <tr key={t.id}>
                                        <td className="px-4 py-3">
                                            <div className="font-semibold">INV-{t.id}</div>
                                            <div className="text-muted-foreground text-xs">Proyek #{t.proyek_id}</div>
                                        </td>
                                        <td className="px-4 py-3">{t.klien}</td>
                                        <td className="px-4 py-3">{t.freelancer}</td>
                                        <td className="px-4 py-3 text-right font-semibold tabular-nums">{formatRupiah(t.total)}</td>
                                        <td className="text-muted-foreground px-4 py-3">{formatWaktu(t.jatuh_tempo)}</td>
                                        <td className="text-muted-foreground px-4 py-3">{formatWaktu(t.waktu_bayar)}</td>
                                        <td className="px-4 py-3">
                                            <StatusTagihanBadge status={t.status} lewatJatuhTempo={t.lewat_jatuh_tempo} />
                                            {t.diarsipkan_pada && (
                                                <div className="text-muted-foreground mt-1 text-xs">Diarsipkan {formatWaktu(t.diarsipkan_pada)}</div>
                                            )}
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            {t.dapat_diarsipkan && (
                                                <Button size="sm" variant="outline" onClick={() => setAksi({ jenis: 'arsip', tagihan: t })}>
                                                    Arsipkan
                                                </Button>
                                            )}
                                            {t.diarsipkan_pada && (
                                                <Button size="sm" variant="outline" onClick={() => setAksi({ jenis: 'pulihkan', tagihan: t })}>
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
