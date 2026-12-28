import JobMateProyekShell from '@/components/proyek/jobmate-proyek-shell';
import { Link } from '@inertiajs/react';
import { useState } from 'react';

export interface KlienRecentLowongan {
    id: number;
    judul: string;
    status: string;
    mode: string;
    anggaran_min: number | null;
    anggaran_max: number | null;
    pelamar_count: number;
    created_label: string;
}

export interface KlienRecentProyek {
    id: number;
    status: string;
    harga_disepakati: number;
    freelancer_nama: string;
}

export interface KlienKategoriItem {
    id: number;
    nama: string;
}

export interface KlienSummaryData {
    nama_organisasi: string;
    jenis_organisasi: string;
    alamat: string;
    email_verified?: boolean;
    lowongan_count?: number;
    lowongan_aktif_count?: number;
    lowongan_draf_count?: number;
    pelamar_count?: number;
    proyek_aktif_count?: number;
    proyek_selesai_count?: number;
    recent_lowongan?: KlienRecentLowongan[];
    recent_proyek?: KlienRecentProyek[];
    kategori_list?: KlienKategoriItem[];
}

export interface KlienPengumumanItem {
    id: number;
    judul: string;
    isi: string;
    target: string;
    tanggal_mulai: string;
    tanggal_selesai: string;
}

function getGreetingByHour(): string {
    const hour = new Date().getHours();
    if (hour < 11) return 'Selamat pagi';
    if (hour < 15) return 'Selamat siang';
    if (hour < 18) return 'Selamat sore';
    return 'Selamat malam';
}

function formatRupiah(nominal: number | null): string {
    if (nominal === null || Number.isNaN(nominal)) return '-';
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(nominal);
}

const KATEGORI_ICONS = ['code', 'design_services', 'analytics', 'campaign'];

const DEFAULT_KATEGORI: KlienKategoriItem[] = [
    { id: 1, nama: 'Pengembangan Web & IT' },
    { id: 2, nama: 'Desain UI/UX & Grafis' },
    { id: 3, nama: 'Data & Analitik' },
];

