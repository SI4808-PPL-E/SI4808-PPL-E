import { ModuleFooter, ModuleHeader } from '@/components/lamaran/module-chrome';
import { Head, Link } from '@inertiajs/react';
import { BriefcaseBusiness, ChevronRight, UsersRound } from 'lucide-react';

interface LowonganPelamar {
    id: number;
    judul: string;
    status: string;
    jumlah_pelamar: number;
}

interface Props {
    lowongans: LowonganPelamar[];
}

const statusLabels: Record<string, string> = {
    aktif: 'Aktif',
    draf: 'Draf',
    ditutup: 'Ditutup',
    dibatalkan: 'Dibatalkan',
};

export default function LowonganPelamarIndex({ lowongans }: Props) {
    return (
        <div className="flex min-h-screen flex-col bg-[#f5f9f9] text-[#183638]">
            <Head title="Pelamar - Lowongan Saya" />
            <ModuleHeader audience="client" activePage="pelamar" />

            <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
                <div className="mb-4 flex items-center gap-2 text-[11px] text-[#52696a]">
                    <Link href="/dashboard" className="hover:text-[#06494a]">
                        Dashboard
                    </Link>
                    <ChevronRight className="size-3" />
                    <span className="font-medium text-[#183638]">Pelamar</span>
                </div>

                <section className="mb-5 rounded-2xl bg-white px-5 py-5 shadow-sm sm:px-6">
                    <p className="text-[10px] font-bold tracking-[0.16em] text-[#08736d] uppercase">Seleksi Pelamar</p>
                    <h1 className="mt-1 text-xl font-bold tracking-tight sm:text-2xl">Pilih lowongan</h1>
                    <p className="mt-1 text-xs leading-5 text-[#52696a] sm:text-sm">
                        Buka lowongan milik Anda untuk melihat dan meninjau pelamar yang masuk.
                    </p>
                </section>

                {lowongans.length > 0 ? (
                    <section className="grid gap-3 md:grid-cols-2">
                        {lowongans.map((lowongan) => (
                            <article key={lowongan.id} className="rounded-2xl bg-white p-5 shadow-sm">
                                <div className="flex items-start justify-between gap-3">
                                    <div className="min-w-0">
                                        <p className="text-[10px] font-semibold text-[#52696a]">Lowongan #{lowongan.id}</p>
                                        <h2 className="mt-1 line-clamp-2 text-sm font-bold text-[#183638]">{lowongan.judul}</h2>
                                    </div>
                                    <span className="shrink-0 rounded-full bg-[#f0f5f4] px-2.5 py-1 text-[10px] font-semibold text-[#52696a]">
                                        {statusLabels[lowongan.status] ?? lowongan.status}
                                    </span>
                                </div>
                                <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#edf2f1] pt-4">
                                    <span className="inline-flex items-center gap-1.5 text-xs text-[#52696a]">
                                        <UsersRound className="size-4 text-[#08736d]" />
                                        {lowongan.jumlah_pelamar} pelamar
                                    </span>
                                    <Link
                                        href={route('lamaran.pelamar.index', { lowonganId: lowongan.id })}
                                        className="inline-flex items-center gap-1 rounded-full bg-[#06494a] px-4 py-2 text-[11px] font-semibold text-white transition hover:bg-[#0b5b5c]"
                                    >
                                        Lihat pelamar
                                        <ChevronRight className="size-3.5" />
                                    </Link>
                                </div>
                            </article>
                        ))}
                    </section>
                ) : (
                    <section className="rounded-2xl bg-white px-5 py-12 text-center shadow-sm">
                        <BriefcaseBusiness className="mx-auto size-8 text-[#8ca3a2]" />
                        <h2 className="mt-3 text-sm font-bold text-[#183638]">Belum ada lowongan</h2>
                        <p className="mx-auto mt-1 max-w-md text-xs leading-5 text-[#52696a]">
                            Lowongan yang Anda buat akan muncul di sini untuk memeriksa pelamar.
                        </p>
                        <Link
                            href={route('lowongan.create')}
                            className="mt-4 inline-flex rounded-full bg-[#06494a] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#0b5b5c]"
                        >
                            Buat lowongan
                        </Link>
                    </section>
                )}
            </main>
            <ModuleFooter section="Seleksi Pelamar" />
        </div>
    );
}
