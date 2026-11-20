import { ModuleFooter, ModuleHeader } from '@/components/lamaran/module-chrome';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Toaster } from '@/components/ui/sonner';
import { useFlashToast } from '@/hooks/use-flash-toast';
import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowDownRight,
    BriefcaseBusiness,
    CalendarDays,
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    Clock3,
    FileText,
    RotateCcw,
    Send,
    ShieldCheck,
    WalletCards,
    type LucideIcon,
} from 'lucide-react';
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

interface QuotaSummary {
    terpakai: number;
    batas: number | null;
    tersisa: number | null;
    tingkat: string | null;
}

type ApplicationSummary = Record<ApplicationStatus, number> & { total: number };

interface IndexProps {
    lamarans: PaginatedApplications;
    status: ApplicationStatus | '';
    statistik: ApplicationSummary;
    quota: QuotaSummary;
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
    if (status === 'Dikirim') return 'border-sky-200 bg-sky-50 text-sky-800';
    if (status === 'Accepted') return 'border-emerald-200 bg-emerald-50 text-emerald-800';
    if (status === 'Rejected' || status === 'Ditutup') return 'border-rose-200 bg-rose-50 text-rose-800';
    if (status === 'Ditarik') return 'border-slate-200 bg-slate-100 text-slate-600';

    return 'border-amber-200 bg-amber-50 text-amber-800';
}

function SummaryCard({
    label,
    value,
    detail,
    icon: Icon,
    tone,
}: {
    label: string;
    value: number;
    detail: string;
    icon: LucideIcon;
    tone: 'teal' | 'amber' | 'green' | 'slate';
}) {
    const tones = {
        teal: 'bg-[#e2f4f1] text-[#08736d]',
        amber: 'bg-amber-50 text-amber-700',
        green: 'bg-emerald-50 text-emerald-700',
        slate: 'bg-slate-100 text-slate-600',
    };

    return (
        <div className="flex items-start justify-between gap-3 rounded-2xl bg-white p-4 shadow-sm sm:p-5">
            <div className="min-w-0">
                <p className="text-[10px] font-semibold tracking-wide text-[#52696a] uppercase">{label}</p>
                <p className="mt-1 text-2xl font-bold tracking-tight text-[#183638]">{value}</p>
                <p className="mt-1 text-[10px] text-[#52696a]">{detail}</p>
            </div>
            <span className={`flex size-9 shrink-0 items-center justify-center rounded-full ${tones[tone]}`}>
                <Icon className="size-4" />
            </span>
        </div>
    );
}

