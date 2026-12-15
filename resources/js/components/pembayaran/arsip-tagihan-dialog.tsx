/**
 * Dialog konfirmasi arsip/pulihkan tagihan (revisi PBI-M6-03).
 * Arsip oleh Klien (halaman tagihan) maupun Admin (pantau escrow) wajib beralasan; pulihkan Admin tanpa alasan.
 * Dialog tetap terbuka saat server menolak agar pesan galat terlihat.
 */

import { dialog, inputan, kotakGalat, teksGalat, teksSekunder, tombolGaris, tombolUtama } from '@/components/modul6/theme';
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
            <DialogContent className={`${dialog} sm:max-w-md`}>
                <DialogHeader>
                    <DialogTitle>{judul}</DialogTitle>
                    <DialogDescription className={teksSekunder}>{deskripsi}</DialogDescription>
                </DialogHeader>

                {wajibAlasan && (
                    <div className="grid gap-2">
                        <Label htmlFor="alasan-arsip">Alasan</Label>
                        <Textarea
                            id="alasan-arsip"
                            className={inputan}
                            value={alasan}
                            maxLength={500}
                            onChange={(e) => setAlasan(e.target.value)}
                            aria-invalid={galat.alasan !== undefined}
                            placeholder={`Minimal ${MIN_ALASAN} karakter`}
                        />
                        {galat.alasan && <p className={`text-sm ${teksGalat}`}>{galat.alasan}</p>}
                    </div>
                )}

                {galat.tagihan && <p className={kotakGalat}>{galat.tagihan}</p>}

                <DialogFooter className="gap-2 sm:gap-0">
                    <Button variant="outline" className={tombolGaris} disabled={memproses} onClick={tutup}>
                        Kembali
                    </Button>
                    <Button className={tombolUtama} disabled={memproses || alasanKurang} onClick={kirim}>
                        {memproses ? 'Memproses...' : labelAksi}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
