import { ModuleFooter, ModuleHeader } from '@/components/lamaran/module-chrome';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { Pencil, Send, Trash2 } from 'lucide-react';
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
        anggaran_min: string;
        anggaran_maks: string;
        tenggat: string;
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

interface LowonganOption {
    id: number;
    judul: string;
}

interface Props {
    undangans: Pagination;
    lowongans: LowonganOption[];
    status: InvitationStatus | '';
    lowonganId: number | string | '';
}

const statuses: InvitationStatus[] = ['Menunggu', 'Diterima', 'Ditolak', 'Dibatalkan'];

const statusClass: Record<InvitationStatus, string> = {
    Menunggu: 'bg-amber-100 text-amber-900',
    Diterima: 'bg-emerald-100 text-emerald-900',
    Ditolak: 'bg-rose-100 text-rose-900',
    Dibatalkan: 'bg-slate-100 text-slate-700',
};

function formatDate(value: string): string {
    return new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeZone: 'Asia/Jakarta' }).format(new Date(value));
}

function SentInvitationCard({ invitation }: { invitation: Invitation }) {
    const [editing, setEditing] = useState(false);
    const [confirmCancel, setConfirmCancel] = useState(false);
    const [cancelling, setCancelling] = useState(false);
    const form = useForm({ pesan: invitation.pesan });

    const saveMessage = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.put(route('lamaran.undangan.update', invitation.id), {
            preserveScroll: true,
            onSuccess: () => setEditing(false),
        });
    };

    const cancelInvitation = () => {
        router.delete(route('lamaran.undangan.destroy', invitation.id), {
            preserveScroll: true,
            onStart: () => setCancelling(true),
            onFinish: () => setCancelling(false),
            onSuccess: () => setConfirmCancel(false),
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
                        Freelancer:{' '}
                        {invitation.freelancer ? (
                            <Link
                                href={`/profil/freelancer/${invitation.freelancer.user_id}`}
                                className="font-semibold text-[#0b7777] underline-offset-4 hover:underline"
                            >
                                {invitation.freelancer.nama ?? 'Profil Freelancer'}
                            </Link>
                        ) : (
                            'Profil tidak tersedia'
                        )}
                    </p>
                    <p className="mt-1 text-xs text-[#52696a]">Dikirim {formatDate(invitation.created_at)}</p>
                </div>
                {invitation.lowongan && (
                    <div className="shrink-0 rounded-xl bg-[#f2f8f7] px-3 py-2 text-xs text-[#355556]">
                        <p>{invitation.lowongan.mode}</p>
                        <p className="mt-1">Status lowongan: {invitation.lowongan.status}</p>
                    </div>
                )}
            </div>

            {editing ? (
                <form onSubmit={saveMessage} className="mt-5">
                    <label htmlFor={`pesan-${invitation.id}`} className="text-sm font-semibold text-[#183b3c]">
                        Ubah pesan undangan
                    </label>
                    <textarea
                        id={`pesan-${invitation.id}`}
                        value={form.data.pesan}
                        onChange={(event) => form.setData('pesan', event.target.value)}
                        maxLength={1000}
                        rows={4}
                        className="mt-2 w-full rounded-lg border border-[#bfd3d1] px-3 py-2 text-sm leading-6 outline-none focus:border-[#0b7777] focus:ring-2 focus:ring-[#0b7777]/20"
                        required
                    />
                    {form.errors.pesan && <p className="mt-1 text-sm text-rose-700">{form.errors.pesan}</p>}
                    <div className="mt-3 flex flex-wrap justify-end gap-2">
                        <Button type="button" variant="outline" onClick={() => setEditing(false)}>
                            Batal
                        </Button>
                        <Button type="submit" disabled={form.processing} className="bg-[#06494a] text-white hover:bg-[#0b5b5c]">
                            Simpan pesan
                        </Button>
                    </div>
                </form>
            ) : (
                <p className="mt-5 rounded-xl bg-[#f5f9f9] p-4 text-sm leading-6 whitespace-pre-line text-[#355556]">{invitation.pesan}</p>
            )}

            {invitation.status === 'Ditolak' && invitation.alasan_tolak && (
                <p className="mt-3 text-sm text-[#52696a]">Alasan penolakan: {invitation.alasan_tolak}</p>
            )}

            {invitation.status === 'Menunggu' && (
                <div className="mt-4 flex flex-wrap justify-end gap-2">
                    {!editing && (
                        <Button type="button" variant="outline" onClick={() => setEditing(true)} className="border-[#bfd3d1] text-[#183b3c]">
                            <Pencil aria-hidden="true" className="size-4" />
                            Ubah pesan
                        </Button>
                    )}
                    <Button type="button" variant="outline" onClick={() => setConfirmCancel(true)} className="border-rose-200 text-rose-800">
                        <Trash2 aria-hidden="true" className="size-4" />
                        Batalkan undangan
                    </Button>
                </div>
            )}

            <Dialog open={confirmCancel} onOpenChange={setConfirmCancel}>
                <DialogContent className="border-[#d9e7e5] bg-white text-[#102b2c]">
                    <DialogHeader>
                        <DialogTitle>Batalkan undangan ini?</DialogTitle>
                        <DialogDescription className="text-[#52696a]">
                            Undangan hanya dapat dibatalkan sebelum Freelancer merespons.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-2">
                        <Button type="button" variant="outline" onClick={() => setConfirmCancel(false)}>
                            Kembali
                        </Button>
                        <Button type="button" disabled={cancelling} onClick={cancelInvitation} className="bg-rose-700 text-white hover:bg-rose-800">
                            {cancelling ? 'Membatalkan...' : 'Batalkan undangan'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </article>
    );
}

export default function Terkirim({ undangans, lowongans, status, lowonganId }: Props) {
    const applyFilters = (nextStatus: string, nextLowonganId: string) => {
        router.get(
            route('lamaran.undangan.terkirim'),
            {
                ...(nextStatus ? { status: nextStatus } : {}),
                ...(nextLowonganId ? { lowongan_id: nextLowonganId } : {}),
            },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    };

    return (
        <div className="flex min-h-screen flex-col bg-[#f5f9f9] font-sans text-[#102b2c] antialiased">
            <Head title="Undangan Terkirim - JobMate" />
            <ModuleHeader audience="client" activePage="undangan" />

            <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
                <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div>
                        <p className="text-sm font-semibold text-[#0b7777]">Modul 4 · Rekrutmen</p>
                        <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#102b2c] sm:text-3xl">Undangan terkirim</h1>
                        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#52696a]">
                            Pantau respons Freelancer. Undangan yang diterima tetap memerlukan lamaran resmi.
                        </p>
                    </div>
                    <Link
                        href={route('lamaran.pelamar.lowongan')}
                        className="inline-flex min-h-10 items-center justify-center rounded-lg border border-[#bfd3d1] bg-white px-4 py-2 text-sm font-semibold text-[#183b3c] hover:bg-[#f2f8f7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b7777]"
                    >
                        Lihat pelamar
                    </Link>
                </header>

                <section
                    aria-label="Filter undangan terkirim"
                    className="mt-7 grid gap-3 rounded-2xl border border-[#d9e7e5] bg-white p-4 sm:grid-cols-2"
                >
                    <label className="text-sm font-semibold text-[#355556]">
                        Status
                        <select
                            value={status}
                            onChange={(event) => applyFilters(event.target.value, String(lowonganId || ''))}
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
                    <label className="text-sm font-semibold text-[#355556]">
                        Lowongan
                        <select
                            value={lowonganId}
                            onChange={(event) => applyFilters(status, event.target.value)}
                            className="mt-2 min-h-11 w-full rounded-lg border border-[#bfd3d1] bg-white px-3 font-normal text-[#183b3c] outline-none focus:border-[#0b7777] focus:ring-2 focus:ring-[#0b7777]/20"
                        >
                            <option value="">Semua lowongan</option>
                            {lowongans.map((lowongan) => (
                                <option key={lowongan.id} value={lowongan.id}>
                                    {lowongan.judul}
                                </option>
                            ))}
                        </select>
                    </label>
                </section>

                <div className="mt-5 flex items-center justify-between text-sm text-[#52696a]">
                    <span>{undangans.total} undangan</span>
                    <span>
                        Halaman {undangans.current_page} dari {undangans.last_page}
                    </span>
                </div>

                {undangans.data.length > 0 ? (
                    <div className="mt-3 grid gap-4">
                        {undangans.data.map((invitation) => (
                            <SentInvitationCard key={invitation.id} invitation={invitation} />
                        ))}
                    </div>
                ) : (
                    <section className="mt-3 rounded-2xl border border-dashed border-[#b8cfcc] bg-white px-6 py-12 text-center">
                        <Send aria-hidden="true" className="mx-auto size-8 text-[#0b7777]" />
                        <h2 className="mt-3 text-lg font-bold text-[#183b3c]">Belum ada undangan</h2>
                        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#52696a]">
                            Buka profil publik Freelancer terverifikasi untuk mengundangnya ke lowongan aktif Anda.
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
