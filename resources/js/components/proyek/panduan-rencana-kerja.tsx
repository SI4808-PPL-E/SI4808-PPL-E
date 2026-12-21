import { formatRupiahDesimal } from '@/components/proyek/format';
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

type StatusRencana = 'Draf' | 'Diajukan' | 'Revisi' | 'Diterapkan';

interface Rencana {
    jenis: 'website' | 'desain';
    hasil_utama: string;
    batas_lingkup: string | null;
    acuan: string | null;
    status: StatusRencana;
    catatan_revisi?: string | null;
    item: ItemRencana[];
    versi_draf: string;
}

interface Props {
    proyekId: number;
    harga: string;
    adaMilestone: boolean;
    peran: 'Freelancer' | 'Klien';
    dapatSusun: boolean;
    dapatSetujui: boolean;
    rencana: Rencana | null;
    templates: Record<'website' | 'desain', Template> | null;
}

const LABEL_STATUS: Record<StatusRencana, string> = {
    Draf: 'Draf privat Freelancer',
    Diajukan: 'Menunggu persetujuan Klien',
    Revisi: 'Diminta revisi oleh Klien',
    Diterapkan: 'Disetujui dan diterapkan',
};

function keSen(nominal: string): number {
    if (!/^\d{1,13}(?:\.\d{1,2})?$/.test(nominal)) return NaN;

    const [rupiah, sen = ''] = nominal.split('.');

    return Number(rupiah) * 100 + Number(sen.padEnd(2, '0'));
}

function RingkasanRencana({ rencana, harga }: { rencana: Rencana; harga: string }) {
    const totalSen = rencana.item.reduce((jumlah, item) => jumlah + keSen(item.bobot_nominal || '0'), 0);

    return (
        <div className="wrap-anywhere grid gap-3 text-sm">
            <p>
                <strong>Hasil utama:</strong> {rencana.hasil_utama}
            </p>
            <p>
                <strong>Total bobot:</strong> {formatRupiahDesimal(totalSen / 100)} dari kontrak {formatRupiahDesimal(Number(harga))}.
            </p>
            <ol className="grid gap-2">
                {rencana.item.map((item, index) => (
                    <li key={index} className="rounded-lg border border-[#D1D5DB] p-3">
                        <p className="font-semibold">
                            {index + 1}. {item.judul}
                        </p>
                        <p>
                            {formatRupiahDesimal(Number(item.bobot_nominal))} · Tenggat: {item.deadline}
                        </p>
                        <p>Kriteria: {item.kriteria_penerimaan}</p>
                        <p>Bukti: {item.panduan_bukti}</p>
                    </li>
                ))}
            </ol>
        </div>
    );
}

