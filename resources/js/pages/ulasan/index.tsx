import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, useForm } from '@inertiajs/react';
import { Pencil, Star } from 'lucide-react';
import { FormEventHandler, useState } from 'react';

type UlasanSaya = {
    id: number;
    rating: number;
    komentar: string;
    dikirim: string;
    dimoderasi: boolean;
    bisa_disunting: boolean;
};

type ProyekSelesai = {
    id: number;
    mitra: string;
    tgl_selesai: string | null;
    ulasan: UlasanSaya | null;
};

type UlasanDiterima = {
    id: number;
    pemberi: string;
    rating: number;
    komentar: string;
    dikirim: string;
};

type Props = {
    proyek: ProyekSelesai[];
    diterima: UlasanDiterima[];
    ringkasan: { rata_rata: number | null; jumlah: number };
    batasHariSunting: number;
};

type FormUlasan = {
    rating: number;
    komentar: string;
    ulasan?: string;
};

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Ulasan', href: '/ulasan' }];

const kelasInput =
    'border-input bg-transparent placeholder:text-muted-foreground focus-visible:ring-ring/50 w-full rounded-md border px-3 py-2 text-sm shadow-xs outline-none focus-visible:ring-[3px]';

function Bintang({ nilai, onPilih }: { nilai: number; onPilih?: (n: number) => void }) {
    return (
        <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((n) => {
                const ikon = <Star className={`size-5 ${n <= nilai ? 'fill-yellow-400 text-yellow-400' : 'text-muted-foreground'}`} />;

                return onPilih ? (
                    <button key={n} type="button" aria-label={`${n} bintang`} onClick={() => onPilih(n)}>
                        {ikon}
                    </button>
                ) : (
                    <span key={n}>{ikon}</span>
                );
            })}
        </div>
    );
}

export default function Ulasan({ proyek, diterima, ringkasan, batasHariSunting }: Props) {
    const [dialogTerbuka, setDialogTerbuka] = useState(false);
    const [proyekAktif, setProyekAktif] = useState<ProyekSelesai | null>(null);
    const form = useForm<FormUlasan>({ rating: 0, komentar: '' });

    const bukaDialog = (p: ProyekSelesai) => {
        setProyekAktif(p);
        form.clearErrors();
        form.setData({ rating: p.ulasan?.rating ?? 0, komentar: p.ulasan?.komentar ?? '' });
        setDialogTerbuka(true);
    };

    const tutupDialog = () => {
        setDialogTerbuka(false);
        form.reset();
    };

    const simpan: FormEventHandler = (e) => {
        e.preventDefault();
        if (!proyekAktif) return;

        const opsi = { preserveScroll: true, onSuccess: tutupDialog };

        if (proyekAktif.ulasan) {
            form.put(route('ulasan.update', proyekAktif.ulasan.id), opsi);
        } else {
            form.post(route('ulasan.store', proyekAktif.id), opsi);
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Ulasan" />

            <div className="flex flex-col gap-6 p-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-xl font-semibold">Ulasan dan Rating</h1>
                        <p className="text-muted-foreground text-sm">
                            Beri ulasan pada proyek yang sudah Selesai. Ulasan dapat diubah maksimal {batasHariSunting} hari sejak dikirim.
                        </p>
                    </div>
                    <div className="rounded-xl border px-4 py-2 text-sm">
                        Rating Anda:{' '}
                        <span className="font-semibold">{ringkasan.rata_rata !== null ? `${ringkasan.rata_rata} / 5` : 'Belum ada'}</span>{' '}
                        <span className="text-muted-foreground">({ringkasan.jumlah} ulasan)</span>
                    </div>
                </div>

                <section className="flex flex-col gap-3">
                    <h2 className="font-semibold">Proyek Selesai</h2>
                    {proyek.length === 0 ? (
                        <div className="text-muted-foreground rounded-xl border border-dashed p-8 text-center text-sm">
                            Belum ada proyek berstatus Selesai.
                        </div>
                    ) : (
                        proyek.map((p) => (
                            <div key={p.id} className="flex flex-col gap-3 rounded-xl border p-4 md:flex-row md:items-start">
                                <div className="flex flex-1 flex-col gap-2">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="font-semibold">Proyek #{p.id}</span>
                                        <Badge variant="outline">{p.mitra}</Badge>
                                        {p.ulasan?.dimoderasi && <Badge variant="secondary">Dihapus Admin</Badge>}
                                    </div>
                                    {p.ulasan ? (
                                        <>
                                            <Bintang nilai={p.ulasan.rating} />
                                            <p className="text-sm">{p.ulasan.komentar}</p>
                                            <p className="text-muted-foreground text-xs">Dikirim {p.ulasan.dikirim}</p>
                                        </>
                                    ) : (
                                        <p className="text-muted-foreground text-sm">Anda belum memberi ulasan.</p>
                                    )}
                                </div>
                                {!p.ulasan && <Button onClick={() => bukaDialog(p)}>Beri Ulasan</Button>}
                                {p.ulasan?.bisa_disunting && (
                                    <Button variant="outline" size="sm" onClick={() => bukaDialog(p)}>
                                        <Pencil className="size-4" /> Sunting
                                    </Button>
                                )}
                            </div>
                        ))
                    )}
                </section>

                <section className="flex flex-col gap-3">
                    <h2 className="font-semibold">Ulasan yang Anda Terima</h2>
                    {diterima.length === 0 ? (
                        <div className="text-muted-foreground rounded-xl border border-dashed p-8 text-center text-sm">Belum ada ulasan.</div>
                    ) : (
                        diterima.map((u) => (
                            <div key={u.id} className="flex flex-col gap-2 rounded-xl border p-4">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="font-semibold">{u.pemberi}</span>
                                    <Bintang nilai={u.rating} />
                                </div>
                                <p className="text-sm">{u.komentar}</p>
                                <p className="text-muted-foreground text-xs">{u.dikirim}</p>
                            </div>
                        ))
                    )}
                </section>
            </div>

            <Dialog open={dialogTerbuka} onOpenChange={(buka) => (buka ? setDialogTerbuka(true) : tutupDialog())}>
                <DialogContent className="sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle>{proyekAktif?.ulasan ? 'Sunting Ulasan' : 'Beri Ulasan'}</DialogTitle>
                        <DialogDescription>
                            Proyek #{proyekAktif?.id} bersama {proyekAktif?.mitra}.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={simpan} className="flex flex-col gap-4">
                        <div className="grid gap-2">
                            <Label>Rating</Label>
                            <Bintang nilai={form.data.rating} onPilih={(n) => form.setData('rating', n)} />
                            <InputError message={form.errors.rating} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="komentar">Komentar</Label>
                            <textarea
                                id="komentar"
                                rows={4}
                                className={kelasInput}
                                value={form.data.komentar}
                                onChange={(e) => form.setData('komentar', e.target.value)}
                            />
                            <InputError message={form.errors.komentar} />
                        </div>

                        <InputError message={form.errors.ulasan} />

                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={tutupDialog}>
                                Batal
                            </Button>
                            <Button type="submit" disabled={form.processing}>
                                {form.processing ? 'Menyimpan...' : 'Kirim'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
