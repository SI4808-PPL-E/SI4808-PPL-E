import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { Megaphone, Pencil, Plus, Power, Trash2 } from 'lucide-react';
import { FormEventHandler, useState } from 'react';

type Pengumuman = {
    id: number;
    judul: string;
    isi: string;
    target: string;
    tanggal_mulai: string;
    tanggal_selesai: string;
    status: 'Aktif' | 'Nonaktif';
    banner_url: string | null;
    sedang_tayang: boolean;
};

type Paginated<T> = {
    data: T[];
    links: { url: string | null; label: string; active: boolean }[];
    last_page: number;
    total: number;
};

type Props = {
    pengumuman: Paginated<Pengumuman>;
    opsiTarget: string[];
};

type FormPengumuman = {
    judul: string;
    isi: string;
    target: string;
    tanggal_mulai: string;
    tanggal_selesai: string;
    banner: File | null;
    hapus_banner: boolean;
};

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Kelola Pengumuman', href: '/admin/pengumuman' }];

const kosong: FormPengumuman = {
    judul: '',
    isi: '',
    target: 'Semua',
    tanggal_mulai: '',
    tanggal_selesai: '',
    banner: null,
    hapus_banner: false,
};

const kelasInput =
    'border-input bg-transparent placeholder:text-muted-foreground focus-visible:ring-ring/50 w-full rounded-md border px-3 py-2 text-sm shadow-xs outline-none focus-visible:ring-[3px]';

