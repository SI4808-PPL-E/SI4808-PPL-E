import InputError from '@/components/input-error';
import { KartuRingkasanDompet, type MutasiDompet, MutasiDompetTabel, type RingkasanDompet } from '@/components/pembayaran/mutasi-dompet-tabel';
import { formatRupiah, type Paginated } from '@/components/pembayaran/tagihan-ui';
import JobMateProyekShell from '@/components/proyek/jobmate-proyek-shell';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Head, useForm } from '@inertiajs/react';
import { type FormEvent, useState } from 'react';

type Props = {
    ringkasan: RingkasanDompet;
    mutasi: Paginated<MutasiDompet>;
};

/**
 * PBI-M6-04 (UC-30) — Dompet virtual Freelancer: saldo, riwayat mutasi, dan tarik saldo (simulasi).
 */
export default function DompetFreelancer({ ringkasan, mutasi }: Props) {
    const [konfirmasiTerbuka, setKonfirmasiTerbuka] = useState(false);
    const form = useForm({ nominal: '', rekening_tujuan: '', konfirmasi: true });

    const saldoKosong = Number(ringkasan.saldo) <= 0;
    const formBelumLengkap = form.data.nominal.trim() === '' || form.data.rekening_tujuan.trim() === '';

    const bukaKonfirmasi = (e: FormEvent) => {
        e.preventDefault();
        form.clearErrors();
        setKonfirmasiTerbuka(true);
    };

    const tarik = () => {
        form.post(route('dompet.tarik'), {
            preserveScroll: true,
            onSuccess: () => form.reset('nominal', 'rekening_tujuan'),
            onFinish: () => setKonfirmasiTerbuka(false),
        });
    };

    const digitRekening = form.data.rekening_tujuan.replace(/\D/g, '');

    return (
        <JobMateProyekShell activeNav="proyek">
            <Head title="Dompet" />

            <div className="mx-auto w-full max-w-[1080px] flex-1 px-5 pt-6 pb-16 sm:px-8">
                <div className="flex flex-col gap-6">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-[#0F1115] sm:text-[28px]">Dompet</h1>
                        <p className="mt-1 text-sm text-[#5A6270]">
                            Dana proyek masuk ke dompet setelah Klien mengonfirmasi penyelesaian, sudah dipotong biaya layanan Freelancer. Penarikan
                            saldo bersifat simulasi.
                        </p>
                    </div>

                    <KartuRingkasanDompet ringkasan={ringkasan} />

                    <section className="rounded-xl border border-[#E5E7EB] bg-white p-5">
                        <h2 className="text-sm font-semibold text-[#0F1115]">Tarik Saldo (Simulasi)</h2>
                        {saldoKosong ? (
                            <p className="mt-2 text-sm text-[#5A6270]">Saldo Anda masih kosong. Penarikan dapat dilakukan setelah ada dana masuk.</p>
                        ) : (
                            <form onSubmit={bukaKonfirmasi} className="mt-4 grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-start">
                                <div className="grid gap-1.5">
                                    <Label htmlFor="nominal">Nominal (Rp)</Label>
                                    <Input
                                        id="nominal"
                                        inputMode="decimal"
                                        placeholder="Contoh: 250000"
                                        value={form.data.nominal}
                                        onChange={(e) => form.setData('nominal', e.target.value)}
                                    />
                                    <span className="text-xs text-[#5A6270]">Maksimal {formatRupiah(ringkasan.saldo)}</span>
                                    <InputError message={form.errors.nominal} />
                                </div>
                                <div className="grid gap-1.5">
                                    <Label htmlFor="rekening_tujuan">Rekening tujuan</Label>
                                    <Input
                                        id="rekening_tujuan"
                                        inputMode="numeric"
                                        placeholder="Nomor rekening"
                                        value={form.data.rekening_tujuan}
                                        onChange={(e) => form.setData('rekening_tujuan', e.target.value)}
                                    />
                                    <InputError message={form.errors.rekening_tujuan ?? form.errors.konfirmasi} />
                                </div>
                                <Button type="submit" className="sm:mt-[22px]" disabled={formBelumLengkap || form.processing}>
                                    Tarik Saldo
                                </Button>
                            </form>
                        )}
                    </section>

                    <section className="flex flex-col gap-3">
                        <h2 className="text-sm font-semibold text-[#0F1115]">Riwayat Mutasi</h2>
                        <MutasiDompetTabel
                            mutasi={mutasi}
                            tautanTagihan
                            pesanKosong="Belum ada mutasi. Dana akan tercatat di sini setelah proyek pertama Anda selesai dan dana dilepas."
                        />
                    </section>
                </div>
            </div>

            <Dialog open={konfirmasiTerbuka} onOpenChange={(buka) => !buka && !form.processing && setKonfirmasiTerbuka(false)}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Tarik saldo?</DialogTitle>
                        <DialogDescription>
                            Saldo sebesar {formatRupiah(form.data.nominal)} akan ditarik (simulasi) ke rekening ****{digitRekening.slice(-4)}.
                            Tindakan ini tidak dapat dibatalkan.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" disabled={form.processing} onClick={() => setKonfirmasiTerbuka(false)}>
                            Kembali
                        </Button>
                        <Button disabled={form.processing} onClick={tarik}>
                            {form.processing ? 'Memproses...' : 'Ya, tarik saldo'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </JobMateProyekShell>
    );
}
