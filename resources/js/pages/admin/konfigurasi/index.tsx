import InputError from '@/components/input-error';
import KonfirmasiDialog from '@/components/konfirmasi-dialog';
import { StatusPill, toneUntukStatus } from '@/components/modul2/status-pill';
import { pilNonaktif } from '@/components/modul6/theme';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type SharedData } from '@/types';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import { Pencil, Plus, SlidersHorizontal, Trash2 } from 'lucide-react';
import { type FormEventHandler, useEffect, useState } from 'react';

type Pengaturan = {
    kunci: string;
    nilai: string;
    tipe: 'persentase' | 'hari';
    deskripsi: string | null;
};

type JenisDokumen = {
    id: number;
    nama: string;
    jalur: 'akademik' | 'profesional';
    wajib: boolean;
    kelompok_alternatif: string | null;
    aktif: boolean;
    terpakai: boolean;
};

type KategoriKeahlian = {
    id: number;
    nama: string;
    aktif: boolean;
    terpakai: boolean;
};

type Keahlian = {
    id: number;
    nama: string;
    aktif: boolean;
    terpakai: boolean;
};

type Props = {
    pengaturan: Pengaturan[];
    tingkatPengalaman: TingkatPengalaman[];
    jenisDokumen: JenisDokumen[];
    kategoriKeahlian: KategoriKeahlian[];
    keahlian: Keahlian[];
};

type TingkatPengalaman = {
    id: number;
    nama: string;
    rentang_bulan_min: number;
    rentang_bulan_max: number | null;
    kuota_lamaran_harian: number;
    kuota_berikutnya: number | null;
    berlaku_mulai: string | null;
};

type FormTingkatPengalaman = {
    rentang_bulan_min: string;
    rentang_bulan_max: string;
    kuota_lamaran_harian: string;
};

type FormJenisDokumen = {
    nama: string;
    jalur: 'akademik' | 'profesional';
    wajib: boolean;
    kelompok_alternatif: string;
    aktif: boolean;
};

type FormKategoriKeahlian = {
    nama: string;
    aktif: boolean;
};

type FormKeahlian = {
    nama: string;
    aktif: boolean;
};

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Konfigurasi Platform', href: '/admin/konfigurasi' }];

const bagian = [
    ['tingkat', 'Tingkat dan kuota'],
    ['parameter', 'Parameter'],
    ['dokumen', 'Jenis dokumen'],
    ['kategori', 'Kategori'],
    ['skill', 'Skill tags'],
];

const jenisDokumenKosong: FormJenisDokumen = {
    nama: '',
    jalur: 'akademik',
    wajib: false,
    kelompok_alternatif: '',
    aktif: true,
};

const kategoriKosong: FormKategoriKeahlian = {
    nama: '',
    aktif: true,
};

const keahlianKosong: FormKeahlian = {
    nama: '',
    aktif: true,
};

const kelasInput = 'border-ws-edge bg-ws-tint text-ws-ink min-h-11 w-full rounded-xl border px-3 py-2 text-sm';

function labelKunci(kunci: string): string {
    return kunci
        .split('_')
        .map((bagian) => bagian.charAt(0).toUpperCase() + bagian.slice(1))
        .join(' ');
}

function EditorPengaturan({ item }: { item: Pengaturan }) {
    const form = useForm({ nilai: item.nilai });

    const simpan: FormEventHandler = (event) => {
        event.preventDefault();
        form.put(route('admin.konfigurasi.update', item.kunci), { preserveScroll: true });
    };

    return (
        <form onSubmit={simpan} className="grid gap-3 px-5 py-5 sm:px-6 md:grid-cols-[minmax(0,1fr)_11rem_auto] md:items-center">
            <div className="grid gap-1">
                <Label htmlFor={`pengaturan-${item.kunci}`}>{labelKunci(item.kunci)}</Label>
                <p className="text-ws-soft text-xs">{item.deskripsi}</p>
            </div>
            <div className="grid gap-1">
                <Input
                    id={`pengaturan-${item.kunci}`}
                    type="number"
                    min={item.tipe === 'persentase' ? '0' : '1'}
                    max={item.tipe === 'persentase' ? '100' : undefined}
                    step={item.tipe === 'persentase' ? '0.01' : '1'}
                    value={form.data.nilai}
                    onChange={(event) => form.setData('nilai', event.target.value)}
                />
                <InputError message={form.errors.nilai} />
            </div>
            <Button type="submit" disabled={form.processing}>
                {form.processing ? 'Menyimpan...' : 'Simpan'}
            </Button>
        </form>
    );
}

