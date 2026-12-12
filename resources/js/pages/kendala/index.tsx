import InputError from '@/components/input-error';
import { StatusLaporanBadge } from '@/components/kendala/status-laporan-badge';
import { formatRupiah, formatWaktu, Paginasi, type Paginated } from '@/components/pembayaran/tagihan-ui';
import JobMateProyekShell from '@/components/proyek/jobmate-proyek-shell';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Head, Link, useForm } from '@inertiajs/react';
import { useState } from 'react';

type BarisLaporan = {
    id: number;
    proyek_id: number;
    mitra: string;
    kategori: string;
    status: string;
    keputusan: string | null;
    dibuat: string | null;
};

type ProyekTersedia = { id: number; freelancer: string; harga: string };

type Props = {
    laporan: Paginated<BarisLaporan>;
    peran: 'Klien' | 'Freelancer';
    izin: { buat: boolean };
    proyekTersedia: ProyekTersedia[];
    opsiKategori: string[];
};

type Langkah = 'isi' | 'konfirmasi' | null;

const kelasInput =
    'border-input focus-visible:border-ring focus-visible:ring-ring/50 h-9 w-full rounded-md border bg-transparent px-3 text-sm shadow-xs outline-none focus-visible:ring-[3px]';

export default function DaftarLaporanKendala({ laporan, peran, izin, proyekTersedia, opsiKategori }: Props) {
    const isKlien = peran === 'Klien';
    const [langkah, setLangkah] = useState<Langkah>(null);
    const form = useForm({ proyek_id: '', kategori: '', deskripsi: '', konfirmasi: true });

    const tutup = () => {
        if (form.processing) return;
        setLangkah(null);
        form.reset();
        form.clearErrors();
    };

    const kirim = () => {
        form.post(route('kendala.store'), {
            preserveScroll: true,
            onSuccess: () => {
                setLangkah(null);
                form.reset();
            },
            // Galat validasi ditampilkan di formulir isian.
            onError: () => setLangkah('isi'),
        });
    };

    const proyekTerpilih = proyekTersedia.find((p) => String(p.id) === form.data.proyek_id);
    const isianLengkap = form.data.proyek_id !== '' && form.data.kategori !== '' && form.data.deskripsi.trim() !== '';

    return (
        <JobMateProyekShell activeNav="proyek">
            <Head title="Laporan Kendala" />

            <div className="mx-auto w-full max-w-[1280px] flex-1 px-5 pt-6 pb-16 sm:px-8 lg:pr-12 lg:pl-16">
                <div className="flex flex-col gap-6">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight text-[#0F1115] sm:text-[28px]">Laporan Kendala</h1>
                            <p className="mt-1 text-sm text-[#5A6270]">
                                {isKlien
                                    ? 'Laporkan kendala pada proyek yang sedang berjalan. Admin meninjau laporan dan memutuskan pengembalian dana atau kelanjutan proyek.'
                                    : 'Laporan kendala dari Klien pada proyek yang Anda kerjakan, beserta status dan tanggapan Admin.'}
                            </p>
                        </div>
                        {izin.buat && <Button onClick={() => setLangkah('isi')}>Laporkan Kendala</Button>}
                    </div>

                    {laporan.data.length === 0 ? (
                        <div className="rounded-xl border border-dashed border-[#E5E7EB] p-10 text-center text-sm text-[#5A6270]">
                            {isKlien
                                ? 'Belum ada laporan kendala. Gunakan tombol Laporkan Kendala bila ada masalah pada proyek yang berjalan.'
                                : 'Belum ada laporan kendala pada proyek Anda.'}
                        </div>
                    ) : (
                        <div className="overflow-x-auto rounded-xl border border-[#E5E7EB]">
                            <table className="w-full min-w-[680px] text-left text-sm">
                                <thead className="bg-[#F9F9FB] text-xs text-[#5A6270]">
                                    <tr>
                                        <th className="px-4 py-3 font-semibold">Laporan</th>
                                        <th className="px-4 py-3 font-semibold">{isKlien ? 'Freelancer' : 'Klien'}</th>
                                        <th className="px-4 py-3 font-semibold">Kategori</th>
                                        <th className="px-4 py-3 font-semibold">Dilaporkan</th>
                                        <th className="px-4 py-3 font-semibold">Status</th>
                                        <th className="px-4 py-3" />
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#E5E7EB]">
                                    {laporan.data.map((l) => (
                                        <tr key={l.id}>
                                            <td className="px-4 py-3">
                                                <div className="font-semibold text-[#0F1115]">LK-{l.id}</div>
                                                <div className="text-xs text-[#5A6270]">Proyek #{l.proyek_id}</div>
                                            </td>
                                            <td className="px-4 py-3 text-[#0F1115]">{l.mitra}</td>
                                            <td className="px-4 py-3 text-[#0F1115]">{l.kategori}</td>
                                            <td className="px-4 py-3 text-[#5A6270]">{formatWaktu(l.dibuat)}</td>
                                            <td className="px-4 py-3">
                                                <StatusLaporanBadge status={l.status} keputusan={l.keputusan} />
                                            </td>
                                            <td className="px-4 py-3 text-right">
                                                <Link
                                                    href={route('kendala.show', l.id)}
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

                    <Paginasi data={laporan} />
                </div>
            </div>

            <Dialog open={langkah !== null} onOpenChange={(buka) => !buka && tutup()}>
                <DialogContent className="sm:max-w-lg">
                    {langkah === 'isi' && (
                        <>
                            <DialogHeader>
                                <DialogTitle>Laporkan kendala</DialogTitle>
                                <DialogDescription>Hanya proyek berstatus Berjalan tanpa laporan aktif yang dapat dilaporkan.</DialogDescription>
                            </DialogHeader>

                            {proyekTersedia.length === 0 ? (
                                <div className="rounded-lg border border-dashed border-[#E5E7EB] p-6 text-center text-sm text-[#5A6270]">
                                    Tidak ada proyek Berjalan yang dapat dilaporkan saat ini.
                                </div>
                            ) : (
                                <div className="flex flex-col gap-4">
                                    <div className="grid gap-2">
                                        <Label htmlFor="proyek_id">Proyek</Label>
                                        <select
                                            id="proyek_id"
                                            className={kelasInput}
                                            value={form.data.proyek_id}
                                            onChange={(e) => form.setData('proyek_id', e.target.value)}
                                        >
                                            <option value="">Pilih proyek</option>
                                            {proyekTersedia.map((p) => (
                                                <option key={p.id} value={p.id}>
                                                    Proyek #{p.id} · {p.freelancer} · {formatRupiah(p.harga)}
                                                </option>
                                            ))}
                                        </select>
                                        <InputError message={form.errors.proyek_id} />
                                    </div>

                                    <div className="grid gap-2">
                                        <Label htmlFor="kategori">Kategori</Label>
                                        <select
                                            id="kategori"
                                            className={kelasInput}
                                            value={form.data.kategori}
                                            onChange={(e) => form.setData('kategori', e.target.value)}
                                        >
                                            <option value="">Pilih kategori</option>
                                            {opsiKategori.map((k) => (
                                                <option key={k} value={k}>
                                                    {k}
                                                </option>
                                            ))}
                                        </select>
                                        <InputError message={form.errors.kategori} />
                                    </div>

                                    <div className="grid gap-2">
                                        <Label htmlFor="deskripsi">Deskripsi permasalahan</Label>
                                        <Textarea
                                            id="deskripsi"
                                            rows={5}
                                            maxLength={2000}
                                            value={form.data.deskripsi}
                                            onChange={(e) => form.setData('deskripsi', e.target.value)}
                                            placeholder="Jelaskan kendala yang terjadi, minimal 20 karakter."
                                        />
                                        <InputError message={form.errors.deskripsi ?? form.errors.konfirmasi} />
                                    </div>
                                </div>
                            )}

                            <DialogFooter>
                                <Button variant="outline" onClick={tutup}>
                                    Batal
                                </Button>
                                <Button disabled={proyekTersedia.length === 0 || !isianLengkap} onClick={() => setLangkah('konfirmasi')}>
                                    Lanjut
                                </Button>
                            </DialogFooter>
                        </>
                    )}

                    {langkah === 'konfirmasi' && (
                        <>
                            <DialogHeader>
                                <DialogTitle>Kirim laporan kendala?</DialogTitle>
                                <DialogDescription>
                                    Laporan untuk Proyek #{proyekTerpilih?.id} ({form.data.kategori}) akan masuk antrean peninjauan Admin. Laporan
                                    yang sudah dikirim tidak dapat diubah.
                                </DialogDescription>
                            </DialogHeader>
                            <DialogFooter>
                                <Button variant="outline" disabled={form.processing} onClick={() => setLangkah('isi')}>
                                    Kembali
                                </Button>
                                <Button disabled={form.processing} onClick={kirim}>
                                    {form.processing ? 'Mengirim...' : 'Ya, kirim laporan'}
                                </Button>
                            </DialogFooter>
                        </>
                    )}
                </DialogContent>
            </Dialog>
        </JobMateProyekShell>
    );
}
