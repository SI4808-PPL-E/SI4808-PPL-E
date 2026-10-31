import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Toaster } from '@/components/ui/sonner';
import { useFlashToast } from '@/hooks/use-flash-toast';
import { type SharedData } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { ArrowRight, BadgeCheck, BriefcaseBusiness, CalendarClock, CircleAlert, FileText, Info } from 'lucide-react';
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
    const { auth } = usePage<SharedData>().props;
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
    const fullName = auth?.user?.name ?? freelancer.name;
    const initials = fullName
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join('');
    const priceValue = Number(form.data.penawaran_harga);
    const formattedPrice = Number.isFinite(priceValue) && priceValue > 0 ? formatCurrency(priceValue) : 'Rp 0';

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.post(route('lamaran.store'), {
            preserveScroll: true,
        });
    };

    return (
        <div className="min-h-screen bg-[#f7fafa] font-sans text-[#181c1d]" style={{ fontFamily: 'Inter, ui-sans-serif, system-ui, sans-serif' }}>
            <Head title="Ajukan Lamaran & Proposal">
                <link rel="preconnect" href="https://fonts.googleapis.com" />
                <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
                <link
                    href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap"
                    rel="stylesheet"
                />
            </Head>

            <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0b4f52] text-white shadow-sm">
                <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-5 px-4 sm:px-6 lg:px-8">
                    <Link href="/dashboard" className="flex shrink-0 items-center gap-2 text-lg font-bold tracking-tight">
                        JobMate<span className="h-2 w-2 rounded-full bg-[#7bf7e8]" />
                    </Link>

                    <nav className="hidden items-center gap-7 md:flex">
                        <a href="#lowongan" className="text-xs text-[#b2edf0] transition hover:text-white">
                            Cari Lowongan
                        </a>
                        <Link href="/lamaran" className="relative py-2 text-xs font-semibold text-white">
                            Lamaran
                            <span className="absolute inset-x-0 -bottom-1 h-0.5 rounded-full bg-[#7bf7e8]" />
                        </Link>
                        <Link href="/proyek" className="text-xs text-[#b2edf0] transition hover:text-white">
                            Proyek
                        </Link>
                        <Link href="/profil/freelancer/edit" className="text-xs text-[#b2edf0] transition hover:text-white">
                            Profil
                        </Link>
                    </nav>

                    <div className="flex size-8 items-center justify-center rounded-full border-2 border-[#7bf7e8] bg-[#006a62] text-[11px] font-bold">
                        {initials || 'JM'}
                    </div>
                </div>
            </header>

            <section className="bg-[#f1f4f4] px-4 py-5 sm:px-6 lg:px-8">
                <div className="mx-auto max-w-[1280px]">
                    <div className="mb-2 flex flex-wrap items-center gap-2 text-[10px] text-[#707979]">
                        <Link href="/dashboard" className="hover:text-[#006a62]">
                            Beranda
                        </Link>
                        <span>›</span>
                        <a href="#lowongan" className="hover:text-[#006a62]">
                            Cari Lowongan
                        </a>
                        <span>›</span>
                        <span>Lowongan #{numericLowonganId > 0 ? numericLowonganId : '—'}</span>
                        <span>›</span>
                        <span className="font-medium text-[#404849]">Kirim Lamaran</span>
                    </div>

                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <div className="flex flex-wrap items-center gap-2">
                                <h1 className="text-2xl font-extrabold tracking-tight sm:text-[28px]">Ajukan Lamaran &amp; Proposal Proyek</h1>
                                <span className="inline-flex items-center gap-1 rounded-full bg-[#0b4f52] px-2.5 py-1 text-[10px] font-semibold text-white">
                                    <FileText className="size-3" />
                                    Modul 4
                                </span>
                            </div>
                            <p className="mt-1 max-w-2xl text-sm leading-5 text-[#404849]">
                                Lengkapi proposal, penawaran harga, dan estimasi waktu pengerjaan.
                            </p>
                            <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-[#7bf7e8]/35 px-2.5 py-1 text-[10px] font-semibold text-[#005049]">
                                {verified ? <BadgeCheck className="size-3" /> : <CircleAlert className="size-3" />}
                                {verified ? 'Freelancer terverifikasi' : 'Verifikasi akun belum selesai'}
                                {quota.tingkat ? ` (Tingkat ${quota.tingkat})` : ''}
                            </span>
                        </div>
                    </div>
                </div>
            </section>

            <main className="mx-auto grid max-w-[1280px] grid-cols-1 gap-4 px-4 py-6 sm:px-6 lg:grid-cols-12 lg:px-8">
                <aside className="flex flex-col gap-4 lg:col-span-5">
                    <section id="lowongan" className="rounded-2xl bg-white p-5 shadow-sm">
                        <div className="flex items-start gap-3">
                            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#003739] text-xs font-bold text-white">
                                #{numericLowonganId > 0 ? numericLowonganId : '—'}
                            </span>
                            <div className="min-w-0 flex-1">
                                <p className="flex items-center gap-1 text-xs font-semibold">
                                    Nomor Lowongan <BadgeCheck className="size-3 text-[#006a62]" />
                                </p>
                                <p className="mt-1 text-xs text-[#707979]">#{numericLowonganId > 0 ? numericLowonganId : '—'}</p>
                                <span className="mt-2 inline-flex items-center rounded-full bg-[#f1f4f4] px-2.5 py-1 text-[10px] text-[#404849]">
                                    Detail lowongan menunggu integrasi Modul 3
                                </span>
                            </div>
                        </div>
                    </section>

                    <section className="rounded-2xl bg-white p-5 shadow-sm">
                        <div className="mb-4 flex items-center gap-2">
                            <BriefcaseBusiness className="size-5 text-[#006a62]" />
                            <h2 className="text-sm font-bold">Meteran Kuota Harian</h2>
                        </div>
                        {quota.batas === null ? (
                            <p className="text-xs text-[#707979]">Kuota belum tersedia karena tingkat pengalaman belum ditetapkan.</p>
                        ) : (
                            <>
                                <div className="mb-2 flex items-center justify-between text-xs">
                                    <span>Terpakai {quota.terpakai} dari {quota.batas}</span>
                                    <span className="rounded-full bg-[#fff3cd] px-2 py-0.5 text-[10px] font-semibold text-[#705500]">ASUMSI</span>
                                </div>
                                <div
                                    role="progressbar"
                                    aria-label="Kuota lamaran terpakai"
                                    aria-valuenow={quota.terpakai}
                                    aria-valuemin={0}
                                    aria-valuemax={quota.batas}
                                    className="h-2 overflow-hidden rounded-full bg-[#e6e9e9]"
                                >
                                    <div
                                        className="h-full rounded-full bg-[#006a62] transition-all"
                                        style={{ width: `${usedPercent}%` }}
                                    />
                                </div>
                            </>
                        )}
                        {quota.batas !== null && !hasQuota && (
                            <p className="mt-3 rounded-xl bg-[#ffdad6]/45 px-3 py-2 text-xs font-semibold text-[#93000a]">
                                Kuota lamaran hari ini habis, coba lagi besok (WIB)
                            </p>
                        )}
                    </section>
                </aside>

                <section className="lg:col-span-7">
                    <section className="rounded-2xl bg-white p-5 shadow-sm sm:p-6">
                        <div className="mb-5">
                            <h2 className="text-base font-bold">Formulir Proposal</h2>
                            <p className="mt-1 text-xs text-[#707979]">Lengkapi penawaran dan estimasi waktu pengerjaan.</p>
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
                            {form.errors.status_verifikasi && (
                                <Alert className="border-[#ffdad6] bg-[#ffdad6]/40 text-[#93000a]">
                                    <CircleAlert className="size-4" />
                                    <AlertTitle>Verifikasi akun diperlukan</AlertTitle>
                                    <AlertDescription>{form.errors.status_verifikasi}</AlertDescription>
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

            <footer className="bg-[#f1f4f4] px-4 py-5 sm:px-6 lg:px-8">
                <div className="mx-auto flex max-w-[1280px] items-center justify-center text-[10px] text-[#707979]">
                    <span>JobMate · Platform Karier &amp; Proyek</span>
                </div>
            </footer>
            <Toaster />
        </div>
    );
}