export default function KelolaPengumuman({ pengumuman, opsiTarget }: Props) {
    const [dialogTerbuka, setDialogTerbuka] = useState(false);
    const [sedangDiedit, setSedangDiedit] = useState<Pengumuman | null>(null);
    const form = useForm<FormPengumuman>(kosong);

    const bukaTambah = () => {
        setSedangDiedit(null);
        form.clearErrors();
        form.setData(kosong);
        setDialogTerbuka(true);
    };

    const bukaEdit = (p: Pengumuman) => {
        setSedangDiedit(p);
        form.clearErrors();
        form.setData({
            judul: p.judul,
            isi: p.isi,
            target: p.target,
            tanggal_mulai: p.tanggal_mulai,
            tanggal_selesai: p.tanggal_selesai,
            banner: null,
            hapus_banner: false,
        });
        setDialogTerbuka(true);
    };

    const tutupDialog = () => {
        setDialogTerbuka(false);
        form.reset();
    };

    const simpan: FormEventHandler = (e) => {
        e.preventDefault();

        if (sedangDiedit) {
            // Upload file wajib lewat POST + _method=put agar Laravel bisa membaca berkasnya
            form.transform((data) => ({ ...data, _method: 'put' }));
            form.post(route('admin.pengumuman.update', sedangDiedit.id), {
                forceFormData: true,
                preserveScroll: true,
                onSuccess: tutupDialog,
            });
        } else {
            form.transform((data) => data);
            form.post(route('admin.pengumuman.store'), {
                forceFormData: true,
                preserveScroll: true,
                onSuccess: tutupDialog,
            });
        }
    };

    const ubahStatus = (p: Pengumuman) => {
        router.patch(route('admin.pengumuman.status', p.id), {}, { preserveScroll: true });
    };

    const hapus = (p: Pengumuman) => {
        if (!confirm(`Hapus pengumuman "${p.judul}"? Banner juga akan ikut terhapus.`)) return;
        router.delete(route('admin.pengumuman.destroy', p.id), { preserveScroll: true });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Kelola Pengumuman" />

            <div className="flex flex-col gap-6 p-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-xl font-semibold">Kelola Pengumuman</h1>
                        <p className="text-muted-foreground text-sm">
                            Pengumuman aktif tampil di dashboard sesuai target pembaca dan periode tayang.
                        </p>
                    </div>
                    <Button onClick={bukaTambah}>
                        <Plus className="mr-1 size-4" /> Tambah Pengumuman
                    </Button>
                </div>

                {pengumuman.data.length === 0 ? (
                    <div className="text-muted-foreground flex flex-col items-center gap-2 rounded-xl border border-dashed p-10 text-center">
                        <Megaphone className="size-8" />
                        <p>Belum ada pengumuman.</p>
                    </div>
                ) : (
                    <div className="grid gap-4">
                        {pengumuman.data.map((p) => (
                            <div key={p.id} className="flex flex-col gap-4 rounded-xl border p-4 md:flex-row">
                                {p.banner_url && (
                                    <img
                                        src={p.banner_url}
                                        alt={`Banner ${p.judul}`}
                                        className="h-28 w-full rounded-lg object-cover md:w-48"
                                    />
                                )}
                                <div className="flex flex-1 flex-col gap-2">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <h2 className="font-semibold">{p.judul}</h2>
                                        <Badge variant={p.status === 'Aktif' ? 'default' : 'secondary'}>{p.status}</Badge>
                                        <Badge variant="outline">Target: {p.target}</Badge>
                                        {p.sedang_tayang && <Badge variant="outline">Sedang tayang</Badge>}
                                    </div>
                                    <p className="text-muted-foreground line-clamp-2 text-sm">{p.isi}</p>
                                    <p className="text-muted-foreground text-xs">
                                        Periode tayang: {p.tanggal_mulai} s.d. {p.tanggal_selesai}
                                    </p>
                                </div>
                                <div className="flex items-start gap-2">
                                    <Button variant="outline" size="sm" onClick={() => bukaEdit(p)}>
                                        <Pencil className="size-4" /> Edit
                                    </Button>
                                    <Button variant="outline" size="sm" onClick={() => ubahStatus(p)}>
                                        <Power className="size-4" /> {p.status === 'Aktif' ? 'Nonaktifkan' : 'Aktifkan'}
                                    </Button>
                                    <Button variant="destructive" size="sm" onClick={() => hapus(p)}>
                                        <Trash2 className="size-4" /> Hapus
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {pengumuman.last_page > 1 && (
                    <div className="flex flex-wrap gap-1">
                        {pengumuman.links.map((l, i) =>
                            l.url ? (
                                <Link
                                    key={i}
                                    href={l.url}
                                    preserveScroll
                                    className={`rounded-md border px-3 py-1 text-sm ${l.active ? 'bg-primary text-primary-foreground' : ''}`}
                                    dangerouslySetInnerHTML={{ __html: l.label }}
                                />
                            ) : (
                                <span
                                    key={i}
                                    className="text-muted-foreground rounded-md border px-3 py-1 text-sm"
                                    dangerouslySetInnerHTML={{ __html: l.label }}
                                />
                            ),
                        )}
                    </div>
                )}
            </div>

            <Dialog open={dialogTerbuka} onOpenChange={(buka) => (buka ? setDialogTerbuka(true) : tutupDialog())}>
                <DialogContent className="sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle>{sedangDiedit ? 'Edit Pengumuman' : 'Tambah Pengumuman'}</DialogTitle>
                        <DialogDescription>Banner opsional, format JPG/PNG maksimal 2 MB.</DialogDescription>
                    </DialogHeader>

                    <form onSubmit={simpan} className="flex flex-col gap-4">
                        <div className="grid gap-2">
                            <Label htmlFor="judul">Judul</Label>
                            <Input id="judul" value={form.data.judul} onChange={(e) => form.setData('judul', e.target.value)} />
                            <InputError message={form.errors.judul} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="isi">Isi pengumuman</Label>
                            <textarea
                                id="isi"
                                rows={4}
                                className={kelasInput}
                                value={form.data.isi}
                                onChange={(e) => form.setData('isi', e.target.value)}
                            />
                            <InputError message={form.errors.isi} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="target">Target pembaca</Label>
                            <select
                                id="target"
                                className={kelasInput}
                                value={form.data.target}
                                onChange={(e) => form.setData('target', e.target.value)}
                            >
                                {opsiTarget.map((t) => (
                                    <option key={t} value={t}>
                                        {t}
                                    </option>
                                ))}
                            </select>
                            <InputError message={form.errors.target} />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="grid gap-2">
                                <Label htmlFor="tanggal_mulai">Mulai tayang</Label>
                                <Input
                                    id="tanggal_mulai"
                                    type="date"
                                    value={form.data.tanggal_mulai}
                                    onChange={(e) => form.setData('tanggal_mulai', e.target.value)}
                                />
                                <InputError message={form.errors.tanggal_mulai} />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="tanggal_selesai">Selesai tayang</Label>
                                <Input
                                    id="tanggal_selesai"
                                    type="date"
                                    value={form.data.tanggal_selesai}
                                    onChange={(e) => form.setData('tanggal_selesai', e.target.value)}
                                />
                                <InputError message={form.errors.tanggal_selesai} />
                            </div>
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="banner">Banner</Label>
                            <Input
                                id="banner"
                                type="file"
                                accept="image/png,image/jpeg"
                                onChange={(e) => form.setData('banner', e.target.files?.[0] ?? null)}
                            />
                            {sedangDiedit?.banner_url && !form.data.banner && (
                                <label className="text-muted-foreground flex items-center gap-2 text-sm">
                                    <input
                                        type="checkbox"
                                        checked={form.data.hapus_banner}
                                        onChange={(e) => form.setData('hapus_banner', e.target.checked)}
                                    />
                                    Hapus banner yang sekarang
                                </label>
                            )}
                            <InputError message={form.errors.banner} />
                        </div>

                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={tutupDialog}>
                                Batal
                            </Button>
                            <Button type="submit" disabled={form.processing}>
                                {form.processing ? 'Menyimpan...' : 'Simpan'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
