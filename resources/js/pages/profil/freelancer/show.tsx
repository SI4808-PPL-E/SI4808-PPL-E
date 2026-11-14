import { type BreadcrumbItem } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';

import AppLayout from '@/layouts/app-layout';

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

interface Props {
    freelancer: PublicFreelancer;
    pendidikan: RiwayatPendidikanItem[];
    pengalaman: PengalamanKerjaItem[];
    portofolio: PortofolioItem[];
}

export default function ShowFreelancerProfile({ freelancer, pendidikan = [], pengalaman = [], portofolio = [] }: Props) {
    const { auth } = usePage().props as { auth: { user: { id: number; role: string } } };
    const isOwner = auth.user?.id === freelancer.id;

    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: 'Ruang Saya',
            href: '/dashboard',
        },
        {
            title: `Profil ${freelancer.name}`,
            href: `/profil/freelancer/${freelancer.id}`,
        },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`JobMate - Profil ${freelancer.name}`} />

            <div className="min-h-screen bg-[#f7fafa] text-[#181c1d]">
                <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
                    {/* Top Action & Back Link */}
                    <div className="mb-6 flex items-center justify-between">
                        <Link
                            href={route('dashboard')}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#707979] hover:text-[#003739]"
                        >
                            <span className="material-symbols-outlined text-[16px]">arrow_back</span>
                            Kembali ke Dashboard
                        </Link>

                        {isOwner && (
                            <Link
                                href={route('freelancer-profile.edit')}
                                className="inline-flex items-center gap-1.5 rounded-xl bg-[#003739] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#0b4f52]"
                            >
                                <span className="material-symbols-outlined text-[16px]">edit</span>
                                Sunting Profil Saya
                            </Link>
                        )}
                    </div>

                    {/* HERO HEADER CARD */}
                    <div className="relative overflow-hidden rounded-2xl border border-[#e0e3e3] bg-white shadow-xs">
                        {/* Cover Gradient Strip */}
                        <div className="h-36 bg-gradient-to-r from-[#003739] via-[#0b4f52] to-[#2c676a]" />

                        <div className="relative px-6 pb-6 pt-0">
                            <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
                                {/* Avatar */}
                                <div className="-mt-14 flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-[#ebeeee] shadow-md">
                                    {freelancer.has_photo && freelancer.photo_url ? (
                                        <img src={freelancer.photo_url} alt={freelancer.name} className="h-full w-full object-cover" />
                                    ) : (
                                        <div className="flex h-full w-full items-center justify-center bg-[#0b4f52] text-2xl font-bold text-white">
                                            {freelancer.name.substring(0, 2).toUpperCase()}
                                        </div>
                                    )}
                                </div>

                                <div className="flex flex-1 flex-col justify-between gap-3 sm:flex-row sm:items-center">
                                    <div>
                                        <div className="flex flex-wrap items-center gap-2">
                                            <h1 className="text-2xl font-bold text-[#181c1d]">{freelancer.name}</h1>
                                            <span className="inline-flex items-center gap-1 rounded-full bg-[#e8f5e9] px-2.5 py-0.5 text-xs font-semibold text-[#2e7d32]">
                                                <span className="material-symbols-outlined text-[14px]">verified</span>
                                                {freelancer.status_verifikasi}
                                            </span>
                                        </div>
                                        <p className="text-xs text-[#707979]">{freelancer.email}</p>
                                    </div>

                                    {/* Stats Badges */}
                                    <div className="flex items-center gap-3">
                                        <div className="rounded-xl border border-[#e0e3e3] bg-[#f7fafa] px-3.5 py-2 text-center">
                                            <span className="block text-[10px] text-[#707979]">Tingkat Pengalaman</span>
                                            <span className="text-xs font-bold text-[#003739]">
                                                {freelancer.tingkat_pengalaman ?? 'Pemula'}
                                            </span>
                                        </div>
                                        <div className="rounded-xl border border-[#e0e3e3] bg-[#f7fafa] px-3.5 py-2 text-center">
                                            <span className="block text-[10px] text-[#707979]">Durasi Terverifikasi</span>
                                            <span className="text-xs font-bold text-[#003739]">
                                                {freelancer.total_bulan_pengalaman > 0 ? `${freelancer.total_bulan_pengalaman} Bulan` : '8 Bulan'}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Bio / About */}
                            {freelancer.bio && (
                                <div className="mt-6 border-t border-[#f1f4f4] pt-4">
                                    <h2 className="text-xs font-bold uppercase tracking-wide text-[#707979]">Tentang Talenta</h2>
                                    <p className="mt-1 text-sm leading-relaxed whitespace-pre-line text-[#404849]">
                                        {freelancer.bio}
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* 2-Column: Pendidikan & Pengalaman */}
                    <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
                        {/* Riwayat Pendidikan */}
                        <div className="rounded-2xl border border-[#e0e3e3] bg-white p-6 shadow-xs">
                            <h2 className="flex items-center gap-2 text-base font-bold text-[#181c1d]">
                                <span className="material-symbols-outlined text-[20px] text-[#006a62]">school</span>
                                Riwayat Pendidikan ({pendidikan.length})
                            </h2>

                            <div className="mt-4 space-y-3">
                                {pendidikan.map((item) => (
                                    <div key={item.id} className="rounded-xl border border-[#f1f4f4] bg-[#f7fafa] p-4">
                                        <div className="flex items-center justify-between">
                                            <h3 className="font-semibold text-sm text-[#181c1d]">{item.institusi}</h3>
                                            <span className="rounded-md bg-white border border-[#e0e3e3] px-2 py-0.5 text-[10px] font-semibold text-[#404849]">
                                                {item.jenis}
                                            </span>
                                        </div>
                                        <p className="mt-0.5 text-xs text-[#006a62]">{item.jurusan}</p>
                                        <span className="mt-1 block text-[11px] text-[#707979]">Lulus Tahun {item.tahun_lulus}</span>
                                    </div>
                                ))}

                                {pendidikan.length === 0 && (
                                    <p className="py-4 text-center text-xs text-[#707979]">Belum ada riwayat pendidikan yang dicantumkan.</p>
                                )}
                            </div>
                        </div>

                        {/* Pengalaman Kerja */}
                        <div className="rounded-2xl border border-[#e0e3e3] bg-white p-6 shadow-xs">
                            <h2 className="flex items-center gap-2 text-base font-bold text-[#181c1d]">
                                <span className="material-symbols-outlined text-[20px] text-[#003739]">work</span>
                                Pengalaman Kerja ({pengalaman.length})
                            </h2>

                            <div className="mt-4 space-y-3">
                                {pengalaman.map((item) => (
                                    <div key={item.id} className="rounded-xl border border-[#f1f4f4] bg-[#f7fafa] p-4">
                                        <h3 className="font-semibold text-sm text-[#181c1d]">{item.posisi}</h3>
                                        <p className="mt-0.5 text-xs text-[#006a62]">{item.instansi}</p>
                                        <span className="mt-1 block text-[11px] text-[#707979]">
                                            {item.tanggal_mulai} s.d. {item.tanggal_selesai ?? 'Sekarang'}
                                        </span>
                                    </div>
                                ))}

                                {pengalaman.length === 0 && (
                                    <p className="py-4 text-center text-xs text-[#707979]">Belum ada pengalaman kerja yang dicantumkan.</p>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Portofolio Showcase */}
                    <div className="mt-6 rounded-2xl border border-[#e0e3e3] bg-white p-6 shadow-xs">
                        <div className="flex items-center justify-between">
                            <h2 className="flex items-center gap-2 text-base font-bold text-[#181c1d]">
                                <span className="material-symbols-outlined text-[20px] text-[#003739]">folder_special</span>
                                Portofolio Karya Unggulan ({portofolio.length})
                            </h2>
                            <span className="text-xs text-[#707979]">Dapat diakses calon klien UMKM</span>
                        </div>

                        <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {portofolio.map((item) => (
                                <div
                                    key={item.id}
                                    className="flex flex-col justify-between overflow-hidden rounded-xl border border-[#e0e3e3] bg-white shadow-2xs transition-all hover:shadow-md"
                                >
                                    <div className="flex h-36 items-center justify-center bg-gradient-to-tr from-[#003739] to-[#0b4f52] text-white">
                                        <span className="material-symbols-outlined text-[42px] text-[#7bf7e8]">laptop_mac</span>
                                    </div>

                                    <div className="p-4">
                                        <h3 className="text-sm font-bold text-[#181c1d] line-clamp-1">{item.judul}</h3>
                                        <p className="mt-1 line-clamp-2 text-xs text-[#707979]">{item.deskripsi || 'Tidak ada deskripsi.'}</p>

                                        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#f1f4f4] pt-3 text-xs">
                                            {item.tautan && (
                                                <a
                                                    href={item.tautan}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center gap-1 font-semibold text-[#006a62] hover:underline"
                                                >
                                                    <span className="material-symbols-outlined text-[14px]">open_in_new</span>
                                                    Kunjungi Demo
                                                </a>
                                            )}
                                            {item.file_path && (
                                                <a
                                                    href={route('portofolio.file', item.id)}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center gap-1 font-semibold text-[#003739] hover:underline"
                                                >
                                                    <span className="material-symbols-outlined text-[14px]">download</span>
                                                    Unduh Berkas
                                                </a>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}

                            {portofolio.length === 0 && (
                                <div className="col-span-full py-8 text-center text-xs text-[#707979]">
                                    Belum ada karya portofolio yang ditampilkan.
                                </div>
                            )}
                        </div>
                    </div>
                </main>
            </div>
        </AppLayout>
    );
}
