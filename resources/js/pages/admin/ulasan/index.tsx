import { formatTanggal } from '@/components/modul2/format';
import {
    dialog,
    kartu,
    kartuKosong,
    latarAdmin,
    paginasiAktif,
    paginasiNonaktif,
    paginasiTautan,
    teksSekunder,
    tombolBahaya,
    tombolGaris,
    tombolHapus,
} from '@/components/modul6/theme';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { MessageSquareWarning, Star, Trash2 } from 'lucide-react';
import { useState } from 'react';

type Ulasan = {
    id: number;
    proyek_id: number;
    pemberi: string;
    penerima: string;
    rating: number;
    komentar: string;
    dikirim: string;
};

type Paginated<T> = {
    data: T[];
    links: { url: string | null; label: string; active: boolean }[];
    last_page: number;
    total: number;
};

type Props = {
    ulasan: Paginated<Ulasan>;
};

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Moderasi Ulasan', href: '/admin/ulasan' }];

export default function ModerasiUlasan({ ulasan }: Props) {
    const [akanDihapus, setAkanDihapus] = useState<Ulasan | null>(null);
    const [memproses, setMemproses] = useState(false);

    const hapus = () => {
        if (!akanDihapus) return;
        router.delete(route('admin.ulasan.destroy', akanDihapus.id), {
            preserveScroll: true,
            onStart: () => setMemproses(true),
            onFinish: () => {
                setMemproses(false);
                setAkanDihapus(null);
            },
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Moderasi Ulasan" />

            <div className={latarAdmin}>
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Moderasi Ulasan</h1>
                    <p className={`mt-1 text-sm ${teksSekunder}`}>
                        Hapus ulasan yang melanggar ketentuan. Ulasan yang dihapus tidak lagi dihitung dalam rata-rata rating.
                    </p>
                </div>

                {ulasan.data.length === 0 ? (
                    <div className={`flex flex-col items-center gap-2 ${kartuKosong}`}>
                        <MessageSquareWarning className="size-8" />
                        <p>Belum ada ulasan.</p>
                    </div>
                ) : (
                    <div className="grid gap-4">
                        {ulasan.data.map((u) => (
                            <div key={u.id} className={`flex flex-col gap-3 p-5 md:flex-row ${kartu}`}>
                                <div className="flex flex-1 flex-col gap-2">
                                    <div className="flex flex-wrap items-center gap-2 text-sm">
                                        <span className="font-semibold">{u.pemberi}</span>
                                        <span className={teksSekunder}>mengulas</span>
                                        <span className="font-semibold">{u.penerima}</span>
                                        <span className={teksSekunder}>· Proyek #{u.proyek_id}</span>
                                    </div>
                                    <div className="flex items-center gap-1 text-sm font-semibold tabular-nums">
                                        <Star className="size-4 fill-amber-500 text-amber-500" /> {u.rating} / 5
                                    </div>
                                    <p className="text-sm leading-relaxed">{u.komentar}</p>
                                    <p className={`text-xs ${teksSekunder}`}>Dikirim {formatTanggal(u.dikirim)}</p>
                                </div>
                                <div className="flex items-start">
                                    <Button variant="outline" size="sm" className={tombolHapus} onClick={() => setAkanDihapus(u)}>
                                        <Trash2 className="size-4" /> Hapus
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {ulasan.last_page > 1 && (
                    <div className="flex flex-wrap gap-1.5">
                        {ulasan.links.map((l, i) =>
                            l.url ? (
                                <Link
                                    key={i}
                                    href={l.url}
                                    preserveScroll
                                    className={l.active ? paginasiAktif : paginasiTautan}
                                    dangerouslySetInnerHTML={{ __html: l.label }}
                                />
                            ) : (
                                <span key={i} className={paginasiNonaktif} dangerouslySetInnerHTML={{ __html: l.label }} />
                            ),
                        )}
                    </div>
                )}
            </div>

            <Dialog open={akanDihapus !== null} onOpenChange={(buka) => !buka && setAkanDihapus(null)}>
                <DialogContent className={`${dialog} sm:max-w-md`}>
                    <DialogHeader>
                        <DialogTitle>Hapus ulasan?</DialogTitle>
                        <DialogDescription className={teksSekunder}>
                            Ulasan dari {akanDihapus?.pemberi} untuk {akanDihapus?.penerima} akan disembunyikan dan tidak dihitung dalam rating.
                            Pemberi tidak dapat mengirim ulasan baru untuk proyek ini.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-2 sm:gap-0">
                        <Button variant="outline" className={tombolGaris} onClick={() => setAkanDihapus(null)}>
                            Batal
                        </Button>
                        <Button variant="destructive" className={tombolBahaya} disabled={memproses} onClick={hapus}>
                            {memproses ? 'Menghapus...' : 'Hapus'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
