import JobMateProyekShell from '@/components/proyek/jobmate-proyek-shell';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useMemo, useState } from 'react';

interface ProyekItem {
    id: number;
    status: string;
    harga_disepakati: string;
    tgl_mulai: string | null;
    tgl_selesai: string | null;
    klien_profile?: {
        nama_organisasi: string;
        user?: { name: string };
    };
    freelancer_profile?: {
        user?: { name: string };
    };
    milestones: Array<{
        id: number;
        status: string;
        bobot_nominal: string;
    }>;
}

interface IndexProps {
    proyekList: {
        data: ProyekItem[];
        current_page: number;
        last_page: number;
        total: number;
    };
}

function getStatusBadge(status: string): string {
    if (status === 'Berjalan') return 'bg-[#EDE9FE] text-[#6D28D9]';
    if (status === 'Selesai') return 'bg-emerald-100 text-emerald-800';
    if (status === 'Menunggu Pendanaan') return 'bg-amber-100 text-amber-800';
    return 'bg-[#F3F4F6] text-[#5A6270]';
}

export default function ProyekIndex({ proyekList }: IndexProps) {
    const { auth } = usePage().props as {
        auth?: {
            user?: {
                role?: string;
            };
        };
    };
    const isKlien = auth?.user?.role === 'Klien';

    const [statusFilter, setStatusFilter] = useState<string>('Semua');
    const [searchQuery, setSearchQuery] = useState<string>('');

    const formatRupiah = (val: string | number) =>
        new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            maximumFractionDigits: 0,
        }).format(Number(val) || 0);

    const runningProjects = useMemo(
        () => proyekList.data.filter((item) => item.status === 'Berjalan'),
        [proyekList.data],
    );

    const activeContractValue = useMemo(
        () => runningProjects.reduce((sum, item) => sum + (Number(item.harga_disepakati) || 0), 0),
        [runningProjects],
    );

    const statusTabs = useMemo(() => {
        const counts = {
            Semua: proyekList.data.length,
            Berjalan: runningProjects.length,
            'Menunggu Pendanaan': proyekList.data.filter((i) => i.status === 'Menunggu Pendanaan').length,
            Selesai: proyekList.data.filter((i) => i.status === 'Selesai').length,
        };
        return [
            { id: 'Semua', label: `Semua (${counts.Semua})` },
            { id: 'Berjalan', label: `Berjalan (${counts.Berjalan})` },
            { id: 'Menunggu Pendanaan', label: `Menunggu Pendanaan (${counts['Menunggu Pendanaan']})` },
            { id: 'Selesai', label: `Selesai (${counts.Selesai})` },
        ];
    }, [proyekList.data, runningProjects.length]);

    const filteredProyek = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return proyekList.data.filter((item) => {
            const matchesStatus = statusFilter === 'Semua' || item.status === statusFilter;
            if (!matchesStatus) return false;
            if (!q) return true;

            const code = `#prj-${item.id.toString().padStart(4, '0')}`;
            const org = (item.klien_profile?.nama_organisasi ?? '').toLowerCase();
            const freelancer = (item.freelancer_profile?.user?.name ?? '').toLowerCase();
            return (
                code.includes(q) ||
                `proyek #${item.id}`.includes(q) ||
                org.includes(q) ||
                freelancer.includes(q)
            );
        });
    }, [proyekList.data, statusFilter, searchQuery]);

    const goToPage = (page: number) => {
        router.get('/proyek', { page }, { preserveScroll: true, preserveState: true });
    };

    return (
        <JobMateProyekShell activeNav="proyek">
            <Head title="Proyek Saya - JobMate" />

            <div className="mx-auto w-full max-w-[1280px] flex-1 px-5 pt-6 pb-16 sm:px-8 lg:pr-12 lg:pl-16">
                <div className="flex flex-col gap-7">
                    {/* Upwork Contracts-Style Clean Header */}
                    <div className="flex flex-col gap-2">
                        <h1 className="text-2xl font-bold tracking-tight text-[#0F1115] sm:text-[28px]">Proyek Saya</h1>
                        <p className="text-sm text-[#5A6270]">
                            Nilai kontrak berjalan:{' '}
                            <span className="font-bold text-[#6D28D9] tabular-nums">
                                {formatRupiah(activeContractValue)}
                            </span>{' '}
                            · {runningProjects.length} proyek aktif dari {proyekList.total} total kontrak
                        </p>
                    </div>

                    {/* Underline Tabs + Search */}
                    {proyekList.data.length > 0 && (
                        <div className="flex flex-col justify-between gap-4 border-b border-[#E5E7EB] md:flex-row md:items-center">
                            <div className="flex items-center gap-6 overflow-x-auto" role="tablist" aria-label="Filter status proyek">
                                {statusTabs.map((tab) => {
                                    const active = statusFilter === tab.id;
                                    return (
                                        <button
                                            key={tab.id}
                                            type="button"
                                            role="tab"
                                            aria-selected={active}
                                            onClick={() => setStatusFilter(tab.id)}
                                            className={`cursor-pointer border-b-2 pb-3 text-sm whitespace-nowrap transition-colors focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C3AED] ${
                                                active
                                                    ? 'border-[#7C3AED] font-semibold text-[#0F1115]'
                                                    : 'border-transparent font-medium text-[#5A6270] hover:text-[#0F1115]'
                                            }`}
                                        >
                                            {tab.label}
                                        </button>
                                    );
                                })}
                            </div>

                            <div className="relative w-full pb-2 md:w-72">
                                <span className="material-symbols-outlined pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 pb-2 text-[18px] text-[#5A6270]">
                                    search
                                </span>
                                <input
                                    type="search"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Cari #PRJ, klien, atau talenta..."
                                    aria-label="Cari proyek"
                                    className="h-9 w-full rounded-xl border border-[#E5E7EB] bg-white pr-3 pl-9 text-xs text-[#0F1115] placeholder:text-[#5A6270] focus:border-[#7C3AED] focus:outline-none"
                                />
                            </div>
                        </div>
                    )}

                    {/* Empty State (Upwork Contracts Style) */}
                    {proyekList.data.length === 0 ? (
                        <section className="flex flex-col items-center justify-center rounded-2xl bg-[#F9F9FB] px-6 py-16 text-center">
                            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#E5E7EB] bg-white text-[#7C3AED]">
                                <span className="material-symbols-outlined text-[24px]">work_outline</span>
                            </div>
                            <h2 className="text-lg font-bold text-[#0F1115]">Belum ada proyek aktif</h2>
                            <p className="mt-1.5 max-w-md text-sm text-[#5A6270]">
                                {isKlien
                                    ? 'Proyek yang sedang Anda jalankan bersama freelancer akan muncul di sini.'
                                    : 'Kontrak proyek yang sedang Anda kerjakan bersama klien UMKM akan muncul di sini.'}
                            </p>
                            <Link
                                href={isKlien ? '/lowongan/buat' : '/lowongan'}
                                className="mt-6 inline-flex items-center gap-1.5 rounded-full bg-[#7C3AED] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#6D28D9]"
                            >
                                <span>{isKlien ? 'Buat Lowongan Baru' : 'Cari Proyek Baru'}</span>
                                <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                            </Link>
                        </section>
                    ) : filteredProyek.length === 0 ? (
                        <section className="flex flex-col items-center justify-center rounded-2xl bg-[#F9F9FB] px-6 py-14 text-center">
                            <h2 className="text-base font-semibold text-[#0F1115]">Tidak ada proyek yang cocok</h2>
                            <p className="mt-1 text-sm text-[#5A6270]">
                                Coba ubah kata kunci pencarian atau pilih tab Semua.
                            </p>
                            <button
                                type="button"
                                onClick={() => {
                                    setStatusFilter('Semua');
                                    setSearchQuery('');
                                }}
                                className="mt-4 cursor-pointer rounded-full border border-[#E5E7EB] bg-white px-4 py-2 text-xs font-semibold text-[#0F1115] hover:border-[#0F1115]"
                            >
                                Reset Filter
                            </button>
                        </section>
                    ) : (
                        <div className="flex flex-col gap-3.5">
                            {filteredProyek.map((proyek) => {
                                const totalMilestones = proyek.milestones.length;
                                const doneMilestones = proyek.milestones.filter((m) => m.status === 'Done').length;
                                const progress = totalMilestones > 0 ? Math.round((doneMilestones / totalMilestones) * 100) : 0;
                                const code = `PRJ-${proyek.id.toString().padStart(4, '0')}`;

                                return (
                                    <article
                                        key={proyek.id}
                                        className="flex flex-col justify-between gap-5 rounded-2xl border border-[#E5E7EB] bg-white p-6 transition-colors hover:border-[#C4B5FD] lg:flex-row lg:items-center"
                                    >
                                        <div className="flex min-w-0 flex-1 flex-col gap-2">
                                            <div className="flex flex-wrap items-center gap-2 text-xs">
                                                <span className="font-mono text-[11px] font-semibold text-[#5A6270]">
                                                    #{code}
                                                </span>
                                                <span
                                                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${getStatusBadge(proyek.status)}`}
                                                >
                                                    {proyek.status}
                                                </span>
                                            </div>

                                            <h2 className="text-lg font-semibold text-[#0F1115]">
                                                <Link
                                                    href={`/proyek/${proyek.id}`}
                                                    className="underline-offset-4 hover:text-[#6D28D9] hover:underline"
                                                >
                                                    Proyek Kontrak Kerja #{proyek.id}
                                                </Link>
                                            </h2>

                                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#5A6270]">
                                                <span className="inline-flex items-center gap-1">
                                                    <span className="material-symbols-outlined text-[15px] text-[#7C3AED]">
                                                        business
                                                    </span>
                                                    {proyek.klien_profile?.nama_organisasi ?? 'Klien JobMate'}
                                                </span>
                                                <span>·</span>
                                                <span className="inline-flex items-center gap-1">
                                                    <span className="material-symbols-outlined text-[15px]">person</span>
                                                    {proyek.freelancer_profile?.user?.name ?? 'Freelancer'}
                                                </span>
                                                <span>·</span>
                                                <span className="font-semibold text-[#0F1115] tabular-nums">
                                                    {formatRupiah(proyek.harga_disepakati)}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Milestone Progress + CTA */}
                                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center lg:gap-6">
                                            <div className="w-full sm:w-44">
                                                <div className="mb-1.5 flex items-center justify-between text-xs">
                                                    <span className="text-[#5A6270]">
                                                        Milestone {doneMilestones}/{totalMilestones}
                                                    </span>
                                                    <span className="font-semibold text-[#0F1115] tabular-nums">
                                                        {progress}%
                                                    </span>
                                                </div>
                                                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E5E7EB]">
                                                    <div
                                                        className="h-full rounded-full bg-[#7C3AED] transition-all duration-300"
                                                        style={{ width: `${progress}%` }}
                                                    />
                                                </div>
                                            </div>

                                            <Link
                                                href={`/proyek/${proyek.id}`}
                                                className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#0F1115] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#1F242D]"
                                            >
                                                <span>Buka Workspace</span>
                                                <span className="material-symbols-outlined text-[15px]">arrow_forward</span>
                                            </Link>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>
                    )}

                    {/* Pagination */}
                    {proyekList.last_page > 1 && (
                        <div className="flex items-center justify-between pt-2 text-xs text-[#5A6270]">
                            <span>
                                Halaman {proyekList.current_page} dari {proyekList.last_page}
                            </span>
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    disabled={proyekList.current_page <= 1}
                                    onClick={() => goToPage(proyekList.current_page - 1)}
                                    className="cursor-pointer rounded-full border border-[#E5E7EB] px-4 py-1.5 text-xs font-semibold text-[#0F1115] hover:border-[#0F1115] disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    Sebelumnya
                                </button>
                                <button
                                    type="button"
                                    disabled={proyekList.current_page >= proyekList.last_page}
                                    onClick={() => goToPage(proyekList.current_page + 1)}
                                    className="cursor-pointer rounded-full border border-[#E5E7EB] px-4 py-1.5 text-xs font-semibold text-[#0F1115] hover:border-[#0F1115] disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    Berikutnya
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </JobMateProyekShell>
    );
}
