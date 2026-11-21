import DynamicIslandNav from '@/components/dynamic-island-nav';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Toaster } from '@/components/ui/sonner';
import { useFlashToast } from '@/hooks/use-flash-toast';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useMemo, useState } from 'react';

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

const activeStatuses: ApplicationStatus[] = ['Accepted', 'Under Review', 'Dikirim'];
const archivedStatuses: ApplicationStatus[] = ['Rejected', 'Ditarik', 'Ditutup'];
const allStatuses: ApplicationStatus[] = ['Accepted', 'Under Review', 'Dikirim', 'Rejected', 'Ditarik', 'Ditutup'];

const sectionMeta: Record<
    ApplicationStatus,
    { title: string; subtitle: string; badgeClass: string }
> = {
    Accepted: {
        title: 'Lamaran Diterima',
        subtitle: 'Proposal yang telah disetujui oleh Klien',
        badgeClass: 'bg-emerald-100 text-emerald-800',
    },
    'Under Review': {
        title: 'Sedang Ditinjau',
        subtitle: 'Klien sedang meninjau proposal dan portofolio Anda',
        badgeClass: 'bg-amber-100 text-amber-800',
    },
    Dikirim: {
        title: 'Lamaran Terkirim',
        subtitle: 'Menunggu tinjauan Klien dan masih dapat ditarik',
        badgeClass: 'bg-[#EDE9FE] text-[#6D28D9]',
    },
    Rejected: {
        title: 'Tidak Lolos Seleksi',
        subtitle: 'Klien memilih kandidat lain untuk lowongan ini',
        badgeClass: 'bg-rose-100 text-rose-800',
    },
    Ditarik: {
        title: 'Lamaran Ditarik',
        subtitle: 'Lamaran yang Anda batalkan sebelum ditinjau',
        badgeClass: 'bg-[#F3F4F6] text-[#5A6270]',
    },
    Ditutup: {
        title: 'Lowongan Ditutup',
        subtitle: 'Lowongan sudah tidak menerima pelamar baru',
        badgeClass: 'bg-[#F3F4F6] text-[#5A6270]',
    },
};

function formatCurrency(value: string): string {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(Number(value) || 0);
}

function formatDate(value: string): string {
    return new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeZone: 'Asia/Jakarta' }).format(new Date(value));
}

