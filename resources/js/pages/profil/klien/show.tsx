import JobMateProyekShell from '@/components/proyek/jobmate-proyek-shell';
import { Head, Link, usePage } from '@inertiajs/react';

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

export default function KlienPublicProfileShow({
    klien,
    stats,
    lowongan_aktif,
    proyek_selesai,
    ulasan,
}: Props) {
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
        <JobMateProyekShell
            title={`Profil Klien: ${klien.nama_organisasi}`}
            activeNav="lowongan"
        >
            <Head title={`${klien.nama_organisasi} | Profil Klien JobMate`} />

            <div className="space-y-8">
                {/* Back breadcrumb */}
                <div className="flex items-center justify-between gap-4">
                    <Link
                        href={isFreelancer ? '/lowongan' : '/dashboard'}
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5A6270] hover:text-[#0F1115] transition-colors"
                    >
                        <span className="material-symbols-outlined text-[18px]">arrow_back</span>
                        <span>{isFreelancer ? 'Kembali ke Lowongan' : 'Kembali ke Dashboard'}</span>
                    </Link>

                    {isOwnProfile && (
                        <Link
                            href="/settings/profile"
                            className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white px-4 py-2 text-xs font-semibold text-[#0F1115] hover:border-[#7C3AED]/40 hover:text-[#6D28D9] transition-colors"
                        >
                            <span className="material-symbols-outlined text-[16px]">edit</span>
                            <span>Ubah Detail Organisasi</span>
                        </Link>
                    )}
                </div>

                {/* Hero / Organization Header Card */}
                <section className="rounded-3xl border border-[#E5E7EB] bg-white p-6 sm:p-8">
                    <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
                        <div className="flex items-start gap-4 sm:gap-5">
                            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#F3E8FF] text-xl font-bold text-[#6D28D9]">
                                {getInitials(klien.nama_organisasi)}
                            </div>

                            <div className="space-y-2">
                                <div className="flex flex-wrap items-center gap-2">
                                    <h1 className="text-2xl font-bold tracking-tight text-[#0F1115]">
                                        {klien.nama_organisasi}
                                    </h1>
                                    <span className="inline-flex items-center rounded-full bg-[#F3E8FF] px-3 py-0.5 text-xs font-semibold text-[#6D28D9]">
                                        {klien.jenis}
                                    </span>
                                </div>

                                <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm text-[#5A6270]">
                                    <span className="inline-flex items-center gap-1.5">
                                        <span className="material-symbols-outlined text-[16px] text-[#7C3AED]">
                                            location_on
                                        </span>
                                        {klien.alamat}
                                    </span>

                                    <span className="inline-flex items-center gap-1.5">
                                        <span className="material-symbols-outlined text-[16px] text-[#7C3AED]">
                                            person
                                        </span>
                                        Kontak: {klien.nama_kontak}
                                    </span>

                                    {klien.bergabung_sejak && (
                                        <span className="inline-flex items-center gap-1.5">
                                            <span className="material-symbols-outlined text-[16px] text-[#7C3AED]">
                                                calendar_today
                                            </span>
                                            Bergabung {klien.bergabung_sejak}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Rating Badge */}
                        <div className="flex items-center gap-3 self-start rounded-2xl bg-[#F9F9FB] border border-[#E5E7EB] px-4 py-3">
                            <span className="material-symbols-outlined text-[24px] text-amber-500">
                                star
                            </span>
                            <div>
                                {stats.rating_avg !== null ? (
                                    <>
                                        <p className="text-lg font-bold leading-none text-[#0F1115] tabular-nums">
                                            {stats.rating_avg.toFixed(1)}
                                            <span className="text-xs font-normal text-[#5A6270]"> / 5.0</span>
                                        </p>
                                        <p className="mt-1 text-xs text-[#5A6270] tabular-nums">
                                            {stats.rating_count} ulasan freelancer
                                        </p>
                                    </>
                                ) : (
                                    <>
                                        <p className="text-sm font-semibold text-[#0F1115]">Belum ada ulasan</p>
                                        <p className="text-xs text-[#5A6270]">Klien baru di JobMate</p>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Key Trust Metrics */}
                    <div className="mt-6 grid grid-cols-2 gap-3 border-t border-[#E5E7EB] pt-6 sm:grid-cols-4">
                        <div className="rounded-2xl bg-[#F9F9FB] p-4">
                            <p className="text-xs font-medium text-[#5A6270]">Lowongan Aktif</p>
                            <p className="mt-1 text-2xl font-bold text-[#0F1115] tabular-nums">
                                {stats.lowongan_aktif_count}
                            </p>
                            <p className="mt-0.5 text-[11px] text-[#5A6270] tabular-nums">
                                dari {stats.total_lowongan} total diposting
                            </p>
                        </div>

                        <div className="rounded-2xl bg-[#F9F9FB] p-4">
                            <p className="text-xs font-medium text-[#5A6270]">Proyek Selesai</p>
                            <p className="mt-1 text-2xl font-bold text-[#0F1115] tabular-nums">
                                {stats.proyek_selesai_count}
                            </p>
                            <p className="mt-0.5 text-[11px] text-[#5A6270] tabular-nums">
                                {stats.proyek_berjalan_count} sedang berjalan
                            </p>
                        </div>

                        <div className="rounded-2xl bg-[#F9F9FB] p-4">
                            <p className="text-xs font-medium text-[#5A6270]">Total Nilai Proyek</p>
                            <p className="mt-1 text-2xl font-bold text-[#0F1115] tabular-nums">
                                {stats.total_nilai_proyek > 0 ? formatRupiahRingkas(stats.total_nilai_proyek) : 'Rp 0'}
                            </p>
                            <p className="mt-0.5 text-[11px] text-[#5A6270]">Proyek berjalan &amp; selesai</p>
                        </div>

                        <div className="rounded-2xl bg-[#F9F9FB] p-4">
                            <p className="text-xs font-medium text-[#5A6270]">Ulasan Diterima</p>
                            <p className="mt-1 text-2xl font-bold text-[#0F1115] tabular-nums">
                                {stats.rating_count}
                            </p>
                            <p className="mt-0.5 text-[11px] text-[#5A6270]">Dari kolaborasi selesai</p>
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
                                <h2 className="text-lg font-bold text-[#0F1115]">
                                    Lowongan Sedang Dibuka ({lowongan_aktif.length})
                                </h2>
                            </div>

                            {lowongan_aktif.length === 0 ? (
                                <div className="rounded-2xl border border-[#E5E7EB] bg-[#F9F9FB] p-6 text-center">
                                    <p className="text-sm font-medium text-[#0F1115]">
                                        Belum ada lowongan aktif saat ini.
                                    </p>
                                    <p className="mt-1 text-xs text-[#5A6270]">
                                        Klien ini belum membuka lowongan baru untuk dilamar.
                                    </p>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {lowongan_aktif.map((job) => (
                                        <article
                                            key={job.id}
                                            className="rounded-2xl border border-[#E5E7EB] bg-white p-5 transition-colors hover:border-[#7C3AED]/40"
                                        >
                                            <div className="flex flex-wrap items-start justify-between gap-3">
                                                <div className="space-y-1">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <span className="rounded-full bg-[#F3E8FF] px-2.5 py-0.5 text-[11px] font-semibold text-[#6D28D9]">
                                                            {job.mode}
                                                        </span>
                                                        <span className="rounded-full bg-[#F3F4F6] px-2.5 py-0.5 text-[11px] font-medium text-[#374151]">
                                                            {job.kategori_nama}
                                                        </span>
                                                        <span className="text-xs text-[#5A6270]">
                                                            {job.waktu_terbit_label}
                                                        </span>
                                                    </div>

                                                    <h3 className="text-base font-bold text-[#0F1115]">
                                                        {job.judul}
                                                    </h3>
                                                </div>

                                                {isFreelancer && (
                                                    <Link
                                                        href={`/lamaran/create?lowongan_id=${job.id}`}
                                                        className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#7C3AED] px-4 py-2 text-xs font-semibold text-white hover:bg-[#6D28D9] transition-colors"
                                                    >
                                                        <span>Lamar</span>
                                                        <span className="material-symbols-outlined text-[14px]">
                                                            arrow_forward
                                                        </span>
                                                    </Link>
                                                )}
                                            </div>

                                            <p className="mt-2 line-clamp-2 text-sm text-[#5A6270] leading-relaxed">
                                                {job.deskripsi}
                                            </p>

                                            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1.5 border-t border-[#E5E7EB]/70 pt-3 text-xs text-[#5A6270]">
                                                <span className="font-semibold text-[#0F1115] tabular-nums">
                                                    {formatAnggaranRange(job.anggaran_min, job.anggaran_maks)}
                                                </span>
                                                {job.tenggat && (
                                                    <span>Tenggat: {job.tenggat}</span>
                                                )}
                                                <span className="tabular-nums">
                                                    {job.pelamar_count} pelamar
                                                </span>
                                            </div>
                                        </article>
                                    ))}
                                </div>
                            )}
                        </section>

                        {/* Riwayat Proyek Selesai */}
                        <section className="space-y-4">
                            <h2 className="text-lg font-bold text-[#0F1115]">
                                Riwayat Proyek Selesai ({proyek_selesai.length})
                            </h2>

                            {proyek_selesai.length === 0 ? (
                                <div className="rounded-2xl border border-[#E5E7EB] bg-[#F9F9FB] p-6 text-center">
                                    <p className="text-sm font-medium text-[#0F1115]">
                                        Belum ada riwayat proyek selesai.
                                    </p>
                                    <p className="mt-1 text-xs text-[#5A6270]">
                                        Proyek yang telah dikonfirmasi selesai akan tampil di sini.
                                    </p>
                                </div>
                            ) : (
                                <div className="divide-y divide-[#E5E7EB] rounded-2xl border border-[#E5E7EB] bg-white">
                                    {proyek_selesai.map((item) => (
                                        <div
                                            key={item.id}
                                            className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between"
                                        >
                                            <div className="space-y-0.5">
                                                <p className="text-sm font-semibold text-[#0F1115]">
                                                    {item.judul}
                                                </p>
                                                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#5A6270]">
                                                    <span>
                                                        Freelancer:{' '}
                                                        {item.freelancer_user_id ? (
                                                            <Link
                                                                href={`/profil/freelancer/${item.freelancer_user_id}`}
                                                                className="font-medium text-[#6D28D9] hover:underline"
                                                            >
                                                                {item.freelancer_nama}
                                                            </Link>
                                                        ) : (
                                                            item.freelancer_nama
                                                        )}
                                                    </span>
                                                    {item.tgl_selesai && (
                                                        <span>Selesai {item.tgl_selesai}</span>
                                                    )}
                                                </div>
                                            </div>

                                            <span className="self-start sm:self-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 tabular-nums">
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
                        <h2 className="text-lg font-bold text-[#0F1115]">
                            Ulasan dari Freelancer ({ulasan.length})
                        </h2>

                        {ulasan.length === 0 ? (
                            <div className="rounded-2xl border border-[#E5E7EB] bg-[#F9F9FB] p-6 text-center">
                                <p className="text-sm font-medium text-[#0F1115]">
                                    Belum ada ulasan dari Freelancer.
                                </p>
                                <p className="mt-1 text-xs text-[#5A6270]">
                                    Ulasan muncul setelah kolaborasi proyek selesai dan saling memberi penilaian.
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {ulasan.map((review) => (
                                    <article
                                        key={review.id}
                                        className="rounded-2xl border border-[#E5E7EB] bg-[#F9F9FB] p-5 space-y-2.5"
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <div className="flex items-center gap-1">
                                                {Array.from({ length: 5 }).map((_, idx) => (
                                                    <span
                                                        key={idx}
                                                        className={`material-symbols-outlined text-[16px] ${
                                                            idx < review.rating
                                                                ? 'text-amber-500'
                                                                : 'text-[#D1D5DB]'
                                                        }`}
                                                    >
                                                        star
                                                    </span>
                                                ))}
                                                <span className="ml-1 text-xs font-bold text-[#0F1115] tabular-nums">
                                                    {review.rating.toFixed(1)}
                                                </span>
                                            </div>
                                            <span className="text-[11px] text-[#5A6270]">
                                                {review.tanggal}
                                            </span>
                                        </div>

                                        {review.komentar && (
                                            <p className="text-sm text-[#0F1115] leading-relaxed">
                                                "{review.komentar}"
                                            </p>
                                        )}

                                        <div className="pt-1 text-xs text-[#5A6270]">
                                            Oleh{' '}
                                            {review.pemberi_id ? (
                                                <Link
                                                    href={`/profil/freelancer/${review.pemberi_id}`}
                                                    className="font-semibold text-[#6D28D9] hover:underline"
                                                >
                                                    {review.pemberi_nama}
                                                </Link>
                                            ) : (
                                                <span className="font-semibold text-[#0F1115]">
                                                    {review.pemberi_nama}
                                                </span>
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