function StatusFilter({ label, count, active, onClick }: { label: string; count: number; active: boolean; onClick: () => void }) {
    return (
        <button
            type="button"
            onClick={onClick}
            aria-pressed={active}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-2 text-[10px] font-semibold transition ${
                active ? 'bg-[#06494a] text-white shadow-sm' : 'bg-[#f0f5f4] text-[#52696a] hover:bg-[#e3efed]'
            }`}
        >
            <span>{label}</span>
            <span className={`rounded-full px-1.5 py-0.5 text-[9px] ${active ? 'bg-white/15' : 'bg-white'}`}>{count}</span>
        </button>
    );
}

export default function IndexLamaran({ lamarans, status, statistik, quota }: IndexProps) {
    useFlashToast();
    const [selected, setSelected] = useState<Application | null>(null);
    const [processing, setProcessing] = useState(false);

    const changeFilter = (value: string) => {
        router.get(route('lamaran.index'), value ? { status: value } : {}, { preserveState: true, preserveScroll: true });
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

    const filterItems = [
        { value: '', label: 'Semua', count: statistik.total },
        ...statuses.map((item) => ({ value: item, label: item, count: statistik[item] })),
    ];

    return (
        <div className="flex min-h-screen flex-col bg-[#f5f9f9] text-[#183638]">
            <Head title="Lamaran Saya" />
            <ModuleHeader audience="freelancer" activePage="lamaran" />

            <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-5 sm:px-6 lg:px-8">
                <section className="mb-5 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                    <div>
                        <div className="mb-2 flex flex-wrap items-center gap-1.5 text-[10px] text-[#52696a]">
                            <Link href="/dashboard" className="hover:text-[#06494a]">
                                Beranda
                            </Link>
                            <ChevronRight className="size-3" />
                            <span>Lamaran</span>
                            <ChevronRight className="size-3" />
                            <span className="font-medium text-[#183638]">Lamaran Saya (UC-17)</span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Pelacak Lamaran Saya</h1>
                            <span className="rounded-full bg-[#06494a] px-2.5 py-1 text-[10px] font-semibold text-white">Modul 4 · UC-17</span>
                        </div>
                        <p className="mt-1 max-w-2xl text-xs leading-5 text-[#52696a] sm:text-sm">
                            Pantau status, proposal, penawaran, dan estimasi waktu lamaran yang Anda kirim.
                        </p>
                    </div>

                    <aside className="flex items-center gap-3 rounded-2xl bg-white p-4 shadow-sm" aria-label="Ringkasan kuota lamaran harian">
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#e2f4f1] text-[#08736d]">
                            <ShieldCheck className="size-5" />
                        </span>
                        <div>
                            <p className="text-[10px] font-semibold tracking-wide text-[#52696a] uppercase">
                                Kuota Harian{quota.tingkat ? ` · ${quota.tingkat}` : ''}
                            </p>
                            {quota.batas === null ? (
                                <p className="mt-0.5 text-xs font-semibold text-[#183638]">Belum tersedia</p>
                            ) : (
                                <>
                                    <p className="mt-0.5 text-sm font-bold text-[#183638]">
                                        {quota.tersisa ?? 0} / {quota.batas} tersisa
                                    </p>
                                    <p className="text-[10px] text-[#52696a]">Terpakai {quota.terpakai} hari ini</p>
                                </>
                            )}
                        </div>
                    </aside>
                </section>

                <section className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4" aria-label="Ringkasan lamaran">
                    <SummaryCard label="Total Lamaran" value={statistik.total} detail="Semua status" icon={BriefcaseBusiness} tone="teal" />
                    <SummaryCard label="Dikirim" value={statistik.Dikirim} detail="Menunggu tinjauan Klien" icon={Send} tone="amber" />
                    <SummaryCard
                        label="Sedang Ditinjau"
                        value={statistik['Under Review']}
                        detail="Dalam proses tinjauan"
                        icon={Clock3}
                        tone="slate"
                    />
                    <SummaryCard label="Diterima" value={statistik.Accepted} detail="Status dari Klien" icon={CheckCircle2} tone="green" />
                </section>

                <section className="mb-5 rounded-2xl bg-white p-4 shadow-sm">
                    <div className="flex items-center gap-2 overflow-x-auto pb-2" aria-label="Filter status lamaran">
                        {filterItems.map((item) => (
                            <StatusFilter
                                key={item.value || 'semua'}
                                label={item.label}
                                count={item.count}
                                active={status === item.value}
                                onClick={() => changeFilter(item.value)}
                            />
                        ))}
                    </div>
                    <div className="flex items-center justify-between gap-3 border-t border-[#edf2f1] pt-3">
                        <p className="text-[10px] text-[#52696a]">
                            {status ? `Filter: ${status}` : 'Menampilkan semua status'} · {lamarans.total} lamaran
                        </p>
                        {status && (
                            <Link
                                href={route('lamaran.index')}
                                className="inline-flex shrink-0 items-center gap-1.5 text-[10px] font-semibold text-[#08736d] hover:underline"
                            >
                                <RotateCcw className="size-3.5" />
                                Reset filter
                            </Link>
                        )}
                    </div>
                </section>

                {lamarans.data.length === 0 ? (
                    <section className="flex flex-col items-center rounded-2xl bg-white px-6 py-14 text-center shadow-sm">
                        <span className="mb-4 flex size-14 items-center justify-center rounded-full bg-[#e2f4f1] text-[#08736d]">
                            <FileText className="size-6" />
                        </span>
                        <h2 className="text-base font-bold text-[#183638]">Belum ada lamaran</h2>
                        <p className="mt-1 max-w-md text-xs leading-5 text-[#52696a]">
                            {status ? `Tidak ada lamaran berstatus “${status}”.` : 'Lamaran yang Anda kirim akan tampil di halaman ini.'}
                        </p>
                        {!status && (
                            <Link
                                href="/lowongan"
                                className="mt-4 inline-flex rounded-full bg-[#06494a] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#0b5b5c]"
                            >
                                Cari lowongan
                            </Link>
                        )}
                    </section>
                ) : (
                    <section className="space-y-3" aria-label="Daftar lamaran">
                        {lamarans.data.map((application) => (
                            <article key={application.id} className="rounded-2xl bg-white p-4 shadow-sm sm:p-5">
                                <div className="grid gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(11rem,0.6fr)_auto] lg:items-center">
                                    <div className="flex min-w-0 items-start gap-3">
                                        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#e2f4f1] text-[#08736d]">
                                            <BriefcaseBusiness className="size-5" />
                                        </span>
                                        <div className="min-w-0">
                                            <div className="flex flex-wrap items-center gap-2 text-[10px] text-[#52696a]">
                                                <span className="rounded-full bg-[#f0f5f4] px-2 py-1 font-semibold text-[#52696a]">
                                                    Lowongan #{application.lowongan_id}
                                                </span>
                                                <span className="inline-flex items-center gap-1">
                                                    <CalendarDays className="size-3" />
                                                    Diajukan {formatDate(application.created_at)}
                                                </span>
                                            </div>
                                            <p className="mt-2 line-clamp-2 text-xs leading-5 text-[#404849]">{application.proposal}</p>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between gap-4 rounded-xl bg-[#f5f9f9] px-3 py-2.5 text-xs sm:justify-start sm:gap-8 lg:block lg:bg-transparent lg:p-0">
                                        <div>
                                            <p className="text-[9px] font-medium tracking-wide text-[#52696a] uppercase">Penawaran Anda</p>
                                            <p className="mt-0.5 font-bold text-[#183638]">{formatCurrency(application.penawaran_harga)}</p>
                                        </div>
                                        <div>
                                            <p className="text-[9px] font-medium tracking-wide text-[#52696a] uppercase">Estimasi</p>
                                            <p className="mt-0.5 font-semibold text-[#52696a]">{application.estimasi_hari} hari kerja</p>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between gap-3 lg:min-w-36 lg:flex-col lg:items-end">
                                        <Badge variant="outline" className={`text-[10px] font-semibold ${statusClass(application.status)}`}>
                                            {application.status}
                                        </Badge>
                                        {application.status === 'Dikirim' && (
                                            <Button
                                                variant="outline"
                                                onClick={() => setSelected(application)}
                                                className="h-8 rounded-full border-rose-200 px-3 text-[10px] font-semibold text-rose-700 hover:bg-rose-50"
                                            >
                                                <ArrowDownRight className="size-3.5" />
                                                Tarik Lamaran
                                            </Button>
                                        )}
                                    </div>
                                </div>

                                <div className="mt-3 flex items-center gap-1.5 border-t border-[#edf2f1] pt-3 text-[10px] text-[#52696a]">
                                    <WalletCards className="size-3.5 text-[#08736d]" />
                                    Penarikan hanya tersedia sebelum lamaran ditinjau Klien.
                                </div>
                            </article>
                        ))}
                    </section>
                )}

                {lamarans.last_page > 1 && (
                    <nav
                        className="mt-4 flex items-center justify-between rounded-xl bg-white px-4 py-3 text-xs shadow-sm"
                        aria-label="Paginasi lamaran"
                    >
                        {lamarans.prev_page_url ? (
                            <button
                                type="button"
                                onClick={() => visitPage(lamarans.prev_page_url)}
                                className="inline-flex items-center gap-1 font-semibold text-[#08736d] hover:underline"
                            >
                                <ChevronLeft className="size-4" />
                                Sebelumnya
                            </button>
                        ) : (
                            <span className="inline-flex items-center gap-1 text-[#bfc8c8]">
                                <ChevronLeft className="size-4" />
                                Sebelumnya
                            </span>
                        )}
                        <span className="text-[#52696a]">
                            Halaman {lamarans.current_page} dari {lamarans.last_page}
                        </span>
                        {lamarans.next_page_url ? (
                            <button
                                type="button"
                                onClick={() => visitPage(lamarans.next_page_url)}
                                className="inline-flex items-center gap-1 font-semibold text-[#08736d] hover:underline"
                            >
                                Berikutnya
                                <ChevronRight className="size-4" />
                            </button>
                        ) : (
                            <span className="inline-flex items-center gap-1 text-[#bfc8c8]">
                                Berikutnya
                                <ChevronRight className="size-4" />
                            </span>
                        )}
                    </nav>
                )}

                <aside className="mt-5 flex items-start gap-3 rounded-2xl bg-[#eaf2f1] p-4 text-xs text-[#52696a]">
                    <ShieldCheck className="mt-0.5 size-4 shrink-0 text-[#08736d]" />
                    <p className="leading-5">Lamaran berstatus Dikirim dapat ditarik. Lamaran yang ditarik tetap dihitung dalam kuota harian.</p>
                </aside>
            </main>

            <ModuleFooter section="Lamaran Freelancer" />

            <Dialog open={selected !== null} onOpenChange={(open) => !open && setSelected(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Tarik lamaran?</DialogTitle>
                        <DialogDescription>
                            Lamaran untuk Lowongan #{selected?.lowongan_id} akan berubah menjadi Ditarik dan tetap dihitung dalam kuota harian.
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
