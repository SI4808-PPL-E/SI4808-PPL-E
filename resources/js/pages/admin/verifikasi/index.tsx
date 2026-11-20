import { formatTanggal } from '@/components/modul2/format';
import { StatusPill, toneUntukStatus } from '@/components/modul2/status-pill';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { Ban, CheckCircle2, ChevronRight, Clock3, ShieldCheck, XCircle } from 'lucide-react';

type PengajuanRow = {
    id: number;
    nomor: string;
    jalur: string;
    jalur_label: string;
    status: string;
    freelancer: string | null;
    email: string | null;
    total_bulan_pengalaman: number;
    jumlah_dokumen: number;
    diajukan_pada: string | null;
    hari_menunggu: number | null;
    waktu_tinjau: string | null;
    reviewer: string | null;
};

type Paginator<T> = {
    data: T[];
    current_page: number;
    last_page: number;
    total: number;
    prev_page_url: string | null;
    next_page_url: string | null;
};

type Ringkasan = {
    Pending: number;
    Approved: number;
    Rejected: number;
    Dibatalkan: number;
    total: number;
};

type Props = {
    pengajuan: Paginator<PengajuanRow>;
    ringkasan: Ringkasan;
    filter: { status: string | null };
};

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Tinjau Verifikasi', href: '/admin/verifikasi' }];

const statistik = [
    { kunci: 'Pending', label: 'Menunggu tinjauan', ikon: Clock3, kelas: 'bg-amber-100 text-amber-900' },
    { kunci: 'Approved', label: 'Disetujui', ikon: CheckCircle2, kelas: 'bg-emerald-100 text-emerald-900' },
    { kunci: 'Rejected', label: 'Ditolak', ikon: XCircle, kelas: 'bg-red-100 text-red-900' },
    { kunci: 'Dibatalkan', label: 'Dibatalkan freelancer', ikon: Ban, kelas: 'bg-jm-panel-strong text-jm-ink-soft' },
] as const;

const tabStatus = [
    { nilai: null, label: 'Semua' },
    { nilai: 'Pending', label: 'Pending' },
    { nilai: 'Approved', label: 'Approved' },
    { nilai: 'Rejected', label: 'Rejected' },
    { nilai: 'Dibatalkan', label: 'Dibatalkan' },
] as const;

function urlFilter(status: string | null): string {
    return status ? `/admin/verifikasi?status=${status}` : '/admin/verifikasi';
}

