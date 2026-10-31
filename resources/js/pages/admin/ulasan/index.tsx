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

            <div className="flex flex-col gap-6 p-4">
                <div>
                    <h1 className="text-xl font-semibold">Moderasi Ulasan</h1>
                    <p className="text-muted-foreground text-sm">
                        Hapus ulasan yang melanggar ketentuan. Ulasan yang dihapus tidak lagi dihitung dalam rata-rata rating.
                    </p>
                </div>

                {ulasan.data.length === 0 ? (
                    <div className="text-muted-foreground flex flex-col items-center gap-2 rounded-xl border border-dashed p-10 text-center">
                        <MessageSquareWarning className="size-8" />
                        <p>Belum ada ulasan.</p>
                    </div>
                ) : (
                    <div className="grid gap-4">
                        {ulasan.data.map((u) => (
                            <div key={u.id} className="flex flex-col gap-3 rounded-xl border p-4 md:flex-row">
                                <div className="flex flex-1 flex-col gap-2">
                                    <div className="flex flex-wrap items-center gap-2 text-sm">
                                        <span className="font-semibold">{u.pemberi}</span>
                                        <span className="text-muted-foreground">mengulas</span>
                                        <span className="font-semibold">{u.penerima}</span>
                                        <span className="text-muted-foreground">· Proyek #{u.proyek_id}</span>
                                    </div>
                                    <div className="flex items-center gap-1 text-sm">
                                        <Star className="size-4 fill-yellow-400 text-yellow-400" /> {u.rating} / 5
                                    </div>
                                    <p className="text-sm">{u.komentar}</p>
                                    <p className="text-muted-foreground text-xs">Dikirim {u.dikirim}</p>
                                </div>
                                <div className="flex items-start">
                                    <Button variant="destructive" size="sm" onClick={() => setAkanDihapus(u)}>
                                        <Trash2 className="size-4" /> Hapus
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {ulasan.last_page > 1 && (
                    <div className="flex flex-wrap gap-1">
                        {ulasan.links.map((l, i) =>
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

            <Dialog open={akanDihapus !== null} onOpenChange={(buka) => !buka && setAkanDihapus(null)}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Hapus ulasan?</DialogTitle>
                        <DialogDescription>
                            Ulasan dari {akanDihapus?.pemberi} untuk {akanDihapus?.penerima} akan disembunyikan dan tidak dihitung dalam rating.
                            Pemberi tidak dapat mengirim ulasan baru untuk proyek ini.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setAkanDihapus(null)}>
                            Batal
                        </Button>
                        <Button variant="destructive" disabled={memproses} onClick={hapus}>
                            {memproses ? 'Menghapus...' : 'Hapus'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