export default function IndexLamaran({ lamarans, status, statistik, quota }: IndexProps) {
    useFlashToast();

    const { auth } = usePage().props as {
        auth?: {
            user?: {
                id: number;
                name: string;
                email: string;
            };
        };
    };

    const userName = auth?.user?.name ?? 'Pengguna';
    const userEmail = auth?.user?.email ?? '';

    const initialViewTab: 'aktif' | 'arsip' | 'semua' = status
        ? archivedStatuses.includes(status)
            ? 'arsip'
            : 'aktif'
        : 'aktif';

    const [viewTab, setViewTab] = useState<'aktif' | 'arsip' | 'semua'>(initialViewTab);
    const [selected, setSelected] = useState<Application | null>(null);
    const [processing, setProcessing] = useState(false);

    const changeServerFilter = (value: string) => {
        router.get(route('lamaran.index'), value ? { status: value } : {}, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const visitPage = (url: string | null) => {
        if (url) router.visit(url, { preserveScroll: true });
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

    const groupedItems = useMemo(() => {
        const map: Record<ApplicationStatus, Application[]> = {
            Accepted: [],
            'Under Review': [],
            Dikirim: [],
            Rejected: [],
            Ditarik: [],
            Ditutup: [],
        };

        for (const item of lamarans.data) {
            if (map[item.status]) {
                map[item.status].push(item);
            }
        }

        return map;
    }, [lamarans.data]);

    const sectionsToRender: ApplicationStatus[] = useMemo(() => {
        if (status) {
            return [status];
        }
        if (viewTab === 'aktif') {
            return activeStatuses;
        }
        if (viewTab === 'arsip') {
            return archivedStatuses;
        }

        return allStatuses;
    }, [status, viewTab]);

    const activeTotal = (statistik.Accepted ?? 0) + (statistik['Under Review'] ?? 0) + (statistik.Dikirim ?? 0);
    const archivedTotal = (statistik.Rejected ?? 0) + (statistik.Ditarik ?? 0) + (statistik.Ditutup ?? 0);

    return (
        <div className="min-h-screen bg-white text-[#0F1115] font-sans antialiased flex flex-col">
            <Head title="Lamaran Saya - JobMate" />

            <DynamicIslandNav
                activeSection="peluang"
                userName={userName}
                userEmail={userEmail}
                tingkatPengalaman={quota.tingkat || 'Freelancer'}
                statusVerifikasi="Aktif"
                isTerverifikasi={true}
                hasFoto={false}
                bookmarkCount={0}
                lamaranCount={statistik.total}
                proyekAktifCount={0}
                portofolioCount={0}
            />

            <main className="max-w-[1280px] mx-auto w-full flex-1 px-5 sm:px-8 lg:pl-16 lg:pr-12 pt-10 sm:pt-12 pb-16">
                <div className="flex flex-col gap-6">
                    {/* Clean Upwork-Style Header */}
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                        <div>
                            <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-[#0F1115]">
                                Lamaran Saya
                            </h1>
                            <p className="mt-1 text-sm text-[#5A6270]">
                                Pantau status proposal, penawaran harga, dan estimasi pengerjaan Anda.
                            </p>
                        </div>

                        {/* Compact Daily Quota Pill */}
                        <div
                            className="self-start sm:self-auto inline-flex items-center gap-2.5 rounded-full bg-[#F9F9FB] border border-[#E5E7EB] px-4 py-2 text-xs"
                            aria-label="Ringkasan kuota lamaran harian"
                        >
                            <span className="material-symbols-outlined text-[16px] text-[#7C3AED]">send</span>
                            <span className="text-[#5A6270]">
                                Kuota{quota.tingkat ? ` ${quota.tingkat}` : ''}:
                            </span>
                            <span className="font-semibold text-[#0F1115] tabular-nums">
                                {quota.batas === null
                                    ? 'Belum ditetapkan'
                                    : `${quota.tersisa ?? 0} / ${quota.batas} tersisa`}
                            </span>
                        </div>
                    </div>

                    {/* Upwork-Style Underline Tabs */}
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E7EB]">
                        <div className="flex items-center gap-7 overflow-x-auto" role="tablist" aria-label="Kategori lamaran">
                            {(
                                [
                                    { id: 'aktif', label: `Aktif (${activeTotal})` },
                                    { id: 'arsip', label: `Diarsipkan (${archivedTotal})` },
                                    { id: 'semua', label: `Semua (${statistik.total})` },
                                ] as const
                            ).map((tab) => {
                                const isActive = !status && viewTab === tab.id;
                                return (
                                    <button
                                        key={tab.id}
                                        type="button"
                                        role="tab"
                                        aria-selected={isActive}
                                        onClick={() => {
                                            setViewTab(tab.id);
                                            if (status) {
                                                changeServerFilter('');
                                            }
                                        }}
                                        className={`pb-3 text-sm whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                                            isActive
                                                ? 'border-[#7C3AED] text-[#0F1115] font-semibold'
                                                : 'border-transparent text-[#5A6270] font-medium hover:text-[#0F1115]'
                                        }`}
                                    >
                                        {tab.label}
                                    </button>
                                );
                            })}
                        </div>

                        {status && (
                            <div className="pb-2 flex items-center gap-2 text-xs">
                                <span className="px-2.5 py-1 rounded-full bg-[#F5F3FF] text-[#6D28D9] font-semibold">
                                    Filter: {status}
                                </span>
                                <button
                                    type="button"
                                    onClick={() => changeServerFilter('')}
                                    className="text-[#5A6270] hover:text-[#0F1115] underline underline-offset-4 cursor-pointer"
                                >
                                    Reset
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Stacked Section Cards (Upwork Proposals & Offers Pattern) */}
                    <div className="flex flex-col gap-4">
                        {sectionsToRender.map((secStatus) => {
                            const meta = sectionMeta[secStatus];
                            const count = statistik[secStatus] ?? 0;
                            const items = groupedItems[secStatus] ?? [];

                            return (
                                <section
                                    key={secStatus}
                                    className="rounded-2xl bg-white border border-[#E5E7EB] overflow-hidden"
                                >
                                    {/* Section Header Row */}
                                    <div className="px-6 py-5 flex flex-wrap items-center justify-between gap-3">
                                        <div className="flex flex-wrap items-center gap-2.5">
                                            <h2 className="text-base sm:text-lg font-semibold text-[#0F1115]">
                                                {meta.title}{' '}
                                                <span className="font-normal text-[#5A6270] tabular-nums">({count})</span>
                                            </h2>
                                            {secStatus === 'Dikirim' && quota.batas !== null && (
                                                <span className="px-2.5 py-0.5 rounded-full bg-[#F5F3FF] text-[#6D28D9] text-[11px] font-semibold">
                                                    {quota.terpakai} terpakai hari ini
                                                </span>
                                            )}
                                        </div>

                                        <div className="flex items-center gap-3 text-xs text-[#5A6270]">
                                            <span className="hidden sm:inline">{meta.subtitle}</span>
                                            {count > 0 && !status && (
                                                <button
                                                    type="button"
                                                    onClick={() => changeServerFilter(secStatus)}
                                                    className="font-semibold text-[#6D28D9] hover:text-[#5B21B6] cursor-pointer"
                                                >
                                                    Filter
                                                </button>
                                            )}
                                        </div>
                                    </div>

                                    {/* Items inside this status bucket */}
                                    {items.length > 0 && (
                                        <div className="border-t border-[#E5E7EB] divide-y divide-[#E5E7EB]">
                                            {items.map((item) => (
                                                <article
                                                    key={item.id}
                                                    className="px-6 py-5 hover:bg-[#FAFAFC] transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4"
                                                >
                                                    <div className="min-w-0 flex-1 flex flex-col gap-1.5">
                                                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#5A6270]">
                                                            <Link
                                                                href={`/lowongan/${item.lowongan_id}`}
                                                                className="font-semibold text-[#0F1115] hover:text-[#6D28D9] hover:underline underline-offset-4"
                                                            >
                                                                Lowongan #{item.lowongan_id}
                                                            </Link>
                                                            <span>·</span>
                                                            <span>Dikirim {formatDate(item.created_at)}</span>
                                                            <span
                                                                className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${meta.badgeClass}`}
                                                            >
                                                                {item.status}
                                                            </span>
                                                        </div>

                                                        <p className="text-sm text-[#374151] line-clamp-2 leading-relaxed">
                                                            {item.proposal}
                                                        </p>

                                                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#5A6270] pt-0.5">
                                                            <span className="font-medium text-[#0F1115] tabular-nums">
                                                                Penawaran {formatCurrency(item.penawaran_harga)}
                                                            </span>
                                                            <span>·</span>
                                                            <span>Estimasi {item.estimasi_hari} hari</span>
                                                            {item.waktu_penarikan && (
                                                                <>
                                                                    <span>·</span>
                                                                    <span>Ditarik {formatDate(item.waktu_penarikan)}</span>
                                                                </>
                                                            )}
                                                        </div>
                                                    </div>

                                                    <div className="flex items-center gap-2 shrink-0">
                                                        <Link
                                                            href={`/lowongan/${item.lowongan_id}`}
                                                            className="px-3.5 py-2 rounded-full border border-[#E5E7EB] text-xs font-semibold text-[#0F1115] hover:border-[#0F1115] transition-colors"
                                                        >
                                                            Lihat Lowongan
                                                        </Link>

                                                        {item.status === 'Dikirim' && (
                                                            <button
                                                                type="button"
                                                                onClick={() => setSelected(item)}
                                                                className="px-3.5 py-2 rounded-full border border-rose-200 bg-rose-50 text-xs font-semibold text-rose-700 hover:bg-rose-100 transition-colors cursor-pointer"
                                                            >
                                                                Tarik Lamaran
                                                            </button>
                                                        )}

                                                        {item.status === 'Accepted' && (
                                                            <Link
                                                                href="/proyek"
                                                                className="px-3.5 py-2 rounded-full bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-semibold transition-colors"
                                                            >
                                                                Buka Proyek
                                                            </Link>
                                                        )}
                                                    </div>
                                                </article>
                                            ))}
                                        </div>
                                    )}
                                </section>
                            );
                        })}
                    </div>

                    {/* Pagination */}
                    {lamarans.last_page > 1 && (
                        <div className="pt-2 flex items-center justify-between text-xs text-[#5A6270]">
                            <span>
                                Halaman {lamarans.current_page} dari {lamarans.last_page} ({lamarans.total} lamaran)
                            </span>
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    disabled={!lamarans.prev_page_url}
                                    onClick={() => visitPage(lamarans.prev_page_url)}
                                    className="px-3.5 py-1.5 rounded-full border border-[#E5E7EB] text-xs font-semibold text-[#0F1115] hover:border-[#0F1115] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                                >
                                    Sebelumnya
                                </button>
                                <button
                                    type="button"
                                    disabled={!lamarans.next_page_url}
                                    onClick={() => visitPage(lamarans.next_page_url)}
                                    className="px-3.5 py-1.5 rounded-full border border-[#E5E7EB] text-xs font-semibold text-[#0F1115] hover:border-[#0F1115] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                                >
                                    Berikutnya
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Clean Bottom Quick Links (Upwork Pattern) */}
                    <div className="pt-4 flex items-center justify-end gap-3 text-xs text-[#5A6270]">
                        <Link href="/lowongan" className="underline underline-offset-4 hover:text-[#6D28D9] font-medium">
                            Cari lowongan
                        </Link>
                        <span>|</span>
                        <Link
                            href="/profil/freelancer/edit"
                            className="underline underline-offset-4 hover:text-[#6D28D9] font-medium"
                        >
                            Kelola profil Anda
                        </Link>
                    </div>
                </div>
            </main>

            {/* Withdraw Confirmation Dialog */}
            <Dialog open={selected !== null} onOpenChange={(open) => !open && setSelected(null)}>
                <DialogContent className="sm:max-w-md rounded-2xl">
                    <DialogHeader>
                        <DialogTitle className="text-base font-bold text-[#0F1115]">Tarik Lamaran Ini?</DialogTitle>
                        <DialogDescription className="text-xs text-[#5A6270] leading-relaxed">
                            Lamaran untuk Lowongan #{selected?.lowongan_id} akan dibatalkan dan dipindahkan ke tab
                            Diarsipkan. Kuota lamaran harian yang sudah terpakai tidak dikembalikan.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-2 sm:gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setSelected(null)}
                            disabled={processing}
                            className="rounded-full text-xs"
                        >
                            Batal
                        </Button>
                        <Button
                            type="button"
                            onClick={withdraw}
                            disabled={processing}
                            className="rounded-full bg-rose-600 hover:bg-rose-700 text-white text-xs"
                        >
                            {processing ? 'Memproses...' : 'Ya, Tarik Lamaran'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Toaster position="bottom-right" />
        </div>
    );
}