export default function VerifikasiIndex({ pengajuan, ringkasan, filter }: Props) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Tinjau Verifikasi" />

            <div className="bg-jm-surface text-jm-ink flex flex-col gap-6 p-4 md:p-6">
                <header className="flex flex-col gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                        <ShieldCheck className="text-jm-accent size-6" aria-hidden="true" />
                        <h1 className="text-2xl font-bold tracking-tight">Tinjau Verifikasi</h1>
                        <span className="bg-jm-solid rounded-lg px-2 py-0.5 text-xs font-semibold text-white">UC-09</span>
                    </div>
                    <p className="text-jm-ink-soft max-w-3xl text-sm">
                        Antrean pengajuan dokumen yang menunggu keputusan Admin. Setujui dengan menetapkan tingkat pengalaman, atau tolak
                        dengan alasan yang bisa dibaca freelancer.
                    </p>
                </header>

                <section aria-label="Ringkasan status pengajuan" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                    {statistik.map(({ kunci, label, ikon: Ikon, kelas }) => (
                        <div key={kunci} className="border-jm-line bg-jm-panel flex items-center gap-3 rounded-xl border p-4">
                            <span className={`flex size-10 shrink-0 items-center justify-center rounded-lg ${kelas}`}>
                                <Ikon className="size-5" aria-hidden="true" />
                            </span>
                            <div className="min-w-0">
                                <p className="text-xl font-bold">{ringkasan[kunci]}</p>
                                <p className="text-jm-ink-soft truncate text-xs">{label}</p>
                            </div>
                        </div>
                    ))}
                </section>

                <section className="border-jm-line bg-jm-panel overflow-hidden rounded-2xl border">
                    <div className="border-jm-line flex flex-wrap gap-1 border-b p-3" role="tablist" aria-label="Filter status pengajuan">
                        {tabStatus.map((tab) => {
                            const aktif = (filter.status ?? null) === tab.nilai;
                            return (
                                <Link
                                    key={tab.label}
                                    href={urlFilter(tab.nilai)}
                                    preserveScroll
                                    role="tab"
                                    aria-selected={aktif}
                                    className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                                        aktif
                                            ? 'bg-jm-solid text-white'
                                            : 'text-jm-ink-soft hover:bg-jm-panel-muted hover:text-jm-ink'
                                    }`}
                                >
                                    {tab.label}
                                </Link>
                            );
                        })}
                        <span className="text-jm-ink-soft ml-auto self-center text-xs">{pengajuan.total} pengajuan</span>
                    </div>

                    {pengajuan.data.length === 0 ? (
                        <div className="flex flex-col items-center gap-2 px-6 py-16 text-center">
                            <ShieldCheck className="text-jm-line size-10" aria-hidden="true" />
                            <p className="font-semibold">Tidak ada pengajuan pada filter ini</p>
                            <p className="text-jm-ink-soft max-w-md text-sm">
                                Pengajuan masuk dari halaman verifikasi freelancer. Antrean akan terisi otomatis ketika ada pengajuan baru.
                            </p>
                        </div>
                    ) : (
                        <ul className="divide-jm-line divide-y">
                            {pengajuan.data.map((item) => (
                                <li key={item.id}>
                                    <Link
                                        href={`/admin/verifikasi/${item.id}`}
                                        className="hover:bg-jm-panel-muted focus-visible:ring-jm-accent grid gap-3 p-4 transition-colors focus-visible:ring-2 focus-visible:outline-none md:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)_minmax(0,1.1fr)_auto] md:items-center"
                                    >
                                        <div className="flex min-w-0 flex-col gap-1">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="font-semibold">{item.freelancer ?? 'Profil tidak ditemukan'}</span>
                                                <span className="bg-jm-panel-muted text-jm-ink-soft rounded-md px-1.5 py-0.5 font-mono text-xs">
                                                    {item.nomor}
                                                </span>
                                            </div>
                                            <span className="text-jm-ink-soft truncate text-xs">{item.email}</span>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-2 text-sm md:flex-col md:items-start md:gap-1">
                                            <span className="bg-jm-panel-muted text-jm-ink-soft rounded-md px-2 py-0.5 text-xs font-medium">
                                                {item.jalur_label}
                                            </span>
                                            <span className="text-jm-ink-soft text-xs">
                                                {item.total_bulan_pengalaman} bulan pengalaman &middot; {item.jumlah_dokumen} dokumen
                                            </span>
                                        </div>

                                        <div className="text-jm-ink-soft flex flex-col gap-1 text-xs">
                                            <StatusPill tone={toneUntukStatus(item.status)}>{item.status}</StatusPill>
                                            <span>
                                                {item.status === 'Pending'
                                                    ? `Diajukan ${formatTanggal(item.diajukan_pada)}${
                                                          item.hari_menunggu !== null ? ` (${item.hari_menunggu} hari)` : ''
                                                      }`
                                                    : `Ditinjau ${formatTanggal(item.waktu_tinjau)}${
                                                          item.reviewer ? ` oleh ${item.reviewer}` : ''
                                                      }`}
                                            </span>
                                        </div>

                                        <span className="text-jm-accent inline-flex items-center gap-1 text-sm font-semibold md:justify-end">
                                            Tinjau
                                            <ChevronRight className="size-4" aria-hidden="true" />
                                        </span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    )}

                    {(pengajuan.prev_page_url || pengajuan.next_page_url) && (
                        <nav aria-label="Navigasi halaman" className="border-jm-line flex items-center justify-between border-t p-3 text-sm">
                            {pengajuan.prev_page_url ? (
                                <Link href={pengajuan.prev_page_url} preserveScroll className="text-jm-accent font-semibold hover:underline">
                                    Sebelumnya
                                </Link>
                            ) : (
                                <span className="text-jm-ink-soft/60">Sebelumnya</span>
                            )}
                            <span className="text-jm-ink-soft text-xs">
                                Halaman {pengajuan.current_page} dari {pengajuan.last_page}
                            </span>
                            {pengajuan.next_page_url ? (
                                <Link href={pengajuan.next_page_url} preserveScroll className="text-jm-accent font-semibold hover:underline">
                                    Berikutnya
                                </Link>
                            ) : (
                                <span className="text-jm-ink-soft/60">Berikutnya</span>
                            )}
                        </nav>
                    )}
                </section>
            </div>
        </AppLayout>
    );
}
