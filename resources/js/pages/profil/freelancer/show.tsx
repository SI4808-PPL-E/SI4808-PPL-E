import JobMateProyekShell from '@/components/proyek/jobmate-proyek-shell';
import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowLeft, BadgeCheck, Check, CircleAlert, Clock, Download, ExternalLink, Share2, Star } from 'lucide-react';
import { useState } from 'react';

interface PublicFreelancer {
    id: number;
    name: string;
    bio: string | null;
    has_photo: boolean;
    photo_url: string | null;
    status_verifikasi: string;
    is_terverifikasi?: boolean;
    total_bulan_pengalaman: number;
    tingkat_pengalaman: string | null;
    rating_avg?: number | null;
    rating_count?: number;
    proyek_selesai_count?: number;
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
    is_image?: boolean;
    file_extension?: string | null;
    file_url?: string | null;
}

interface ReviewItem {
    id: number;
    rating: number;
    komentar: string;
    pemberi_nama: string;
    tanggal: string;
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
    keahlian?: KeahlianItem[];
    reviews?: ReviewItem[];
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

export default function ShowFreelancerProfile({ freelancer, pendidikan = [], pengalaman = [], portofolio = [], keahlian = [], reviews = [] }: Props) {
    const { auth } = usePage().props as { auth?: { user?: { id: number; role: string } } };
    const isOwner = auth?.user?.id === freelancer.id;
    const [copyStatus, setCopyStatus] = useState<'idle' | 'success' | 'error'>('idle');
    const isClient = auth?.user?.role === 'Klien';

    const isTerverifikasi = Boolean(freelancer.is_terverifikasi);
    const isMenunggu =
        freelancer.status_verifikasi.toLowerCase().includes('menunggu') || freelancer.status_verifikasi.toLowerCase().includes('proses');

    const tingkatLabel = freelancer.tingkat_pengalaman ?? 'Belum Ditetapkan';
    const userInitial = freelancer.name.trim().charAt(0).toUpperCase() || 'F';

    const StatusIcon = isTerverifikasi ? BadgeCheck : Clock;
    const CopyIcon = copyStatus === 'success' ? Check : copyStatus === 'error' ? CircleAlert : Share2;

    const handleCopyLink = async () => {
        try {
            if (typeof navigator === 'undefined' || !navigator.clipboard?.writeText) {
                throw new Error('Clipboard API tidak tersedia.');
            }

            await navigator.clipboard.writeText(window.location.href);
            setCopyStatus('success');
        } catch {
            setCopyStatus('error');
        }

        window.setTimeout(() => setCopyStatus('idle'), 2200);
    };

    return (
        <JobMateProyekShell activeNav="profil">
            <Head title={`Profil Publik ${freelancer.name} - JobMate`} />

            <div className="freelancer-arctic-content jm-recruit jm-talent jm-talent-profile">
                {/* Top Contextual Bar */}
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <Link
                        href={isOwner ? '/profil/freelancer/edit' : isClient ? '/talenta' : '/dashboard'}
                        className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-semibold text-[var(--fp-muted)] hover:text-[var(--fp-text)]"
                    >
                        <ArrowLeft className="size-4 shrink-0" aria-hidden="true" />
                        <span>{isOwner ? 'Kembali ke Sunting Profil' : isClient ? 'Kembali ke Cari Talenta' : 'Kembali ke Beranda'}</span>
                    </Link>

                    <div className="flex flex-wrap items-center gap-2 text-xs">
                        {isClient && isTerverifikasi && (
                            <Link
                                href={route('lamaran.undangan.buat', freelancer.id)}
                                className="bg-ws-brand hover:bg-ws-brand-deep focus-visible:outline-ws-action inline-flex min-h-[44px] items-center justify-center rounded-full px-4 py-2 text-xs font-semibold text-white transition focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none"
                            >
                                Undang ke Lowongan
                            </Link>
                        )}
                        <button
                            type="button"
                            onClick={handleCopyLink}
                            aria-live="polite"
                            className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border border-[var(--fp-line)] bg-[var(--fp-panel)] px-4 font-semibold text-[var(--fp-text)] transition-colors hover:bg-[var(--fp-panel)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--fp-focus)]"
                        >
                            <CopyIcon className="size-4 shrink-0" aria-hidden="true" />
                            <span>{copyStatus === 'success' ? 'Tautan Disalin' : copyStatus === 'error' ? 'Gagal Menyalin' : 'Salin Tautan'}</span>
                        </button>

                        {isOwner && (
                            <Link
                                href="/profil/freelancer/edit"
                                className="inline-flex min-h-[44px] items-center rounded-full bg-[var(--fp-brand)] px-4 font-semibold text-white transition-colors hover:bg-[var(--fp-brand-hover)]"
                            >
                                Sunting Profil
                            </Link>
                        )}
                    </div>
                </div>

                {/* Unified 2-Column Upwork-Style Public Profile Card */}
                <div className="overflow-hidden rounded-2xl border border-[var(--fp-line)] bg-[var(--fp-panel)]">
                    <header className="flex flex-col justify-between gap-5 border-b border-[var(--fp-line)] p-6 sm:p-8 lg:flex-row lg:items-center">
                        <div className="jm-identity flex items-center gap-5">
                            {freelancer.has_photo && freelancer.photo_url ? (
                                <img
                                    src={freelancer.photo_url}
                                    alt={`Foto profil ${freelancer.name}`}
                                    width={80}
                                    height={80}
                                    className="h-20 w-20 shrink-0 rounded-full border border-[var(--fp-line)] object-cover"
                                />
                            ) : (
                                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-[var(--fp-brand)] text-2xl font-bold text-white">
                                    {userInitial}
                                </div>
                            )}

                            <div className="flex min-w-0 flex-col gap-1">
                                <div className="flex flex-wrap items-center gap-2.5">
                                    <h1 className="text-2xl font-extrabold tracking-tight text-[var(--fp-text)] sm:text-[26px]">{freelancer.name}</h1>
                                    <span
                                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                            isTerverifikasi
                                                ? 'bg-ws-ok-soft text-ws-ok'
                                                : isMenunggu
                                                  ? 'bg-ws-warn-soft text-ws-warn'
                                                  : 'bg-[var(--fp-panel)] text-[var(--fp-muted)]'
                                        }`}
                                    >
                                        <StatusIcon className="size-3.5 shrink-0" aria-hidden="true" />
                                        {freelancer.status_verifikasi}
                                    </span>
                                </div>

                                <p className="text-xs text-[var(--fp-muted)] sm:text-sm">Freelancer · Tingkat {tingkatLabel}</p>
                            </div>
                        </div>

                        <div className="jm-facts grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center">
                            <div className="rounded-xl border border-[var(--fp-line)] bg-[var(--fp-base)] px-4 py-2.5 text-center">
                                <p className="text-[11px] font-semibold text-[var(--fp-muted)]">Rating</p>
                                <p className="inline-flex items-center justify-center gap-1 text-sm font-bold text-[var(--fp-text)] tabular-nums">
                                    <Star className="size-4 shrink-0 fill-amber-400 text-amber-400" aria-hidden="true" />
                                    {freelancer.rating_avg !== null && freelancer.rating_avg !== undefined
                                        ? `${freelancer.rating_avg.toFixed(1)} (${freelancer.rating_count ?? 0})`
                                        : 'Belum ada'}
                                </p>
                            </div>
                            <div className="rounded-xl border border-[var(--fp-line)] bg-[var(--fp-base)] px-4 py-2.5 text-center">
                                <p className="text-[11px] font-semibold text-[var(--fp-muted)]">Proyek Selesai</p>
                                <p className="text-sm font-bold text-[var(--fp-text)] tabular-nums">{freelancer.proyek_selesai_count ?? 0}</p>
                            </div>
                            <div className="rounded-xl border border-[var(--fp-line)] bg-[var(--fp-base)] px-4 py-2.5 text-center">
                                <p className="text-[11px] font-semibold text-[var(--fp-muted)]">Tingkat</p>
                                <p className="text-sm font-bold text-[var(--fp-text)]">{tingkatLabel}</p>
                            </div>
                            <div className="rounded-xl border border-[var(--fp-line)] bg-[var(--fp-base)] px-4 py-2.5 text-center">
                                <p className="text-[11px] font-semibold text-[var(--fp-muted)]">Pengalaman</p>
                                <p className="text-sm font-bold text-[var(--fp-text)] tabular-nums">
                                    {formatBulanPengalaman(freelancer.total_bulan_pengalaman)}
                                </p>
                            </div>
                        </div>
                    </header>

                    <div className="grid grid-cols-1 lg:grid-cols-12">
                        {/* Left Rail: Verifikasi & Pendidikan */}
                        <aside className="flex flex-col gap-6 border-b border-[var(--fp-line)] p-6 sm:p-7 lg:col-span-4 lg:border-r lg:border-b-0">
                            <section className="flex flex-col gap-2">
                                <h2 className="text-sm font-bold text-[var(--fp-text)]">Status Verifikasi</h2>
                                <p className="text-xs leading-relaxed text-[var(--fp-muted)]">
                                    {isTerverifikasi
                                        ? 'Identitas dan dokumen talenta ini telah diverifikasi oleh Admin JobMate.'
                                        : `Status saat ini: ${freelancer.status_verifikasi}.`}
                                </p>
                            </section>

                            <div className="h-px bg-[var(--fp-line)]" />

                            <section className="flex flex-col gap-3">
                                <h2 className="text-sm font-bold text-[var(--fp-text)]">
                                    Pendidikan <span className="font-normal text-[var(--fp-muted)]">({pendidikan.length})</span>
                                </h2>

                                {pendidikan.length === 0 ? (
                                    <p className="text-xs text-[var(--fp-muted)]">Belum ada riwayat pendidikan yang dicantumkan.</p>
                                ) : (
                                    <div className="flex flex-col gap-3.5">
                                        {pendidikan.map((edu) => (
                                            <div key={edu.id} className="flex flex-col gap-0.5">
                                                <p className="text-sm font-semibold text-[var(--fp-text)]">{edu.institusi}</p>
                                                <p className="text-xs text-[var(--fp-muted)]">
                                                    {edu.jenis} · {edu.jurusan}
                                                </p>
                                                <p className="text-xs text-[var(--fp-muted)]">Lulus {edu.tahun_lulus}</p>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </section>
                        </aside>

                        {/* Right Main Column: Bio, Portofolio, Pengalaman, & Ulasan */}
                        <div className="divide-y divide-[var(--fp-line)] lg:col-span-8">
                            <section className="flex flex-col gap-3 p-6 sm:p-8">
                                <h2 className="text-lg font-bold text-[var(--fp-text)]">Tentang Talenta</h2>
                                <p className="text-sm leading-relaxed whitespace-pre-line text-[var(--fp-text)]">
                                    {freelancer.bio?.trim() || 'Talenta ini belum menambahkan deskripsi profil.'}
                                </p>
                            </section>

                            <section className="flex flex-col gap-3 p-6 sm:p-8">
                                <h2 className="text-lg font-bold text-[var(--fp-text)]">Keahlian</h2>
                                {keahlian.length === 0 ? (
                                    <p className="text-sm text-[var(--fp-muted)]">Belum ada keahlian yang dicantumkan.</p>
                                ) : (
                                    <ul className="flex flex-wrap gap-2" aria-label="Keahlian Freelancer">
                                        {keahlian.map((item) => (
                                            <li
                                                key={item.id}
                                                className="rounded-lg border border-[var(--fp-line)] bg-[var(--fp-base)] px-3 py-1.5 text-sm font-medium text-[var(--fp-muted)]"
                                            >
                                                {item.nama}
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </section>

                            <section className="flex flex-col gap-4 p-6 sm:p-8">
                                <h2 className="text-lg font-bold text-[var(--fp-text)]">
                                    Portofolio <span className="text-sm font-normal text-[var(--fp-muted)]">({portofolio.length})</span>
                                </h2>

                                {portofolio.length === 0 ? (
                                    <p className="text-sm text-[var(--fp-muted)]">Belum ada karya portofolio yang ditampilkan.</p>
                                ) : (
                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                        {portofolio.map((item) => (
                                            <article
                                                key={item.id}
                                                className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[var(--fp-line)] bg-[var(--fp-base)]"
                                            >
                                                <div>
                                                    {item.is_image && item.file_url && (
                                                        <div className="h-40 w-full overflow-hidden border-b border-[var(--fp-line)] bg-[var(--fp-panel)]">
                                                            <img src={item.file_url} alt={item.judul} className="h-full w-full object-cover" />
                                                        </div>
                                                    )}
                                                    <div className="p-4">
                                                        <div className="flex items-start justify-between gap-2">
                                                            <h3 className="text-sm font-bold text-[var(--fp-text)]">{item.judul}</h3>
                                                            {!item.is_image && item.file_path && (
                                                                <span className="shrink-0 rounded-full bg-[var(--fp-tint)] px-2 py-0.5 text-[10px] font-bold text-[var(--fp-link)] uppercase">
                                                                    {item.file_extension ?? 'PDF'}
                                                                </span>
                                                            )}
                                                        </div>
                                                        {item.deskripsi && (
                                                            <p className="mt-1 line-clamp-3 text-xs leading-relaxed text-[var(--fp-muted)]">
                                                                {item.deskripsi}
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-4 border-t border-[var(--fp-line)] bg-[var(--fp-panel)] px-4 py-2.5 text-xs font-semibold">
                                                    {item.tautan && (
                                                        <a
                                                            href={item.tautan}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="inline-flex min-h-[36px] items-center gap-1 text-[var(--fp-link)] underline-offset-4 hover:underline"
                                                        >
                                                            <span>Lihat Tautan</span>
                                                            <ExternalLink className="size-3.5 shrink-0" aria-hidden="true" />
                                                        </a>
                                                    )}
                                                    {item.file_path && (
                                                        <a
                                                            href={item.file_url ?? `/portofolio/${item.id}/berkas`}
                                                            className="inline-flex min-h-[36px] items-center gap-1 text-[var(--fp-text)] underline-offset-4 hover:text-[var(--fp-link)] hover:underline"
                                                        >
                                                            <Download className="size-3.5 shrink-0" aria-hidden="true" />
                                                            <span>Unduh Berkas</span>
                                                        </a>
                                                    )}
                                                </div>
                                            </article>
                                        ))}
                                    </div>
                                )}
                            </section>

                            <section className="flex flex-col gap-4 p-6 sm:p-8">
                                <h2 className="text-lg font-bold text-[var(--fp-text)]">
                                    Pengalaman Kerja <span className="text-sm font-normal text-[var(--fp-muted)]">({pengalaman.length})</span>
                                </h2>

                                {pengalaman.length === 0 ? (
                                    <p className="text-sm text-[var(--fp-muted)]">Belum ada riwayat pengalaman kerja yang dicantumkan.</p>
                                ) : (
                                    <div className="divide-y divide-[var(--fp-line)]">
                                        {pengalaman.map((exp) => (
                                            <div key={exp.id} className="flex flex-col gap-1 py-3.5 first:pt-0 last:pb-0">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <h3 className="text-sm font-bold text-[var(--fp-text)]">{exp.posisi}</h3>
                                                    {!exp.tanggal_selesai && (
                                                        <span className="bg-ws-ok-soft text-ws-ok rounded-full px-2.5 py-0.5 text-[10px] font-semibold">
                                                            Aktif
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="text-xs font-medium text-[var(--fp-text)]">{exp.instansi}</p>
                                                <p className="text-xs text-[var(--fp-muted)]">
                                                    {formatPeriode(exp.tanggal_mulai, exp.tanggal_selesai)}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </section>

                            <section className="flex flex-col gap-4 p-6 sm:p-8">
                                <div className="flex items-center justify-between gap-2">
                                    <h2 className="text-lg font-bold text-[var(--fp-text)]">
                                        Ulasan Klien{' '}
                                        <span className="text-sm font-normal text-[var(--fp-muted)]">
                                            ({freelancer.rating_count ?? reviews.length})
                                        </span>
                                    </h2>
                                </div>

                                {reviews.length === 0 ? (
                                    <p className="text-sm text-[var(--fp-muted)]">Belum ada ulasan proyek selesai untuk talenta ini.</p>
                                ) : (
                                    <div className="flex flex-col gap-3">
                                        {reviews.map((review) => (
                                            <article key={review.id} className="rounded-2xl border border-[var(--fp-line)] bg-[var(--fp-base)] p-4">
                                                <div className="flex flex-wrap items-center justify-between gap-2">
                                                    <span className="text-sm font-bold text-[var(--fp-text)]">{review.pemberi_nama}</span>
                                                    <div className="flex items-center gap-2 text-xs">
                                                        <span className="bg-ws-warn-soft text-ws-warn inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-bold">
                                                            <Star className="size-3.5 shrink-0 fill-current" aria-hidden="true" />
                                                            {review.rating}.0
                                                        </span>
                                                        {review.tanggal && <span className="text-[var(--fp-muted)]">{review.tanggal}</span>}
                                                    </div>
                                                </div>
                                                <p className="mt-2 text-xs leading-relaxed text-[var(--fp-muted)]">{review.komentar}</p>
                                            </article>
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
