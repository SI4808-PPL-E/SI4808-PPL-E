import JobMateProyekShell from '@/components/proyek/jobmate-proyek-shell';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Toaster } from '@/components/ui/sonner';
import { useFlashToast } from '@/hooks/use-flash-toast';
import { Head, Link, useForm } from '@inertiajs/react';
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

    return <p className="mt-1.5 text-xs font-medium text-rose-600">{message}</p>;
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
        <JobMateProyekShell activeNav="lamaran">
            <Head title="Ajukan Lamaran & Proposal - JobMate" />

            <div className="mx-auto w-full max-w-[1280px] flex-1 px-5 pt-6 pb-20 sm:px-8 lg:pr-12 lg:pl-16">
                <div className="flex flex-col gap-7">
                    {/* Header */}
                    <header className="flex flex-col justify-between gap-4 border-b border-[#E5E7EB] pb-6 sm:flex-row sm:items-end">
                        <div>
                            <Link
                                href={route('lowongan.index')}
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5A6270] transition-colors hover:text-[#6D28D9]"
                            >
                                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                                    arrow_back
                                </span>
                                <span>Kembali ke Cari Lowongan</span>
                            </Link>
                            <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#0F1115] sm:text-[28px]">
                                Ajukan Lamaran &amp; Proposal
                            </h1>
                            <p className="mt-1 max-w-2xl text-sm text-[#5A6270]">
                                Lengkapi proposal, penawaran harga, dan estimasi waktu pengerjaan untuk lowongan #
                                {numericLowonganId > 0 ? numericLowonganId : 'Belum dipilih'}.
                            </p>
                        </div>

                        <span
                            className={`inline-flex items-center gap-1.5 self-start rounded-full border px-3.5 py-1.5 text-xs font-semibold sm:self-auto ${
                                verified
                                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                                    : 'border-rose-200 bg-rose-50 text-rose-700'
                            }`}
                        >
                            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                                {verified ? 'verified' : 'warning'}
                            </span>
                            <span>
                                {verified ? 'Talenta Terverifikasi' : 'Verifikasi belum selesai'}
                                {quota.tingkat ? ` · ${quota.tingkat}` : ''}
                            </span>
                        </span>
                    </header>

                    {/* 2-Column Content */}
                    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
                        {/* Left Column: Summary & Daily Quota */}
                        <aside className="flex flex-col gap-5 lg:col-span-4">
                            <section className="rounded-2xl border border-[#E5E7EB] bg-white p-5">
                                <div className="flex items-center gap-3">
                                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#7C3AED] text-xs font-bold text-white">
                                        {initials || 'JM'}
                                    </span>
                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-bold text-[#0F1115]">{fullName}</p>
                                        <p className="text-xs text-[#5A6270]">
                                            Freelancer · {quota.tingkat ?? 'Tingkat belum tersedia'}
                                        </p>
                                    </div>
                                </div>

                                <div className="mt-4 rounded-xl border border-[#E5E7EB] bg-[#F9F9FB] p-4">
                                    <p className="text-[11px] font-semibold tracking-wider text-[#6D28D9] uppercase">Lowongan Tujuan</p>
                                    <p className="mt-1 text-sm font-bold text-[#0F1115]">
                                        Lamaran #{numericLowonganId > 0 ? numericLowonganId : 'Belum dipilih'}
                                    </p>
                                </div>
                            </section>

                            <section className="rounded-2xl border border-[#E5E7EB] bg-white p-5">
                                <div className="flex items-center gap-3.5">
                                    <div
                                        role="progressbar"
                                        aria-label="Kuota lamaran terpakai"
                                        aria-valuenow={quota.terpakai}
                                        aria-valuemin={0}
                                        aria-valuemax={quota.batas ?? undefined}
                                        className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-[5px] border-[#F3F4F6]"
                                        style={{
                                            background: quota.batas
                                                ? `conic-gradient(#7C3AED ${usedPercent * 3.6}deg, transparent 0deg)`
                                                : undefined,
                                        }}
                                    >
                                        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-center text-[10px] leading-tight font-bold text-[#0F1115] tabular-nums">
                                            {quota.batas === null ? '-' : `${quota.terpakai}/${quota.batas}`}
                                        </span>
                                    </div>
                                    <div>
                                        <h2 className="text-sm font-bold text-[#0F1115]">Kuota Harian</h2>
                                        <p className="mt-0.5 text-xs text-[#5A6270]">
                                            {quota.batas === null ? 'Kuota belum tersedia' : `Sisa ${remaining} dari ${quota.batas} hari ini`}
                                        </p>
                                        <p className="mt-1 text-[11px] font-medium text-[#6D28D9]">Reset otomatis pukul 00.00 WIB</p>
                                    </div>
                                </div>
                                <p className="mt-4 border-t border-[#F3F4F6] pt-3 text-xs leading-relaxed text-[#5A6270]">
                                    Lamaran yang ditarik tetap terhitung dalam penggunaan kuota harian. Pastikan proposal sesuai sebelum dikirim.
                                </p>
                            </section>
                        </aside>

                        {/* Right Column: Form */}
                        <section className="space-y-5 lg:col-span-8">
                            <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6">
                                <div className="border-b border-[#F3F4F6] pb-4">
                                    <h2 className="text-base font-bold text-[#0F1115]">Formulir Proposal &amp; Penawaran</h2>
                                    <p className="mt-1 text-xs text-[#5A6270]">
                                        Lengkapi nilai penawaran, estimasi waktu, dan ringkasan rencana kerja Anda.
                                    </p>
                                </div>

                                <form onSubmit={submit} className="mt-5 flex flex-col gap-5">
                                    <input type="hidden" name="lowongan_id" value={form.data.lowongan_id} />

                                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                        <div>
                                            <label htmlFor="penawaran-harga" className="mb-1.5 block text-xs font-semibold text-[#0F1115]">
                                                Penawaran Harga (IDR)
                                            </label>
                                            <div className="relative">
                                                <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-xs font-bold text-[#5A6270]">
                                                    Rp
                                                </span>
                                                <input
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
                                                    className="h-11 w-full rounded-xl border border-[#E5E7EB] bg-[#F9F9FB] pr-4 pl-10 text-sm font-semibold text-[#0F1115] tabular-nums transition-colors focus:border-[#7C3AED] focus:bg-white focus:ring-2 focus:ring-[#7C3AED]/15 focus:outline-none"
                                                />
                                            </div>
                                            <ErrorText message={form.errors.penawaran_harga} />
                                            <p className="mt-2 text-xs text-[#5A6270]">
                                                Nilai diajukan: <strong className="text-[#0F1115]">{formattedPrice}</strong>
                                            </p>
                                        </div>

                                        <div>
                                            <label htmlFor="estimasi-hari" className="mb-1.5 block text-xs font-semibold text-[#0F1115]">
                                                Estimasi Waktu Pengerjaan
                                            </label>
                                            <div className="relative">
                                                <input
                                                    id="estimasi-hari"
                                                    type="number"
                                                    min="1"
                                                    step="1"
                                                    placeholder="10"
                                                    value={form.data.estimasi_hari}
                                                    onChange={(event) => form.setData('estimasi_hari', event.target.value)}
                                                    aria-invalid={Boolean(form.errors.estimasi_hari)}
                                                    className="h-11 w-full rounded-xl border border-[#E5E7EB] bg-[#F9F9FB] pr-24 pl-3.5 text-sm font-semibold text-[#0F1115] tabular-nums transition-colors focus:border-[#7C3AED] focus:bg-white focus:ring-2 focus:ring-[#7C3AED]/15 focus:outline-none"
                                                />
                                                <span className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-xs font-medium text-[#5A6270]">
                                                    Hari Kerja
                                                </span>
                                            </div>
                                            <ErrorText message={form.errors.estimasi_hari} />
                                            <p className="mt-2 text-xs text-[#5A6270]">Masukkan estimasi durasi pengerjaan dalam hari.</p>
                                        </div>
                                    </div>

                                    <div>
                                        <label htmlFor="proposal" className="mb-1.5 block text-xs font-semibold text-[#0F1115]">
                                            Surat Lamaran &amp; Proposal
                                        </label>
                                        <textarea
                                            id="proposal"
                                            rows={6}
                                            placeholder="Tuliskan perkenalan profesional, pengalaman relevan, dan rencana kerja Anda..."
                                            value={form.data.proposal}
                                            onChange={(event) => form.setData('proposal', event.target.value)}
                                            aria-invalid={Boolean(form.errors.proposal)}
                                            className="w-full resize-y rounded-xl border border-[#E5E7EB] bg-[#F9F9FB] p-4 text-sm leading-relaxed text-[#0F1115] placeholder-[#9CA3AF] transition-colors focus:border-[#7C3AED] focus:bg-white focus:ring-2 focus:ring-[#7C3AED]/15 focus:outline-none"
                                        />
                                        <ErrorText message={form.errors.proposal} />
                                    </div>

                                    {form.errors.lowongan_id && <ErrorText message={form.errors.lowongan_id} />}

                                    {verificationError && (
                                        <Alert className="border-rose-200 bg-rose-50 text-rose-800">
                                            <AlertTitle>Verifikasi akun diperlukan</AlertTitle>
                                            <AlertDescription>{verificationError}</AlertDescription>
                                        </Alert>
                                    )}

                                    {!hasQuota && quota.batas !== null && (
                                        <div
                                            role="status"
                                            className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-800"
                                        >
                                            <p className="font-bold">Kuota lamaran harian habis</p>
                                            <p className="mt-1">
                                                Anda telah menggunakan {quota.terpakai} dari {quota.batas} kuota hari ini (WIB). Kuota diperbarui
                                                pukul 00.00 WIB.
                                            </p>
                                        </div>
                                    )}

                                    <div className="flex justify-end pt-1">
                                        <button
                                            type="submit"
                                            disabled={
                                                form.processing ||
                                                !hasQuota ||
                                                !verified ||
                                                !form.data.penawaran_harga ||
                                                !form.data.estimasi_hari ||
                                                !form.data.lowongan_id
                                            }
                                            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#7C3AED] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#6D28D9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C3AED] disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            <span>{form.processing ? 'Mengirim Lamaran...' : 'Kirim Lamaran'}</span>
                                            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                                                arrow_forward
                                            </span>
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </section>
                    </div>
                </div>
            </div>

            <Toaster />
        </JobMateProyekShell>
    );
}