function PanelPersetujuan({ proyekId, rencana, harga }: { proyekId: number; rencana: Rencana; harga: string }) {
    const [memproses, setMemproses] = useState(false);
    const [galat, setGalat] = useState<string | null>(null);
    const [revisiTerbuka, setRevisiTerbuka] = useState(false);
    const [alasan, setAlasan] = useState('');

    const setujui = () => {
        setGalat(null);
        setMemproses(true);
        router.post(
            route('proyek.rencana.setujui', proyekId),
            { konfirmasi: true, versi_draf: rencana.versi_draf },
            {
                preserveScroll: true,
                onError: (errors) => setGalat(errors.rencana ?? errors.versi_draf ?? errors.konfirmasi ?? 'Usulan belum dapat disetujui.'),
                onFinish: () => setMemproses(false),
            },
        );
    };

    const mintaRevisi = () => {
        setGalat(null);
        setMemproses(true);
        router.post(
            route('proyek.rencana.revisi', proyekId),
            { alasan },
            {
                preserveScroll: true,
                onError: (errors) => setGalat(errors.alasan ?? errors.rencana ?? 'Permintaan revisi belum terkirim.'),
                onSuccess: () => {
                    setRevisiTerbuka(false);
                    setAlasan('');
                },
                onFinish: () => setMemproses(false),
            },
        );
    };

    return (
        <section aria-labelledby="usulan-milestone" className="rounded-xl border border-[#D1D5DB] bg-white p-4">
            <h2 id="usulan-milestone" className="text-sm font-bold text-[#0F1115]">
                Usulan milestone dari Freelancer
            </h2>
            <p className="mt-1 text-sm text-[#5A6270]">
                Tinjau hasil, bobot, tenggat, dan kriteria penerimaan. Persetujuan membuat milestone dan membuka papan progres.
            </p>
            <div className="mt-3">
                <RingkasanRencana rencana={rencana} harga={harga} />
            </div>
            {galat && (
                <p role="alert" className="mt-3 text-sm text-[#93000a]">
                    {galat}
                </p>
            )}
            <div className="mt-4 flex flex-wrap gap-2">
                <Button type="button" disabled={memproses} onClick={setujui}>
                    {memproses ? 'Memproses...' : 'Setujui usulan'}
                </Button>
                <Button type="button" variant="outline" disabled={memproses} onClick={() => setRevisiTerbuka(true)}>
                    Minta revisi
                </Button>
            </div>

            <Dialog open={revisiTerbuka} onOpenChange={(buka) => !memproses && setRevisiTerbuka(buka)}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Minta revisi usulan?</DialogTitle>
                        <DialogDescription>Freelancer akan menerima alasan Anda dan dapat memperbaiki usulan.</DialogDescription>
                    </DialogHeader>
                    <label className="grid gap-1 text-sm font-medium">
                        Alasan revisi
                        <textarea
                            required
                            rows={4}
                            value={alasan}
                            onChange={(event) => setAlasan(event.target.value)}
                            className="rounded-md border px-3 py-2"
                            placeholder="Contoh: Bobot tahap 2 terlalu besar, pecah menjadi dua tahap."
                        />
                    </label>
                    {galat && (
                        <p role="alert" className="text-sm text-[#93000a]">
                            {galat}
                        </p>
                    )}
                    <DialogFooter className="gap-2">
                        <Button type="button" variant="outline" disabled={memproses} onClick={() => setRevisiTerbuka(false)}>
                            Kembali
                        </Button>
                        <Button type="button" disabled={memproses || alasan.trim() === ''} onClick={mintaRevisi}>
                            {memproses ? 'Mengirim...' : 'Kirim permintaan revisi'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </section>
    );
}

export default function PanduanRencanaKerja({ proyekId, harga, adaMilestone, peran, dapatSusun, dapatSetujui, rencana, templates }: Props) {
    const [terbuka, setTerbuka] = useState(false);
    const [langkah, setLangkah] = useState(0);
    const [jenis, setJenis] = useState<'website' | 'desain'>(rencana?.jenis ?? 'website');
    const [hasil, setHasil] = useState(rencana?.hasil_utama ?? '');
    const [batas, setBatas] = useState(rencana?.batas_lingkup ?? '');
    const [acuan, setAcuan] = useState(rencana?.acuan ?? '');
    const [items, setItems] = useState<ItemRencana[]>(rencana?.item ?? []);
    const [memproses, setMemproses] = useState(false);
    const [galat, setGalat] = useState<string | null>(null);
    const terkunci = rencana?.status === 'Diterapkan' || rencana?.status === 'Diajukan' || adaMilestone;

    if (peran === 'Klien') {
        if (!rencana || rencana.status === 'Draf') return null;

        if (dapatSetujui && rencana.status === 'Diajukan') {
            return <PanelPersetujuan proyekId={proyekId} rencana={rencana} harga={harga} />;
        }

        return (
            <section aria-labelledby="status-usulan" className="rounded-xl border border-[#D1D5DB] bg-white p-4">
                <h2 id="status-usulan" className="text-sm font-bold text-[#0F1115]">
                    Rencana milestone
                </h2>
                <p className="mt-1 text-sm text-[#5A6270]">Status: {LABEL_STATUS[rencana.status]}</p>
                {rencana.catatan_revisi && (
                    <p role="status" className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-950">
                        Revisi diminta: {rencana.catatan_revisi}
                    </p>
                )}
                <div className="mt-3">
                    <RingkasanRencana rencana={rencana} harga={harga} />
                </div>
            </section>
        );
    }

    if (!dapatSusun && !rencana) return null;

    const ubahDialog = (buka: boolean) => {
        if (memproses) return;
        if (buka && !rencana && items.length === 0 && templates) pilihTemplate(jenis);
        setTerbuka(buka);
    };

    const pilihTemplate = (pilihan: 'website' | 'desain') => {
        if (!templates) return;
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
    const kirim = (ajukan: boolean) => {
        setGalat(null);
        setMemproses(true);
        const selesai = () => setMemproses(false);
        if (ajukan && rencana) {
            router.post(
                route('proyek.rencana.ajukan', proyekId),
                { konfirmasi: true, versi_draf: rencana.versi_draf },
                {
                    preserveScroll: true,
                    onError: (errors) => setGalat(errors.rencana ?? errors.versi_draf ?? errors.konfirmasi ?? 'Usulan belum dapat diajukan.'),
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
    const judulLangkah = ['Pilih hasil pekerjaan', 'Susun tahapan', 'Tinjau dan ajukan'];

    return (
        <section className="rounded-xl border border-[#D1D5DB] bg-white p-4">
            <h2 className="text-sm font-bold text-[#0F1115]">Usulan milestone</h2>
            <p className="mt-1 text-sm text-[#5A6270]">
                Susun tahapan, bobot, tenggat, dan bukti kerja. Klien akan menyetujui atau meminta revisi sebelum milestone aktif.
            </p>
            {rencana && <p className="mt-2 text-xs font-medium text-[#5A6270]">Status: {LABEL_STATUS[rencana.status]}</p>}
            {rencana?.status === 'Revisi' && rencana.catatan_revisi && (
                <p role="status" className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-950">
                    Revisi dari Klien: {rencana.catatan_revisi}
                </p>
            )}
            <Dialog open={terbuka} onOpenChange={ubahDialog}>
                <DialogTrigger asChild>
                    <Button type="button" variant="outline" className="mt-3 h-auto min-h-11 max-w-full text-left whitespace-normal">
                        {rencana ? 'Buka usulan milestone' : 'Susun usulan milestone'}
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
                                Hasil yang akan diterima Klien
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
                                        Kriteria yang dinilai Klien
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
                                <strong>Total bobot:</strong> {nominalValid ? formatRupiahDesimal(totalSen / 100) : 'Belum valid'} dari kontrak{' '}
                                {formatRupiahDesimal(hargaSen / 100)}.
                            </p>
                            <p className={lewatBatas || !nominalValid ? 'text-[#93000a]' : 'text-[#5A6270]'}>
                                {!nominalValid
                                    ? 'Periksa format bobot di setiap tahap.'
                                    : lewatBatas
                                      ? 'Total melebihi kontrak. Kembali dan kurangi bobot.'
                                      : `Sisa anggaran yang belum dialokasikan: ${formatRupiahDesimal((hargaSen - totalSen) / 100)}.`}
                            </p>
                            <ol className="grid gap-3">
                                {items.map((item, index) => (
                                    <li key={index} className="rounded-lg border p-3">
                                        <p className="font-semibold">
                                            {index + 1}. {item.judul}
                                        </p>
                                        <p>
                                            {formatRupiahDesimal(Number(item.bobot_nominal))} · Tenggat: {item.deadline || 'Belum diisi'}
                                        </p>
                                        <p>Kriteria: {item.kriteria_penerimaan}</p>
                                        <p>Bukti: {item.panduan_bukti}</p>
                                    </li>
                                ))}
                            </ol>
                            {!terkunci && (
                                <>
                                    <p role="status">
                                        {drafSesuai ? 'Draf tersimpan dan siap diajukan.' : 'Simpan draf sebelum mengajukan usulan ini.'}
                                    </p>
                                    <p>Persetujuan Klien membuat {items.length} milestone tanpa menyelesaikan task atau melepas dana.</p>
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
                                        Ajukan ke Klien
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