function EditorTingkatPengalaman({ tingkat }: { tingkat: TingkatPengalaman }) {
    const form = useForm<FormTingkatPengalaman>({
        rentang_bulan_min: String(tingkat.rentang_bulan_min),
        rentang_bulan_max: tingkat.rentang_bulan_max === null ? '' : String(tingkat.rentang_bulan_max),
        kuota_lamaran_harian: String(tingkat.kuota_berikutnya ?? tingkat.kuota_lamaran_harian),
    });
    const { setData } = form;

    useEffect(() => {
        setData({
            rentang_bulan_min: String(tingkat.rentang_bulan_min),
            rentang_bulan_max: tingkat.rentang_bulan_max === null ? '' : String(tingkat.rentang_bulan_max),
            kuota_lamaran_harian: String(tingkat.kuota_berikutnya ?? tingkat.kuota_lamaran_harian),
        });
    }, [setData, tingkat.rentang_bulan_min, tingkat.rentang_bulan_max, tingkat.kuota_lamaran_harian, tingkat.kuota_berikutnya]);

    const simpan: FormEventHandler = (event) => {
        event.preventDefault();
        form.put(route('admin.konfigurasi.tingkat.update', tingkat.id), { preserveScroll: true });
    };

    const waktuEfektif = tingkat.berlaku_mulai
        ? new Intl.DateTimeFormat('id-ID', {
              dateStyle: 'long',
              timeStyle: 'short',
              timeZone: 'Asia/Jakarta',
          }).format(new Date(tingkat.berlaku_mulai))
        : null;

    return (
        <form onSubmit={simpan} className="border-ws-edge bg-ws-paper grid gap-5 rounded-2xl border p-5">
            <header>
                <h3 className="font-semibold">{tingkat.nama}</h3>
                <p className="text-ws-soft text-sm">
                    Kuota aktif: {tingkat.kuota_lamaran_harian} lamaran per hari.
                    {waktuEfektif && ` Kuota terjadwal ${tingkat.kuota_berikutnya} mulai ${waktuEfektif} WIB.`}
                </p>
            </header>
            <div className="grid gap-3 sm:grid-cols-3">
                <div className="grid gap-1">
                    <Label htmlFor={`tingkat-min-${tingkat.id}`}>Pengalaman minimum (bulan)</Label>
                    <Input
                        id={`tingkat-min-${tingkat.id}`}
                        type="number"
                        min="0"
                        step="1"
                        value={form.data.rentang_bulan_min}
                        onChange={(event) => form.setData('rentang_bulan_min', event.target.value)}
                    />
                    <InputError message={form.errors.rentang_bulan_min} />
                </div>
                <div className="grid gap-1">
                    <Label htmlFor={`tingkat-max-${tingkat.id}`}>Pengalaman maksimum (bulan)</Label>
                    <Input
                        id={`tingkat-max-${tingkat.id}`}
                        type="number"
                        min={form.data.rentang_bulan_min || '0'}
                        step="1"
                        placeholder="Tanpa batas"
                        value={form.data.rentang_bulan_max}
                        onChange={(event) => form.setData('rentang_bulan_max', event.target.value)}
                    />
                    <InputError message={form.errors.rentang_bulan_max} />
                </div>
                <div className="grid gap-1">
                    <Label htmlFor={`tingkat-kuota-${tingkat.id}`}>Kuota baru per hari</Label>
                    <Input
                        id={`tingkat-kuota-${tingkat.id}`}
                        type="number"
                        min="0"
                        step="1"
                        value={form.data.kuota_lamaran_harian}
                        onChange={(event) => form.setData('kuota_lamaran_harian', event.target.value)}
                    />
                    <InputError message={form.errors.kuota_lamaran_harian} />
                </div>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-ws-soft text-sm">Rentang berlaku setelah disimpan. Perubahan kuota mulai pukul 00.00 WIB hari berikutnya.</p>
                <Button type="submit" className="min-h-11" disabled={form.processing}>
                    {form.processing ? 'Menyimpan...' : 'Simpan tingkat'}
                </Button>
            </div>
        </form>
    );
}

