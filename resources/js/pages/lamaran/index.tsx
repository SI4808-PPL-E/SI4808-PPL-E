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
    lowongan: {
        id: number;
        mode: 'Freelance' | 'Karier';
    } | null;
    proposal: string;
    penawaran_harga: string;
    estimasi_hari: number;
    status: ApplicationStatus;
    waktu_diterima: string | null;
    waktu_konfirmasi: string | null;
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
    freelancer?: {
        status_verifikasi: string;
        is_terverifikasi: boolean;
        has_foto?: boolean;
    };
}

const activeStatuses: ApplicationStatus[] = ['Accepted', 'Under Review', 'Dikirim'];
const archivedStatuses: ApplicationStatus[] = ['Rejected', 'Ditarik', 'Ditutup'];
const allStatuses: ApplicationStatus[] = ['Accepted', 'Under Review', 'Dikirim', 'Rejected', 'Ditarik', 'Ditutup'];

const sectionMeta: Record<ApplicationStatus, { title: string; subtitle: string; badgeClass: string }> = {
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

export default function IndexLamaran({ lamarans, status, statistik, quota, freelancer }: IndexProps) {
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

    const initialViewTab: 'aktif' | 'arsip' | 'semua' = status ? (archivedStatuses.includes(status) ? 'arsip' : 'aktif') : 'aktif';

    const [viewTab, setViewTab] = useState<'aktif' | 'arsip' | 'semua'>(initialViewTab);
    const [selected, setSelected] = useState<Application | null>(null);
    const [rejectionTarget, setRejectionTarget] = useState<Application | null>(null);
    const [processing, setProcessing] = useState(false);
    const [responseProcessing, setResponseProcessing] = useState<number | null>(null);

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

    const respondToAcceptance = (application: Application, action: 'confirm' | 'reject') => {
        setResponseProcessing(application.id);
        router.post(
            route(action === 'confirm' ? 'lamaran.konfirmasi' : 'lamaran.tolak-konfirmasi', application.id),
            {},
            {
                preserveScroll: true,
                onFinish: () => {
                    setResponseProcessing(null);
                    setRejectionTarget(null);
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
        <div className="flex min-h-screen flex-col bg-white font-sans text-[#0F1115] antialiased">
            <Head title="Lamaran Saya - JobMate" />

            <DynamicIslandNav
                activeSection="peluang"
                userName={userName}
                userEmail={userEmail}
                tingkatPengalaman={quota.tingkat || 'Freelancer'}
                statusVerifikasi={freelancer?.status_verifikasi ?? 'Belum Terverifikasi'}
                isTerverifikasi={Boolean(freelancer?.is_terverifikasi)}
                hasFoto={Boolean(freelancer?.has_foto)}
                bookmarkCount={0}
                lamaranCount={statistik.total}
                proyekAktifCount={0}
                portofolioCount={0}
            />

            <main className="mx-auto w-full max-w-[1280px] flex-1 px-5 pt-10 pb-16 sm:px-8 sm:pt-12 lg:pr-12 lg:pl-16">
                <div className="flex flex-col gap-6">
                    {/* Clean Upwork-Style Header */}
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight text-[#0F1115] sm:text-[28px]">Lamaran Saya</h1>
                            <p className="mt-1 text-sm text-[#5A6270]">Pantau status proposal, penawaran harga, dan estimasi pengerjaan Anda.</p>
                        </div>

                        {/* Compact Daily Quota Pill */}
                        <div
                            className="inline-flex items-center gap-2.5 self-start rounded-full border border-[#E5E7EB] bg-[#F9F9FB] px-4 py-2 text-xs sm:self-auto"
                            aria-label="Ringkasan kuota lamaran harian"
                        >
                            <span className="material-symbols-outlined text-[16px] text-[#7C3AED]">send</span>
                            <span className="text-[#5A6270]">Kuota{quota.tingkat ? ` ${quota.tingkat}` : ''}:</span>
                            <span className="font-semibold text-[#0F1115] tabular-nums">
                                {quota.batas === null ? 'Belum ditetapkan' : `${quota.tersisa ?? 0} / ${quota.batas} tersisa`}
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
                                        className={`cursor-pointer border-b-2 pb-3 text-sm whitespace-nowrap transition-colors ${
                                            isActive
                                                ? 'border-[#7C3AED] font-semibold text-[#0F1115]'
                                                : 'border-transparent font-medium text-[#5A6270] hover:text-[#0F1115]'
                                        }`}
                                    >
                                        {tab.label}
                                    </button>
                                );
                            })}
                        </div>

                        {status && (
                            <div className="flex items-center gap-2 pb-2 text-xs">
                                <span className="rounded-full bg-[#F5F3FF] px-2.5 py-1 font-semibold text-[#6D28D9]">Filter: {status}</span>
                                <button
                                    type="button"
                                    onClick={() => changeServerFilter('')}
                                    className="cursor-pointer text-[#5A6270] underline underline-offset-4 hover:text-[#0F1115]"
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
                                <section key={secStatus} className="overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white">
                                    {/* Section Header Row */}
                                    <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-5">
                                        <div className="flex flex-wrap items-center gap-2.5">
                                            <h2 className="text-base font-semibold text-[#0F1115] sm:text-lg">
                                                {meta.title} <span className="font-normal text-[#5A6270] tabular-nums">({count})</span>
                                            </h2>
                                            {secStatus === 'Dikirim' && quota.batas !== null && (
                                                <span className="rounded-full bg-[#F5F3FF] px-2.5 py-0.5 text-[11px] font-semibold text-[#6D28D9]">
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
                                                    className="cursor-pointer font-semibold text-[#6D28D9] hover:text-[#5B21B6]"
                                                >
                                                    Filter
                                                </button>
                                            )}
                                        </div>
                                    </div>

                                    {/* Items inside this status bucket */}
                                    {items.length > 0 && (
                                        <div className="divide-y divide-[#E5E7EB] border-t border-[#E5E7EB]">
                                            {items.map((item) => (
                                                <article
                                                    key={item.id}
                                                    className={`flex flex-col justify-between gap-4 px-6 py-5 transition-colors hover:bg-[#FAFAFC] ${
                                                        item.status === 'Accepted' ? '' : 'md:flex-row md:items-center'
                                                    }`}
                                                >
                                                    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                                                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#5A6270]">
                                                            <Link
                                                                href={`/lowongan/${item.lowongan_id}`}
                                                                className="font-semibold text-[#0F1115] underline-offset-4 hover:text-[#6D28D9] hover:underline"
                                                            >
                                                                Lowongan #{item.lowongan_id}
                                                            </Link>
                                                            <span>·</span>
                                                            <span>Dikirim {formatDate(item.created_at)}</span>
                                                            <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${meta.badgeClass}`}>
                                                                {item.status}
                                                            </span>
                                                        </div>

                                                        <p className="line-clamp-2 text-sm leading-relaxed text-[#374151]">{item.proposal}</p>

                                                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-0.5 text-xs text-[#5A6270]">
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

                                                    <div className="flex shrink-0 items-center gap-2">
                                                        <Link
                                                            href={`/lowongan/${item.lowongan_id}`}
                                                            className="rounded-full border border-[#E5E7EB] px-3.5 py-2 text-xs font-semibold text-[#0F1115] transition-colors hover:border-[#0F1115]"
                                                        >
                                                            Lihat Lowongan
                                                        </Link>

                                                        {item.status === 'Dikirim' && (
                                                            <button
                                                                type="button"
                                                                onClick={() => setSelected(item)}
                                                                className="cursor-pointer rounded-full border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100"
                                                            >
                                                                Tarik Lamaran
                                                            </button>
                                                        )}

                                                        {item.status === 'Accepted' &&
                                                            item.lowongan?.mode === 'Freelance' &&
                                                            item.waktu_konfirmasi && (
                                                                <Link
                                                                    href="/proyek"
                                                                    className="rounded-full bg-[#7C3AED] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#6D28D9]"
                                                                >
                                                                    Buka Proyek
                                                                </Link>
                                                            )}
                                                    </div>

                                                    {item.status === 'Accepted' && (
                                                        <div className="flex flex-col gap-2 md:w-full md:flex-row md:items-center md:justify-end">
                                                            {item.waktu_konfirmasi ? (
                                                                <p role="status" className="text-xs font-medium text-emerald-800">
                                                                    Penerimaan dikonfirmasi {formatDate(item.waktu_konfirmasi)}.
                                                                </p>
                                                            ) : item.lowongan?.mode === 'Karier' ? (
                                                                <>
                                                                    {item.waktu_diterima && (
                                                                        <p className="text-xs text-[#5A6270]">
                                                                            Diterima {formatDate(item.waktu_diterima)} · Tinjau penerimaan Klien.
                                                                        </p>
                                                                    )}
                                                                    <Button
                                                                        type="button"
                                                                        disabled={responseProcessing === item.id}
                                                                        onClick={() => respondToAcceptance(item, 'confirm')}
                                                                        className="rounded-full bg-[#7C3AED] text-xs text-white hover:bg-[#6D28D9]"
                                                                    >
                                                                        {responseProcessing === item.id ? 'Memproses...' : 'Konfirmasi penerimaan'}
                                                                    </Button>
                                                                    <Button
                                                                        type="button"
                                                                        variant="outline"
                                                                        disabled={responseProcessing === item.id}
                                                                        onClick={() => setRejectionTarget(item)}
                                                                        className="rounded-full border-rose-200 text-xs text-rose-700 hover:bg-rose-50"
                                                                    >
                                                                        Tolak penerimaan
                                                                    </Button>
                                                                </>
                                                            ) : item.lowongan?.mode === 'Freelance' ? (
                                                                <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-900">
                                                                    Konfirmasi proyek Freelance belum tersedia karena layanan tagihan escrow belum
                                                                    terintegrasi.
                                                                </p>
                                                            ) : (
                                                                <p className="text-xs text-amber-900">
                                                                    Detail lowongan tidak tersedia; respons belum dapat dilakukan.
                                                                </p>
                                                            )}
                                                        </div>
                                                    )}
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
                        <div className="flex items-center justify-between pt-2 text-xs text-[#5A6270]">
                            <span>
                                Halaman {lamarans.current_page} dari {lamarans.last_page} ({lamarans.total} lamaran)
                            </span>
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    disabled={!lamarans.prev_page_url}
                                    onClick={() => visitPage(lamarans.prev_page_url)}
                                    className="cursor-pointer rounded-full border border-[#E5E7EB] px-3.5 py-1.5 text-xs font-semibold text-[#0F1115] hover:border-[#0F1115] disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    Sebelumnya
                                </button>
                                <button
                                    type="button"
                                    disabled={!lamarans.next_page_url}
                                    onClick={() => visitPage(lamarans.next_page_url)}
                                    className="cursor-pointer rounded-full border border-[#E5E7EB] px-3.5 py-1.5 text-xs font-semibold text-[#0F1115] hover:border-[#0F1115] disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    Berikutnya
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Clean Bottom Quick Links (Upwork Pattern) */}
                    <div className="flex items-center justify-end gap-3 pt-4 text-xs text-[#5A6270]">
                        <Link href="/lowongan" className="font-medium underline underline-offset-4 hover:text-[#6D28D9]">
                            Cari lowongan
                        </Link>
                        <span>|</span>
                        <Link href="/profil/freelancer/edit" className="font-medium underline underline-offset-4 hover:text-[#6D28D9]">
                            Kelola profil Anda
                        </Link>
                    </div>
                </div>
            </main>

            {/* Withdraw Confirmation Dialog */}
            <Dialog open={selected !== null} onOpenChange={(open) => !open && setSelected(null)}>
                <DialogContent className="rounded-2xl sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="text-base font-bold text-[#0F1115]">Tarik Lamaran Ini?</DialogTitle>
                        <DialogDescription className="text-xs leading-relaxed text-[#5A6270]">
                            Lamaran untuk Lowongan #{selected?.lowongan_id} akan dibatalkan dan dipindahkan ke tab Diarsipkan. Kuota lamaran harian
                            yang sudah terpakai tidak dikembalikan.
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
                            className="rounded-full bg-rose-600 text-xs text-white hover:bg-rose-700"
                        >
                            {processing ? 'Memproses...' : 'Ya, Tarik Lamaran'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={rejectionTarget !== null} onOpenChange={(open) => !open && setRejectionTarget(null)}>
                <DialogContent className="rounded-2xl sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="text-base font-bold text-[#0F1115]">Tolak Penerimaan Ini?</DialogTitle>
                        <DialogDescription className="text-xs leading-relaxed text-[#5A6270]">
                            Lamaran yang diterima akan ditutup dan tidak dapat dikonfirmasi kembali.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-2 sm:gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setRejectionTarget(null)}
                            disabled={responseProcessing !== null}
                            className="rounded-full text-xs"
                        >
                            Kembali
                        </Button>
                        <Button
                            type="button"
                            onClick={() => rejectionTarget && respondToAcceptance(rejectionTarget, 'reject')}
                            disabled={responseProcessing !== null}
                            className="rounded-full bg-rose-600 text-xs text-white hover:bg-rose-700"
                        >
                            {responseProcessing !== null ? 'Memproses...' : 'Ya, tutup lamaran'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Toaster position="bottom-right" />
        </div>
    );
}
