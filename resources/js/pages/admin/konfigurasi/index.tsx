import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type SharedData } from '@/types';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import { Pencil, Plus, SlidersHorizontal, Trash2 } from 'lucide-react';
import { type FormEventHandler, useState } from 'react';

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

type Props = {
    pengaturan: Pengaturan[];
    jenisDokumen: JenisDokumen[];
    kategoriKeahlian: KategoriKeahlian[];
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

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Konfigurasi Platform', href: '/admin/konfigurasi' }];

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

const kelasInput =
    'border-input bg-transparent placeholder:text-muted-foreground focus-visible:ring-ring/50 w-full rounded-md border px-3 py-2 text-sm shadow-xs outline-none focus-visible:ring-[3px]';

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
        <form onSubmit={simpan} className="grid gap-3 rounded-lg border p-4 md:grid-cols-[minmax(0,1fr)_12rem_auto] md:items-end">
            <div className="grid gap-1">
                <Label htmlFor={`pengaturan-${item.kunci}`}>{labelKunci(item.kunci)}</Label>
                <p className="text-muted-foreground text-xs">{item.deskripsi}</p>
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

export default function KonfigurasiIndex({ pengaturan, jenisDokumen, kategoriKeahlian }: Props) {
    const { props } = usePage<SharedData & { errors?: Record<string, string> }>();
    const errors = props.errors ?? {};
    const [dialogJenis, setDialogJenis] = useState(false);
    const [jenisTerpilih, setJenisTerpilih] = useState<JenisDokumen | null>(null);
    const [dialogKategori, setDialogKategori] = useState(false);
    const [kategoriTerpilih, setKategoriTerpilih] = useState<KategoriKeahlian | null>(null);
    const formJenis = useForm<FormJenisDokumen>(jenisDokumenKosong);
    const formKategori = useForm<FormKategoriKeahlian>(kategoriKosong);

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
            formJenis.transform(() => data).put(route('admin.konfigurasi.jenis-dokumen.update', jenisTerpilih.id), opsi);
        } else {
            formJenis.transform(() => data).post(route('admin.konfigurasi.jenis-dokumen.store'), opsi);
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

    const ubahStatusJenis = (jenis: JenisDokumen) => {
        router.put(
            route('admin.konfigurasi.jenis-dokumen.update', jenis.id),
            { ...jenis, aktif: !jenis.aktif },
            { preserveScroll: true },
        );
    };

    const ubahStatusKategori = (kategori: KategoriKeahlian) => {
        router.put(
            route('admin.konfigurasi.kategori-keahlian.update', kategori.id),
            { nama: kategori.nama, aktif: !kategori.aktif },
            { preserveScroll: true },
        );
    };

    const hapusJenis = (jenis: JenisDokumen) => {
        if (window.confirm(`Hapus jenis dokumen "${jenis.nama}"?`)) {
            router.delete(route('admin.konfigurasi.jenis-dokumen.destroy', jenis.id), { preserveScroll: true });
        }
    };

    const hapusKategori = (kategori: KategoriKeahlian) => {
        if (window.confirm(`Hapus kategori "${kategori.nama}"?`)) {
            router.delete(route('admin.konfigurasi.kategori-keahlian.destroy', kategori.id), { preserveScroll: true });
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Konfigurasi Platform" />

            <div className="flex flex-col gap-8 p-4">
                <header className="flex items-start gap-3">
                    <SlidersHorizontal className="text-primary mt-1 size-6" />
                    <div>
                        <h1 className="text-xl font-semibold">Konfigurasi Platform</h1>
                        <p className="text-muted-foreground text-sm">
                            Kelola parameter bisnis dan master data yang digunakan JobMate.
                        </p>
                    </div>
                </header>

                {Object.keys(errors).length > 0 && (
                    <div role="alert" className="rounded-lg border border-destructive/50 bg-destructive/5 p-3 text-sm text-destructive">
                        {Object.entries(errors).map(([field, message]) => (
                            <p key={field}>{message}</p>
                        ))}
                    </div>
                )}

                <section className="grid gap-4">
                    <div>
                        <h2 className="text-lg font-semibold">Parameter non-tingkat</h2>
                        <p className="text-muted-foreground text-sm">
                            Persentase dan batas waktu disimpan sebagai konfigurasi terpusat.
                        </p>
                    </div>
                    {pengaturan.map((item) => (
                        <EditorPengaturan key={item.kunci} item={item} />
                    ))}
                </section>

                <section className="grid gap-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 className="text-lg font-semibold">Jenis dokumen verifikasi</h2>
                            <p className="text-muted-foreground text-sm">
                                Dokumen terpakai hanya dapat dinonaktifkan. Jalur wajib selalu harus memiliki persyaratan aktif.
                            </p>
                        </div>
                        <Button onClick={() => bukaJenis()}>
                            <Plus className="mr-1 size-4" /> Tambah jenis dokumen
                        </Button>
                    </div>

                    <div className="overflow-x-auto rounded-xl border">
                        <table className="w-full min-w-[760px] text-left text-sm">
                            <thead className="bg-muted/50">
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
                                                <div className="text-muted-foreground text-xs">Kelompok: {jenis.kelompok_alternatif}</div>
                                            )}
                                        </td>
                                        <td className="p-3">{jenis.jalur}</td>
                                        <td className="p-3">{jenis.wajib ? 'Wajib' : jenis.kelompok_alternatif ? 'Alternatif' : 'Opsional'}</td>
                                        <td className="p-3">
                                            <Badge variant={jenis.aktif ? 'default' : 'secondary'}>{jenis.aktif ? 'Aktif' : 'Nonaktif'}</Badge>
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
                                                    <Button size="sm" variant="destructive" onClick={() => hapusJenis(jenis)}>
                                                        <Trash2 className="size-4" /> Hapus
                                                    </Button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {jenisDokumen.length === 0 && (
                                    <tr>
                                        <td colSpan={6} className="text-muted-foreground p-6 text-center">
                                            Belum ada jenis dokumen.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>

                <section className="grid gap-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 className="text-lg font-semibold">Kategori keahlian</h2>
                            <p className="text-muted-foreground text-sm">
                                Kategori yang sudah dipakai lowongan hanya dapat dinonaktifkan.
                            </p>
                        </div>
                        <Button onClick={() => bukaKategori()}>
                            <Plus className="mr-1 size-4" /> Tambah kategori
                        </Button>
                    </div>

                    <div className="overflow-x-auto rounded-xl border">
                        <table className="w-full min-w-[600px] text-left text-sm">
                            <thead className="bg-muted/50">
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
                                            <Badge variant={kategori.aktif ? 'default' : 'secondary'}>
                                                {kategori.aktif ? 'Aktif' : 'Nonaktif'}
                                            </Badge>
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
                                                    <Button size="sm" variant="destructive" onClick={() => hapusKategori(kategori)}>
                                                        <Trash2 className="size-4" /> Hapus
                                                    </Button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {kategoriKeahlian.length === 0 && (
                                    <tr>
                                        <td colSpan={4} className="text-muted-foreground p-6 text-center">
                                            Belum ada kategori keahlian.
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
            </div>
        </AppLayout>
    );
}
