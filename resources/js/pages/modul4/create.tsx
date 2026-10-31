import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Toaster } from '@/components/ui/sonner';
import { useFlashToast } from '@/hooks/use-flash-toast';
import { type SharedData } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    BadgeCheck,
    BriefcaseBusiness,
    CalendarClock,
    Check,
    CheckCircle2,
    ChevronDown,
    CircleAlert,
    Clock3,
    FileText,
    Info,
    Lightbulb,
    LockKeyhole,
    ShieldCheck,
    Sparkles,
    Timer,
    WalletCards,
    XCircle,
} from 'lucide-react';
import { type FormEvent, useEffect, useMemo, useState } from 'react';

interface QuotaSummary {
    terpakai: number;
    batas: number | null;
    tersisa: number | null;
    tingkat: string | null;
    reset_at: string;
}

interface PortfolioItem {
    id: number;
    judul: string;
    deskripsi: string | null;
}

interface CreateProps {
    lowonganId: number | string | null;
    quota: QuotaSummary;
    freelancer: {
        name: string;
        status_verifikasi: string | null;
    };
    portofolio: PortfolioItem[];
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

function formatCountdown(seconds: number): string {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = seconds % 60;

    return [hours, minutes, remainingSeconds].map((value) => String(value).padStart(2, '0')).join(':');
}

function ErrorText({ message }: { message?: string }) {
    if (!message) return null;

    return <p className="mt-1 text-xs font-medium text-[#ba1a1a]">{message}</p>;
}

export default function CreateLamaran({ lowonganId, quota, freelancer, portofolio }: CreateProps) {
    useFlashToast();
    const { auth } = usePage<SharedData>().props;
    const numericLowonganId = Number(lowonganId);
    const form = useForm({
        lowongan_id: Number.isSafeInteger(numericLowonganId) && numericLowonganId > 0 ? numericLowonganId : 0,
        proposal: '',
        penawaran_harga: '',
        estimasi_hari: '',
    });
    const [agreementAccepted, setAgreementAccepted] = useState(false);
    const [priceFocused, setPriceFocused] = useState(false);
    const [secondsUntilReset, setSecondsUntilReset] = useState(0);

    useEffect(() => {
        const updateCountdown = () => {
            setSecondsUntilReset(Math.max(0, Math.floor((new Date(quota.reset_at).getTime() - Date.now()) / 1000)));
        };

        updateCountdown();
        const timer = window.setInterval(updateCountdown, 1000);

        return () => window.clearInterval(timer);
    }, [quota.reset_at]);

    const remaining = quota.tersisa ?? 0;
    const hasQuota = quota.batas !== null && remaining > 0;
    const verified = isVerified(freelancer.status_verifikasi);
    const quotaPercentage = useMemo(() => {
        if (!quota.batas) return 0;

        return Math.min(100, Math.round((quota.terpakai / quota.batas) * 100));
    }, [quota.batas, quota.terpakai]);
    const proposalLength = form.data.proposal.length;
    const fullName = auth?.user?.name ?? freelancer.name;
    const initials = fullName
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join('');
    const priceValue = Number(form.data.penawaran_harga);
    const formattedPrice = Number.isFinite(priceValue) && priceValue > 0 ? formatCurrency(priceValue) : 'Rp 0';
    const resetDate = new Intl.DateTimeFormat('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
        timeZone: 'Asia/Jakarta',
    }).format(new Date(quota.reset_at));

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
                    <div className="flex items-center gap-5">
                        <Link href="/dashboard" className="flex shrink-0 items-center gap-2 text-lg font-bold tracking-tight">
                            JobMate<span className="h-2 w-2 rounded-full bg-[#7bf7e8]" />
                        </Link>
                        <div className="hidden items-center rounded-full bg-[#003739] p-1 xl:flex">
                            <span className="rounded-full px-3 py-1 text-[11px] text-[#86bfc2]">Mode Karier</span>
                            <span className="rounded-full bg-[#006a62] px-3 py-1 text-[11px] font-semibold text-white shadow-sm">
                                Mode Freelance
                            </span>
                        </div>
                    </div>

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
                        <a href="/profil/freelancer/edit#portofolio" className="text-xs text-[#b2edf0] transition hover:text-white">
                            Ruang Saya
                        </a>
                        <a href="#dompet" className="text-xs text-[#b2edf0] transition hover:text-white">
                            Dompet
                        </a>
                    </nav>

