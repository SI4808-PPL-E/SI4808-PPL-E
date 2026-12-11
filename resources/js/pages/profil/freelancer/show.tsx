import JobMateProyekShell from '@/components/proyek/jobmate-proyek-shell';
import { Head, Link, usePage } from '@inertiajs/react';

interface PublicFreelancer {
    id: number;
    name: string;
    email: string;
    bio: string | null;
    has_photo: boolean;
    photo_url: string | null;
    status_verifikasi: string;
    total_bulan_pengalaman: number;
    tingkat_pengalaman: string | null;
}

interface RiwayatPendidikanItem {
    id: number;
    institusi: string;
    jurusan: string;
    tahun_lulus: number;
    jenis: string;
}

interface PengalamanKerjaItem {
    id: number;
    posisi: string;
    instansi: string;
    tanggal_mulai: string;
    tanggal_selesai: string | null;
}

interface PortofolioItem {
    id: number;
    judul: string;
    deskripsi: string | null;
    file_path: string | null;
    tautan: string | null;
}

interface KeahlianItem {
    id: number;
    nama: string;
}

interface Props {
    freelancer: PublicFreelancer;
    pendidikan: RiwayatPendidikanItem[];
    pengalaman: PengalamanKerjaItem[];
    portofolio: PortofolioItem[];
    keahlian: KeahlianItem[];
}

function formatBulanPengalaman(totalBulan: number): string {
    if (totalBulan <= 0) return 'Baru memulai';
    const tahun = Math.floor(totalBulan / 12);
    const bulan = totalBulan % 12;
    if (tahun > 0 && bulan > 0) return `${tahun} thn ${bulan} bln`;
    if (tahun > 0) return `${tahun} tahun`;
    return `${bulan} bulan`;
}

function formatPeriode(mulai: string, selesai: string | null): string {
    const fmt = (val: string) => {
        const d = new Date(val);
        if (Number.isNaN(d.getTime())) return val;
        return new Intl.DateTimeFormat('id-ID', { month: 'short', year: 'numeric' }).format(d);
    };
    return `${fmt(mulai)} - ${selesai ? fmt(selesai) : 'Sekarang'}`;
}

