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
        is_terverifikasi?: boolean;
    };
}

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
    const verified = Boolean(freelancer.is_terverifikasi);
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

            <div className="jm-home jm-page flex-1">
                <div className="flex flex-col gap-7">
                    {/* Header */}
                    <header className="border-ws-edge flex flex-col justify-between gap-4 border-b pb-6 sm:flex-row sm:items-end">
                        <div>
                            <Link
                                href={route('lowongan.index')}
                                className="text-ws-soft hover:text-ws-action inline-flex items-center gap-1.5 text-xs font-semibold transition-colors"
                            >
                                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                                    arrow_back
                                </span>
                                <span>Kembali ke Cari Lowongan</span>
                            </Link>
                            <h1 className="text-ws-ink mt-2 text-2xl font-bold tracking-tight sm:text-[28px]">Ajukan Lamaran &amp; Proposal</h1>
                            <p className="text-ws-soft mt-1 max-w-2xl text-sm">
                                Lengkapi proposal, penawaran harga, dan estimasi waktu pengerjaan untuk lowongan #
                                {numericLowonganId > 0 ? numericLowonganId : 'Belum dipilih'}.
                            </p>
                        </div>

                        <span
                            className={`inline-flex items-center gap-1.5 self-start rounded-full border px-3.5 py-1.5 text-xs font-semibold sm:self-auto ${
                                verified ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-rose-200 bg-rose-50 text-rose-700'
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
                            <section className="border-ws-edge bg-ws-paper rounded-2xl border p-5">
                                <div className="flex items-center gap-3">
                                    <span className="bg-ws-brand flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white">
                                        {initials || 'JM'}
                                    </span>
                                    <div className="min-w-0">
                                        <p className="text-ws-ink truncate text-sm font-bold">{fullName}</p>
                                        <p className="text-ws-soft text-xs">Freelancer · {quota.tingkat ?? 'Tingkat belum tersedia'}</p>
                                    </div>
                                </div>

                                <div className="border-ws-edge bg-ws-tint mt-4 rounded-xl border p-4">
                                    <p className="text-ws-action text-[11px] font-semibold tracking-wider uppercase">Lowongan Tujuan</p>
                                    <p className="text-ws-ink mt-1 text-sm font-bold">
                                        Lamaran #{numericLowonganId > 0 ? numericLowonganId : 'Belum dipilih'}
                                    </p>
                                </div>
                            </section>

                            <section className="border-ws-edge bg-ws-paper rounded-2xl border p-5">
                                <div className="flex items-center gap-3.5">
                                    <div
                                        role="progressbar"
                                        aria-label="Kuota lamaran terpakai"
                                        aria-valuenow={quota.terpakai}
                                        aria-valuemin={0}
                                        aria-valuemax={quota.batas ?? undefined}
                                        className="border-ws-edge relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-[5px]"
                                        style={{
                                            background: quota.batas
                                                ? `conic-gradient(var(--ws-action) ${usedPercent * 3.6}deg, transparent 0deg)`
                                                : undefined,
                                        }}
                                    >
                                        <span className="bg-ws-paper text-ws-ink flex h-10 w-10 items-center justify-center rounded-full text-center text-[10px] leading-tight font-bold tabular-nums">
                                            {quota.batas === null ? '-' : `${quota.terpakai}/${quota.batas}`}
                                        </span>
                                    </div>
                                    <div>
                                        <h2 className="text-ws-ink text-sm font-bold">Kuota Harian</h2>
                                        <p className="text-ws-soft mt-0.5 text-xs">
                                            {quota.batas === null ? 'Kuota belum tersedia' : `Sisa ${remaining} dari ${quota.batas} hari ini`}
                                        </p>
                                        <p className="text-ws-action mt-1 text-[11px] font-medium">Reset otomatis pukul 00.00 WIB</p>
                                    </div>
                                </div>
                                <p className="border-ws-edge text-ws-soft mt-4 border-t pt-3 text-xs leading-relaxed">
                                    Lamaran yang ditarik tetap terhitung dalam penggunaan kuota harian. Pastikan proposal sesuai sebelum dikirim.
                                </p>
                            </section>
                        </aside>

                        {/* Right Column: Form */}
                        <section className="space-y-5 lg:col-span-8">
                            <div className="border-ws-edge bg-ws-paper rounded-2xl border p-6">
                                <div className="border-ws-edge border-b pb-4">
                                    <h2 className="text-ws-ink text-base font-bold">Formulir Proposal &amp; Penawaran</h2>
                                    <p className="text-ws-soft mt-1 text-xs">
                                        Lengkapi nilai penawaran, estimasi waktu, dan ringkasan rencana kerja Anda.
                                    </p>
                                </div>

                                <form onSubmit={submit} className="mt-5 flex flex-col gap-5">
                                    <input type="hidden" name="lowongan_id" value={form.data.lowongan_id} />

                                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                        <div>
                                            <label htmlFor="penawaran-harga" className="text-ws-ink mb-1.5 block text-xs font-semibold">
                                                Penawaran Harga (IDR)
                                            </label>
                                            <div className="relative">
                                                <span className="text-ws-soft pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-xs font-bold">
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
                                                    className="border-ws-edge bg-ws-tint text-ws-ink focus:border-ws-action focus:bg-ws-paper focus:ring-ws-action/15 h-11 w-full rounded-xl border pr-4 pl-10 text-sm font-semibold tabular-nums transition-colors focus:ring-2 focus:outline-none"
                                                />
                                            </div>
                                            <ErrorText message={form.errors.penawaran_harga} />
                                            <p className="text-ws-soft mt-2 text-xs">
                                                Nilai diajukan: <strong className="text-ws-ink">{formattedPrice}</strong>
                                            </p>
                                        </div>

                                        <div>
                                            <label htmlFor="estimasi-hari" className="text-ws-ink mb-1.5 block text-xs font-semibold">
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
                                                    className="border-ws-edge bg-ws-tint text-ws-ink focus:border-ws-action focus:bg-ws-paper focus:ring-ws-action/15 h-11 w-full rounded-xl border pr-24 pl-3.5 text-sm font-semibold tabular-nums transition-colors focus:ring-2 focus:outline-none"
                                                />
                                                <span className="text-ws-soft pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-xs font-medium">
                                                    Hari Kerja
                                                </span>
                                            </div>
                                            <ErrorText message={form.errors.estimasi_hari} />
                                            <p className="text-ws-soft mt-2 text-xs">Masukkan estimasi durasi pengerjaan dalam hari.</p>
                                        </div>
                                    </div>

                                    <div>
                                        <label htmlFor="proposal" className="text-ws-ink mb-1.5 block text-xs font-semibold">
                                            Surat Lamaran &amp; Proposal
                                        </label>
                                        <textarea
                                            id="proposal"
                                            rows={6}
                                            placeholder="Tuliskan perkenalan profesional, pengalaman relevan, dan rencana kerja Anda..."
                                            value={form.data.proposal}
                                            onChange={(event) => form.setData('proposal', event.target.value)}
                                            aria-invalid={Boolean(form.errors.proposal)}
                                            className="border-ws-edge bg-ws-tint text-ws-ink placeholder-ws-soft focus:border-ws-action focus:bg-ws-paper focus:ring-ws-action/15 w-full resize-y rounded-xl border p-4 text-sm leading-relaxed transition-colors focus:ring-2 focus:outline-none"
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
                                        <div role="status" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-800">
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
                                            className="bg-ws-brand hover:bg-ws-brand-deep focus-visible:outline-ws-action inline-flex cursor-pointer items-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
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
