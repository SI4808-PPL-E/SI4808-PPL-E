import InputError from '@/components/input-error';
import { StatusPill, toneUntukStatus } from '@/components/modul2/status-pill';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type SharedData } from '@/types';
import { Head, router, usePage } from '@inertiajs/react';
import { Search, UserCog, Users } from 'lucide-react';
import { type FormEventHandler, useState } from 'react';

type PenggunaRow = {
    id: number;
    nama: string;
    email: string;
    peran: string;
    status: string;
    status_verifikasi: string | null;
    tingkat: string | null;
};

type Paginator<T> = {
    data: T[];
    current_page: number;
    last_page: number;
    total: number;
    prev_page_url: string | null;
    next_page_url: string | null;
};

type Props = {
    pengguna: Paginator<PenggunaRow>;
    filter: { cari: string | null; peran: string | null; status: string | null };
    daftarPeran: string[];
    daftarStatus: string[];
};

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Kelola Pengguna', href: '/admin/pengguna' }];

const kelasInput =
    'border-jm-line bg-jm-panel text-jm-ink placeholder:text-jm-ink-soft/70 focus-visible:ring-jm-accent min-h-11 w-full rounded-lg border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:outline-none';
const kelasTombolUtama =
    'bg-jm-solid inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#003739] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-jm-accent focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60';
const kelasTombolNetral =
    'border-jm-line bg-jm-panel text-jm-ink hover:bg-jm-panel-muted inline-flex min-h-9 cursor-pointer items-center justify-center rounded-lg border px-3 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-jm-accent disabled:cursor-not-allowed';

