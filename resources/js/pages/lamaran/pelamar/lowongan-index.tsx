import JobMateProyekShell from '@/components/proyek/jobmate-proyek-shell';
import { Head, Link } from '@inertiajs/react';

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

const statusStyles: Record<string, string> = {
    aktif: 'bg-[#E4F4FC] text-[#09496D] border-[#AED6EB]',
    draf: 'bg-[#F6F6F9] text-[#5A6270] border-[#E5E7EB]',
    ditutup: 'bg-amber-50 text-amber-800 border-amber-200',
    dibatalkan: 'bg-rose-50 text-rose-700 border-rose-200',
};

export default function LowonganPelamarIndex({ lowongans }: Props) {
    const totalPelamar = lowongans.reduce((sum, item) => sum + (item.jumlah_pelamar ?? 0), 0);

    return (
        <JobMateProyekShell activeNav="lamaran" themeVariant="glass">
            <Head title="Pelamar & Lowongan Saya - JobMate" />

            <div className="jm-recruit jm-jobs">
                <div className="flex flex-col gap-7">
                    {/* Header + Primary CTA */}
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight text-[#142F40] sm:text-[28px]">Pelamar</h1>
                            <p className="mt-1 text-sm text-[#5A6270]">Pilih lowongan untuk meninjau profil, portofolio, dan lamaran kandidat.</p>
                        </div>

                        <div className="flex flex-wrap items-center gap-3 self-start sm:self-auto">
                            <span className="inline-flex items-center gap-2 rounded-full border border-[#E5E7EB] bg-[#F9F9FB] px-4 py-2 text-xs font-medium text-[#5A6270]">
                                <span className="material-symbols-outlined text-[16px] text-[#105B80]" aria-hidden="true">
                                    groups
                                </span>
                                <span className="font-bold text-[#142F40] tabular-nums">{totalPelamar}</span>
                                <span>total pelamar</span>
                            </span>

                            <Link
                                href={route('lowongan.create')}
                                className="inline-flex items-center gap-1.5 rounded-full bg-[#105B80] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#09496D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#105B80]"
                            >
                                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                                    add
                                </span>
                                <span>Buat Lowongan</span>
                            </Link>
                        </div>
                    </div>

                    {/* List of Klien's Lowongan */}
                    {lowongans.length > 0 ? (
                        <section className="grid grid-cols-1 gap-4 md:grid-cols-2 2xl:grid-cols-3">
                            {lowongans.map((lowongan) => {
                                const normalizedStatus = lowongan.status.toLowerCase();
                                return (
                                    <article
                                        key={lowongan.id}
                                        className="flex flex-col justify-between rounded-2xl border border-[#E5E7EB] bg-white p-6 transition-colors hover:border-[#78BBDA]"
                                    >
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="min-w-0">
                                                <p className="text-xs font-medium text-[#5A6270] tabular-nums">Lowongan #{lowongan.id}</p>
                                                <h2 className="mt-1 line-clamp-2 text-base font-bold text-[#142F40]">{lowongan.judul}</h2>
                                            </div>
                                            <span
                                                className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                                                    statusStyles[normalizedStatus] ?? statusStyles.draf
                                                }`}
                                            >
                                                {statusLabels[normalizedStatus] ?? lowongan.status}
                                            </span>
                                        </div>

                                        <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#F3F4F6] pt-4">
                                            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5A6270]">
                                                <span className="material-symbols-outlined text-[18px] text-[#105B80]" aria-hidden="true">
                                                    group
                                                </span>
                                                <span className="font-semibold text-[#142F40] tabular-nums">{lowongan.jumlah_pelamar}</span>
                                                <span>pelamar masuk</span>
                                            </span>

                                            <Link
                                                href={route('lamaran.pelamar.index', { lowonganId: lowongan.id })}
                                                className="inline-flex items-center gap-1.5 rounded-full border border-[#105B80] px-4 py-2 text-xs font-semibold text-[#09496D] transition-colors hover:bg-[#E4F4FC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#105B80]"
                                            >
                                                <span>Lihat pelamar</span>
                                                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                                                    arrow_forward
                                                </span>
                                            </Link>
                                        </div>
                                    </article>
                                );
                            })}
                        </section>
                    ) : (
                        <section className="flex flex-col items-center rounded-2xl border border-dashed border-[#D1D5DB] bg-[#F9F9FB]/70 px-6 py-16 text-center">
                            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E4F4FC] text-[#105B80]" aria-hidden="true">
                                <span className="material-symbols-outlined text-[28px]">work_outline</span>
                            </span>
                            <h2 className="mt-4 text-base font-bold text-[#142F40]">Belum ada lowongan dibuat</h2>
                            <p className="mt-1 max-w-md text-sm text-[#5A6270]">
                                Publikasikan lowongan pertama Anda agar talenta mahasiswa dan lulusan baru terverifikasi dapat mulai melamar.
                            </p>
                            <Link
                                href={route('lowongan.create')}
                                className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-[#105B80] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#09496D]"
                            >
                                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                                    add
                                </span>
                                <span>Buat Lowongan Pertama</span>
                            </Link>
                        </section>
                    )}
                </div>
            </div>
        </JobMateProyekShell>
    );
}
