import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { router } from '@inertiajs/react';
import { useState } from 'react';

export type ItemRencana = {
    judul: string;
    bobot_nominal: string;
    deadline: string;
    kriteria_penerimaan: string;
    panduan_bukti: string;
};

interface Template {
    nama: string;
    item: (Omit<ItemRencana, 'bobot_nominal' | 'deadline'> & { persen: string })[];
}

interface Rencana {
    jenis: 'website' | 'desain';
    hasil_utama: string;
    batas_lingkup: string | null;
    acuan: string | null;
    status: 'Draf' | 'Diterapkan';
    item: ItemRencana[];
    versi_draf: string;
}

interface Props {
    proyekId: number;
    harga: string;
    adaMilestone: boolean;
    dapatMengelola: boolean;
    rencana: Rencana | null;
    templates: Record<'website' | 'desain', Template>;
}

function keSen(nominal: string): number {
    if (!/^\d{1,13}(?:\.\d{1,2})?$/.test(nominal)) return NaN;

    const [rupiah, sen = ''] = nominal.split('.');

    return Number(rupiah) * 100 + Number(sen.padEnd(2, '0'));
}

export default function PanduanRencanaKerja({ proyekId, harga, adaMilestone, dapatMengelola, rencana, templates }: Props) {
    const [terbuka, setTerbuka] = useState(false);
    const [langkah, setLangkah] = useState(0);
    const [jenis, setJenis] = useState<'website' | 'desain'>(rencana?.jenis ?? 'website');
    const [hasil, setHasil] = useState(rencana?.hasil_utama ?? '');
    const [batas, setBatas] = useState(rencana?.batas_lingkup ?? '');
    const [acuan, setAcuan] = useState(rencana?.acuan ?? '');
    const [items, setItems] = useState<ItemRencana[]>(rencana?.item ?? []);
    const [memproses, setMemproses] = useState(false);
    const [galat, setGalat] = useState<string | null>(null);
    const terkunci = rencana?.status === 'Diterapkan' || adaMilestone;

    if (!dapatMengelola) return null;

    const ubahDialog = (buka: boolean) => {
        if (memproses) return;
        if (buka && !rencana && items.length === 0) pilihTemplate(jenis);
        setTerbuka(buka);
    };

    const pilihTemplate = (pilihan: 'website' | 'desain') => {
        setJenis(pilihan);
        setItems(
            templates[pilihan].item.map(({ persen, ...item }) => ({
                ...item,
                bobot_nominal: ((Number(harga) * Number(persen)) / 100).toFixed(2),
                deadline: '',
            })),
        );
    };

    const ubahItem = (index: number, field: keyof ItemRencana, value: string) => {
        setItems(items.map((item, i) => (i === index ? { ...item, [field]: value } : item)));
    };

    const payload = () => ({ jenis, hasil_utama: hasil, batas_lingkup: batas, acuan, item: items });
    const drafSesuai =
        rencana?.status === 'Draf' &&
        rencana.jenis === jenis &&
        rencana.hasil_utama === hasil.trim() &&
        (rencana.batas_lingkup ?? '') === batas.trim() &&
        (rencana.acuan ?? '') === acuan.trim() &&
        rencana.item.length === items.length &&
        rencana.item.every((item, index) => {
            const saatIni = items[index];

            return (
                item.judul === saatIni.judul.trim() &&
                item.kriteria_penerimaan === saatIni.kriteria_penerimaan.trim() &&
                item.panduan_bukti === saatIni.panduan_bukti.trim() &&
                keSen(item.bobot_nominal) === keSen(saatIni.bobot_nominal) &&
                item.deadline === saatIni.deadline
            );
        });
    const kirim = (terapkan: boolean) => {
        setGalat(null);
        setMemproses(true);
        const selesai = () => setMemproses(false);
        if (terapkan && rencana) {
            router.post(
                route('proyek.rencana.terapkan', proyekId),
                { konfirmasi: true, versi_draf: rencana.versi_draf },
                {
                    preserveScroll: true,
                    onError: (errors) => setGalat(errors.rencana ?? errors.versi_draf ?? errors.konfirmasi ?? 'Rencana belum dapat diterapkan.'),
                    onSuccess: () => setTerbuka(false),
                    onFinish: selesai,
                },
            );
            return;
        }
        router.post(route('proyek.rencana.simpan', proyekId), payload(), {
            preserveScroll: true,
            onError: (errors) => setGalat(errors.rencana ?? Object.values(errors)[0] ?? 'Draf belum tersimpan.'),
            onFinish: selesai,
        });
    };

    const hargaSen = keSen(harga);
    const totalSen = items.reduce((jumlah, item) => jumlah + keSen(item.bobot_nominal || '0'), 0);
    const nominalValid = Number.isSafeInteger(totalSen);
    const lewatBatas = nominalValid && totalSen > hargaSen;
    const formatRupiah = (nilai: number) =>
        new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(nilai);
    const judulLangkah = ['Pilih hasil pekerjaan', 'Susun tahapan', 'Tinjau dan terapkan'];

    return (
        <section className="rounded-xl border border-[#D1D5DB] bg-white p-4">
            <h2 className="text-sm font-bold text-[#0F1115]">Panduan rencana kerja</h2>
            <p className="mt-1 text-sm text-[#5A6270]">
                Tidak perlu memahami development. Tentukan hasil, bobot, tenggat, dan bukti yang dapat Anda nilai.
            </p>
            <Dialog open={terbuka} onOpenChange={ubahDialog}>
                <DialogTrigger asChild>
                    <Button type="button" variant="outline" className="mt-3 h-auto min-h-11 max-w-full text-left whitespace-normal">
                        {rencana ? 'Buka rencana kerja' : 'Buat dengan panduan'}
                    </Button>
                </DialogTrigger>
                <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
                    <DialogHeader>
                        <DialogTitle>{judulLangkah[langkah]}</DialogTitle>
                        <DialogDescription>Langkah {langkah + 1} dari 3. Template adalah draf, bukan keputusan otomatis.</DialogDescription>
                    </DialogHeader>
                    {langkah === 0 && (
                        <div className="grid gap-4">
                            <label className="grid gap-1 text-sm font-medium">
                                Jenis pekerjaan
                                <select
                                    value={jenis}
                                    disabled={terkunci}
                                    onChange={(event) => pilihTemplate(event.target.value as 'website' | 'desain')}
                                    className="rounded-md border px-3 py-2"
                                >
                                    <option value="website">Website</option>
                                    <option value="desain">Desain</option>
                                </select>
                            </label>
                            <label className="grid gap-1 text-sm font-medium">
                                Hasil yang ingin Anda terima
                                <textarea
                                    required
                                    value={hasil}
                                    disabled={terkunci}
                                    onChange={(event) => setHasil(event.target.value)}
                                    rows={3}
                                    className="rounded-md border px-3 py-2"
                                    placeholder="Contoh: Website profil usaha yang dapat dibuka pelanggan di ponsel."
                                />
                            </label>
                            <label className="grid gap-1 text-sm font-medium">
                                Yang tidak termasuk pekerjaan (opsional)
                                <textarea
                                    value={batas}
                                    disabled={terkunci}
                                    onChange={(event) => setBatas(event.target.value)}
                                    rows={2}
                                    className="rounded-md border px-3 py-2"
                                />
                            </label>
                            <label className="grid gap-1 text-sm font-medium">
                                Acuan atau contoh (opsional)
                                <textarea
                                    value={acuan}
                                    disabled={terkunci}
                                    onChange={(event) => setAcuan(event.target.value)}
                                    rows={2}
                                    className="rounded-md border px-3 py-2"
                                />
                            </label>
                        </div>
                    )}
                    {langkah === 1 && (
                        <div className="grid gap-5">
                            {items.map((item, index) => (
                                <fieldset key={index} className="grid gap-3 rounded-lg border p-4">
                                    <legend className="px-1 text-sm font-semibold">Tahap {index + 1}</legend>
                                    <label className="grid gap-1 text-sm">
                                        Hasil tahap
                                        <input
                                            required
                                            value={item.judul}
                                            disabled={terkunci}
                                            onChange={(event) => ubahItem(index, 'judul', event.target.value)}
                                            className="rounded-md border px-3 py-2"
                                        />
                                    </label>
                                    <label className="grid gap-1 text-sm">
                                        Kriteria yang dapat Anda nilai
                                        <textarea
                                            required
                                            value={item.kriteria_penerimaan}
                                            disabled={terkunci}
                                            onChange={(event) => ubahItem(index, 'kriteria_penerimaan', event.target.value)}
                                            rows={2}
                                            className="rounded-md border px-3 py-2"
                                        />
                                    </label>
                                    <label className="grid gap-1 text-sm">
                                        Bukti yang perlu diperiksa
                                        <textarea
                                            required
                                            value={item.panduan_bukti}
                                            disabled={terkunci}
                                            onChange={(event) => ubahItem(index, 'panduan_bukti', event.target.value)}
                                            rows={2}
                                            className="rounded-md border px-3 py-2"
                                        />
                                    </label>
                                    <div className="grid gap-3 sm:grid-cols-2">
                                        <label className="grid gap-1 text-sm">
                                            Bobot pembayaran (Rp)
                                            <input
                                                required
                                                type="number"
                                                min="1"
                                                step="0.01"
                                                value={item.bobot_nominal}
                                                disabled={terkunci}
                                                onChange={(event) => ubahItem(index, 'bobot_nominal', event.target.value)}
                                                className="rounded-md border px-3 py-2"
                                            />
                                        </label>
                                        <label className="grid gap-1 text-sm">
                                            Tenggat
                                            <input
                                                required
                                                type="date"
                                                value={item.deadline}
                                                disabled={terkunci}
                                                onChange={(event) => ubahItem(index, 'deadline', event.target.value)}
                                                className="rounded-md border px-3 py-2"
                                            />
                                        </label>
                                    </div>
                                </fieldset>
                            ))}
                        </div>
                    )}
                    {langkah === 2 && (
                        <div className="wrap-anywhere grid gap-4 text-sm">
                            <p>
                                <strong>Hasil utama:</strong> {hasil}
                            </p>
                            <p>
                                <strong>Total bobot:</strong> {nominalValid ? formatRupiah(totalSen / 100) : 'Belum valid'} dari kontrak{' '}
                                {formatRupiah(hargaSen / 100)}.
                            </p>
                            <p className={lewatBatas || !nominalValid ? 'text-[#93000a]' : 'text-[#5A6270]'}>
                                {!nominalValid
                                    ? 'Periksa format bobot di setiap tahap.'
                                    : lewatBatas
                                      ? 'Total melebihi kontrak. Kembali dan kurangi bobot.'
                                      : `Sisa anggaran yang belum dialokasikan: ${formatRupiah((hargaSen - totalSen) / 100)}.`}
                            </p>
                            <ol className="grid gap-3">
                                {items.map((item, index) => (
                                    <li key={index} className="rounded-lg border p-3">
                                        <p className="font-semibold">
                                            {index + 1}. {item.judul}
                                        </p>
                                        <p>
                                            {formatRupiah(Number(item.bobot_nominal))} · Tenggat: {item.deadline || 'Belum diisi'}
                                        </p>
                                        <p>Kriteria: {item.kriteria_penerimaan}</p>
                                        <p>Bukti: {item.panduan_bukti}</p>
                                    </li>
                                ))}
                            </ol>
                            {!terkunci && (
                                <>
                                    <p role="status">
                                        {drafSesuai ? 'Draf tersimpan dan siap diterapkan.' : 'Simpan draf sebelum menerapkan rencana ini.'}
                                    </p>
                                    <p>Penerapan membuat {items.length} milestone tanpa menyelesaikan task atau melepas dana.</p>
                                </>
                            )}
                        </div>
                    )}
                    {galat && (
                        <p role="alert" className="text-sm text-[#93000a]">
                            {galat}
                        </p>
                    )}
                    <DialogFooter className="gap-2">
                        {langkah > 0 && (
                            <Button type="button" variant="outline" disabled={memproses} onClick={() => setLangkah(langkah - 1)}>
                                Kembali
                            </Button>
                        )}
                        {langkah < 2 ? (
                            <Button
                                type="button"
                                disabled={memproses || (langkah === 0 && (!hasil.trim() || items.length === 0))}
                                onClick={() => setLangkah(langkah + 1)}
                            >
                                Lanjut
                            </Button>
                        ) : (
                            !terkunci && (
                                <>
                                    <Button type="button" variant="outline" disabled={memproses} onClick={() => kirim(false)}>
                                        {memproses ? 'Memproses...' : 'Simpan draf'}
                                    </Button>
                                    <Button
                                        type="button"
                                        disabled={memproses || !drafSesuai || !nominalValid || lewatBatas}
                                        onClick={() => kirim(true)}
                                    >
                                        Terapkan rencana
                                    </Button>
                                </>
                            )
                        )}
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </section>
    );
}