export default function PenggunaIndex({ pengguna, filter, daftarPeran, daftarStatus }: Props) {
    const { props } = usePage<SharedData & { errors?: Record<string, string> }>();
    const errors = props.errors ?? {};
    const adminId = props.auth?.user?.id;

    const [cari, setCari] = useState(filter.cari ?? '');
    const [peran, setPeran] = useState(filter.peran ?? '');
    const [status, setStatus] = useState(filter.status ?? '');
    const [target, setTarget] = useState<PenggunaRow | null>(null);
    const [alasan, setAlasan] = useState('');
    const [memproses, setMemproses] = useState(false);

    const terapkanFilter: FormEventHandler = (event) => {
        event.preventDefault();
        router.get(
            '/admin/pengguna',
            {
                cari: cari || undefined,
                peran: peran || undefined,
                status: status || undefined,
            },
            { preserveState: true, replace: true },
        );
    };

    const resetFilter = () => {
        setCari('');
        setPeran('');
        setStatus('');
        router.get('/admin/pengguna', {}, { preserveState: true, replace: true });
    };

    const bukaDialog = (baris: PenggunaRow) => {
        setTarget(baris);
        setAlasan('');
    };

    const tutupDialog = () => {
        if (!memproses) {
            setTarget(null);
        }
    };

    const simpanStatus: FormEventHandler = (event) => {
        event.preventDefault();

        if (!target) {
            return;
        }

        const statusBaru = target.status === 'Aktif' ? 'Nonaktif' : 'Aktif';
        setMemproses(true);

        router.put(
            `/admin/pengguna/${target.id}/status`,
            { status: statusBaru, alasan: alasan || null },
            {
                preserveScroll: true,
                onSuccess: () => setTarget(null),
                onFinish: () => setMemproses(false),
            },
        );
    };

    const menonaktifkan = target?.status === 'Aktif';

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Kelola Pengguna" />

            <div className="bg-jm-surface text-jm-ink flex flex-col gap-6 p-4 md:p-6">
                <header className="flex flex-col gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                        <Users className="text-jm-accent size-6" aria-hidden="true" />
                        <h1 className="text-2xl font-bold tracking-tight">Kelola Pengguna</h1>
                        <span className="bg-jm-solid rounded-lg px-2 py-0.5 text-xs font-semibold text-white">UC-10</span>
                    </div>
                    <p className="text-jm-ink-soft max-w-3xl text-sm">
                        Cari akun, filter berdasarkan peran atau status, lalu aktifkan atau nonaktifkan akun. Penonaktifan wajib beralasan dan
                        langsung mengakhiri sesi pengguna.
                    </p>
                </header>

                <form
                    onSubmit={terapkanFilter}
                    className="border-jm-line bg-jm-panel grid gap-3 rounded-2xl border p-4 md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1fr)_auto] md:items-end"
                >
                    <div className="grid gap-1">
                        <label htmlFor="filter-cari" className="text-sm font-medium">
                            Cari nama atau email
                        </label>
                        <input
                            id="filter-cari"
                            type="search"
                            value={cari}
                            onChange={(event) => setCari(event.target.value)}
                            placeholder="contoh: rani@mail.com"
                            className={kelasInput}
                        />
                    </div>
                    <div className="grid gap-1">
                        <label htmlFor="filter-peran" className="text-sm font-medium">
                            Peran
                        </label>
                        <select id="filter-peran" value={peran} onChange={(event) => setPeran(event.target.value)} className={kelasInput}>
                            <option value="">Semua peran</option>
                            {daftarPeran.map((item) => (
                                <option key={item} value={item}>
                                    {item}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="grid gap-1">
                        <label htmlFor="filter-status" className="text-sm font-medium">
                            Status akun
                        </label>
                        <select id="filter-status" value={status} onChange={(event) => setStatus(event.target.value)} className={kelasInput}>
                            <option value="">Semua status</option>
                            {daftarStatus.map((item) => (
                                <option key={item} value={item}>
                                    {item}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="flex gap-2">
                        <button type="submit" className={kelasTombolUtama}>
                            <Search className="size-4" aria-hidden="true" />
                            Terapkan
                        </button>
                        <button type="button" onClick={resetFilter} className={kelasTombolNetral}>
                            Reset
                        </button>
                    </div>
                </form>

                <section className="border-jm-line bg-jm-panel overflow-hidden rounded-2xl border">
                    <div className="border-jm-line text-jm-ink-soft flex items-center justify-between border-b px-4 py-3 text-xs">
                        <span>
                            Menampilkan {pengguna.data.length} dari {pengguna.total} akun
                        </span>
                        <span>
                            Halaman {pengguna.current_page} dari {pengguna.last_page}
                        </span>
                    </div>

                    {pengguna.data.length === 0 ? (
                        <div className="flex flex-col items-center gap-2 px-6 py-16 text-center">
                            <UserCog className="text-jm-line size-10" aria-hidden="true" />
                            <p className="font-semibold">Tidak ada akun yang cocok</p>
                            <p className="text-jm-ink-soft max-w-sm text-sm">Ubah kata kunci atau filter untuk melihat akun lain.</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[760px] text-left text-sm">
                                <thead className="bg-jm-panel-muted text-jm-ink-soft">
                                    <tr>
                                        <th scope="col" className="px-4 py-3 font-medium">
                                            Akun
                                        </th>
                                        <th scope="col" className="px-4 py-3 font-medium">
                                            Peran
                                        </th>
                                        <th scope="col" className="px-4 py-3 font-medium">
                                            Tingkat freelancer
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
                                    {pengguna.data.map((baris) => {
                                        const akunSendiri = baris.id === adminId;
                                        return (
                                            <tr key={baris.id}>
                                                <td className="px-4 py-3">
                                                    <p className="font-semibold">
                                                        {baris.nama}
                                                        {akunSendiri && (
                                                            <span className="bg-jm-panel-muted text-jm-ink-soft ml-2 rounded-md px-1.5 py-0.5 text-xs font-medium">
                                                                Akun Anda
                                                            </span>
                                                        )}
                                                    </p>
                                                    <p className="text-jm-ink-soft truncate text-xs">{baris.email}</p>
                                                </td>
                                                <td className="px-4 py-3">{baris.peran}</td>
                                                <td className="text-jm-ink-soft px-4 py-3">
                                                    {baris.peran === 'Freelancer'
                                                        ? `${baris.status_verifikasi ?? 'Belum Terverifikasi'}${
                                                              baris.tingkat ? ` · ${baris.tingkat}` : ''
                                                          }`
                                                        : '-'}
                                                </td>
                                                <td className="px-4 py-3">
                                                    <StatusPill tone={toneUntukStatus(baris.status)}>{baris.status}</StatusPill>
                                                </td>
                                                <td className="px-4 py-3 text-right">
                                                    {akunSendiri ? (
                                                        <span className="text-jm-ink-soft text-xs">Tidak dapat diubah sendiri</span>
                                                    ) : (
                                                        <button type="button" onClick={() => bukaDialog(baris)} className={kelasTombolNetral}>
                                                            {baris.status === 'Aktif' ? 'Nonaktifkan' : 'Aktifkan'}
                                                        </button>
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {(pengguna.prev_page_url || pengguna.next_page_url) && (
                        <nav aria-label="Navigasi halaman" className="border-jm-line flex items-center justify-between border-t p-3 text-sm">
                            {pengguna.prev_page_url ? (
                                <button type="button" onClick={() => router.get(pengguna.prev_page_url!)} className={kelasTombolNetral}>
                                    Sebelumnya
                                </button>
                            ) : (
                                <span className="text-jm-ink-soft/60 text-xs">Sebelumnya</span>
                            )}
                            {pengguna.next_page_url ? (
                                <button type="button" onClick={() => router.get(pengguna.next_page_url!)} className={kelasTombolNetral}>
                                    Berikutnya
                                </button>
                            ) : (
                                <span className="text-jm-ink-soft/60 text-xs">Berikutnya</span>
                            )}
                        </nav>
                    )}
                </section>
            </div>

            <Dialog open={target !== null} onOpenChange={(terbuka) => !terbuka && tutupDialog()}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>{menonaktifkan ? 'Nonaktifkan akun' : 'Aktifkan akun'}</DialogTitle>
                        <DialogDescription>
                            {menonaktifkan
                                ? 'Akun tidak dapat login dan seluruh sesi aktifnya dihentikan. Alasan akan dicatat di log audit.'
                                : 'Akun akan dapat login kembali seperti biasa.'}
                        </DialogDescription>
                    </DialogHeader>

                    {target && (
                        <form onSubmit={simpanStatus} className="grid gap-3">
                            <p className="text-sm">
                                <span className="font-semibold">{target.nama}</span>
                                <span className="text-muted-foreground"> · {target.email}</span>
                            </p>

                            {menonaktifkan && (
                                <div className="grid gap-1">
                                    <label htmlFor="alasan-nonaktif" className="text-sm font-medium">
                                        Alasan penonaktifan
                                    </label>
                                    <textarea
                                        id="alasan-nonaktif"
                                        rows={3}
                                        value={alasan}
                                        onChange={(event) => setAlasan(event.target.value)}
                                        className={kelasInput}
                                        placeholder="Contoh: indikasi penyalahgunaan akun."
                                        aria-invalid={Boolean(errors.alasan)}
                                        aria-describedby={errors.alasan ? 'alasan-nonaktif-error' : undefined}
                                        required
                                    />
                                    <InputError id="alasan-nonaktif-error" role="alert" message={errors.alasan} />
                                </div>
                            )}

                            <InputError message={errors.status} />

                            <DialogFooter>
                                <button type="button" onClick={tutupDialog} className={kelasTombolNetral}>
                                    Batal
                                </button>
                                <button type="submit" className={kelasTombolUtama} disabled={memproses}>
                                    {memproses ? 'Menyimpan...' : menonaktifkan ? 'Nonaktifkan akun' : 'Aktifkan akun'}
                                </button>
                            </DialogFooter>
                        </form>
                    )}
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
