import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { router } from '@inertiajs/react';
import { useState } from 'react';

interface Props {
    proyekId: number;
    aktif: boolean;
    dapatMengelola: boolean;
    statusEscrow: string | null;
    penghalang: string | null;
}

export default function KonfirmasiPenyelesaian({ proyekId, aktif, dapatMengelola, statusEscrow, penghalang }: Props) {
    const [terbuka, setTerbuka] = useState(false);
    const [konfirmasi, setKonfirmasi] = useState(false);
    const [memproses, setMemproses] = useState(false);
    const [galat, setGalat] = useState<string | null>(null);

    function ubahDialog(buka: boolean) {
        if (memproses) return;

        if (buka) {
            setKonfirmasi(false);
            setGalat(null);
        }
        setTerbuka(buka);
    }

    if (!aktif && statusEscrow === 'Dilepas') {
        return (
            <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-950">
                Proyek selesai dan dana escrow telah dilepas ke dompet Freelancer (simulasi).
            </p>
        );
    }

    if (!dapatMengelola || !aktif) {
        return null;
    }

    const kirim = () => {
        if (penghalang !== null || !konfirmasi || memproses) return;

        setGalat(null);
        setMemproses(true);
        router.post(
            route('proyek.selesai', proyekId),
            { konfirmasi: true },
            {
                preserveScroll: true,
                onError: (errors) => setGalat(errors.proyek ?? errors.tagihan ?? errors.konfirmasi ?? 'Konfirmasi belum tersimpan.'),
                onSuccess: () => setTerbuka(false),
                onFinish: () => setMemproses(false),
            },
        );
    };

    return (
        <section aria-labelledby="penyelesaian-proyek" className="rounded-xl border border-[#D1D5DB] bg-white p-4">
            <h2 id="penyelesaian-proyek" className="text-sm font-bold text-[#0F1115]">
                Tinjau hasil sebelum menyelesaikan proyek
            </h2>
            {penghalang ? (
                <div role="status" className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-950 dark:bg-amber-950 dark:text-amber-100">
                    <p className="font-semibold">Proyek belum bisa diselesaikan</p>
                    <p className="mt-1">{penghalang}</p>
                </div>
            ) : (
                <p className="mt-1 text-sm text-[#5A6270]">Tinjau bukti kerja sebelum menyelesaikan proyek dan melepas dana escrow.</p>
            )}
            <Dialog open={terbuka} onOpenChange={ubahDialog}>
                {penghalang === null && (
                    <DialogTrigger asChild>
                        <Button type="button" className="mt-3 h-auto min-h-11 max-w-full text-left whitespace-normal">
                            Tinjau konfirmasi penyelesaian
                        </Button>
                    </DialogTrigger>
                )}
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Selesaikan proyek dan lepaskan dana?</DialogTitle>
                        <DialogDescription>
                            Proyek akan berstatus Selesai dan dana escrow dikirim ke dompet Freelancer setelah biaya layanan dipotong (simulasi).
                            Tindakan ini tidak dapat diulang.
                        </DialogDescription>
                    </DialogHeader>
                    <label className="flex items-start gap-3 text-sm text-[#0F1115]">
                        <input
                            type="checkbox"
                            checked={konfirmasi}
                            onChange={(event) => setKonfirmasi(event.target.checked)}
                            className="mt-1 size-4"
                        />
                        Saya telah meninjau bukti dan menyetujui hasil seluruh milestone.
                    </label>
                    {galat && (
                        <p role="alert" className="text-sm text-[#93000a]">
                            {galat}
                        </p>
                    )}
                    <DialogFooter>
                        <Button type="button" variant="outline" disabled={memproses} onClick={() => ubahDialog(false)}>
                            Kembali meninjau
                        </Button>
                        <Button type="button" disabled={penghalang !== null || !konfirmasi || memproses} onClick={kirim}>
                            {memproses ? 'Memproses...' : 'Konfirmasi dan lepaskan dana'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </section>
    );
}