function PengumumanBanner({ pengumuman }: { pengumuman: KlienPengumumanItem[] }) {
    const [aktifIdx, setAktifIdx] = useState(0);
    const [ditutup, setDitutup] = useState(false);
    const item = pengumuman[aktifIdx] ?? pengumuman[0];

    if (ditutup || !item) return null;

    return (
        <section aria-label="Pengumuman" className="relative overflow-hidden rounded-2xl bg-[#103953] p-5 text-white sm:p-6">
            <button
                type="button"
                onClick={() => setDitutup(true)}
                aria-label="Tutup pengumuman"
                className="absolute top-3.5 right-3.5 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-white/70 transition-colors hover:bg-white/10 hover:text-white"
            >
                <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
                    close
                </span>
            </button>

            <div className="flex flex-col gap-3 pr-8">
                <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <span className="rounded-full bg-[#105B80] px-2.5 py-0.5 font-semibold text-white">
                        {item.target === 'Semua' ? 'Pengumuman Resmi' : `Khusus ${item.target}`}
                    </span>
                    <span className="text-white/65">
                        {item.tanggal_mulai} s.d. {item.tanggal_selesai}
                    </span>
                </div>
                <div>
                    <h2 className="text-lg leading-snug font-bold tracking-tight break-words sm:text-xl">{item.judul}</h2>
                    <p className="mt-1 max-w-2xl text-xs leading-relaxed break-words whitespace-pre-line text-white/75 sm:text-sm">{item.isi}</p>
                </div>

                {pengumuman.length > 1 && (
                    <div className="flex items-center gap-1.5" role="group" aria-label="Navigasi pengumuman">
                        {pengumuman.map((p, idx) => (
                            <button
                                key={p.id}
                                type="button"
                                onClick={() => setAktifIdx(idx)}
                                aria-label={`Pengumuman ${idx + 1}`}
                                aria-current={p.id === item.id}
                                className={`h-1.5 cursor-pointer rounded-full transition-all ${p.id === item.id ? 'w-5 bg-white' : 'w-2 bg-white/30 hover:bg-white/50'}`}
                            />
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
}

export default function KlienDashboard({
    userName,
    klienSummary,
    pengumuman = [],
}: {
    userName: string;
    klienSummary: KlienSummaryData | null;
    pengumuman?: KlienPengumumanItem[];
}) {
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

    const namaOrganisasi = klienSummary?.nama_organisasi && klienSummary.nama_organisasi !== '-' ? klienSummary.nama_organisasi : userName;
    const greeting = getGreetingByHour();

    const lowonganCount = klienSummary?.lowongan_count ?? 0;
    const lowonganAktifCount = klienSummary?.lowongan_aktif_count ?? 0;
    const pelamarCount = klienSummary?.pelamar_count ?? 0;
    const proyekAktifCount = klienSummary?.proyek_aktif_count ?? 0;
    const proyekSelesaiCount = klienSummary?.proyek_selesai_count ?? 0;
    const profilLengkap = Boolean(
        klienSummary?.nama_organisasi && klienSummary.nama_organisasi !== '-' && klienSummary?.alamat && klienSummary.alamat !== '-',
    );

    const recentLowongan = klienSummary?.recent_lowongan ?? [];
    const recentProyek = klienSummary?.recent_proyek ?? [];
    const kategoriList = (klienSummary?.kategori_list && klienSummary.kategori_list.length > 0 ? klienSummary.kategori_list : DEFAULT_KATEGORI).slice(
        0,
        3,
    );

    return (
        <JobMateProyekShell activeNav="dashboard" themeVariant="glass">
            <div className="jm-home flex-1">
                <div className="flex flex-col gap-12">
                    {/* Row 1: Greeting + Primary CTA */}
                    <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight text-[#142F40] sm:text-[30px]">
                                {greeting}, {namaOrganisasi}
                            </h1>
                            <p className="mt-1 text-sm text-[#5A6270]">
                                Kelola lowongan, tinjau pelamar, dan pantau progres proyek Anda dari satu tempat.
                            </p>
                        </div>

                        <Link
                            href="/lowongan/buat"
                            className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-full bg-[#105B80] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0A496B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#105B80] sm:self-auto"
                        >
                            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                                add
                            </span>
                            <span>Buat Lowongan</span>
                        </Link>
                    </section>

                    <PengumumanBanner pengumuman={pengumuman} />

                    {/* Row 2: Langkah awal sebelum merekrut (Upwork 3-card readiness strip) */}
                    <section className="space-y-4">
                        <h2 className="text-xl font-semibold tracking-tight text-[#142F40]">Langkah awal sebelum merekrut</h2>

                        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                            {/* Card 1: Profil Organisasi */}
                            <div
                                className={`flex flex-col justify-between rounded-2xl border p-5 transition-colors ${
                                    profilLengkap ? 'border-[#E5E7EB] bg-[#F0FAFF]/90' : 'border-[#E5E7EB] bg-white hover:border-[#91C3D8]'
                                }`}
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div>
                                        <p className="text-xs font-medium text-[#5A6270]">Identitas usaha</p>
                                        {profilLengkap ? (
                                            <p className="mt-1.5 inline-flex items-center gap-1.5 text-base font-semibold text-[#5A6270]">
                                                <span className="material-symbols-outlined text-[18px] text-emerald-600" aria-hidden="true">
                                                    check_circle
                                                </span>
                                                Profil organisasi lengkap
                                            </p>
                                        ) : (
                                            <Link
                                                href="/settings/profile"
                                                className="mt-1.5 inline-block text-base font-semibold text-[#142F40] underline underline-offset-4 hover:text-[#0A496B]"
                                            >
                                                Lengkapi informasi akun
                                            </Link>
                                        )}
                                    </div>
                                    <span className="material-symbols-outlined text-[24px] text-[#5A6270]" aria-hidden="true">
                                        apartment
                                    </span>
                                </div>
                                <p className="mt-3 text-xs leading-relaxed text-[#5A6270]">
                                    {profilLengkap
                                        ? `${namaOrganisasi} · ${klienSummary?.alamat}`
                                        : 'Pastikan nama usaha dan informasi kontak Anda jelas bagi calon talenta.'}
                                </p>
                            </div>

                            {/* Card 2: Publikasikan Lowongan */}
                            <div
                                className={`flex flex-col justify-between rounded-2xl border p-5 transition-colors ${
                                    lowonganAktifCount > 0 ? 'border-[#E5E7EB] bg-[#F0FAFF]/90' : 'border-[#E5E7EB] bg-white hover:border-[#91C3D8]'
                                }`}
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div>
                                        <p className="text-xs font-medium text-[#5A6270]">Langkah publikasi</p>
                                        {lowonganAktifCount > 0 ? (
                                            <p className="mt-1.5 inline-flex items-center gap-1.5 text-base font-semibold text-[#142F40]">
                                                <span className="material-symbols-outlined text-[18px] text-emerald-600" aria-hidden="true">
                                                    check_circle
                                                </span>
                                                {lowonganAktifCount} lowongan aktif
                                            </p>
                                        ) : (
                                            <Link
                                                href="/lowongan/buat"
                                                className="mt-1.5 inline-block text-base font-semibold text-[#142F40] underline underline-offset-4 hover:text-[#0A496B]"
                                            >
                                                Publikasikan lowongan pertama
                                            </Link>
                                        )}
                                    </div>
                                    <span className="material-symbols-outlined text-[24px] text-[#5A6270]" aria-hidden="true">
                                        post_add
                                    </span>
                                </div>
                                <p className="mt-3 text-xs leading-relaxed text-[#5A6270]">
                                    {lowonganCount > 0
                                        ? `Total ${lowonganCount} lowongan terdaftar pada akun organisasi Anda.`
                                        : 'Jelaskan kebutuhan proyek atau posisi kerja agar talenta terverifikasi dapat melamar.'}
                                </p>
                            </div>

                            {/* Card 3: Pelamar & Proyek */}
                            <div className="flex flex-col justify-between rounded-2xl border border-[#E5E7EB] bg-white p-5 transition-colors hover:border-[#91C3D8]">
                                <div className="flex items-start justify-between gap-3">
                                    <div>
                                        <p className="text-xs font-medium text-[#5A6270]">Rekrutmen &amp; proyek</p>
                                        <Link
                                            href={pelamarCount > 0 ? route('lamaran.pelamar.lowongan') : '/proyek'}
                                            className="mt-1.5 inline-block text-base font-semibold text-[#142F40] underline underline-offset-4 hover:text-[#0A496B]"
                                        >
                                            {pelamarCount > 0
                                                ? `Tinjau ${pelamarCount} pelamar masuk`
                                                : proyekAktifCount > 0
                                                  ? `Pantau ${proyekAktifCount} proyek berjalan`
                                                  : 'Siap menerima pelamar'}
                                        </Link>
                                    </div>
                                    <span className="material-symbols-outlined text-[24px] text-[#5A6270]" aria-hidden="true">
                                        groups
                                    </span>
                                </div>
                                <p className="mt-3 text-xs leading-relaxed text-[#5A6270]">
                                    {proyekAktifCount > 0 || proyekSelesaiCount > 0
                                        ? `${proyekAktifCount} proyek berjalan · ${proyekSelesaiCount} proyek selesai.`
                                        : 'Bandingkan portofolio pelamar lalu kelola milestone kerja secara transparan.'}
                                </p>
                            </div>
                        </div>
                    </section>

                    {/* Row 3: Ringkasan (Upwork Overview with Grid/List Toggle + "+ Buat Lowongan" card) */}
                    <section className="space-y-4">
                        <div className="flex items-center justify-between gap-4">
                            <h2 className="text-xl font-semibold tracking-tight text-[#142F40]">Ringkasan</h2>

                            <div
                                role="group"
                                aria-label="Mode tampilan ringkasan"
                                className="inline-flex items-center gap-1 rounded-full border border-[#E5E7EB] bg-[#F6F6F9] p-1"
                            >
                                <button
                                    type="button"
                                    onClick={() => setViewMode('grid')}
                                    aria-pressed={viewMode === 'grid'}
                                    aria-label="Tampilan kartu"
                                    className={`inline-flex h-8 w-10 cursor-pointer items-center justify-center rounded-full transition-colors ${
                                        viewMode === 'grid' ? 'bg-white text-[#142F40] shadow-xs' : 'text-[#5A6270] hover:text-[#142F40]'
                                    }`}
                                >
                                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                                        grid_view
                                    </span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setViewMode('list')}
                                    aria-pressed={viewMode === 'list'}
                                    aria-label="Tampilan daftar"
                                    className={`inline-flex h-8 w-10 cursor-pointer items-center justify-center rounded-full transition-colors ${
                                        viewMode === 'list' ? 'bg-white text-[#142F40] shadow-xs' : 'text-[#5A6270] hover:text-[#142F40]'
                                    }`}
                                >
                                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                                        view_list
                                    </span>
                                </button>
                            </div>
                        </div>

                        <div className={viewMode === 'grid' ? 'grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3' : 'flex flex-col gap-3'}>
                            {recentLowongan.map((item) => (
                                <div
                                    key={`lowongan-${item.id}`}
                                    className={`flex justify-between rounded-2xl border border-[#E5E7EB] bg-white p-6 transition-colors hover:border-[#91C3D8] ${
                                        viewMode === 'grid' ? 'min-h-[220px] flex-col' : 'flex-col gap-4 sm:flex-row sm:items-center'
                                    }`}
                                >
                                    <div>
                                        <div className="flex items-center justify-between gap-2">
                                            <span
                                                className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                                                    item.status === 'Aktif' ? 'bg-[#E3F2FA] text-[#0A496B]' : 'bg-[#F3F4F6] text-[#5A6270]'
                                                }`}
                                            >
                                                {item.status}
                                            </span>
                                            <span className="text-xs text-[#5A6270]">{item.created_label}</span>
                                        </div>

                                        <h3 className="mt-3 text-base font-bold text-[#142F40]">{item.judul}</h3>
                                        <p className="mt-1 text-xs text-[#5A6270]">
                                            {item.mode} · {item.pelamar_count} pelamar
                                            {item.anggaran_min !== null ? ` · ${formatRupiah(item.anggaran_min)}` : ''}
                                        </p>
                                    </div>

                                    <div className={viewMode === 'grid' ? 'mt-5 pt-2' : 'shrink-0'}>
                                        <Link
                                            href={route('lamaran.pelamar.index', item.id)}
                                            className="inline-flex w-full items-center justify-center rounded-full border border-[#105B80] px-4 py-2 text-xs font-semibold text-[#0A496B] transition-colors hover:bg-[#E3F2FA] sm:w-auto"
                                        >
                                            Lihat Pelamar
                                        </Link>
                                    </div>
                                </div>
                            ))}

                            {recentProyek.map((proyek) => (
                                <div
                                    key={`proyek-${proyek.id}`}
                                    className={`flex justify-between rounded-2xl border border-[#E5E7EB] bg-white p-6 transition-colors hover:border-[#91C3D8] ${
                                        viewMode === 'grid' ? 'min-h-[220px] flex-col' : 'flex-col gap-4 sm:flex-row sm:items-center'
                                    }`}
                                >
                                    <div>
                                        <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                                            Proyek · {proyek.status}
                                        </span>
                                        <h3 className="mt-3 text-base font-bold text-[#142F40]">Proyek #PRJ-{String(proyek.id).padStart(4, '0')}</h3>
                                        <p className="mt-1 text-xs text-[#5A6270]">
                                            Talenta: {proyek.freelancer_nama} · {formatRupiah(proyek.harga_disepakati)}
                                        </p>
                                    </div>

                                    <div className={viewMode === 'grid' ? 'mt-5 pt-2' : 'shrink-0'}>
                                        <Link
                                            href={`/proyek/${proyek.id}`}
                                            className="inline-flex w-full items-center justify-center rounded-full border border-[#105B80] px-4 py-2 text-xs font-semibold text-[#0A496B] transition-colors hover:bg-[#E3F2FA] sm:w-auto"
                                        >
                                            Buka Papan Milestone
                                        </Link>
                                    </div>
                                </div>
                            ))}

                            {/* Signature Upwork "+ Buat Lowongan" Card */}
                            <Link
                                href="/lowongan/buat"
                                className={`group border-ws-edge bg-ws-tint hover:border-ws-action flex items-center justify-center rounded-2xl border border-dashed p-6 text-center transition-colors ${
                                    viewMode === 'grid'
                                        ? recentLowongan.length + recentProyek.length === 0
                                            ? 'min-h-[220px] md:col-span-2 lg:col-span-3'
                                            : 'min-h-[220px]'
                                        : 'py-5'
                                }`}
                            >
                                <div className="text-ws-ink group-hover:text-ws-action flex items-center gap-2 text-sm font-semibold">
                                    <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                                        add
                                    </span>
                                    <span>Buat lowongan baru</span>
                                </div>
                            </Link>
                        </div>
                    </section>

                    {/* Row 4: Jelajahi kategori keahlian (Upwork Dark Guided Card + Category Cards) */}
                    <section className="space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <h2 className="text-xl font-semibold tracking-tight text-[#142F40]">Temukan talenta sesuai kategori kebutuhan</h2>
                            <Link
                                href={route('lamaran.pelamar.lowongan')}
                                className="hover:text-ws-ink inline-flex items-center gap-1 text-sm font-semibold text-[#0A496B]"
                            >
                                <span>Lihat lowongan &amp; pelamar</span>
                                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                                    arrow_forward
                                </span>
                            </Link>
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            {/* Dark Guided Card */}
                            <div className="flex min-h-[230px] flex-col justify-between rounded-2xl bg-[#103953] p-6 text-white">
                                <div>
                                    <p className="text-xs font-medium text-[#A1A1AA]">Panduan cepat</p>
                                    <h3 className="mt-2.5 text-lg leading-snug font-bold text-white">
                                        Rekrut mahasiswa &amp; lulusan baru terverifikasi sesuai anggaran proyek Anda.
                                    </h3>
                                </div>
                                <div className="mt-5">
                                    <Link
                                        href="/lowongan/buat"
                                        className="inline-flex items-center justify-center rounded-full bg-white px-4 py-2 text-xs font-bold text-[#142F40] transition-colors hover:bg-[#F3F4F6]"
                                    >
                                        Pasang Lowongan
                                    </Link>
                                </div>
                            </div>

                            {/* Category Cards */}
                            {kategoriList.map((kategori, idx) => (
                                <Link
                                    key={kategori.id}
                                    href="/lowongan/buat"
                                    className="group flex min-h-[230px] flex-col items-center justify-center gap-4 rounded-2xl border border-[#E5E7EB] bg-white p-6 text-center transition-all hover:border-[#91C3D8] hover:shadow-[0_12px_28px_-16px_rgba(16,91,128,0.28)]"
                                >
                                    <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E3F2FA] text-[#105B80] transition-transform duration-200 group-hover:scale-105">
                                        <span className="material-symbols-outlined text-[32px]" aria-hidden="true">
                                            {KATEGORI_ICONS[idx % KATEGORI_ICONS.length]}
                                        </span>
                                    </span>
                                    <span className="text-ws-ink group-hover:text-ws-action text-base font-semibold">{kategori.nama}</span>
                                </Link>
                            ))}
                        </div>
                    </section>

                    {/* Row 5: Panduan & sumber daya (Upwork Help and resources) */}
                    <section className="space-y-4">
                        <h2 className="text-xl font-semibold tracking-tight text-[#142F40]">Panduan &amp; sumber daya</h2>

                        <div className="flex flex-col justify-between gap-6 rounded-2xl border border-[#E5E7EB] bg-white p-6 sm:flex-row sm:items-center sm:p-8">
                            <div>
                                <p className="text-xs font-semibold text-[#0A496B]">Mulai bekerja sama</p>
                                <h3 className="mt-1.5 text-lg font-bold text-[#142F40]">
                                    Terhubung dengan talenta yang tepat dan pantau setiap milestone proyek
                                </h3>
                                <div className="mt-4">
                                    <Link
                                        href="/proyek"
                                        className="inline-flex items-center justify-center rounded-full border border-[#E5E7EB] bg-white px-4 py-2 text-xs font-semibold text-[#0A496B] transition-colors hover:border-[#91C3D8] hover:bg-[#E3F2FA]"
                                    >
                                        Buka Daftar Proyek
                                    </Link>
                                </div>
                            </div>

                            <span
                                className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#E3F2FA] text-[#105B80]"
                                aria-hidden="true"
                            >
                                <span className="material-symbols-outlined text-[34px]">rocket_launch</span>
                            </span>
                        </div>

                        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                            <Link
                                href="/lowongan/buat"
                                className="group flex items-center justify-between gap-4 rounded-2xl border border-[#E5E7EB] bg-white p-5 transition-colors hover:border-[#91C3D8]"
                            >
                                <div>
                                    <p className="text-xs font-medium text-[#5A6270]">Pasang Lowongan</p>
                                    <p className="text-ws-ink group-hover:text-ws-action mt-1 text-sm font-bold">
                                        Buat lowongan baru untuk proyek atau karier
                                    </p>
                                </div>
                                <span
                                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E3F2FA] text-[#105B80]"
                                    aria-hidden="true"
                                >
                                    <span className="material-symbols-outlined text-[22px]">work_outline</span>
                                </span>
                            </Link>

                            <Link
                                href={route('lamaran.pelamar.lowongan')}
                                className="group flex items-center justify-between gap-4 rounded-2xl border border-[#E5E7EB] bg-white p-5 transition-colors hover:border-[#91C3D8]"
                            >
                                <div>
                                    <p className="text-xs font-medium text-[#5A6270]">Seleksi Pelamar</p>
                                    <p className="text-ws-ink group-hover:text-ws-action mt-1 text-sm font-bold">
                                        Tinjau portofolio dan pilih talenta terbaik
                                    </p>
                                </div>
                                <span
                                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E3F2FA] text-[#105B80]"
                                    aria-hidden="true"
                                >
                                    <span className="material-symbols-outlined text-[22px]">fact_check</span>
                                </span>
                            </Link>

                            <Link
                                href="/ulasan"
                                className="group flex items-center justify-between gap-4 rounded-2xl border border-[#E5E7EB] bg-white p-5 transition-colors hover:border-[#91C3D8]"
                            >
                                <div>
                                    <p className="text-xs font-medium text-[#5A6270]">Reputasi &amp; Ulasan</p>
                                    <p className="text-ws-ink group-hover:text-ws-action mt-1 text-sm font-bold">
                                        Berikan ulasan untuk proyek yang telah selesai
                                    </p>
                                </div>
                                <span
                                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E3F2FA] text-[#105B80]"
                                    aria-hidden="true"
                                >
                                    <span className="material-symbols-outlined text-[22px]">star</span>
                                </span>
                            </Link>
                        </div>
                    </section>
                </div>
            </div>
        </JobMateProyekShell>
    );
}
