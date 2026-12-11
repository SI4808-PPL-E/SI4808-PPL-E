import { formatTanggal, formatUkuran } from '@/components/modul2/format';
import { StatusPill, toneUntukStatus } from '@/components/modul2/status-pill';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type SharedData } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { Download, FileX2, FolderLock, Trash2 } from 'lucide-react';
import { useState } from 'react';

type DokumenRow = {
    id: number;
    jenis: string;
    nama_berkas: string;
    ada_berkas: boolean;
    ukuran_byte: number | null;
    kedaluwarsa: string | null;
    pemilik: string | null;
    email: string | null;
    nomor_pengajuan: string | null;
    status_pengajuan: string | null;
    waktu_tinjau: string | null;
    kategori: string;
    label_status: string;
    alasan_status: string;
};

type PageLink = { url: string | null; label: string; active: boolean };
type PaginatedDocuments = {
    data: DokumenRow[];
    current_page: number;
    last_page: number;
    from: number | null;
    to: number | null;
    total: number;
    links: PageLink[];
};

type Props = {
    dokumen: PaginatedDocuments;
    ringkasan: {
        aktif: number;
        kedaluwarsa: number;
        tidak_valid: number;
        lewat_retensi: number;
        total: number;
    };
    filter: { kategori: string | null };
};

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Dokumen Verifikasi', href: '/admin/dokumen' }];

const KATEGORI = [
    { nilai: null, label: 'Semua', kunci: 'total' },
    { nilai: 'aktif', label: 'Aktif', kunci: 'aktif' },
    { nilai: 'kedaluwarsa', label: 'Kedaluwarsa', kunci: 'kedaluwarsa' },
    { nilai: 'tidak_valid', label: 'Tidak valid', kunci: 'tidak_valid' },
    { nilai: 'lewat_retensi', label: 'Lewat retensi', kunci: 'lewat_retensi' },
] as const;

const kelasTombolUtama =
    'inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg bg-jm-solid px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#003739] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-jm-accent focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60';
const kelasTombolNetral =
    'border-jm-line bg-jm-panel text-jm-ink hover:bg-jm-panel-muted inline-flex min-h-9 cursor-pointer items-center justify-center gap-2 rounded-lg border px-3 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-jm-accent disabled:cursor-not-allowed';

