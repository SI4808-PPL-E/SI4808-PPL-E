import InputError from '@/components/input-error';
import { StatusLaporanBadge } from '@/components/kendala/status-laporan-badge';
import {
    dialog,
    inputan,
    kartu,
    kartuKosong,
    pemisah,
    tabelBaris,
    tabelKepala,
    tautan,
    teksSekunder,
    tombolGaris,
    tombolUtama,
} from '@/components/modul6/theme';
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

const kelasInput = `h-10 w-full border px-3 text-sm outline-none focus-visible:ring-[3px] ${inputan}`;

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
        <JobMateProyekShell activeNav="proyek" themeVariant="arctic">
            <Head title="Laporan Kendala" />

            <div className="mx-auto w-full max-w-[1280px] flex-1 px-5 pt-6 pb-16 sm:px-8 lg:pr-12 lg:pl-16">
                <div className="flex flex-col gap-6">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight sm:text-[28px]">Laporan Kendala</h1>
                            <p className={`mt-1 text-sm ${teksSekunder}`}>
                                {isKlien
                                    ? 'Laporkan kendala pada proyek yang sedang berjalan. Admin meninjau laporan dan memutuskan pengembalian dana atau kelanjutan proyek.'
                                    : 'Laporan kendala dari Klien pada proyek yang Anda kerjakan, beserta status dan tanggapan Admin.'}
                            </p>
                        </div>
                        {izin.buat && (
                            <Button className={tombolUtama} onClick={() => setLangkah('isi')}>
                                Laporkan Kendala
                            </Button>
                        )}
                    </div>

                    {laporan.data.length === 0 ? (
                        <div className={kartuKosong}>
                            {isKlien
                                ? 'Belum ada laporan kendala. Gunakan tombol Laporkan Kendala bila ada masalah pada proyek yang berjalan.'
                                : 'Belum ada laporan kendala pada proyek Anda.'}
                        </div>
                    ) : (
                        <div className={`overflow-x-auto ${kartu}`}>
                            <table className="w-full min-w-[680px] text-left text-sm">
                                <thead className={tabelKepala}>
                                    <tr>
                                        <th className="px-5 py-3.5 font-semibold">Laporan</th>
                                        <th className="px-5 py-3.5 font-semibold">{isKlien ? 'Freelancer' : 'Klien'}</th>
                                        <th className="px-5 py-3.5 font-semibold">Kategori</th>
                                        <th className="px-5 py-3.5 font-semibold">Dilaporkan</th>
                                        <th className="px-5 py-3.5 font-semibold">Status</th>
                                        <th className="px-5 py-3.5" />
                                    </tr>
                                </thead>
                                <tbody className={pemisah}>
                                    {laporan.data.map((l) => (
                                        <tr key={l.id} className={tabelBaris}>
                                            <td className="px-5 py-4">
                                                <div className="font-semibold">LK-{l.id}</div>
                                                <div className={`text-xs ${teksSekunder}`}>Proyek #{l.proyek_id}</div>
                                            </td>
                                            <td className="px-5 py-4">{l.mitra}</td>
                                            <td className="px-5 py-4">{l.kategori}</td>
                                            <td className={`px-5 py-4 ${teksSekunder}`}>{formatWaktu(l.dibuat)}</td>
                                            <td className="px-5 py-4">
                                                <StatusLaporanBadge status={l.status} keputusan={l.keputusan} />
                                            </td>
                                            <td className="px-5 py-4 text-right">
                                                <Link href={route('kendala.show', l.id)} className={`text-sm ${tautan}`}>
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
                <DialogContent className={`${dialog} sm:max-w-lg`}>
                    {langkah === 'isi' && (
                        <>
                            <DialogHeader>
                                <DialogTitle>Laporkan kendala</DialogTitle>
                                <DialogDescription className={teksSekunder}>
                                    Hanya proyek berstatus Berjalan tanpa laporan aktif yang dapat dilaporkan.
                                </DialogDescription>
                            </DialogHeader>

                            {proyekTersedia.length === 0 ? (
                                <div className={kartuKosong}>Tidak ada proyek Berjalan yang dapat dilaporkan saat ini.</div>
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
                                            className={inputan}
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

                            <DialogFooter className="gap-2 sm:gap-0">
                                <Button variant="outline" className={tombolGaris} onClick={tutup}>
                                    Batal
                                </Button>
                                <Button
                                    className={tombolUtama}
                                    disabled={proyekTersedia.length === 0 || !isianLengkap}
                                    onClick={() => setLangkah('konfirmasi')}
                                >
                                    Lanjut
                                </Button>
                            </DialogFooter>
                        </>
                    )}

                    {langkah === 'konfirmasi' && (
                        <>
                            <DialogHeader>
                                <DialogTitle>Kirim laporan kendala?</DialogTitle>
                                <DialogDescription className={teksSekunder}>
                                    Laporan untuk Proyek #{proyekTerpilih?.id} ({form.data.kategori}) akan masuk antrean peninjauan Admin. Laporan
                                    yang sudah dikirim tidak dapat diubah.
                                </DialogDescription>
                            </DialogHeader>
                            <DialogFooter className="gap-2 sm:gap-0">
                                <Button variant="outline" className={tombolGaris} disabled={form.processing} onClick={() => setLangkah('isi')}>
                                    Kembali
                                </Button>
                                <Button className={tombolUtama} disabled={form.processing} onClick={kirim}>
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
