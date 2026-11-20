import { ModuleFooter, ModuleHeader } from '@/components/lamaran/module-chrome';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Toaster } from '@/components/ui/sonner';
import { useFlashToast } from '@/hooks/use-flash-toast';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowRight, BadgeCheck, BriefcaseBusiness, CalendarClock, CircleAlert, FileText, Info, ShieldCheck } from 'lucide-react';
import { type FormEvent, useState } from 'react';

interface QuotaSummary {
    terpakai: number;
    batas: number | null;
    tersisa: number | null;
    tingkat: string | null;
}

interface CreateProps {
    lowonganId: number | string | null;
    quota: QuotaSummary;
    freelancer: {
        name: string;
        status_verifikasi: string | null;
    };
}

const isVerified = (status: string | null) => ['Approved', 'Verified', 'Terverifikasi'].includes(status ?? '');

function formatCurrency(value: string | number): string {
    const amount = Number(value);
    if (!Number.isFinite(amount)) return 'Rp 0';

    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 2,
    }).format(amount);
}

function ErrorText({ message }: { message?: string }) {
    if (!message) return null;

    return <p className="mt-1 text-xs font-medium text-[#ba1a1a]">{message}</p>;
}

export default function CreateLamaran({ lowonganId, quota, freelancer }: CreateProps) {
    useFlashToast();
    const numericLowonganId = Number(lowonganId);
    const form = useForm({
        lowongan_id: Number.isSafeInteger(numericLowonganId) && numericLowonganId > 0 ? numericLowonganId : 0,
        proposal: '',
        penawaran_harga: '',
        estimasi_hari: '',
    });
    const [priceFocused, setPriceFocused] = useState(false);

    const remaining = quota.tersisa ?? 0;
    const hasQuota = quota.batas !== null && remaining > 0;
    const verified = isVerified(freelancer.status_verifikasi);
    const usedPercent = quota.batas ? Math.min(100, Math.round((quota.terpakai / quota.batas) * 100)) : 0;
    const fullName = freelancer.name;
    const initials = fullName
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join('');
    const priceValue = Number(form.data.penawaran_harga);
    const formattedPrice = Number.isFinite(priceValue) && priceValue > 0 ? formatCurrency(priceValue) : 'Rp 0';
    const verificationError = (form.errors as typeof form.errors & { status_verifikasi?: string }).status_verifikasi;

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.post(route('lamaran.store'), {
            preserveScroll: true,
        });
    };

    return (
        <div className="flex min-h-screen flex-col bg-[#f5f9f9] font-sans text-[#181c1d]">
            <Head title="Ajukan Lamaran & Proposal" />
            <ModuleHeader audience="freelancer" activePage="lamaran" />

            <section className="bg-[#f1f4f4] px-4 py-4 sm:px-6 lg:px-8">
                <div className="mx-auto max-w-[1440px]">
                    <div className="mb-2 flex flex-wrap items-center gap-2 text-[10px] text-[#52696a]">
                        <Link href="/dashboard" className="hover:text-[#006a62]">
                            Beranda
                        </Link>
                        <span>›</span>
                        <Link href={route('lowongan.index')} className="hover:text-[#006a62]">
                            Cari Lowongan
                        </Link>
                        <span>›</span>
                        <span>#{numericLowonganId > 0 ? numericLowonganId : 'Belum dipilih'}</span>
                        <span>›</span>
                        <span className="font-medium text-[#404849]">Kirim Lamaran (UC-15 &amp; UC-16)</span>
                    </div>

                    <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
                        <div>
                            <div className="flex flex-wrap items-center gap-2">
                                <h1 className="text-xl font-extrabold tracking-tight sm:text-2xl">Ajukan Lamaran &amp; Proposal Proyek</h1>
                                <span className="inline-flex items-center gap-1 rounded-full bg-[#0b4f52] px-2.5 py-1 text-[10px] font-semibold text-white">
                                    <FileText className="size-3" />
                                    Modul 4 · UC-15 &amp; UC-16
                                </span>
                                <span className="inline-flex items-center gap-1 rounded-full bg-[#7bf7e8]/35 px-2.5 py-1 text-[10px] font-semibold text-[#005049]">
                                    {verified ? <BadgeCheck className="size-3" /> : <CircleAlert className="size-3" />}
                                    {verified ? 'Talenta Terverifikasi' : 'Verifikasi belum selesai'}
                                    {quota.tingkat ? ` (${quota.tingkat})` : ''}
                                </span>
                            </div>
                            <p className="mt-1 max-w-2xl text-xs leading-5 text-[#404849] sm:text-sm">
                                Lengkapi proposal, penawaran harga, dan estimasi waktu pengerjaan.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            <main className="mx-auto grid w-full max-w-[1440px] flex-1 grid-cols-1 items-start gap-4 px-4 py-5 sm:px-6 lg:grid-cols-12 lg:px-8">
                <aside className="flex flex-col gap-4 lg:col-span-5">
                    <section className="rounded-2xl bg-white p-5 shadow-sm">
                        <div className="mb-4 flex items-start justify-between gap-3">
                            <div className="flex items-center gap-3">
                                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#003739] text-xs font-bold text-white">
                                    {initials || 'JM'}
                                </span>
                                <div>
                                    <p className="text-sm font-semibold text-[#183638]">{fullName}</p>
                                    <p className="mt-0.5 text-xs text-[#52696a]">Freelancer · {quota.tingkat ?? 'Tingkat belum tersedia'}</p>
                                </div>
                            </div>
                            <span
                                className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                                    verified ? 'bg-[#dff5ee] text-[#08736d]' : 'bg-[#ffdad6]/50 text-[#93000a]'
                                }`}
                            >
                                {verified ? 'Terverifikasi' : 'Belum terverifikasi'}
                            </span>
                        </div>
                        <div className="rounded-xl bg-[#f1f4f4] p-4">
                            <span className="text-[10px] font-bold tracking-wider text-[#08736d] uppercase">Lowongan tujuan</span>
                            <div className="mt-1 flex items-center justify-between gap-3">
                                <h2 className="text-sm font-bold text-[#183638]">
                                    Lamaran #{numericLowonganId > 0 ? numericLowonganId : 'Belum dipilih'}
                                </h2>
                                <BriefcaseBusiness className="size-4 shrink-0 text-[#006a62]" />
                            </div>
                        </div>
                    </section>

                    <section className="rounded-2xl bg-[#0b4f52] p-5 text-white shadow-sm">
                        <div className="flex items-center gap-3">
                            <span className="flex size-10 items-center justify-center rounded-xl bg-white/10 text-[#7bf7e8]">
                                <ShieldCheck className="size-5" />
                            </span>
                            <div>
                                <h2 className="text-sm font-bold">Informasi Kuota Harian</h2>
                                <p className="text-[11px] text-[#b2edf0]">Perhitungan berdasarkan hari kalender WIB</p>
                            </div>
                        </div>
                        <p className="mt-4 text-xs leading-5 text-[#d2e7e5]">
                            {quota.batas === null
                                ? 'Kuota akan tersedia setelah tingkat pengalaman ditetapkan.'
                                : `Kuota mengikuti tingkat pengalaman Anda. Lamaran yang ditarik tetap dihitung sebagai penggunaan kuota hari ini.`}
                        </p>
                    </section>
                </aside>

                <section className="space-y-3 lg:col-span-7">
                    <section className="rounded-2xl bg-white p-4 shadow-sm sm:p-5">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex items-center gap-3">
                                <div
                                    role="progressbar"
                                    aria-label="Kuota lamaran terpakai"
                                    aria-valuenow={quota.terpakai}
                                    aria-valuemin={0}
                                    aria-valuemax={quota.batas ?? undefined}
                                    className="relative flex size-14 shrink-0 items-center justify-center rounded-full border-[5px] border-[#e6e9e9]"
                                    style={{
                                        background: quota.batas ? `conic-gradient(#08736d ${usedPercent * 3.6}deg, transparent 0deg)` : undefined,
                                    }}
                                >
                                    <span className="flex size-10 items-center justify-center rounded-full bg-white text-center text-[10px] leading-tight font-bold text-[#06494a]">
                                        {quota.batas === null ? 'Belum tersedia' : `${quota.terpakai}/${quota.batas}`}
                                    </span>
                                </div>
                                <div>
                                    <h2 className="text-sm font-bold text-[#183638]">Meteran Kuota Harian</h2>
                                    <p className="mt-0.5 text-xs text-[#52696a]">
                                        {quota.batas === null ? 'Kuota belum tersedia' : `Sisa kuota hari ini: ${remaining} dari ${quota.batas}`}
                                        {quota.tingkat ? ` · Tingkat ${quota.tingkat}` : ''}
                                    </p>
                                    <p className="mt-1 text-[10px] text-[#08736d]">Direset otomatis pukul 00.00 WIB</p>
                                </div>
                            </div>
                            <span className="self-start rounded-full bg-[#e7f4f2] px-3 py-1.5 text-[10px] font-semibold text-[#075451] sm:self-center">
                                {verified ? 'Akun terverifikasi' : 'Verifikasi diperlukan'}
                            </span>
                        </div>
                    </section>

                    <div className="flex items-start gap-2 rounded-xl bg-white/70 px-4 py-3 text-[11px] leading-relaxed text-[#52696a]">
                        <Info className="mt-0.5 size-3.5 shrink-0 text-[#08736d]" />
                        Lamaran yang ditarik tetap terhitung dalam kuota harian. Pastikan proposal sesuai dengan lowongan sebelum dikirim.
                    </div>

                    <section className="rounded-2xl bg-white p-5 shadow-sm sm:p-6">
                        <div className="mb-5 flex items-start justify-between gap-3">
                            <div>
                                <h2 className="text-base font-bold">Formulir Proposal &amp; Komitmen</h2>
                                <p className="mt-1 text-xs text-[#52696a]">Lengkapi parameter teknis dan nilai penawaran kerja Anda.</p>
                            </div>
                            <span className="shrink-0 text-[10px] font-semibold tracking-wide text-[#08736d] uppercase">Tahap 1 dari 1</span>
                        </div>

                        <form onSubmit={submit} className="flex flex-col gap-5">
                            <input type="hidden" name="lowongan_id" value={form.data.lowongan_id} />

                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                <div>
                                    <Label htmlFor="penawaran-harga" className="mb-1.5 block text-xs font-semibold">
                                        Penawaran Harga
                                    </Label>
                                    <div className="relative">
                                        <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-xs font-bold text-[#404849]">
                                            Rp
                                        </span>
                                        <Input
                                            id="penawaran-harga"
                                            type={priceFocused ? 'number' : 'text'}
                                            inputMode="decimal"
                                            step="0.01"
                                            min="0.01"
                                            max="9999999999999.99"
                                            placeholder="1.500.000"
                                            value={
                                                priceFocused
                                                    ? form.data.penawaran_harga
                                                    : form.data.penawaran_harga
                                                      ? new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 }).format(
                                                            Number(form.data.penawaran_harga),
                                                        )
                                                      : ''
                                            }
                                            onFocus={() => setPriceFocused(true)}
                                            onBlur={() => setPriceFocused(false)}
                                            onChange={(event) => {
                                                const value = event.target.value.replace(',', '.');
                                                if (/^\d*\.?\d{0,2}$/.test(value)) form.setData('penawaran_harga', value);
                                            }}
                                            aria-invalid={Boolean(form.errors.penawaran_harga)}
                                            className="h-12 rounded-xl border-0 bg-[#f1f4f4] pr-4 pl-12 text-sm font-bold shadow-inner focus-visible:bg-white"
                                        />
                                    </div>
                                    <ErrorText message={form.errors.penawaran_harga} />
                                    <p className="mt-3 rounded-xl bg-[#f1f4f4] p-3 text-xs text-[#404849]">
                                        Penawaran yang Anda ajukan: <strong className="text-[#003739]">{formattedPrice}</strong>
                                    </p>
                                </div>

                                <div>
                                    <Label htmlFor="estimasi-hari" className="mb-1.5 block text-xs font-semibold">
                                        Estimasi Waktu Pengerjaan
                                    </Label>
                                    <div className="relative">
                                        <Input
                                            id="estimasi-hari"
                                            type="number"
                                            min="1"
                                            step="1"
                                            placeholder="10"
                                            value={form.data.estimasi_hari}
                                            onChange={(event) => form.setData('estimasi_hari', event.target.value)}
                                            aria-invalid={Boolean(form.errors.estimasi_hari)}
                                            className="h-12 rounded-xl border-0 bg-[#f1f4f4] pr-24 text-sm font-bold shadow-inner focus-visible:bg-white"
                                        />
                                        <span className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-xs font-semibold text-[#404849]">
                                            Hari Kerja
                                        </span>
                                    </div>
                                    <ErrorText message={form.errors.estimasi_hari} />
                                    <div className="mt-3 flex items-center gap-2 rounded-xl bg-[#f1f4f4] p-3 text-[11px] text-[#404849]">
                                        <CalendarClock className="size-4 shrink-0 text-[#006a62]" />
                                        Masukkan estimasi waktu pengerjaan dalam hari.
                                    </div>
                                </div>
                            </div>

                            <div>
                                <Label htmlFor="proposal" className="mb-1.5 block text-xs font-semibold">
                                    Surat Lamaran &amp; Proposal
                                </Label>
                                <textarea
                                    id="proposal"
                                    rows={6}
                                    placeholder="Tuliskan perkenalan profesional dan rencana kerja Anda..."
                                    value={form.data.proposal}
                                    onChange={(event) => form.setData('proposal', event.target.value)}
                                    aria-invalid={Boolean(form.errors.proposal)}
                                    className="w-full resize-y rounded-xl border-0 bg-[#f1f4f4] p-4 text-sm leading-6 shadow-inner transition focus:bg-white focus:ring-2 focus:ring-[#006a62] focus:outline-none"
                                />
                                <ErrorText message={form.errors.proposal} />
                                <p className="mt-2 flex items-center gap-1 text-[10px] text-[#006a62]">
                                    <Info className="size-3" />
                                    Jelaskan proposal yang relevan dengan lowongan.
                                </p>
                            </div>

                            {form.errors.lowongan_id && <ErrorText message={form.errors.lowongan_id} />}
                            {verificationError && (
                                <Alert className="border-[#ffdad6] bg-[#ffdad6]/40 text-[#93000a]">
                                    <CircleAlert className="size-4" />
                                    <AlertTitle>Verifikasi akun diperlukan</AlertTitle>
                                    <AlertDescription>{verificationError}</AlertDescription>
                                </Alert>
                            )}
                            <div className="flex justify-end pt-1">
                                <Button
                                    type="submit"
                                    disabled={
                                        form.processing ||
                                        !hasQuota ||
                                        !verified ||
                                        !form.data.penawaran_harga ||
                                        !form.data.estimasi_hari ||
                                        !form.data.lowongan_id
                                    }
                                    className="h-auto rounded-full bg-[#006a62] px-6 py-3 text-xs font-semibold text-white shadow-md hover:bg-[#005049] disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    <ArrowRight className="size-4" />
                                    {form.processing ? 'Mengirim Lamaran...' : 'Kirim Lamaran'}
                                </Button>
                            </div>
                        </form>
                    </section>
                </section>
            </main>

            {!hasQuota && quota.batas !== null && (
                <section className="mx-auto max-w-[1440px] px-4 pb-6 sm:px-6 lg:px-8" aria-live="polite">
                    <div className="rounded-2xl bg-white p-4 shadow-sm sm:p-5">
                        <div className="flex items-start gap-3 rounded-full bg-[#fff1f0] px-4 py-3 text-[#a12b26]">
                            <CircleAlert className="mt-0.5 size-4 shrink-0" />
                            <div>
                                <h2 className="text-xs font-bold">Kuota lamaran harian habis</h2>
                                <p className="mt-1 text-[11px] leading-relaxed">
                                    Anda telah menggunakan {quota.terpakai} dari {quota.batas} kuota hari ini (WIB). Kuota akan diperbarui pukul 00.00
                                    WIB.
                                </p>
                            </div>
                        </div>
                        <p className="mt-4 text-[11px] text-[#52696a]">
                            Pengiriman lamaran dinonaktifkan sementara hingga kuota harian tersedia kembali.
                        </p>
                    </div>
                </section>
            )}

            <ModuleFooter section="Lamaran Freelancer" />
            <Toaster />
        </div>
    );
}