export default function ShowFreelancerProfile({ freelancer, pendidikan = [], pengalaman = [], portofolio = [], keahlian = [] }: Props) {
    const { auth } = usePage().props as { auth?: { user?: { id: number; role: string } } };
    const isOwner = auth?.user?.id === freelancer.id;

    const isTerverifikasi =
        freelancer.status_verifikasi.toLowerCase().includes('terverifikasi') && !freelancer.status_verifikasi.toLowerCase().includes('belum');
    const isMenunggu =
        freelancer.status_verifikasi.toLowerCase().includes('menunggu') || freelancer.status_verifikasi.toLowerCase().includes('proses');

    const tingkatLabel =
        freelancer.tingkat_pengalaman ??
        (freelancer.total_bulan_pengalaman < 12 ? 'Pemula' : freelancer.total_bulan_pengalaman < 36 ? 'Menengah' : 'Lanjutan');

    const userInitial = freelancer.name.trim().charAt(0).toUpperCase() || 'F';

    return (
        <JobMateProyekShell activeNav="dashboard">
            <Head title={`Profil Publik ${freelancer.name} - JobMate`} />

            <div className="mx-auto w-full max-w-[1280px] flex-1 px-5 pt-24 pb-16 sm:px-8 lg:pr-12 lg:pl-16">
                {/* Top Contextual Bar */}
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <Link
                        href={isOwner ? '/profil/freelancer/edit' : '/dashboard'}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5A6270] hover:text-[#0F1115]"
                    >
                        <span className="material-symbols-outlined text-[16px]">arrow_back</span>
                        <span>{isOwner ? 'Kembali ke Sunting Profil' : 'Kembali ke Beranda'}</span>
                    </Link>

                    {isOwner && (
                        <div className="inline-flex items-center gap-2 text-xs">
                            <span className="rounded-full bg-[#F5F3FF] px-3 py-1 font-semibold text-[#6D28D9]">Pratinjau Profil Publik</span>
                            <Link
                                href="/profil/freelancer/edit"
                                className="rounded-full bg-[#7C3AED] px-4 py-1.5 font-semibold text-white transition-colors hover:bg-[#6D28D9]"
                            >
                                Sunting Profil
                            </Link>
                        </div>
                    )}
                </div>

                {/* Unified 2-Column Upwork-Style Public Profile Card */}
                <div className="overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white">
                    <header className="flex flex-col justify-between gap-5 border-b border-[#E5E7EB] p-6 sm:flex-row sm:items-center sm:p-8">
                        <div className="flex items-center gap-5">
                            {freelancer.has_photo && freelancer.photo_url ? (
                                <img
                                    src={freelancer.photo_url}
                                    alt={`Foto profil ${freelancer.name}`}
                                    width={80}
                                    height={80}
                                    className="h-20 w-20 shrink-0 rounded-full border border-[#E5E7EB] object-cover"
                                />
                            ) : (
                                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-[#7C3AED] text-2xl font-bold text-white">
                                    {userInitial}
                                </div>
                            )}

                            <div className="flex min-w-0 flex-col gap-1">
                                <div className="flex flex-wrap items-center gap-2.5">
                                    <h1 className="text-2xl font-bold tracking-tight text-[#0F1115] sm:text-[26px]">{freelancer.name}</h1>
                                    <span
                                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                            isTerverifikasi
                                                ? 'bg-emerald-100 text-emerald-800'
                                                : isMenunggu
                                                  ? 'bg-amber-100 text-amber-800'
                                                  : 'bg-[#F3F4F6] text-[#5A6270]'
                                        }`}
                                    >
                                        <span className="material-symbols-outlined text-[14px]">{isTerverifikasi ? 'verified' : 'pending'}</span>
                                        {freelancer.status_verifikasi}
                                    </span>
                                </div>

                                <p className="text-xs text-[#5A6270] sm:text-sm">
                                    Freelancer · Tingkat {tingkatLabel} · {freelancer.email}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3 self-start sm:self-auto">
                            <div className="rounded-xl bg-[#F9F9FB] px-4 py-2.5 text-center">
                                <p className="text-[11px] text-[#5A6270]">Tingkat</p>
                                <p className="text-sm font-bold text-[#0F1115]">{tingkatLabel}</p>
                            </div>
                            <div className="rounded-xl bg-[#F9F9FB] px-4 py-2.5 text-center">
                                <p className="text-[11px] text-[#5A6270]">Pengalaman</p>
                                <p className="text-sm font-bold text-[#0F1115]">{formatBulanPengalaman(freelancer.total_bulan_pengalaman)}</p>
                            </div>
                        </div>
                    </header>

                    <div className="grid grid-cols-1 lg:grid-cols-12">
                        {/* Left Rail: Verifikasi & Pendidikan */}
                        <aside className="flex flex-col gap-6 border-b border-[#E5E7EB] p-6 sm:p-7 lg:col-span-4 lg:border-r lg:border-b-0">
                            <section className="flex flex-col gap-2">
                                <h2 className="text-sm font-bold text-[#0F1115]">Status Verifikasi</h2>
                                <p className="text-xs text-[#5A6270]">
                                    {isTerverifikasi
                                        ? 'Identitas dan dokumen talenta ini telah diverifikasi oleh Admin JobMate.'
                                        : `Status saat ini: ${freelancer.status_verifikasi}.`}
                                </p>
                            </section>

                            <div className="h-px bg-[#E5E7EB]" />

                            <section className="flex flex-col gap-3">
                                <h2 className="text-sm font-bold text-[#0F1115]">
                                    Pendidikan <span className="font-normal text-[#5A6270]">({pendidikan.length})</span>
                                </h2>

                                {pendidikan.length === 0 ? (
                                    <p className="text-xs text-[#5A6270]">Belum ada riwayat pendidikan yang dicantumkan.</p>
                                ) : (
                                    <div className="flex flex-col gap-3.5">
                                        {pendidikan.map((edu) => (
                                            <div key={edu.id} className="flex flex-col gap-0.5">
                                                <p className="text-sm font-semibold text-[#0F1115]">{edu.institusi}</p>
                                                <p className="text-xs text-[#374151]">
                                                    {edu.jenis} · {edu.jurusan}
                                                </p>
                                                <p className="text-xs text-[#5A6270]">Lulus {edu.tahun_lulus}</p>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </section>
                        </aside>

                        {/* Right Main Column: Bio, Portofolio, Pengalaman */}
                        <div className="divide-y divide-[#E5E7EB] lg:col-span-8">
                            <section className="flex flex-col gap-3 p-6 sm:p-8">
                                <h2 className="text-lg font-bold text-[#0F1115]">Tentang Talenta</h2>
                                <p className="text-sm leading-relaxed whitespace-pre-line text-[#1F2937]">
                                    {freelancer.bio?.trim() || 'Talenta ini belum menambahkan deskripsi profil.'}
                                </p>
                            </section>

                            <section className="flex flex-col gap-3 p-6 sm:p-8">
                                <h2 className="text-lg font-bold text-[#0F1115]">Keahlian</h2>
                                {keahlian.length === 0 ? (
                                    <p className="text-sm text-[#5A6270]">Belum ada keahlian yang dicantumkan.</p>
                                ) : (
                                    <ul className="flex flex-wrap gap-2" aria-label="Keahlian Freelancer">
                                        {keahlian.map((item) => (
                                            <li
                                                key={item.id}
                                                className="rounded-lg border border-[#E5E7EB] bg-[#F9F9FB] px-3 py-1.5 text-sm font-medium text-[#374151]"
                                            >
                                                {item.nama}
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </section>

                            <section className="flex flex-col gap-4 p-6 sm:p-8">
                                <h2 className="text-lg font-bold text-[#0F1115]">
                                    Portofolio <span className="text-sm font-normal text-[#5A6270]">({portofolio.length})</span>
                                </h2>

                                {portofolio.length === 0 ? (
                                    <p className="text-sm text-[#5A6270]">Belum ada karya portofolio yang ditampilkan.</p>
                                ) : (
                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                        {portofolio.map((item) => (
                                            <article
                                                key={item.id}
                                                className="flex flex-col justify-between gap-3 rounded-xl border border-[#E5E7EB] bg-[#F9F9FB] p-4"
                                            >
                                                <div>
                                                    <h3 className="text-sm font-bold text-[#0F1115]">{item.judul}</h3>
                                                    {item.deskripsi && (
                                                        <p className="mt-1 line-clamp-3 text-xs leading-relaxed text-[#5A6270]">{item.deskripsi}</p>
                                                    )}
                                                </div>
                                                <div className="flex items-center gap-3 text-xs font-semibold">
                                                    {item.tautan && (
                                                        <a
                                                            href={item.tautan}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="inline-flex items-center gap-1 text-[#6D28D9] underline-offset-4 hover:underline"
                                                        >
                                                            <span>Lihat Tautan</span>
                                                            <span className="material-symbols-outlined text-[14px]">open_in_new</span>
                                                        </a>
                                                    )}
                                                    {item.file_path && (
                                                        <a
                                                            href={`/portofolio/${item.id}/berkas`}
                                                            className="text-[#0F1115] underline-offset-4 hover:text-[#6D28D9] hover:underline"
                                                        >
                                                            Unduh Berkas
                                                        </a>
                                                    )}
                                                </div>
                                            </article>
                                        ))}
                                    </div>
                                )}
                            </section>

                            <section className="flex flex-col gap-4 p-6 sm:p-8">
                                <h2 className="text-lg font-bold text-[#0F1115]">
                                    Pengalaman Kerja <span className="text-sm font-normal text-[#5A6270]">({pengalaman.length})</span>
                                </h2>

                                {pengalaman.length === 0 ? (
                                    <p className="text-sm text-[#5A6270]">Belum ada riwayat pengalaman kerja yang dicantumkan.</p>
                                ) : (
                                    <div className="divide-y divide-[#E5E7EB]">
                                        {pengalaman.map((exp) => (
                                            <div key={exp.id} className="flex flex-col gap-0.5 py-3.5 first:pt-0 last:pb-0">
                                                <h3 className="text-sm font-bold text-[#0F1115]">{exp.posisi}</h3>
                                                <p className="text-xs font-medium text-[#374151]">{exp.instansi}</p>
                                                <p className="text-xs text-[#5A6270]">{formatPeriode(exp.tanggal_mulai, exp.tanggal_selesai)}</p>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </section>
                        </div>
                    </div>
                </div>
            </div>
        </JobMateProyekShell>
    );
}