                    <div className="flex items-center gap-2">
                        <div className="flex size-8 items-center justify-center rounded-full border-2 border-[#7bf7e8] bg-[#006a62] text-[11px] font-bold">
                            {initials || 'JM'}
                        </div>
                        <ChevronDown className="size-4 text-[#b2edf0]" />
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
                        <span className="font-medium text-[#404849]">Kirim Lamaran (UC-15 &amp; UC-16)</span>
                    </div>

                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <div className="flex flex-wrap items-center gap-2">
                                <h1 className="text-2xl font-extrabold tracking-tight sm:text-[28px]">Ajukan Lamaran &amp; Proposal Proyek</h1>
                                <span className="inline-flex items-center gap-1 rounded-full bg-[#0b4f52] px-2.5 py-1 text-[10px] font-semibold text-white">
                                    <FileText className="size-3" />
                                    Modul 4 · UC-15 &amp; UC-16
                                </span>
                            </div>
                            <p className="mt-1 max-w-2xl text-sm leading-5 text-[#404849]">
                                Kirimkan proposal penawaran terbaik kepada Klien. Dana imbalan dilindungi penuh dengan sistem Escrow JobMate
                                (Rekening Bersama).
                            </p>
                            <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-[#7bf7e8]/35 px-2.5 py-1 text-[10px] font-semibold text-[#005049]">
                                {verified ? <BadgeCheck className="size-3" /> : <CircleAlert className="size-3" />}
                                {verified ? 'Talenta Terverifikasi' : 'Verifikasi akun belum selesai'}
                                {quota.tingkat ? ` (Tier ${quota.tingkat})` : ''}
                            </span>
                        </div>

                        <div className="flex max-w-xs items-center gap-3 rounded-xl bg-white px-4 py-3 shadow-sm">
                            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#7bf7e8]/30 text-[#006a62]">
                                <ShieldCheck className="size-5" />
                            </span>
                            <span>
                                <strong className="block text-xs">Escrow JobMate 100%</strong>
                                <span className="block text-[10px] leading-4 text-[#404849]">Proteksi dana pembayaran aman</span>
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
                                    Informasi Lowongan <BadgeCheck className="size-3 text-[#006a62]" />
                                </p>
                                <p className="mt-1 text-xs text-[#707979]">Nomor lowongan: #{numericLowonganId > 0 ? numericLowonganId : '—'}</p>
                                <span className="mt-2 inline-flex items-center rounded-full bg-[#f1f4f4] px-2.5 py-1 text-[10px] text-[#404849]">
                                    Detail lowongan akan dimuat dari Modul 3
                                </span>
                            </div>
                        </div>

                        <div className="my-4 rounded-2xl bg-[#f1f4f4] p-4">
                            <p className="text-[10px] font-semibold uppercase tracking-wide text-[#707979]">Ringkasan Lowongan</p>
                            <p className="mt-1 text-sm font-bold">Lowongan #{numericLowonganId > 0 ? numericLowonganId : '—'}</p>
                            <p className="mt-1 text-xs leading-5 text-[#404849]">
                                Informasi Klien, anggaran, tenggat, dan deliverables mengikuti data lowongan pada Modul 3.
                            </p>
                        </div>

                        <div className="space-y-2 text-xs text-[#404849]">
                            <p className="flex items-center gap-2">
                                <Info className="size-4 shrink-0 text-[#006a62]" />
                                Penawaran akan mengikuti rentang anggaran pada lowongan.
                            </p>
                            <p className="flex items-center gap-2">
                                <CalendarClock className="size-4 shrink-0 text-[#006a62]" />
                                Periksa tenggat dan detail pekerjaan sebelum mengirim lamaran.
                            </p>
                        </div>
                    </section>

                    <section className="relative flex flex-col gap-4 overflow-hidden rounded-2xl bg-[#0b4f52] p-5 text-white shadow-sm">
                        <div className="absolute -right-7 -bottom-8 size-36 rounded-full bg-[#006a62]/50 blur-2xl" />
                        <div className="relative flex items-center gap-3">
                            <span className="flex size-10 items-center justify-center rounded-xl bg-[#5cdacc]/20 text-[#7bf7e8]">
                                <LockKeyhole className="size-5" />
                            </span>
                            <div>
                                <h2 className="text-sm font-bold">Proteksi Rekening Bersama 100%</h2>
                                <p className="text-[11px] text-[#86bfc2]">Kenyamanan bertransaksi tanpa was-was</p>
                            </div>
                        </div>
                        <p className="relative text-xs leading-5 text-[#b2edf0]">
                            Sebelum Anda mulai bekerja, Klien diwajibkan menyetorkan total nominal imbalan ke Rekening Escrow JobMate. Dana
                            terkunci aman dan dicairkan bertahap saat deliverable diselesaikan.
                        </p>
                        <div className="relative flex items-start gap-2 rounded-xl bg-[#003739]/50 p-3 text-[11px] leading-4 text-[#b2edf0]">
                            <Lightbulb className="mt-0.5 size-4 shrink-0 text-[#7bf7e8]" />
                            <p>
                                <strong className="text-white">Tips proposal:</strong> Jelaskan rencana kerja secara konkret dan hubungkan
                                pengalaman Anda dengan kebutuhan lowongan.
                            </p>
                        </div>
                    </section>
                </aside>

                <section className="flex flex-col gap-4 lg:col-span-7">
                    <div className="flex flex-col justify-between gap-4 rounded-2xl bg-white p-5 shadow-sm md:flex-row md:items-center">
                        <div className="flex items-center gap-4">
                            <div className="relative flex size-[68px] shrink-0 items-center justify-center">
                                <svg className="size-[68px] -rotate-90" viewBox="0 0 72 72" aria-hidden="true">
                                    <circle cx="36" cy="36" r="30" fill="transparent" stroke="#e6e9e9" strokeWidth="6" />
                                    <circle
                                        cx="36"
                                        cy="36"
                                        r="30"
                                        fill="transparent"
                                        stroke="#006a62"
                                        strokeWidth="6"
                                        strokeDasharray="188.5"
                                        strokeDashoffset={188.5 * (1 - quotaPercentage / 100)}
                                        strokeLinecap="round"
                                        className="transition-all duration-700"
                                    />
                                </svg>
                                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                                    <span className="text-sm font-extrabold text-[#003739]">
                                        {quota.batas === null ? '—' : `${remaining}/${quota.batas}`}
                                    </span>
                                    <span className="text-[8px] font-bold uppercase tracking-wider text-[#404849]">Tersisa</span>
                                </div>
                            </div>
                            <div>
                                <div className="flex items-center gap-2">
                                    <h2 className="text-sm font-bold">Meteran Kuota Harian</h2>
                                    <span className="rounded-full bg-[#7bf7e8]/40 px-2 py-0.5 text-[10px] font-bold text-[#005049]">UC-16</span>
                                </div>
                                <p className="mt-1 text-xs">
                                    Sisa kuota hari ini:{' '}
                                    <strong className="text-[#003739]">
                                        {quota.batas === null ? 'belum tersedia' : `${remaining} dari ${quota.batas} lamaran`}
                                    </strong>
                                    {quota.tingkat ? ` (Tier ${quota.tingkat})` : ''}
                                </p>
                                <p className="mt-1 flex items-center gap-1 text-[10px] text-[#707979]">
                                    <Clock3 className="size-3 text-[#006a62]" />
                                    Direset otomatis pukul 00:00 WIB
                                </p>
                            </div>
                        </div>
                        <div className="flex flex-col items-start md:items-end">
                            <Button
                                type="button"
                                disabled
                                title="Tautan menu verifikasi Modul 2 belum tersedia."
                                className="h-auto rounded-full bg-[#ebeeee] px-4 py-2 text-[11px] font-semibold text-[#003739] hover:bg-[#7bf7e8]/40"
                            >
                                <BadgeCheck className="size-3.5 text-[#006a62]" />
                                Tingkatkan Tier Akun
                            </Button>
                            <span className="mt-1 text-[10px] text-[#707979]">Menu verifikasi mengikuti Modul 2</span>
                        </div>
                    </div>

                    <div className="flex items-start gap-2 rounded-xl bg-[#f1f4f4] px-4 py-3 text-xs leading-5 text-[#404849]">
                        <Info className="mt-0.5 size-4 shrink-0 text-[#707979]" />
                        <span>Lamaran yang ditarik tetap terhitung dalam kuota harian. Pilih lowongan yang sesuai dengan portofolio Anda.</span>
                    </div>

                    <section className="rounded-2xl bg-white p-5 shadow-sm sm:p-6">
                        <div className="mb-5 flex items-center justify-between gap-3">
                            <div>
                                <h2 className="text-base font-bold">Formulir Proposal &amp; Komitmen</h2>
                                <p className="mt-1 text-xs text-[#707979]">Lengkapi parameter teknis dan nilai penawaran kerja Anda.</p>
                            </div>
                            <span className="shrink-0 text-[10px] font-semibold uppercase tracking-wider text-[#006a62]">Tahap 1 dari 1</span>
                        </div>

                        <form onSubmit={submit} className="flex flex-col gap-5">
                            <input type="hidden" name="lowongan_id" value={form.data.lowongan_id} />

                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                <div>
                                    <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-1">
                                        <Label htmlFor="penawaran-harga" className="text-xs font-semibold">
                                            Penawaran Harga Proyek
                                        </Label>
                                        <span className="text-[10px] text-[#707979]">Sesuai anggaran lowongan</span>
                                    </div>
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
                                    <div className="mt-3 flex flex-col gap-1 rounded-xl bg-[#f1f4f4] p-3 text-[11px] text-[#404849]">
                                        <div className="flex items-center justify-between">
                                            <span>Penawaran yang Anda ajukan:</span>
                                            <strong className="text-[#003739]">{formattedPrice}</strong>
                                        </div>
                                        <div className="flex items-center justify-between border-t border-[#e0e3e3] pt-1 font-semibold">
                                            <span>Biaya layanan:</span>
                                            <span className="text-right text-[#707979]">Mengikuti pengaturan platform</span>
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-1">
                                        <Label htmlFor="estimasi-hari" className="text-xs font-semibold">
                                            Estimasi Waktu Pengerjaan
                                        </Label>
                                        <span className="text-[10px] text-[#707979]">Dalam hari kerja</span>
                                    </div>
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
                                        Target pengerjaan ditentukan dari estimasi hari kerja Anda.
                                    </div>
                                </div>
                            </div>

                            <div>
                                <div className="mb-1.5 flex items-center justify-between gap-2">
                                    <Label htmlFor="proposal" className="text-xs font-semibold">
                                        Surat Lamaran &amp; Rencana Strategi (Proposal)
                                    </Label>
                                    <span
                                        className={`shrink-0 font-mono text-[10px] ${proposalLength < 150 ? 'text-[#ba1a1a]' : 'text-[#707979]'}`}
                                    >
                                        {proposalLength} / 1500 Karakter
                                    </span>
                                </div>
                                <textarea
                                    id="proposal"
                                    rows={6}
                                    maxLength={1500}
                                    placeholder="Tuliskan perkenalan profesional, rencana kerja bertahap, dan bagaimana solusi Anda menyelesaikan tantangan Klien..."
                                    value={form.data.proposal}
                                    onChange={(event) => form.setData('proposal', event.target.value)}
                                    aria-invalid={Boolean(form.errors.proposal)}
                                    className="w-full resize-y rounded-xl border-0 bg-[#f1f4f4] p-4 text-sm leading-6 shadow-inner transition focus:bg-white focus:ring-2 focus:ring-[#006a62] focus:outline-none"
                                />
                                <ErrorText message={form.errors.proposal} />
                                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[10px] text-[#707979]">
                                    <span className="flex items-center gap-1 text-[#006a62]">
                                        <Sparkles className="size-3" />
                                        Jelaskan proposal yang relevan dan terstruktur.
                                    </span>
                                    <span>Minimal 150 karakter</span>
                                </div>
                            </div>

                            <div>
                                <div className="mb-2 flex items-center justify-between gap-2">
                                    <p className="text-xs font-semibold">Portofolio Terlampir (Direkomendasikan)</p>
                                    <Link
                                        href="/profil/freelancer/edit"
                                        className="inline-flex items-center gap-1 text-[10px] font-medium text-[#006a62] hover:underline"
                                    >
                                        Kelola Portofolio <ArrowRight className="size-3" />
                                    </Link>
                                </div>
                                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                    {portofolio.length > 0 ? (
                                        portofolio.slice(0, 2).map((item) => (
                                            <div
                                                key={item.id}
                                                title="Lampiran portfolio pada lamaran belum tersedia di PBI M4-01."
                                                className="flex min-w-0 items-center gap-3 rounded-xl bg-[#f1f4f4] p-3"
                                            >
                                                <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-[#0b4f52] text-[#7bf7e8]">
                                                    <BriefcaseBusiness className="size-5" />
                                                </span>
                                                <span className="min-w-0">
                                                    <strong className="block truncate text-xs">{item.judul}</strong>
                                                    <span className="block truncate text-[10px] text-[#707979]">
                                                        {item.deskripsi || 'Portofolio Freelancer'}
                                                    </span>
                                                </span>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="col-span-full rounded-xl bg-[#f1f4f4] p-3 text-xs text-[#707979]">
                                            Belum ada portofolio. Anda dapat mengelolanya melalui halaman profil.
                                        </div>
                                    )}
                                </div>
                                <p className="mt-2 text-[10px] text-[#707979]">
                                    Pratinjau portofolio Anda. Lampiran langsung pada lamaran belum tersedia di alur ini.
                                </p>
                            </div>

                            <label className="flex cursor-pointer items-start gap-3 rounded-xl bg-[#f1f4f4] p-3.5">
                                <Checkbox
                                    checked={agreementAccepted}
                                    onCheckedChange={(checked) => setAgreementAccepted(checked === true)}
                                    className="mt-0.5 size-4 border-[#707979] data-[state=checked]:border-[#006a62] data-[state=checked]:bg-[#006a62]"
                                />
                                <span className="text-xs leading-5 text-[#404849]">
                                    Saya menyetujui syarat pengerjaan melalui sistem <strong>Escrow JobMate</strong>, berkomitmen menyelesaikan
                                    deliverables sesuai tenggat, dan bersedia menjaga seluruh komunikasi serta transaksi tetap berada di platform
                                    JobMate.
                                </span>
                            </label>

                            {form.errors.lowongan_id && <ErrorText message={form.errors.lowongan_id} />}
                            {form.errors.status_verifikasi && (
                                <Alert className="border-[#ffdad6] bg-[#ffdad6]/40 text-[#93000a]">
                                    <CircleAlert className="size-4" />
                                    <AlertTitle>Verifikasi akun diperlukan</AlertTitle>
                                    <AlertDescription>{form.errors.status_verifikasi}</AlertDescription>
                                </Alert>
                            )}
                            {form.errors.kuota && (
                                <Alert className="border-[#ffdad6] bg-[#ffdad6]/40 text-[#93000a]">
                                    <CircleAlert className="size-4" />
                                    <AlertTitle>Kuota harian habis</AlertTitle>
                                    <AlertDescription>{form.errors.kuota}</AlertDescription>
                                </Alert>
                            )}

                            <div className="flex flex-col justify-end gap-3 pt-1 sm:flex-row">
                                <Button
                                    type="button"
                                    disabled
                                    title="Penyimpanan draf belum termasuk alur PBI M4-01."
                                    className="h-auto rounded-full bg-[#ebeeee] px-5 py-3 text-xs font-semibold text-[#003739] hover:bg-[#e0e3e3]"
                                >
                                    <FileText className="size-4" />
                                    Simpan sebagai Draf Proposal
                                </Button>
                                <Button
                                    type="submit"
                                    disabled={
                                        form.processing ||
                                        !agreementAccepted ||
                                        !hasQuota ||
                                        !verified ||
                                        proposalLength < 150 ||
                                        !form.data.penawaran_harga ||
                                        !form.data.estimasi_hari ||
                                        !form.data.lowongan_id
                                    }
                                    className="h-auto rounded-full bg-[#006a62] px-6 py-3 text-xs font-semibold text-white shadow-md hover:bg-[#005049] disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    <ArrowRight className="size-4" />
                                    {form.processing ? 'Mengirim Lamaran...' : 'Kirim Lamaran Sekarang'}
                                </Button>
                            </div>
                            {!agreementAccepted && (
                                <p className="text-right text-[10px] text-[#707979]">Setujui komitmen untuk mengaktifkan tombol pengiriman.</p>
                            )}
                        </form>
                    </section>
                </section>
            </main>

            <section className="bg-[#f1f4f4] px-4 py-7 sm:px-6 lg:px-8">
                <div className="mx-auto max-w-[1280px]">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                            {hasQuota ? <CheckCircle2 className="size-5 text-[#006a62]" /> : <XCircle className="size-5 text-[#ba1a1a]" />}
                            <h2 className="text-sm font-bold">
                                {hasQuota ? 'Status Kuota Lamaran Harian (UC-16)' : 'Kuota Harian Habis (UC-16 Out of Quota State)'}
                            </h2>
                        </div>
                        <span className="text-[10px] text-[#707979]">Zona waktu Indonesia Barat</span>
                    </div>

                    <div className="flex flex-col gap-4 rounded-2xl bg-white p-5 shadow-sm">
                        <div
                            className={`flex flex-col justify-between gap-4 rounded-xl p-4 md:flex-row md:items-center ${
                                hasQuota ? 'bg-[#7bf7e8]/20' : 'bg-[#ffdad6]/45'
                            }`}
                        >
                            <div className="flex items-start gap-3">
                                <span
                                    className={`flex size-10 shrink-0 items-center justify-center rounded-full text-white ${
                                        hasQuota ? 'bg-[#006a62]' : 'bg-[#ba1a1a]'
                                    }`}
                                >
                                    {hasQuota ? <Check className="size-5" /> : <CircleAlert className="size-5" />}
                                </span>
                                <div>
                                    <h3 className={`text-sm font-bold ${hasQuota ? 'text-[#005049]' : 'text-[#ba1a1a]'}`}>
                                        {hasQuota ? 'Kuota lamaran Anda masih tersedia' : 'Kuota lamaran hari ini habis, coba lagi besok (WIB)'}
                                    </h3>
                                    <p className="mt-1 text-xs leading-5 text-[#404849]">
                                        {quota.batas === null
                                            ? 'Kuota belum tersedia karena tingkat pengalaman belum ditetapkan. Hubungi Admin untuk menyelesaikan klasifikasi.'
                                            : `Anda telah menggunakan ${quota.terpakai} dari ${quota.batas} kuota lamaran harian${quota.tingkat ? ` untuk Tier ${quota.tingkat}` : ''}. ${
                                                  hasQuota
                                                      ? 'Lamaran yang ditarik tetap dihitung.'
                                                      : `Kuota diperbarui pukul ${resetDate} WIB.`
                                              }`}
                                    </p>
                                </div>
                            </div>
                            <div className="flex shrink-0 items-center gap-2 self-start rounded-full bg-white px-4 py-2 shadow-sm md:self-auto">
                                <Timer className={`size-4 ${hasQuota ? 'text-[#006a62]' : 'text-[#ba1a1a]'}`} />
                                <span className="font-mono text-xs font-bold text-[#181c1d]">{formatCountdown(secondsUntilReset)} WIB</span>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 items-center gap-4 pt-1 md:grid-cols-2">
                            <div>
                                <p className="text-xs font-semibold">Status pengiriman lamaran</p>
                                <p className="mt-1 text-[11px] leading-5 text-[#707979]">
                                    {hasQuota
                                        ? 'Lamaran baru dapat dikirim setelah semua kolom diisi dan persetujuan diberikan.'
                                        : 'Pengiriman diblokir sementara hingga kuota harian diperbarui.'}
                                </p>
                            </div>
                            <div className="flex flex-wrap justify-end gap-3">
                                <Button
                                    type="button"
                                    disabled={!hasQuota || !verified}
                                    className={`h-auto rounded-full px-5 py-2.5 text-[11px] ${
                                        hasQuota && verified
                                            ? 'bg-[#006a62] text-white hover:bg-[#005049]'
                                            : 'bg-[#e0e3e3] text-[#707979]'
                                    }`}
                                >
                                    <BriefcaseBusiness className="size-3.5" />
                                    {hasQuota ? 'Kuota Tersedia' : 'Kirim Lamaran (Kuota Habis)'}
                                </Button>
                                <Link
                                    href="/profil/freelancer/edit"
                                    className="inline-flex items-center gap-2 rounded-full bg-[#003739] px-5 py-2.5 text-[11px] font-semibold text-white transition hover:bg-[#0b4f52]"
                                >
                                    <WalletCards className="size-3.5 text-[#7bf7e8]" />
                                    Lihat Profil Freelancer
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <footer className="bg-[#f1f4f4] px-4 py-5 sm:px-6 lg:px-8">
                <div className="mx-auto flex max-w-[1280px] flex-col items-center justify-between gap-3 text-[10px] text-[#707979] md:flex-row">
                    <div className="flex items-center gap-2">
                        <strong className="text-sm text-[#003739]">JobMate</strong>
                        <span>© 2025 JobMate Indonesia. Platform Karier &amp; Proyek Terpercaya.</span>
                    </div>
                    <div className="flex flex-wrap justify-center gap-5">
                        <a href="#ketentuan" className="hover:text-[#003739]">
                            Ketentuan Layanan
                        </a>
                        <a href="#privasi" className="hover:text-[#003739]">
                            Kebijakan Privasi
                        </a>
                        <a href="#bantuan" className="hover:text-[#003739]">
                            Pusat Bantuan
                        </a>
                    </div>
                </div>
            </footer>
            <Toaster />
        </div>
    );
}
