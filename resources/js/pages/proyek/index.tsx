import { formatRupiah } from '@/components/proyek/format';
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
    if (status === 'Berjalan') return 'bg-ws-tint text-ws-action';
    if (status === 'Selesai') return 'bg-emerald-100 text-emerald-800';
    if (status === 'Menunggu Pendanaan') return 'bg-amber-100 text-amber-800';
    return 'bg-ws-tint text-ws-soft';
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

    const runningProjects = useMemo(() => proyekList.data.filter((item) => item.status === 'Berjalan'), [proyekList.data]);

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
            return code.includes(q) || `proyek #${item.id}`.includes(q) || org.includes(q) || freelancer.includes(q);
        });
    }, [proyekList.data, statusFilter, searchQuery]);

    const goToPage = (page: number) => {
        router.get('/proyek', { page }, { preserveScroll: true, preserveState: true });
    };

    return (
        <JobMateProyekShell activeNav="proyek">
            <Head title="Proyek Saya - JobMate" />

            <div className="jm-home jm-page flex-1">
                <div className="flex flex-col gap-7">
                    {/* Upwork Contracts-Style Clean Header */}
                    <div className="flex flex-col gap-2">
                        <h1 className="text-ws-ink text-2xl font-bold tracking-tight sm:text-[28px]">Proyek Saya</h1>
                        <p className="text-ws-soft text-sm">
                            Nilai kontrak berjalan: <span className="text-ws-action font-bold tabular-nums">{formatRupiah(activeContractValue)}</span>{' '}
                            · {runningProjects.length} proyek aktif dari {proyekList.total} total kontrak
                        </p>
                    </div>

                    {/* Underline Tabs + Search */}
                    {proyekList.data.length > 0 && (
                        <div className="border-ws-edge flex flex-col justify-between gap-4 border-b md:flex-row md:items-center">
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
                                            className={`focus-visible:outline-ws-action cursor-pointer border-b-2 pb-3 text-sm whitespace-nowrap transition-colors focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 ${
                                                active
                                                    ? 'border-ws-action text-ws-ink font-semibold'
                                                    : 'text-ws-soft hover:text-ws-ink border-transparent font-medium'
                                            }`}
                                        >
                                            {tab.label}
                                        </button>
                                    );
                                })}
                            </div>

                            <div className="relative w-full pb-2 md:w-72">
                                <span className="material-symbols-outlined text-ws-soft pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 pb-2 text-[18px]">
                                    search
                                </span>
                                <input
                                    type="search"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Cari #PRJ, klien, atau talenta..."
                                    aria-label="Cari proyek"
                                    className="border-ws-edge bg-ws-paper text-ws-ink placeholder:text-ws-soft focus:border-ws-action h-9 w-full rounded-xl border pr-3 pl-9 text-xs focus:outline-none"
                                />
                            </div>
                        </div>
                    )}

                    {/* Empty State (Upwork Contracts Style) */}
                    {proyekList.data.length === 0 ? (
                        <section className="bg-ws-tint flex flex-col items-center justify-center rounded-2xl px-6 py-16 text-center">
                            <div className="border-ws-edge bg-ws-paper text-ws-action mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border">
                                <span className="material-symbols-outlined text-[24px]">work_outline</span>
                            </div>
                            <h2 className="text-ws-ink text-lg font-bold">Belum ada proyek aktif</h2>
                            <p className="text-ws-soft mt-1.5 max-w-md text-sm">
                                {isKlien
                                    ? 'Proyek yang sedang Anda jalankan bersama freelancer akan muncul di sini.'
                                    : 'Kontrak proyek yang sedang Anda kerjakan bersama klien UMKM akan muncul di sini.'}
                            </p>
                            <Link
                                href={isKlien ? '/lowongan/buat' : '/lowongan'}
                                className="bg-ws-brand hover:bg-ws-brand-deep mt-6 inline-flex items-center gap-1.5 rounded-full px-6 py-2.5 text-sm font-semibold text-white transition-colors"
                            >
                                <span>{isKlien ? 'Buat Lowongan Baru' : 'Cari Proyek Baru'}</span>
                                <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                            </Link>
                        </section>
                    ) : filteredProyek.length === 0 ? (
                        <section className="bg-ws-tint flex flex-col items-center justify-center rounded-2xl px-6 py-14 text-center">
                            <h2 className="text-ws-ink text-base font-semibold">Tidak ada proyek yang cocok</h2>
                            <p className="text-ws-soft mt-1 text-sm">Coba ubah kata kunci pencarian atau pilih tab Semua.</p>
                            <button
                                type="button"
                                onClick={() => {
                                    setStatusFilter('Semua');
                                    setSearchQuery('');
                                }}
                                className="border-ws-edge bg-ws-paper text-ws-ink hover:border-ws-action mt-4 cursor-pointer rounded-full border px-4 py-2 text-xs font-semibold"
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
                                        className="border-ws-edge bg-ws-paper hover:border-ws-edge flex flex-col justify-between gap-5 rounded-2xl border p-6 transition-colors lg:flex-row lg:items-center"
                                    >
                                        <div className="flex min-w-0 flex-1 flex-col gap-2">
                                            <div className="flex flex-wrap items-center gap-2 text-xs">
                                                <span className="text-ws-soft font-mono text-[11px] font-semibold">#{code}</span>
                                                <span
                                                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${getStatusBadge(proyek.status)}`}
                                                >
                                                    {proyek.status}
                                                </span>
                                            </div>

                                            <h2 className="text-ws-ink text-lg font-semibold">
                                                <Link
                                                    href={`/proyek/${proyek.id}`}
                                                    className="hover:text-ws-action underline-offset-4 hover:underline"
                                                >
                                                    Proyek Kontrak Kerja #{proyek.id}
                                                </Link>
                                            </h2>

                                            <div className="text-ws-soft flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                                                <span className="inline-flex items-center gap-1">
                                                    <span className="material-symbols-outlined text-ws-action text-[15px]">business</span>
                                                    {proyek.klien_profile?.nama_organisasi ?? 'Klien JobMate'}
                                                </span>
                                                <span>·</span>
                                                <span className="inline-flex items-center gap-1">
                                                    <span className="material-symbols-outlined text-[15px]">person</span>
                                                    {proyek.freelancer_profile?.user?.name ?? 'Freelancer'}
                                                </span>
                                                <span>·</span>
                                                <span className="text-ws-ink font-semibold tabular-nums">
                                                    {formatRupiah(proyek.harga_disepakati)}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Milestone Progress + CTA */}
                                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center lg:gap-6">
                                            <div className="w-full sm:w-44">
                                                <div className="mb-1.5 flex items-center justify-between text-xs">
                                                    <span className="text-ws-soft">
                                                        Milestone {doneMilestones}/{totalMilestones}
                                                    </span>
                                                    <span className="text-ws-ink font-semibold tabular-nums">{progress}%</span>
                                                </div>
                                                <div className="bg-ws-edge h-1.5 w-full overflow-hidden rounded-full">
                                                    <div
                                                        className="bg-ws-brand h-full rounded-full transition-all duration-300"
                                                        style={{ width: `${progress}%` }}
                                                    />
                                                </div>
                                            </div>

                                            <Link
                                                href={`/proyek/${proyek.id}`}
                                                className="bg-ws-brand inline-flex items-center justify-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#1F242D]"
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
                        <div className="text-ws-soft flex items-center justify-between pt-2 text-xs">
                            <span>
                                Halaman {proyekList.current_page} dari {proyekList.last_page}
                            </span>
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    disabled={proyekList.current_page <= 1}
                                    onClick={() => goToPage(proyekList.current_page - 1)}
                                    className="border-ws-edge text-ws-ink hover:border-ws-action cursor-pointer rounded-full border px-4 py-1.5 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    Sebelumnya
                                </button>
                                <button
                                    type="button"
                                    disabled={proyekList.current_page >= proyekList.last_page}
                                    onClick={() => goToPage(proyekList.current_page + 1)}
                                    className="border-ws-edge text-ws-ink hover:border-ws-action cursor-pointer rounded-full border px-4 py-1.5 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-40"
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