export default function KonfigurasiIndex({ pengaturan, tingkatPengalaman, jenisDokumen, kategoriKeahlian, keahlian }: Props) {
    const { props } = usePage<SharedData & { errors?: Record<string, string> }>();
    const errors = props.errors ?? {};
    const [dialogJenis, setDialogJenis] = useState(false);
    const [jenisTerpilih, setJenisTerpilih] = useState<JenisDokumen | null>(null);
    const [dialogKategori, setDialogKategori] = useState(false);
    const [kategoriTerpilih, setKategoriTerpilih] = useState<KategoriKeahlian | null>(null);
    const [dialogKeahlian, setDialogKeahlian] = useState(false);
    const [keahlianTerpilih, setKeahlianTerpilih] = useState<Keahlian | null>(null);
    const [akanDihapus, setAkanDihapus] = useState<{ jenis: string; nama: string; url: string } | null>(null);
    const [menghapus, setMenghapus] = useState(false);
    const formJenis = useForm<FormJenisDokumen>(jenisDokumenKosong);
    const formKategori = useForm<FormKategoriKeahlian>(kategoriKosong);
    const formKeahlian = useForm<FormKeahlian>(keahlianKosong);

    const bukaJenis = (jenis?: JenisDokumen) => {
        setJenisTerpilih(jenis ?? null);
        formJenis.clearErrors();
        formJenis.setData(
            jenis
                ? {
                      nama: jenis.nama,
                      jalur: jenis.jalur,
                      wajib: jenis.wajib,
                      kelompok_alternatif: jenis.kelompok_alternatif ?? '',
                      aktif: jenis.aktif,
                  }
                : jenisDokumenKosong,
        );
        setDialogJenis(true);
    };

    const simpanJenis: FormEventHandler = (event) => {
        event.preventDefault();
        const data = {
            ...formJenis.data,
            kelompok_alternatif: formJenis.data.kelompok_alternatif || null,
        };
        const opsi = {
            preserveScroll: true,
            onSuccess: () => setDialogJenis(false),
        };

        if (jenisTerpilih) {
            formJenis.transform(() => data);
            formJenis.put(route('admin.konfigurasi.jenis-dokumen.update', jenisTerpilih.id), {
                ...opsi,
                onFinish: () => formJenis.transform((current) => current),
            });
        } else {
            formJenis.transform(() => data);
            formJenis.post(route('admin.konfigurasi.jenis-dokumen.store'), {
                ...opsi,
                onFinish: () => formJenis.transform((current) => current),
            });
        }
    };

    const bukaKategori = (kategori?: KategoriKeahlian) => {
        setKategoriTerpilih(kategori ?? null);
        formKategori.clearErrors();
        formKategori.setData(kategori ? { nama: kategori.nama, aktif: kategori.aktif } : kategoriKosong);
        setDialogKategori(true);
    };

    const simpanKategori: FormEventHandler = (event) => {
        event.preventDefault();
        const opsi = {
            preserveScroll: true,
            onSuccess: () => setDialogKategori(false),
        };

        if (kategoriTerpilih) {
            formKategori.put(route('admin.konfigurasi.kategori-keahlian.update', kategoriTerpilih.id), opsi);
        } else {
            formKategori.post(route('admin.konfigurasi.kategori-keahlian.store'), opsi);
        }
    };

    const bukaKeahlian = (item?: Keahlian) => {
        setKeahlianTerpilih(item ?? null);
        formKeahlian.clearErrors();
        formKeahlian.setData(item ? { nama: item.nama, aktif: item.aktif } : keahlianKosong);
        setDialogKeahlian(true);
    };

    const simpanKeahlian: FormEventHandler = (event) => {
        event.preventDefault();
        const opsi = {
            preserveScroll: true,
            onSuccess: () => setDialogKeahlian(false),
        };

        if (keahlianTerpilih) {
            formKeahlian.put(route('admin.konfigurasi.keahlian.update', keahlianTerpilih.id), opsi);
        } else {
            formKeahlian.post(route('admin.konfigurasi.keahlian.store'), opsi);
        }
    };

    const ubahStatusJenis = (jenis: JenisDokumen) => {
        router.put(route('admin.konfigurasi.jenis-dokumen.update', jenis.id), { ...jenis, aktif: !jenis.aktif }, { preserveScroll: true });
    };

    const ubahStatusKategori = (kategori: KategoriKeahlian) => {
        router.put(
            route('admin.konfigurasi.kategori-keahlian.update', kategori.id),
            { nama: kategori.nama, aktif: !kategori.aktif },
            { preserveScroll: true },
        );
    };

    const ubahStatusKeahlian = (item: Keahlian) => {
        router.put(route('admin.konfigurasi.keahlian.update', item.id), { nama: item.nama, aktif: !item.aktif }, { preserveScroll: true });
    };

    const hapus = () => {
        if (!akanDihapus) return;
        router.delete(akanDihapus.url, {
            preserveScroll: true,
            onStart: () => setMenghapus(true),
            onFinish: () => {
                setMenghapus(false);
                setAkanDihapus(null);
            },
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Konfigurasi Platform" />

            <div className="flex flex-col gap-10">
                <header className="flex items-start gap-3">
                    <SlidersHorizontal className="text-ws-action mt-1 size-6 shrink-0" aria-hidden="true" />
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">Konfigurasi Platform</h1>
                        <p className="text-ws-soft text-sm">Kelola parameter bisnis dan master data yang digunakan JobMate.</p>
                    </div>
                </header>

                {Object.keys(errors).length > 0 && (
                    <div role="alert" className="border-ws-danger/30 bg-ws-danger-soft text-ws-danger rounded-xl border px-4 py-3 text-sm">
                        {Object.entries(errors).map(([field, message]) => (
                            <p key={field}>{message}</p>
                        ))}
                    </div>
                )}

                <nav aria-label="Bagian konfigurasi" className="flex flex-wrap gap-2">
                    {bagian.map(([id, label]) => (
                        <a key={id} href={`#${id}`} className={pilNonaktif}>
                            {label}
                        </a>
                    ))}
                </nav>

                <section id="tingkat" className="grid scroll-mt-24 gap-4">
                    <div>
                        <h2 className="text-lg font-semibold">Tingkat pengalaman dan kuota</h2>
                        <p className="text-ws-soft text-sm">
                            Rentang bulan diperbarui langsung. Kuota mengikuti konfigurasi yang berlaku dan perubahan baru dijadwalkan untuk tengah
                            malam WIB berikutnya. Jika ada jadwal tertunda, menyimpan kuota aktif akan membatalkannya.
                        </p>
                    </div>
                    {tingkatPengalaman.length > 0 ? (
                        tingkatPengalaman.map((tingkat) => <EditorTingkatPengalaman key={tingkat.id} tingkat={tingkat} />)
                    ) : (
                        <p className="border-ws-edge bg-ws-paper text-ws-soft rounded-2xl border border-dashed p-8 text-center text-sm">
                            Belum ada tingkat pengalaman.
                        </p>
                    )}
                </section>

                <section id="parameter" className="grid scroll-mt-24 gap-4">
                    <div>
                        <h2 className="text-lg font-semibold">Parameter non-tingkat</h2>
                        <p className="text-ws-soft text-sm">Persentase dan batas waktu disimpan sebagai konfigurasi terpusat.</p>
                    </div>
                    <div className="border-ws-edge bg-ws-paper divide-ws-edge divide-y rounded-2xl border">
                        {pengaturan.map((item) => (
                            <EditorPengaturan key={item.kunci} item={item} />
                        ))}
                    </div>
                </section>

                <section id="dokumen" className="grid scroll-mt-24 gap-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 className="text-lg font-semibold">Jenis dokumen verifikasi</h2>
                            <p className="text-ws-soft text-sm">
                                Dokumen terpakai hanya dapat dinonaktifkan. Jalur wajib selalu harus memiliki persyaratan aktif.
                            </p>
                        </div>
                        <Button onClick={() => bukaJenis()}>
                            <Plus className="mr-1 size-4" /> Tambah jenis dokumen
                        </Button>
                    </div>

                    <div className="border-ws-edge bg-ws-paper overflow-x-auto rounded-2xl border">
                        <table className="w-full min-w-[760px] text-left text-sm">
                            <thead className="bg-ws-tint text-ws-soft">
                                <tr>
                                    <th className="p-3">Nama</th>
                                    <th className="p-3">Jalur</th>
                                    <th className="p-3">Persyaratan</th>
                                    <th className="p-3">Status</th>
                                    <th className="p-3">Pemakaian</th>
                                    <th className="p-3">Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {jenisDokumen.map((jenis) => (
                                    <tr key={jenis.id} className="border-t">
                                        <td className="p-3">
                                            <div className="font-medium">{jenis.nama}</div>
                                            {jenis.kelompok_alternatif && (
                                                <div className="text-ws-soft text-xs">Kelompok: {jenis.kelompok_alternatif}</div>
                                            )}
                                        </td>
                                        <td className="p-3">{jenis.jalur}</td>
                                        <td className="p-3">{jenis.wajib ? 'Wajib' : jenis.kelompok_alternatif ? 'Alternatif' : 'Opsional'}</td>
                                        <td className="p-3">
                                            <StatusPill tone={toneUntukStatus(jenis.aktif ? 'Aktif' : 'Nonaktif')}>
                                                {jenis.aktif ? 'Aktif' : 'Nonaktif'}
                                            </StatusPill>
                                        </td>
                                        <td className="p-3">{jenis.terpakai ? 'Sudah dipakai' : 'Belum dipakai'}</td>
                                        <td className="p-3">
                                            <div className="flex flex-wrap gap-2">
                                                <Button size="sm" variant="outline" onClick={() => bukaJenis(jenis)}>
                                                    <Pencil className="size-4" /> Edit
                                                </Button>
                                                <Button size="sm" variant="outline" onClick={() => ubahStatusJenis(jenis)}>
                                                    {jenis.aktif ? 'Nonaktifkan' : 'Aktifkan'}
                                                </Button>
                                                {!jenis.terpakai && (
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        className="text-ws-danger"
                                                        onClick={() =>
                                                            setAkanDihapus({
                                                                jenis: 'jenis dokumen',
                                                                nama: jenis.nama,
                                                                url: route('admin.konfigurasi.jenis-dokumen.destroy', jenis.id),
                                                            })
                                                        }
                                                    >
                                                        <Trash2 className="size-4" /> Hapus
                                                    </Button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {jenisDokumen.length === 0 && (
                                    <tr>
                                        <td colSpan={6} className="text-ws-soft p-6 text-center">
                                            Belum ada jenis dokumen.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>

                <section id="kategori" className="grid scroll-mt-24 gap-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 className="text-lg font-semibold">Kategori keahlian</h2>
                            <p className="text-ws-soft text-sm">Kategori yang sudah dipakai lowongan hanya dapat dinonaktifkan.</p>
                        </div>
                        <Button onClick={() => bukaKategori()}>
                            <Plus className="mr-1 size-4" /> Tambah kategori
                        </Button>
                    </div>

                    <div className="border-ws-edge bg-ws-paper overflow-x-auto rounded-2xl border">
                        <table className="w-full min-w-[600px] text-left text-sm">
                            <thead className="bg-ws-tint text-ws-soft">
                                <tr>
                                    <th className="p-3">Nama</th>
                                    <th className="p-3">Status</th>
                                    <th className="p-3">Pemakaian</th>
                                    <th className="p-3">Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {kategoriKeahlian.map((kategori) => (
                                    <tr key={kategori.id} className="border-t">
                                        <td className="p-3 font-medium">{kategori.nama}</td>
                                        <td className="p-3">
                                            <StatusPill tone={toneUntukStatus(kategori.aktif ? 'Aktif' : 'Nonaktif')}>
                                                {kategori.aktif ? 'Aktif' : 'Nonaktif'}
                                            </StatusPill>
                                        </td>
                                        <td className="p-3">{kategori.terpakai ? 'Sudah dipakai' : 'Belum dipakai'}</td>
                                        <td className="p-3">
                                            <div className="flex flex-wrap gap-2">
                                                <Button size="sm" variant="outline" onClick={() => bukaKategori(kategori)}>
                                                    <Pencil className="size-4" /> Edit
                                                </Button>
                                                <Button size="sm" variant="outline" onClick={() => ubahStatusKategori(kategori)}>
                                                    {kategori.aktif ? 'Nonaktifkan' : 'Aktifkan'}
                                                </Button>
                                                {!kategori.terpakai && (
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        className="text-ws-danger"
                                                        onClick={() =>
                                                            setAkanDihapus({
                                                                jenis: 'kategori',
                                                                nama: kategori.nama,
                                                                url: route('admin.konfigurasi.kategori-keahlian.destroy', kategori.id),
                                                            })
                                                        }
                                                    >
                                                        <Trash2 className="size-4" /> Hapus
                                                    </Button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {kategoriKeahlian.length === 0 && (
                                    <tr>
                                        <td colSpan={4} className="text-ws-soft p-6 text-center">
                                            Belum ada kategori keahlian.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>

                <section id="skill" className="grid scroll-mt-24 gap-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 className="text-lg font-semibold">Skill tags</h2>
                            <p className="text-ws-soft text-sm">Skill yang sudah digunakan pada profil hanya dapat dinonaktifkan.</p>
                        </div>
                        <Button onClick={() => bukaKeahlian()}>
                            <Plus className="mr-1 size-4" /> Tambah skill
                        </Button>
                    </div>

                    <div className="border-ws-edge bg-ws-paper overflow-x-auto rounded-2xl border">
                        <table className="w-full min-w-[600px] text-left text-sm">
                            <thead className="bg-ws-tint text-ws-soft">
                                <tr>
                                    <th className="p-3">Nama</th>
                                    <th className="p-3">Status</th>
                                    <th className="p-3">Pemakaian</th>
                                    <th className="p-3">Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {keahlian.map((item) => (
                                    <tr key={item.id} className="border-t">
                                        <td className="p-3 font-medium">{item.nama}</td>
                                        <td className="p-3">
                                            <StatusPill tone={toneUntukStatus(item.aktif ? 'Aktif' : 'Nonaktif')}>
                                                {item.aktif ? 'Aktif' : 'Nonaktif'}
                                            </StatusPill>
                                        </td>
                                        <td className="p-3">{item.terpakai ? 'Sudah dipakai' : 'Belum dipakai'}</td>
                                        <td className="p-3">
                                            <div className="flex flex-wrap gap-2">
                                                <Button size="sm" variant="outline" className="min-h-11" onClick={() => bukaKeahlian(item)}>
                                                    <Pencil className="size-4" /> Edit
                                                </Button>
                                                <Button size="sm" variant="outline" className="min-h-11" onClick={() => ubahStatusKeahlian(item)}>
                                                    {item.aktif ? 'Nonaktifkan' : 'Aktifkan'}
                                                </Button>
                                                {!item.terpakai && (
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        className="text-ws-danger"
                                                        onClick={() =>
                                                            setAkanDihapus({
                                                                jenis: 'skill',
                                                                nama: item.nama,
                                                                url: route('admin.konfigurasi.keahlian.destroy', item.id),
                                                            })
                                                        }
                                                    >
                                                        <Trash2 className="size-4" /> Hapus
                                                    </Button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {keahlian.length === 0 && (
                                    <tr>
                                        <td colSpan={4} className="text-ws-soft p-6 text-center">
                                            Belum ada skill tag.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>

                <Dialog open={dialogJenis} onOpenChange={setDialogJenis}>
                    <DialogContent className="sm:max-w-lg">
                        <DialogHeader>
                            <DialogTitle>{jenisTerpilih ? 'Edit jenis dokumen' : 'Tambah jenis dokumen'}</DialogTitle>
                            <DialogDescription>Atur jalur dan persyaratan dokumen.</DialogDescription>
                        </DialogHeader>
                        <form onSubmit={simpanJenis} className="grid gap-4">
                            <div className="grid gap-2">
                                <Label htmlFor="jenis-nama">Nama</Label>
                                <Input
                                    id="jenis-nama"
                                    value={formJenis.data.nama}
                                    onChange={(event) => formJenis.setData('nama', event.target.value)}
                                />
                                <InputError message={formJenis.errors.nama} />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="jenis-jalur">Jalur</Label>
                                <select
                                    id="jenis-jalur"
                                    className={kelasInput}
                                    value={formJenis.data.jalur}
                                    onChange={(event) => formJenis.setData('jalur', event.target.value as FormJenisDokumen['jalur'])}
                                >
                                    <option value="akademik">Akademik</option>
                                    <option value="profesional">Profesional mandiri</option>
                                </select>
                                <InputError message={formJenis.errors.jalur} />
                            </div>
                            <label className="flex items-center gap-2 text-sm">
                                <input
                                    type="checkbox"
                                    checked={formJenis.data.wajib}
                                    onChange={(event) =>
                                        formJenis.setData({
                                            ...formJenis.data,
                                            wajib: event.target.checked,
                                            kelompok_alternatif: event.target.checked ? '' : formJenis.data.kelompok_alternatif,
                                        })
                                    }
                                />
                                Wajib individual
                            </label>
                            <div className="grid gap-2">
                                <Label htmlFor="jenis-kelompok">Kelompok alternatif (opsional)</Label>
                                <Input
                                    id="jenis-kelompok"
                                    value={formJenis.data.kelompok_alternatif}
                                    disabled={formJenis.data.wajib}
                                    onChange={(event) => formJenis.setData('kelompok_alternatif', event.target.value)}
                                />
                                <InputError message={formJenis.errors.kelompok_alternatif} />
                            </div>
                            <label className="flex items-center gap-2 text-sm">
                                <input
                                    type="checkbox"
                                    checked={formJenis.data.aktif}
                                    onChange={(event) => formJenis.setData('aktif', event.target.checked)}
                                />
                                Aktif
                            </label>
                            <DialogFooter>
                                <Button type="button" variant="outline" onClick={() => setDialogJenis(false)}>
                                    Batal
                                </Button>
                                <Button type="submit" disabled={formJenis.processing}>
                                    {formJenis.processing ? 'Menyimpan...' : 'Simpan'}
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>

                <Dialog open={dialogKategori} onOpenChange={setDialogKategori}>
                    <DialogContent className="sm:max-w-lg">
                        <DialogHeader>
                            <DialogTitle>{kategoriTerpilih ? 'Edit kategori keahlian' : 'Tambah kategori keahlian'}</DialogTitle>
                            <DialogDescription>Kelola kategori yang tersedia untuk lowongan.</DialogDescription>
                        </DialogHeader>
                        <form onSubmit={simpanKategori} className="grid gap-4">
                            <div className="grid gap-2">
                                <Label htmlFor="kategori-nama">Nama</Label>
                                <Input
                                    id="kategori-nama"
                                    value={formKategori.data.nama}
                                    onChange={(event) => formKategori.setData('nama', event.target.value)}
                                />
                                <InputError message={formKategori.errors.nama} />
                            </div>
                            <label className="flex items-center gap-2 text-sm">
                                <input
                                    type="checkbox"
                                    checked={formKategori.data.aktif}
                                    onChange={(event) => formKategori.setData('aktif', event.target.checked)}
                                />
                                Aktif
                            </label>
                            <DialogFooter>
                                <Button type="button" variant="outline" onClick={() => setDialogKategori(false)}>
                                    Batal
                                </Button>
                                <Button type="submit" disabled={formKategori.processing}>
                                    {formKategori.processing ? 'Menyimpan...' : 'Simpan'}
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>

                <Dialog open={dialogKeahlian} onOpenChange={setDialogKeahlian}>
                    <DialogContent className="sm:max-w-lg">
                        <DialogHeader>
                            <DialogTitle>{keahlianTerpilih ? 'Edit skill tag' : 'Tambah skill tag'}</DialogTitle>
                            <DialogDescription>Kelola master skill yang tersedia untuk profil Freelancer.</DialogDescription>
                        </DialogHeader>
                        <form onSubmit={simpanKeahlian} className="grid gap-4">
                            <div className="grid gap-2">
                                <Label htmlFor="keahlian-nama">Nama</Label>
                                <Input
                                    id="keahlian-nama"
                                    value={formKeahlian.data.nama}
                                    onChange={(event) => formKeahlian.setData('nama', event.target.value)}
                                />
                                <InputError message={formKeahlian.errors.nama} />
                            </div>
                            <label className="flex items-center gap-2 text-sm">
                                <input
                                    type="checkbox"
                                    checked={formKeahlian.data.aktif}
                                    onChange={(event) => formKeahlian.setData('aktif', event.target.checked)}
                                />
                                Aktif
                            </label>
                            <DialogFooter>
                                <Button type="button" variant="outline" onClick={() => setDialogKeahlian(false)}>
                                    Batal
                                </Button>
                                <Button type="submit" disabled={formKeahlian.processing}>
                                    {formKeahlian.processing ? 'Menyimpan...' : 'Simpan'}
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            <KonfirmasiDialog
                open={akanDihapus !== null}
                judul={`Hapus ${akanDihapus?.jenis ?? ''} "${akanDihapus?.nama ?? ''}"?`}
                deskripsi="Data yang belum dipakai ini dihapus permanen dan tidak lagi tersedia sebagai pilihan."
                labelAksi="Ya, hapus"
                memproses={menghapus}
                onKonfirmasi={hapus}
                onTutup={() => setAkanDihapus(null)}
            />
        </AppLayout>
    );
}
