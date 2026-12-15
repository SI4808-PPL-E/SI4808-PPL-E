/**
 * Dialog konfirmasi arsip/pulihkan tagihan (revisi PBI-M6-03).
 * Arsip oleh Klien (halaman tagihan) maupun Admin (pantau escrow) wajib beralasan; pulihkan Admin tanpa alasan.
 * Dialog tetap terbuka saat server menolak agar pesan galat terlihat.
 */

import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { router } from '@inertiajs/react';
import { useState } from 'react';

const MIN_ALASAN = 10;

type Props = {
    /** URL PATCH tujuan; null berarti dialog tertutup. */
    url: string | null;
    judul: string;
    deskripsi: string;
    labelAksi: string;
    wajibAlasan?: boolean;
    onClose: () => void;
};

export function ArsipTagihanDialog({ url, judul, deskripsi, labelAksi, wajibAlasan = false, onClose }: Props) {
    const [alasan, setAlasan] = useState('');
    const [galat, setGalat] = useState<Record<string, string>>({});
    const [memproses, setMemproses] = useState(false);

    const tutup = () => {
        setAlasan('');
        setGalat({});
        onClose();
    };

    const kirim = () => {
        if (!url) return;
        router.patch(url, wajibAlasan ? { alasan } : {}, {
            preserveScroll: true,
            onStart: () => setMemproses(true),
            onSuccess: tutup,
            onError: setGalat,
            onFinish: () => setMemproses(false),
        });
    };

    const alasanKurang = wajibAlasan && alasan.trim().length < MIN_ALASAN;

    return (
        <Dialog open={url !== null} onOpenChange={(buka) => !buka && !memproses && tutup()}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>{judul}</DialogTitle>
                    <DialogDescription>{deskripsi}</DialogDescription>
                </DialogHeader>

                {wajibAlasan && (
                    <div className="grid gap-2">
                        <Label htmlFor="alasan-arsip">Alasan</Label>
                        <Textarea
                            id="alasan-arsip"
                            value={alasan}
                            maxLength={500}
                            onChange={(e) => setAlasan(e.target.value)}
                            aria-invalid={galat.alasan !== undefined}
                            placeholder={`Minimal ${MIN_ALASAN} karakter`}
                        />
                        {galat.alasan && <p className="text-sm text-red-600">{galat.alasan}</p>}
                    </div>
                )}

                {galat.tagihan && <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{galat.tagihan}</p>}

                <DialogFooter>
                    <Button variant="outline" disabled={memproses} onClick={tutup}>
                        Kembali
                    </Button>
                    <Button disabled={memproses || alasanKurang} onClick={kirim}>
                        {memproses ? 'Memproses...' : labelAksi}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
