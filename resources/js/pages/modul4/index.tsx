import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Toaster } from '@/components/ui/sonner';
import { useFlashToast } from '@/hooks/use-flash-toast';
import { Head, Link, router } from '@inertiajs/react';
import { ArrowDownRight, ArrowUpRight, BriefcaseBusiness, CalendarDays, FileText, RotateCcw, Send, WalletCards } from 'lucide-react';
import { useState } from 'react';

type ApplicationStatus = 'Dikirim' | 'Under Review' | 'Accepted' | 'Rejected' | 'Ditarik' | 'Ditutup';

interface Application {
    id: number;
    lowongan_id: number;
    proposal: string;
    penawaran_harga: string;
    estimasi_hari: number;
    status: ApplicationStatus;
    waktu_penarikan: string | null;
    created_at: string;
}

interface PaginatedApplications {
    data: Application[];
    current_page: number;
    last_page: number;
    total: number;
    prev_page_url: string | null;
    next_page_url: string | null;
}

interface IndexProps {
    lamarans: PaginatedApplications;
    status: ApplicationStatus | '';
}

const statuses: ApplicationStatus[] = ['Dikirim', 'Under Review', 'Accepted', 'Rejected', 'Ditarik', 'Ditutup'];

function formatCurrency(value: string): string {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 2,
    }).format(Number(value));
}

function formatDate(value: string): string {
    return new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeZone: 'Asia/Jakarta' }).format(new Date(value));
}

function statusClass(status: ApplicationStatus): string {
    if (status === 'Dikirim') return 'border-[#7bf7e8]/60 bg-[#7bf7e8]/25 text-[#005049]';
    if (status === 'Accepted') return 'border-emerald-200 bg-emerald-50 text-emerald-800';
    if (status === 'Rejected' || status === 'Ditutup') return 'border-rose-200 bg-rose-50 text-rose-800';
    if (status === 'Ditarik') return 'border-slate-200 bg-slate-100 text-slate-600';

    return 'border-amber-200 bg-amber-50 text-amber-800';
}

