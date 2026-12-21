import { ModuleFooter, ModuleHeader } from '@/components/lamaran/module-chrome';
import { Button } from '@/components/ui/button';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, BriefcaseBusiness, Send, UserRound } from 'lucide-react';
import type { FormEvent } from 'react';

interface Freelancer {
    id: number;
    user_id: number;
    name: string;
}

interface LowonganOption {
    id: number;
    judul: string;
}

interface Props {
    freelancer: Freelancer;
    lowongans: LowonganOption[];
}

export default function BuatUndangan({ freelancer, lowongans }: Props) {
    const form = useForm({
        lowongan_id: '' as number | '',
        freelancer_profile_id: freelancer.id,
        pesan: '',
    });

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.post(route('lamaran.undangan.store'));
    };

    return (
        <div className="flex min-h-screen flex-col bg-[#f5f9f9] font-sans text-[#102b2c] antialiased">
            <Head title={`Undang ${freelancer.name} - JobMate`} />
            <ModuleHeader audience="client" activePage="undangan" />

            <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
                <Link
                    href={`/profil/freelancer/${freelancer.user_id}`}
                    className="inline-flex min-h-10 items-center gap-2 rounded-lg text-sm font-medium text-[#52696a] hover:text-[#06494a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b7777]"
                >
                    <ArrowLeft aria-hidden="true" className="size-4" />
                    Kembali ke profil
                </Link>

                <header className="mt-6">
                    <p className="text-sm font-semibold text-[#0b7777]">Undangan Freelancer</p>
                    <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#102b2c] sm:text-3xl">Undang {freelancer.name} ke lowongan</h1>
                    <p className="mt-2 max-w-2xl text-sm leading-6 text-[#52696a]">
                        Undangan mengajak Freelancer mengirim proposal. Undangan bukan tawaran kerja atau kontrak; lamaran tetap dikirim melalui alur
                        resmi JobMate.
                    </p>
                </header>

                {lowongans.length === 0 ? (
                    <section className="mt-7 rounded-2xl border border-[#d9e7e5] bg-white p-6 sm:p-8">
                        <div className="flex size-11 items-center justify-center rounded-xl bg-[#e7f4f2] text-[#0b7777]">
                            <BriefcaseBusiness aria-hidden="true" className="size-5" />
                        </div>
                        <h2 className="mt-4 text-lg font-bold text-[#102b2c]">Belum ada lowongan aktif</h2>
                        <p className="mt-2 text-sm leading-6 text-[#52696a]">
                            Terbitkan lowongan terlebih dahulu. Undangan hanya dapat dikirim untuk lowongan aktif milik Anda.
                        </p>
                        <Button asChild className="mt-5 bg-[#06494a] text-white hover:bg-[#0b5b5c]">
                            <Link href={route('lowongan.index')}>Lihat lowongan</Link>
                        </Button>
                    </section>
                ) : (
                    <form onSubmit={submit} className="mt-7 rounded-2xl border border-[#d9e7e5] bg-white p-5 shadow-sm sm:p-8">
                        <div className="flex items-center gap-3 border-b border-[#e5efed] pb-5">
                            <div className="flex size-10 items-center justify-center rounded-full bg-[#e7f4f2] text-[#0b7777]">
                                <UserRound aria-hidden="true" className="size-5" />
                            </div>
                            <div>
                                <p className="text-xs text-[#52696a]">Freelancer terverifikasi</p>
                                <p className="text-sm font-semibold text-[#102b2c]">{freelancer.name}</p>
                            </div>
                        </div>

                        <input type="hidden" name="freelancer_profile_id" value={form.data.freelancer_profile_id} />
                        {form.errors.freelancer_profile_id && (
                            <p role="alert" className="mt-4 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
                                {form.errors.freelancer_profile_id}
                            </p>
                        )}

                        <div className="mt-6">
                            <label htmlFor="lowongan_id" className="text-sm font-semibold text-[#183b3c]">
                                Lowongan aktif
                            </label>
                            <select
                                id="lowongan_id"
                                value={form.data.lowongan_id}
                                onChange={(event) => form.setData('lowongan_id', event.target.value ? Number(event.target.value) : '')}
                                aria-invalid={Boolean(form.errors.lowongan_id)}
                                aria-describedby={form.errors.lowongan_id ? 'lowongan-error' : undefined}
                                className="mt-2 min-h-11 w-full rounded-lg border border-[#bfd3d1] bg-white px-3 text-sm text-[#183b3c] outline-none focus:border-[#0b7777] focus:ring-2 focus:ring-[#0b7777]/20"
                                required
                            >
                                <option value="">Pilih lowongan</option>
                                {lowongans.map((lowongan) => (
                                    <option key={lowongan.id} value={lowongan.id}>
                                        {lowongan.judul}
                                    </option>
                                ))}
                            </select>
                            {form.errors.lowongan_id && (
                                <p id="lowongan-error" className="mt-1 text-sm text-rose-700">
                                    {form.errors.lowongan_id}
                                </p>
                            )}
                        </div>

                        <div className="mt-5">
                            <div className="flex items-center justify-between gap-3">
                                <label htmlFor="pesan" className="text-sm font-semibold text-[#183b3c]">
                                    Pesan undangan
                                </label>
                                <span className="text-xs text-[#52696a]">{form.data.pesan.length}/1000</span>
                            </div>
                            <textarea
                                id="pesan"
                                value={form.data.pesan}
                                onChange={(event) => form.setData('pesan', event.target.value)}
                                maxLength={1000}
                                rows={5}
                                aria-invalid={Boolean(form.errors.pesan)}
                                aria-describedby={form.errors.pesan ? 'pesan-error' : 'pesan-help'}
                                className="mt-2 w-full resize-y rounded-lg border border-[#bfd3d1] bg-white px-3 py-2.5 text-sm leading-6 text-[#183b3c] outline-none focus:border-[#0b7777] focus:ring-2 focus:ring-[#0b7777]/20"
                                placeholder="Jelaskan mengapa Anda mengundang Freelancer ini."
                                required
                            />
                            <p id={form.errors.pesan ? 'pesan-error' : 'pesan-help'} className="mt-1 text-sm text-[#52696a]">
                                {form.errors.pesan ?? 'Maksimal 1000 karakter.'}
                            </p>
                        </div>

                        <div className="mt-6 flex flex-col-reverse gap-3 border-t border-[#e5efed] pt-5 sm:flex-row sm:justify-end">
                            <Button asChild type="button" variant="outline" className="border-[#bfd3d1] text-[#183b3c]">
                                <Link href={route('lamaran.undangan.terkirim')}>Batal</Link>
                            </Button>
                            <Button type="submit" disabled={form.processing} className="bg-[#06494a] text-white hover:bg-[#0b5b5c]">
                                <Send aria-hidden="true" className="size-4" />
                                {form.processing ? 'Mengirim...' : 'Kirim undangan'}
                            </Button>
                        </div>
                    </form>
                )}
            </main>

            <ModuleFooter section="Undangan Lowongan" />
        </div>
    );
}
