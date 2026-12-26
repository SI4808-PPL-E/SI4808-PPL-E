import JobMateProyekShell from '@/components/proyek/jobmate-proyek-shell';
import { Head, Link, usePage } from '@inertiajs/react';
import { ReceiptText } from 'lucide-react';

interface PublicKlien {
    id: number;
    user_id: number;
    nama_organisasi: string;
    jenis: string;
    alamat: string;
    nama_kontak: string;
    bergabung_sejak: string;
}

interface KlienStats {
    total_lowongan: number;
    lowongan_aktif_count: number;
    proyek_berjalan_count: number;
    proyek_selesai_count: number;
    total_nilai_proyek: number;
    rating_avg: number | null;
    rating_count: number;
}

interface LowonganAktifItem {
    id: number;
    judul: string;
    deskripsi: string;
    mode: string;
    kategori_nama: string;
    anggaran_min: number | null;
    anggaran_maks: number | null;
    tenggat: string | null;
    waktu_terbit_label: string;
    pelamar_count: number;
}

interface ProyekSelesaiItem {
    id: number;
    judul: string;
    harga_disepakati: number;
    tgl_selesai: string | null;
    freelancer_user_id: number | null;
    freelancer_nama: string;
}

interface UlasanItem {
    id: number;
    rating: number;
    komentar: string | null;
    pemberi_id: number | null;
    pemberi_nama: string;
    tanggal: string;
}

interface Props {
    klien: PublicKlien;
    stats: KlienStats;
    lowongan_aktif: LowonganAktifItem[];
    proyek_selesai: ProyekSelesaiItem[];
    ulasan: UlasanItem[];
}

function getInitials(name: string): string {
    return (
        name
            .split(/\s+/)
            .filter(Boolean)
            .slice(0, 2)
            .map((part) => part[0]?.toUpperCase() ?? '')
            .join('') || 'KL'
    );
}

function formatRupiah(amount: number | null): string {
    if (amount === null || Number.isNaN(amount)) return '-';
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(amount);
}

function formatRupiahRingkas(amount: number): string {
    if (amount >= 1_000_000_000) return `Rp ${(amount / 1_000_000_000).toFixed(1)} M`;
    if (amount >= 1_000_000) return `Rp ${(amount / 1_000_000).toFixed(1)} jt`;
    if (amount >= 1_000) return `Rp ${Math.round(amount / 1_000)} rb`;
    return formatRupiah(amount);
}

function formatAnggaranRange(min: number | null, max: number | null): string {
    if (min !== null && max !== null && min !== max) {
        return `${formatRupiah(min)} - ${formatRupiah(max)}`;
    }
    if (min !== null) return formatRupiah(min);
    if (max !== null) return formatRupiah(max);
    return 'Kesepakatan bersama';
}