export default function IndexLamaran({ lamarans, status }: IndexProps) {
    useFlashToast();
    const [selected, setSelected] = useState<Application | null>(null);
    const [processing, setProcessing] = useState(false);

    const changeFilter = (value: string) => {
        router.get('/lamaran', value ? { status: value } : {}, { preserveState: true, preserveScroll: true });
    };

    const visitPage = (url: string | null) => {
        if (url) router.visit(url);
    };

    const withdraw = () => {
        if (!selected) return;

        setProcessing(true);
        router.post(
            route('lamaran.tarik', selected.id),
            {},
            {
                preserveScroll: true,
                onFinish: () => {
                    setProcessing(false);
                    setSelected(null);
                },
            },
        );
    };

    return (
        <div className="min-h-screen bg-[#f7fafa] text-[#181c1d]">
            <Head title="Lamaran Saya" />
            <header className="bg-[#0b4f52] px-4 py-4 text-white sm:px-6">
                <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
                    <Link href="/dashboard" className="text-lg font-bold">
                        JobMate<span className="ml-1 text-[#7bf7e8]">•</span>
                    </Link>
                    <nav className="flex items-center gap-5 text-xs">
                        <Link href="/lamaran" className="font-semibold text-white">
                            Lamaran
                        </Link>
                        <Link href="/proyek" className="text-[#b2edf0] hover:text-white">
                            Proyek
                        </Link>
                        <Link href="/profil/freelancer/edit" className="text-[#b2edf0] hover:text-white">
                            Profil
                        </Link>
                    </nav>
                </div>
            </header>

            <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
                <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div>
                        <p className="mb-1 text-xs text-[#707979]">
                            <Link href="/dashboard" className="hover:text-[#006a62]">
                                Beranda
                            </Link>{' '}
                            › Lamaran
                        </p>
                        <h1 className="text-2xl font-extrabold tracking-tight">Lamaran Saya</h1>
                        <p className="mt-1 text-sm text-[#707979]">Pantau status dan detail proposal yang telah Anda kirim.</p>
                    </div>
                    <div className="flex items-center gap-2 self-start rounded-full bg-[#7bf7e8]/30 px-3 py-1.5 text-xs font-medium text-[#005049]">
                        <Send className="size-3.5" />
                        {lamarans.total} lamaran
                    </div>
                </div>

                <div className="mb-5 flex flex-col justify-between gap-3 rounded-2xl bg-white p-4 shadow-sm sm:flex-row sm:items-center">
                    <label className="flex items-center gap-2 text-xs font-semibold">
                        Status
                        <select
                            value={status}
                            onChange={(event) => changeFilter(event.target.value)}
                            className="rounded-lg border border-[#bfc8c8] bg-white px-3 py-2 text-xs font-normal focus:border-[#006a62] focus:outline-none"
                        >
                            <option value="">Semua status</option>
                            {statuses.map((item) => (
                                <option key={item} value={item}>
                                    {item}
                                </option>
                            ))}
                        </select>
                    </label>
                    <Link
                        href="/lamaran"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#006a62] hover:underline"
                    >
                        <RotateCcw className="size-3.5" />
                        Reset filter
                    </Link>
                </div>

                {lamarans.data.length === 0 ? (
                    <section className="flex flex-col items-center rounded-2xl bg-white px-6 py-16 text-center shadow-sm">
                        <span className="mb-4 flex size-14 items-center justify-center rounded-full bg-[#f1f4f4] text-[#006a62]">
                            <FileText className="size-6" />
                        </span>
                        <h2 className="text-base font-bold">Belum ada lamaran</h2>
                        <p className="mt-1 max-w-md text-sm text-[#707979]">
                            {status ? `Tidak ada lamaran dengan status “${status}”.` : 'Lamaran yang Anda kirim akan tampil di halaman ini.'}
                        </p>
                    </section>
                ) : (
                    <div className="space-y-3">
                        {lamarans.data.map((application) => (
                            <article key={application.id} className="rounded-2xl bg-white p-5 shadow-sm">
                                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                                    <div className="flex min-w-0 items-start gap-3">
                                        <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#003739] text-white">
                                            <BriefcaseBusiness className="size-5" />
                                        </span>
                                        <div className="min-w-0">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <h2 className="font-bold">Lowongan #{application.lowongan_id}</h2>
                                                <Badge variant="outline" className={statusClass(application.status)}>
                                                    {application.status}
                                                </Badge>
                                            </div>
                                            <p className="mt-1 line-clamp-2 text-sm text-[#404849]">{application.proposal}</p>
                                            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-[#707979]">
                                                <span className="inline-flex items-center gap-1">
                                                    <CalendarDays className="size-3.5" /> Dikirim {formatDate(application.created_at)}
                                                </span>
                                                <span className="inline-flex items-center gap-1">
                                                    <WalletCards className="size-3.5" /> {formatCurrency(application.penawaran_harga)}
                                                </span>
                                                <span className="inline-flex items-center gap-1">
                                                    <ArrowUpRight className="size-3.5" /> {application.estimasi_hari} hari kerja
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {application.status === 'Dikirim' && (
                                        <Button
                                            variant="outline"
                                            onClick={() => setSelected(application)}
                                            className="self-start rounded-full border-[#bfc8c8] text-xs text-[#404849] hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700"
                                        >
                                            <ArrowDownRight className="size-4" />
                                            Tarik Lamaran
                                        </Button>
                                    )}
                                </div>
                            </article>
                        ))}
                    </div>
                )}

                {lamarans.last_page > 1 && (
                    <div className="mt-5 flex items-center justify-between rounded-xl bg-white px-4 py-3 text-xs shadow-sm">
                        {lamarans.prev_page_url ? (
                            <button
                                type="button"
                                onClick={() => visitPage(lamarans.prev_page_url)}
                                className="font-semibold text-[#006a62] hover:underline"
                            >
                                ← Sebelumnya
                            </button>
                        ) : (
                            <span className="text-[#bfc8c8]">← Sebelumnya</span>
                        )}
                        <span className="text-[#707979]">
                            Halaman {lamarans.current_page} dari {lamarans.last_page}
                        </span>
                        {lamarans.next_page_url ? (
                            <button
                                type="button"
                                onClick={() => visitPage(lamarans.next_page_url)}
                                className="font-semibold text-[#006a62] hover:underline"
                            >
                                Berikutnya →
                            </button>
                        ) : (
                            <span className="text-[#bfc8c8]">Berikutnya →</span>
                        )}
                    </div>
                )}
            </main>

            <Dialog open={selected !== null} onOpenChange={(open) => !open && setSelected(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Tarik lamaran?</DialogTitle>
                        <DialogDescription>
                            Lamaran untuk Lowongan #{selected?.lowongan_id} akan berubah menjadi Ditarik. Lamaran ini tetap dihitung dalam kuota
                            harian.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setSelected(null)} disabled={processing}>
                            Batal
                        </Button>
                        <Button variant="destructive" onClick={withdraw} disabled={processing}>
                            {processing ? 'Memproses...' : 'Ya, tarik lamaran'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
            <Toaster />
        </div>
    );
}
