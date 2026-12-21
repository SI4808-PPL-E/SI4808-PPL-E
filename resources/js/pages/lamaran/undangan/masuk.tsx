import { ModuleFooter, ModuleHeader } from '@/components/lamaran/module-chrome';
import { Button } from '@/components/ui/button';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { Check, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';

type InvitationStatus = 'Menunggu' | 'Diterima' | 'Ditolak' | 'Dibatalkan';

interface Invitation {
    id: number;
    pesan: string;
    status: InvitationStatus;
    alasan_tolak: string | null;
    waktu_respons: string | null;
    created_at: string;
    lowongan: {
        id: number;
        judul: string;
        mode: 'Freelance' | 'Karier';
        status: string;
        aktif: boolean;
        anggaran_min: string;
        anggaran_maks: string;
        tenggat: string | null;
    } | null;
    freelancer: { id: number; user_id: number; nama: string | null } | null;
    klien: { id: number; nama: string; nama_pengguna: string | null } | null;
}

interface Pagination {
    data: Invitation[];
    current_page: number;
    last_page: number;
    total: number;
    prev_page_url: string | null;
    next_page_url: string | null;
}

interface Props {
    undangans: Pagination;
    status: InvitationStatus | '';
}

const statuses: InvitationStatus[] = ['Menunggu', 'Diterima', 'Ditolak', 'Dibatalkan'];

const statusClass: Record<InvitationStatus, string> = {
    Menunggu: 'bg-amber-100 text-amber-900',
    Diterima: 'bg-emerald-100 text-emerald-900',
    Ditolak: 'bg-rose-100 text-rose-900',
    Dibatalkan: 'bg-slate-100 text-slate-700',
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

function IncomingInvitationCard({ invitation }: { invitation: Invitation }) {
    const [declining, setDeclining] = useState(false);
    const [accepting, setAccepting] = useState(false);
    const [galatTerima, setGalatTerima] = useState<string | null>(null);
    const form = useForm({ alasan_tolak: '' });
    const lowonganAktif = invitation.lowongan?.aktif ?? false;
    const pending = invitation.status === 'Menunggu';

    const decline = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.post(route('lamaran.undangan.tolak', invitation.id), {
            preserveScroll: true,
            onSuccess: () => setDeclining(false),
        });
    };

    return (
        <article className="rounded-2xl border border-[#d9e7e5] bg-white p-5 shadow-sm sm:p-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-base font-bold text-[#102b2c]">{invitation.lowongan?.judul ?? 'Lowongan tidak tersedia'}</h2>
                        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusClass[invitation.status]}`}>
                            {invitation.status}
                        </span>
                    </div>
                    <p className="mt-1 text-sm text-[#52696a]">
                        Undangan dari <span className="font-semibold text-[#183b3c]">{invitation.klien?.nama ?? 'Klien'}</span>
                        {invitation.klien?.nama_pengguna ? ` · ${invitation.klien.nama_pengguna}` : ''}
                    </p>
                    <p className="mt-1 text-xs text-[#52696a]">
                        {invitation.lowongan?.mode ?? 'Mode tidak tersedia'}
                        {invitation.lowongan?.tenggat ? ` · Tenggat ${formatDate(invitation.lowongan.tenggat)}` : ''}
                    </p>
                </div>
                {invitation.lowongan && (
                    <div className="shrink-0 rounded-xl bg-[#f2f8f7] px-3 py-2 text-xs text-[#355556]">
                        <p>
                            {formatCurrency(invitation.lowongan.anggaran_min)} - {formatCurrency(invitation.lowongan.anggaran_maks)}
                        </p>
                        <p className="mt-1">Status lowongan: {invitation.lowongan.status}</p>
                    </div>
                )}
            </div>

            <p className="mt-5 rounded-xl bg-[#f5f9f9] p-4 text-sm leading-6 whitespace-pre-line text-[#355556]">{invitation.pesan}</p>

            {invitation.status === 'Ditolak' && invitation.alasan_tolak && (
                <p className="mt-3 text-sm text-[#52696a]">Alasan Anda: {invitation.alasan_tolak}</p>
            )}

            {pending && !lowonganAktif && (
                <p className="mt-4 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">
                    Lowongan tidak aktif. Anda tidak dapat menerima undangan ini.
                </p>
            )}

            {pending && galatTerima && (
                <p role="alert" className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
                    {galatTerima}
                </p>
            )}

            {pending && (
                <div className="mt-4 flex flex-wrap justify-end gap-2">
                    {lowonganAktif && (
                        <Button
                            type="button"
                            disabled={accepting}
                            onClick={() => {
                                setAccepting(true);
                                setGalatTerima(null);
                                router.post(
                                    route('lamaran.undangan.terima', invitation.id),
                                    {},
                                    {
                                        preserveScroll: true,
                                        onError: (errors) => setGalatTerima(errors.undangan ?? errors.status ?? 'Undangan belum dapat diterima.'),
                                        onFinish: () => setAccepting(false),
                                    },
                                );
                            }}
                            className="bg-[#06494a] text-white hover:bg-[#0b5b5c]"
                        >
                            <Check aria-hidden="true" className="size-4" />
                            {accepting ? 'Memproses...' : 'Terima dan lanjutkan'}
                        </Button>
                    )}
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => setDeclining((value) => !value)}
                        className="border-[#bfd3d1] text-[#183b3c]"
                    >
                        <X aria-hidden="true" className="size-4" />
                        {declining ? 'Tutup' : 'Tolak'}
                    </Button>
                </div>
            )}

            {declining && pending && (
                <form onSubmit={decline} className="mt-4 rounded-xl border border-[#d9e7e5] p-4">
                    <label htmlFor={`alasan-${invitation.id}`} className="text-sm font-semibold text-[#183b3c]">
                        Alasan penolakan <span className="font-normal text-[#52696a]">(opsional)</span>
                    </label>
                    <textarea
                        id={`alasan-${invitation.id}`}
                        value={form.data.alasan_tolak}
                        onChange={(event) => form.setData('alasan_tolak', event.target.value)}
                        maxLength={500}
                        rows={3}
                        className="mt-2 w-full rounded-lg border border-[#bfd3d1] px-3 py-2 text-sm leading-6 outline-none focus:border-[#0b7777] focus:ring-2 focus:ring-[#0b7777]/20"
                    />
                    {form.errors.alasan_tolak && <p className="mt-1 text-sm text-rose-700">{form.errors.alasan_tolak}</p>}
                    <div className="mt-3 flex justify-end">
                        <Button type="submit" disabled={form.processing} className="bg-[#06494a] text-white hover:bg-[#0b5b5c]">
                            {form.processing ? 'Mengirim...' : 'Kirim penolakan'}
                        </Button>
                    </div>
                </form>
            )}

            {invitation.status === 'Diterima' && lowonganAktif && invitation.lowongan && (
                <div className="mt-4 flex justify-end">
                    <Button asChild className="bg-[#06494a] text-white hover:bg-[#0b5b5c]">
                        <Link href={route('lamaran.create', { lowongan_id: invitation.lowongan.id })}>Lanjutkan ke form lamaran</Link>
                    </Button>
                </div>
            )}
        </article>
    );
}

export default function Masuk({ undangans, status }: Props) {
    const applyFilter = (value: string) => {
        router.get(route('lamaran.undangan.masuk'), value ? { status: value } : {}, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    return (
        <div className="flex min-h-screen flex-col bg-[#f5f9f9] font-sans text-[#102b2c] antialiased">
            <Head title="Undangan Lowongan - JobMate" />
            <ModuleHeader audience="freelancer" activePage="undangan" />

            <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
                <header>
                    <p className="text-sm font-semibold text-[#0b7777]">Modul 4 · Peluang</p>
                    <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#102b2c] sm:text-3xl">Undangan lowongan</h1>
                    <p className="mt-2 max-w-2xl text-sm leading-6 text-[#52696a]">
                        Tinjau ajakan Klien. Menerima undangan tidak mengirim proposal; lanjutkan melalui form lamaran resmi.
                    </p>
                </header>

                <label className="mt-7 block max-w-sm text-sm font-semibold text-[#355556]">
                    Filter status
                    <select
                        value={status}
                        onChange={(event) => applyFilter(event.target.value)}
                        className="mt-2 min-h-11 w-full rounded-lg border border-[#bfd3d1] bg-white px-3 font-normal text-[#183b3c] outline-none focus:border-[#0b7777] focus:ring-2 focus:ring-[#0b7777]/20"
                    >
                        <option value="">Semua status</option>
                        {statuses.map((item) => (
                            <option key={item} value={item}>
                                {item}
                            </option>
                        ))}
                    </select>
                </label>

                <div className="mt-5 flex items-center justify-between text-sm text-[#52696a]">
                    <span>{undangans.total} undangan</span>
                    <span>
                        Halaman {undangans.current_page} dari {undangans.last_page}
                    </span>
                </div>

                {undangans.data.length > 0 ? (
                    <div className="mt-3 grid gap-4">
                        {undangans.data.map((invitation) => (
                            <IncomingInvitationCard key={invitation.id} invitation={invitation} />
                        ))}
                    </div>
                ) : (
                    <section className="mt-3 rounded-2xl border border-dashed border-[#b8cfcc] bg-white px-6 py-12 text-center">
                        <h2 className="text-lg font-bold text-[#183b3c]">Belum ada undangan</h2>
                        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#52696a]">
                            Undangan dari Klien akan tampil di sini. Perubahan status akan terlihat saat halaman dibuka.
                        </p>
                    </section>
                )}

                {(undangans.prev_page_url || undangans.next_page_url) && (
                    <nav aria-label="Halaman undangan" className="mt-6 flex justify-between">
                        <Button
                            type="button"
                            variant="outline"
                            disabled={!undangans.prev_page_url}
                            onClick={() => undangans.prev_page_url && router.visit(undangans.prev_page_url, { preserveScroll: true })}
                        >
                            Sebelumnya
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            disabled={!undangans.next_page_url}
                            onClick={() => undangans.next_page_url && router.visit(undangans.next_page_url, { preserveScroll: true })}
                        >
                            Berikutnya
                        </Button>
                    </nav>
                )}
            </main>

            <ModuleFooter section="Undangan Lowongan" />
        </div>
    );
}