export default function DokumenIndex({ dokumen, ringkasan, filter }: Props) {
    const { props } = usePage<SharedData & { errors?: Record<string, string> }>();
    const errors = props.errors ?? {};
    const [target, setTarget] = useState<DokumenRow | null>(null);
    const [memproses, setMemproses] = useState(false);

    const kategoriAktif = filter.kategori ?? null;
    const rows = dokumen.data;

    const konfirmasiHapus = () => {
        if (!target) {
            return;
        }

        setMemproses(true);

        router.delete(`/admin/dokumen/${target.id}`, {
            preserveScroll: true,
            onSuccess: () => setTarget(null),
            onFinish: () => setMemproses(false),
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dokumen Verifikasi" />

            <div className="bg-jm-surface text-jm-ink flex flex-col gap-6 p-4 md:p-6">
                <header className="flex flex-col gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                        <FolderLock className="text-jm-accent size-6" aria-hidden="true" />
                        <h1 className="text-2xl font-bold tracking-tight">Dokumen Verifikasi</h1>
                        <span className="bg-jm-solid rounded-lg px-2 py-0.5 text-xs font-semibold text-white">UC-10</span>
                    </div>
                    <p className="text-jm-ink-soft max-w-3xl text-sm">
                        Dokumen disimpan di disk privat dan hanya dapat diunduh lewat halaman ini. Dokumen invalid, kedaluwarsa, atau lewat masa
                        retensi dapat dihapus beserta berkas fisiknya.
                    </p>
                </header>

                <section aria-label="Ringkasan dokumen" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                    {KATEGORI.filter((item) => item.nilai !== null).map((item) => (
                        <Link
                            key={item.nilai}
                            href={item.nilai ? `/admin/dokumen?kategori=${item.nilai}` : '/admin/dokumen'}
                            className={`border-jm-line bg-jm-panel hover:bg-jm-panel-muted focus-visible:ring-jm-accent rounded-2xl border p-4 transition-colors focus-visible:ring-2 focus-visible:outline-none ${
                                kategoriAktif === item.nilai ? 'ring-jm-accent ring-2' : ''
                            }`}
                        >
                            <p className="text-jm-ink-soft text-xs font-medium">{item.label}</p>
                            <p className="mt-1 text-2xl font-bold">{ringkasan[item.kunci]}</p>
                        </Link>
                    ))}
                </section>

                <nav
                    aria-label="Filter kategori dokumen"
                    role="tablist"
                    className="border-jm-line bg-jm-panel flex flex-wrap gap-1 rounded-xl border p-1"
                >
                    {KATEGORI.map((item) => {
                        const aktif = kategoriAktif === item.nilai;
                        const href = item.nilai ? `/admin/dokumen?kategori=${item.nilai}` : '/admin/dokumen';

                        return (
                            <Link
                                key={item.label}
                                href={href}
                                role="tab"
                                aria-selected={aktif}
                                className={`focus-visible:ring-jm-accent rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none ${
                                    aktif ? 'bg-jm-solid text-white' : 'text-jm-ink-soft hover:bg-jm-panel-muted hover:text-jm-ink'
                                }`}
                            >
                                {item.label}
                                <span className={`ml-1.5 text-xs ${aktif ? 'text-white/80' : 'text-jm-ink-soft/70'}`}>{ringkasan[item.kunci]}</span>
                            </Link>
                        );
                    })}
                </nav>

                {errors.dokumen && (
                    <div
                        role="alert"
                        className="rounded-xl border border-red-300 bg-red-50 p-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-200"
                    >
                        {errors.dokumen}
                    </div>
                )}

                <section className="border-jm-line bg-jm-panel overflow-hidden rounded-2xl border">
                    <div className="border-jm-line text-jm-ink-soft flex items-center justify-between border-b px-4 py-3 text-xs">
                        <span>
                            {dokumen.from === null || dokumen.to === null
                                ? 'Tidak ada dokumen'
                                : `Menampilkan ${dokumen.from} sampai ${dokumen.to} dari ${dokumen.total} dokumen`}
                        </span>
                    </div>

                    {rows.length === 0 ? (
                        <div className="flex flex-col items-center gap-2 px-6 py-16 text-center">
                            <FileX2 className="text-jm-line size-10" aria-hidden="true" />
                            <p className="font-semibold">Tidak ada dokumen pada kategori ini</p>
                            <p className="text-jm-ink-soft max-w-sm text-sm">Pilih kategori lain untuk melihat dokumen yang tersedia.</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[900px] text-left text-sm">
                                <thead className="bg-jm-panel-muted text-jm-ink-soft">
                                    <tr>
                                        <th scope="col" className="px-4 py-3 font-medium">
                                            Jenis dokumen
                                        </th>
                                        <th scope="col" className="px-4 py-3 font-medium">
                                            Pemilik
                                        </th>
                                        <th scope="col" className="px-4 py-3 font-medium">
                                            Berkas
                                        </th>
                                        <th scope="col" className="px-4 py-3 font-medium">
                                            Kedaluwarsa
                                        </th>
                                        <th scope="col" className="px-4 py-3 font-medium">
                                            Status
                                        </th>
                                        <th scope="col" className="px-4 py-3 text-right font-medium">
                                            Aksi
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-jm-line divide-y">
                                    {rows.map((baris) => (
                                        <tr key={baris.id}>
                                            <td className="px-4 py-3">
                                                <p className="font-semibold">{baris.jenis}</p>
                                                {baris.nomor_pengajuan && (
                                                    <p className="text-jm-ink-soft font-mono text-xs">{baris.nomor_pengajuan}</p>
                                                )}
                                            </td>
                                            <td className="px-4 py-3">
                                                <p>{baris.pemilik ?? '-'}</p>
                                                <p className="text-jm-ink-soft truncate text-xs">{baris.email}</p>
                                            </td>
                                            <td className="px-4 py-3">
                                                <p className="max-w-[220px] truncate text-xs">{baris.nama_berkas}</p>
                                                <p className="text-jm-ink-soft text-xs">{formatUkuran(baris.ukuran_byte)}</p>
                                            </td>
                                            <td className="text-jm-ink-soft px-4 py-3 text-xs">
                                                {baris.kedaluwarsa ? formatTanggal(baris.kedaluwarsa) : 'Tidak berlaku'}
                                            </td>
                                            <td className="px-4 py-3">
                                                <StatusPill tone={toneUntukStatus(baris.kategori)}>{baris.label_status}</StatusPill>
                                                <p className="text-jm-ink-soft mt-1 max-w-[220px] text-xs">{baris.alasan_status}</p>
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex items-center justify-end gap-2">
                                                    {baris.ada_berkas ? (
                                                        <a href={`/admin/dokumen/${baris.id}/unduh`} className={kelasTombolNetral}>
                                                            <Download className="size-3.5" aria-hidden="true" />
                                                            Unduh
                                                        </a>
                                                    ) : (
                                                        <span className="text-jm-ink-soft text-xs">Berkas hilang</span>
                                                    )}
                                                    <button
                                                        type="button"
                                                        onClick={() => setTarget(baris)}
                                                        className="inline-flex min-h-9 cursor-pointer items-center justify-center gap-2 rounded-lg border border-red-300 px-3 text-xs font-semibold text-red-700 transition-colors hover:bg-red-50 focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:outline-none dark:border-red-900 dark:text-red-300 dark:hover:bg-red-950"
                                                    >
                                                        <Trash2 className="size-3.5" aria-hidden="true" />
                                                        Hapus
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {dokumen.last_page > 1 && (
                        <nav
                            aria-label="Halaman daftar dokumen"
                            className="border-jm-line flex flex-wrap items-center justify-center gap-1 border-t p-3"
                        >
                            {dokumen.links.map((link, index) => {
                                const label =
                                    index === 0 ? 'Sebelumnya' : index === dokumen.links.length - 1 ? 'Berikutnya' : link.label;
                                const className = `inline-flex min-h-11 min-w-11 items-center justify-center rounded-md border px-3 text-sm focus-visible:ring-2 focus-visible:ring-jm-accent focus-visible:outline-none ${
                                    link.active
                                        ? 'border-jm-solid bg-jm-solid text-white'
                                        : 'border-jm-line text-jm-ink hover:bg-jm-panel-muted'
                                } ${link.url ? 'cursor-pointer' : 'cursor-not-allowed opacity-50'}`;

                                return link.url ? (
                                    <Link
                                        key={`${link.label}-${index}`}
                                        href={link.url}
                                        preserveScroll
                                        className={className}
                                        aria-current={link.active ? 'page' : undefined}
                                    >
                                        {label}
                                    </Link>
                                ) : (
                                    <span key={`${link.label}-${index}`} className={className} aria-disabled="true">
                                        {label}
                                    </span>
                                );
                            })}
                        </nav>
                    )}
                </section>
            </div>

            <Dialog open={target !== null} onOpenChange={(terbuka) => !terbuka && !memproses && setTarget(null)}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Hapus dokumen</DialogTitle>
                        <DialogDescription>
                            Rekaman dokumen dan berkas fisiknya pada disk privat akan dihapus permanen. Tindakan ini tercatat di log audit.
                        </DialogDescription>
                    </DialogHeader>

                    {target && (
                        <div className="grid gap-3 text-sm">
                            <p>
                                <span className="font-semibold">{target.jenis}</span>
                                <span className="text-muted-foreground"> · {target.nama_berkas}</span>
                            </p>
                            <p className="text-jm-ink-soft text-xs">
                                Pemilik: {target.pemilik ?? '-'} {target.nomor_pengajuan ? `(${target.nomor_pengajuan})` : ''}
                            </p>
                        </div>
                    )}

                    <DialogFooter>
                        <button type="button" onClick={() => setTarget(null)} className={kelasTombolNetral} disabled={memproses}>
                            Batal
                        </button>
                        <button type="button" onClick={konfirmasiHapus} className={kelasTombolUtama} disabled={memproses}>
                            {memproses ? 'Menghapus...' : 'Hapus dokumen'}
                        </button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