export default function KlienPublicProfileShow({ klien, stats, lowongan_aktif, proyek_selesai, ulasan }: Props) {
    const { auth } = usePage().props as {
        auth?: {
            user?: {
                id: number;
                name: string;
                email: string;
                role?: string;
            };
        };
    };

    const userRole = auth?.user?.role ?? 'Freelancer';
    const isFreelancer = userRole === 'Freelancer';
    const isOwnProfile = auth?.user?.id === klien.user_id;

    return (
        <JobMateProyekShell activeNav="lowongan">
            <Head title={`${klien.nama_organisasi} | Profil Klien JobMate`} />

            <div className="jm-home jm-page flex-1 space-y-8">
                {/* Back breadcrumb */}
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <Link
                        href={isFreelancer ? '/lowongan' : '/dashboard'}
                        className="text-ws-soft hover:text-ws-ink inline-flex items-center gap-1.5 text-sm font-medium transition-colors"
                    >
                        <span className="material-symbols-outlined text-[18px]">arrow_back</span>
                        <span>{isFreelancer ? 'Kembali ke Lowongan' : 'Kembali ke Dashboard'}</span>
                    </Link>

                    {isOwnProfile && (
                        <div className="flex flex-wrap items-center gap-2">
                            {userRole === 'Klien' && (
                                <Link
                                    href="/tagihan"
                                    className="border-ws-edge bg-ws-paper text-ws-ink hover:border-ws-action/40 hover:text-ws-action inline-flex min-h-11 items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
                                >
                                    <ReceiptText size={16} aria-hidden="true" />
                                    Tagihan
                                </Link>
                            )}
                            <Link
                                href="/settings/profile"
                                className="border-ws-edge bg-ws-paper text-ws-ink hover:border-ws-action/40 hover:text-ws-action inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition-colors"
                            >
                                <span className="material-symbols-outlined text-[16px]">edit</span>
                                <span>Ubah Detail Organisasi</span>
                            </Link>
                        </div>
                    )}
                </div>

                {/* Hero / Organization Header Card */}
                <section className="border-ws-edge bg-ws-paper rounded-3xl border p-6 sm:p-8">
                    <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
                        <div className="flex items-start gap-4 sm:gap-5">
                            <div className="bg-ws-tint text-ws-action flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-xl font-bold">
                                {getInitials(klien.nama_organisasi)}
                            </div>

                            <div className="space-y-2">
                                <div className="flex flex-wrap items-center gap-2">
                                    <h1 className="text-ws-ink text-2xl font-bold tracking-tight">{klien.nama_organisasi}</h1>
                                    <span className="bg-ws-tint text-ws-action inline-flex items-center rounded-full px-3 py-0.5 text-xs font-semibold">
                                        {klien.jenis}
                                    </span>
                                </div>

                                <div className="text-ws-soft flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm">
                                    <span className="inline-flex items-center gap-1.5">
                                        <span className="material-symbols-outlined text-ws-action text-[16px]">location_on</span>
                                        {klien.alamat}
                                    </span>

                                    <span className="inline-flex items-center gap-1.5">
                                        <span className="material-symbols-outlined text-ws-action text-[16px]">person</span>
                                        Kontak: {klien.nama_kontak}
                                    </span>

                                    {klien.bergabung_sejak && (
                                        <span className="inline-flex items-center gap-1.5">
                                            <span className="material-symbols-outlined text-ws-action text-[16px]">calendar_today</span>
                                            Bergabung {klien.bergabung_sejak}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Rating Badge */}
                        <div className="border-ws-edge bg-ws-tint flex items-center gap-3 self-start rounded-2xl border px-4 py-3">
                            <span className="material-symbols-outlined text-[24px] text-amber-500">star</span>
                            <div>
                                {stats.rating_avg !== null ? (
                                    <>
                                        <p className="text-ws-ink text-lg leading-none font-bold tabular-nums">
                                            {stats.rating_avg.toFixed(1)}
                                            <span className="text-ws-soft text-xs font-normal"> / 5.0</span>
                                        </p>
                                        <p className="text-ws-soft mt-1 text-xs tabular-nums">{stats.rating_count} ulasan freelancer</p>
                                    </>
                                ) : (
                                    <>
                                        <p className="text-ws-ink text-sm font-semibold">Belum ada ulasan</p>
                                        <p className="text-ws-soft text-xs">Klien baru di JobMate</p>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Key Trust Metrics */}
                    <div className="border-ws-edge mt-6 grid grid-cols-2 gap-3 border-t pt-6 sm:grid-cols-4">
                        <div className="bg-ws-tint rounded-2xl p-4">
                            <p className="text-ws-soft text-xs font-medium">Lowongan Aktif</p>
                            <p className="text-ws-ink mt-1 text-2xl font-bold tabular-nums">{stats.lowongan_aktif_count}</p>
                            <p className="text-ws-soft mt-0.5 text-[11px] tabular-nums">dari {stats.total_lowongan} total diposting</p>
                        </div>

                        <div className="bg-ws-tint rounded-2xl p-4">
                            <p className="text-ws-soft text-xs font-medium">Proyek Selesai</p>
                            <p className="text-ws-ink mt-1 text-2xl font-bold tabular-nums">{stats.proyek_selesai_count}</p>
                            <p className="text-ws-soft mt-0.5 text-[11px] tabular-nums">{stats.proyek_berjalan_count} sedang berjalan</p>
                        </div>

                        <div className="bg-ws-tint rounded-2xl p-4">
                            <p className="text-ws-soft text-xs font-medium">Total Nilai Proyek</p>
                            <p className="text-ws-ink mt-1 text-2xl font-bold tabular-nums">
                                {stats.total_nilai_proyek > 0 ? formatRupiahRingkas(stats.total_nilai_proyek) : 'Rp 0'}
                            </p>
                            <p className="text-ws-soft mt-0.5 text-[11px]">Proyek berjalan &amp; selesai</p>
                        </div>

                        <div className="bg-ws-tint rounded-2xl p-4">
                            <p className="text-ws-soft text-xs font-medium">Ulasan Diterima</p>
                            <p className="text-ws-ink mt-1 text-2xl font-bold tabular-nums">{stats.rating_count}</p>
                            <p className="text-ws-soft mt-0.5 text-[11px]">Dari kolaborasi selesai</p>
                        </div>
                    </div>
                </section>

                {/* Two-Column Content */}
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                    {/* Left Column: Active Job Postings & Completed Projects */}
                    <div className="space-y-8 lg:col-span-7">
                        {/* Lowongan Aktif */}
                        <section className="space-y-4">
                            <div className="flex items-center justify-between">
                                <h2 className="text-ws-ink text-lg font-bold">Lowongan Sedang Dibuka ({lowongan_aktif.length})</h2>
                            </div>

                            {lowongan_aktif.length === 0 ? (
                                <div className="border-ws-edge bg-ws-tint rounded-2xl border p-6 text-center">
                                    <p className="text-ws-ink text-sm font-medium">Belum ada lowongan aktif saat ini.</p>
                                    <p className="text-ws-soft mt-1 text-xs">Klien ini belum membuka lowongan baru untuk dilamar.</p>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {lowongan_aktif.map((job) => (
                                        <article
                                            key={job.id}
                                            className="border-ws-edge bg-ws-paper hover:border-ws-action/40 rounded-2xl border p-5 transition-colors"
                                        >
                                            <div className="flex flex-wrap items-start justify-between gap-3">
                                                <div className="space-y-1">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <span className="bg-ws-tint text-ws-action rounded-full px-2.5 py-0.5 text-[11px] font-semibold">
                                                            {job.mode}
                                                        </span>
                                                        <span className="bg-ws-tint text-ws-soft rounded-full px-2.5 py-0.5 text-[11px] font-medium">
                                                            {job.kategori_nama}
                                                        </span>
                                                        <span className="text-ws-soft text-xs">{job.waktu_terbit_label}</span>
                                                    </div>

                                                    <h3 className="text-ws-ink text-base font-bold">{job.judul}</h3>
                                                </div>

                                                {isFreelancer && (
                                                    <Link
                                                        href={`/lamaran/create?lowongan_id=${job.id}`}
                                                        className="bg-ws-brand hover:bg-ws-brand-deep inline-flex shrink-0 items-center gap-1 rounded-full px-4 py-2 text-xs font-semibold text-white transition-colors"
                                                    >
                                                        <span>Lamar</span>
                                                        <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                                                    </Link>
                                                )}
                                            </div>

                                            <p className="text-ws-soft mt-2 line-clamp-2 text-sm leading-relaxed">{job.deskripsi}</p>

                                            <div className="border-ws-edge text-ws-soft mt-4 flex flex-wrap items-center gap-x-5 gap-y-1.5 border-t pt-3 text-xs">
                                                <span className="text-ws-ink font-semibold tabular-nums">
                                                    {formatAnggaranRange(job.anggaran_min, job.anggaran_maks)}
                                                </span>
                                                {job.tenggat && <span>Tenggat: {job.tenggat}</span>}
                                                <span className="tabular-nums">{job.pelamar_count} pelamar</span>
                                            </div>
                                        </article>
                                    ))}
                                </div>
                            )}
                        </section>

                        {/* Riwayat Proyek Selesai */}
                        <section className="space-y-4">
                            <h2 className="text-ws-ink text-lg font-bold">Riwayat Proyek Selesai ({proyek_selesai.length})</h2>

                            {proyek_selesai.length === 0 ? (
                                <div className="border-ws-edge bg-ws-tint rounded-2xl border p-6 text-center">
                                    <p className="text-ws-ink text-sm font-medium">Belum ada riwayat proyek selesai.</p>
                                    <p className="text-ws-soft mt-1 text-xs">Proyek yang telah dikonfirmasi selesai akan tampil di sini.</p>
                                </div>
                            ) : (
                                <div className="divide-ws-edge border-ws-edge bg-ws-paper divide-y rounded-2xl border">
                                    {proyek_selesai.map((item) => (
                                        <div key={item.id} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between">
                                            <div className="space-y-0.5">
                                                <p className="text-ws-ink text-sm font-semibold">{item.judul}</p>
                                                <div className="text-ws-soft flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                                                    <span>
                                                        Freelancer:{' '}
                                                        {item.freelancer_user_id ? (
                                                            <Link
                                                                href={`/profil/freelancer/${item.freelancer_user_id}`}
                                                                className="text-ws-action font-medium hover:underline"
                                                            >
                                                                {item.freelancer_nama}
                                                            </Link>
                                                        ) : (
                                                            item.freelancer_nama
                                                        )}
                                                    </span>
                                                    {item.tgl_selesai && <span>Selesai {item.tgl_selesai}</span>}
                                                </div>
                                            </div>

                                            <span className="self-start rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 tabular-nums sm:self-center">
                                                {formatRupiah(item.harga_disepakati)}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>
                    </div>

                    {/* Right Column: Reviews from Freelancers */}
                    <div className="space-y-4 lg:col-span-5">
                        <h2 className="text-ws-ink text-lg font-bold">Ulasan dari Freelancer ({ulasan.length})</h2>

                        {ulasan.length === 0 ? (
                            <div className="border-ws-edge bg-ws-tint rounded-2xl border p-6 text-center">
                                <p className="text-ws-ink text-sm font-medium">Belum ada ulasan dari Freelancer.</p>
                                <p className="text-ws-soft mt-1 text-xs">
                                    Ulasan muncul setelah kolaborasi proyek selesai dan saling memberi penilaian.
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {ulasan.map((review) => (
                                    <article key={review.id} className="border-ws-edge bg-ws-tint space-y-2.5 rounded-2xl border p-5">
                                        <div className="flex items-center justify-between gap-2">
                                            <div className="flex items-center gap-1">
                                                {Array.from({ length: 5 }).map((_, idx) => (
                                                    <span
                                                        key={idx}
                                                        className={`material-symbols-outlined text-[16px] ${
                                                            idx < review.rating ? 'text-amber-500' : 'text-ws-soft'
                                                        }`}
                                                    >
                                                        star
                                                    </span>
                                                ))}
                                                <span className="text-ws-ink ml-1 text-xs font-bold tabular-nums">{review.rating.toFixed(1)}</span>
                                            </div>
                                            <span className="text-ws-soft text-[11px]">{review.tanggal}</span>
                                        </div>

                                        {review.komentar && <p className="text-ws-ink text-sm leading-relaxed">"{review.komentar}"</p>}

                                        <div className="text-ws-soft pt-1 text-xs">
                                            Oleh{' '}
                                            {review.pemberi_id ? (
                                                <Link
                                                    href={`/profil/freelancer/${review.pemberi_id}`}
                                                    className="text-ws-action font-semibold hover:underline"
                                                >
                                                    {review.pemberi_nama}
                                                </Link>
                                            ) : (
                                                <span className="text-ws-ink font-semibold">{review.pemberi_nama}</span>
                                            )}
                                        </div>
                                    </article>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </JobMateProyekShell>
    );
}
