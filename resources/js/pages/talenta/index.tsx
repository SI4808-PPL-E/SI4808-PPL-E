import JobMateProyekShell from '@/components/proyek/jobmate-proyek-shell';
import { Head, Link, router } from '@inertiajs/react';
import { Bookmark, CheckCircle2, ExternalLink, Filter, RotateCcw, Search, Send, Star, Users } from 'lucide-react';
import React, { useState } from 'react';

interface KeahlianItem {
    id: number;
    nama: string;
}

interface TingkatItem {
    id: number;
    nama: string;
}

interface TalentaItem {
    id: number;
    user_id: number;
    nama: string;
    foto_url: string | null;
    bio: string;
    status_verifikasi: string;
    total_bulan_pengalaman: number;
    tingkat_pengalaman: TingkatItem | null;
    keahlian: KeahlianItem[];
    rata_rata_rating: number;
    jumlah_ulasan: number;
    is_shortlisted: boolean;
    shortlist_id: number | null;
    profil_url: string;
    undang_url: string | null;
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface TalentaListProp {
    data: TalentaItem[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    links: PaginationLink[];
}

interface IndexProps {
    talentaList: TalentaListProp;
    tingkatList: TingkatItem[];
    keahlianList: KeahlianItem[];
    shortlistCount: number;
    filters: {
        q?: string;
        tingkat?: string;
        skill?: string;
        sort?: string;
    };
}

function formatPengalaman(bulan: number): string {
    if (bulan <= 0) return 'Baru memulai';
    const tahun = Math.floor(bulan / 12);
    const sisaBulan = bulan % 12;
    if (tahun === 0) return `${sisaBulan} bulan`;
    if (sisaBulan === 0) return `${tahun} tahun`;
    return `${tahun} thn ${sisaBulan} bln`;
}

function getInitials(nama: string): string {
    return (
        nama
            .split(/\s+/)
            .filter(Boolean)
            .slice(0, 2)
            .map((p) => p[0]?.toUpperCase() ?? '')
            .join('') || 'TL'
    );
}

export default function TalentaIndex({ talentaList, tingkatList = [], keahlianList = [], shortlistCount = 0, filters = {} }: IndexProps) {
    const [searchQuery, setSearchQuery] = useState(filters.q || '');
    const [selectedTingkat, setSelectedTingkat] = useState(filters.tingkat || '');
    const [selectedSkill, setSelectedSkill] = useState(filters.skill || '');
    const [selectedSort, setSelectedSort] = useState(filters.sort || 'terbaru');
    const [busyId, setBusyId] = useState<number | null>(null);

    const applyFilters = (newParams: Record<string, string>) => {
        const merged = {
            q: searchQuery,
            tingkat: selectedTingkat,
            skill: selectedSkill,
            sort: selectedSort,
            ...newParams,
        };

        const cleanParams = Object.fromEntries(Object.entries(merged).filter(([, v]) => v !== '' && v !== undefined));

        router.get('/talenta', cleanParams, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        applyFilters({ q: searchQuery });
    };

    const handleResetFilters = () => {
        setSearchQuery('');
        setSelectedTingkat('');
        setSelectedSkill('');
        setSelectedSort('terbaru');
        router.get('/talenta', {}, { preserveState: true, preserveScroll: true });
    };

    const handleToggleShortlist = (freelancerProfileId: number) => {
        if (busyId === freelancerProfileId) return;
        setBusyId(freelancerProfileId);
        router.post(
            `/talenta/${freelancerProfileId}/toggle`,
            {},
            {
                preserveScroll: true,
                onFinish: () => setBusyId(null),
            },
        );
    };

    const hasActiveFilters = Boolean(searchQuery || selectedTingkat || selectedSkill || selectedSort !== 'terbaru');

    return (
        <JobMateProyekShell activeNav="lowongan" themeVariant="glass">
            <Head title="Cari Talenta Terverifikasi - JobMate" />

            <div className="jm-recruit jm-talent jm-talent-search">
                <div className="flex flex-col gap-6">
                    {/* Header */}
                    <section className="flex flex-col justify-between gap-4 border-b border-[#D6E6F2] pb-6 sm:flex-row sm:items-center dark:border-slate-800/80">
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight text-[#0F172A] sm:text-[28px] dark:text-slate-100">
                                Penelusuran Talenta
                            </h1>
                            <p className="mt-1 max-w-2xl text-sm text-[#475569] dark:text-slate-400">
                                Temukan mahasiswa dan lulusan baru terverifikasi sesuai keahlian, pengalaman, dan rekam jejak ulasan proyek.
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-3 self-start sm:self-auto">
                            <Link
                                href="/lowongan/kelola"
                                className="inline-flex items-center justify-center gap-2 rounded-full border border-[#CBDCEB] bg-white px-4 py-2.5 text-sm font-semibold text-[#0F172A] transition-colors hover:border-[#105B80] hover:bg-[#F0F8FF] hover:text-[#105B80] dark:border-slate-700/80 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:border-sky-500/60 dark:hover:bg-sky-950/50 dark:hover:text-sky-300"
                            >
                                <span>Kelola Lowongan</span>
                            </Link>
                            <Link
                                href="/talenta/tersimpan"
                                dusk="btn-ke-shortlist"
                                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#105B80] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#09496D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#105B80] dark:bg-[#0EA5E9] dark:text-slate-950 dark:hover:bg-[#38BDF8]"
                            >
                                <Bookmark className="h-4 w-4" aria-hidden="true" />
                                <span>Talenta Tersimpan ({shortlistCount})</span>
                            </Link>
                        </div>
                    </section>

                    {/* Search & Multi-Filter Toolbar */}
                    <section className="jm-toolbar rounded-2xl border border-[#D6E6F2] bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)] dark:border-slate-800/80 dark:bg-[#0C1427]/85 dark:shadow-[0_4px_24px_rgba(2,6,23,0.45)] dark:backdrop-blur-md">
                        <div className="jm-talent-filters flex flex-wrap items-center gap-3">
                            <form onSubmit={handleSearchSubmit} className="relative min-w-0 flex-1 basis-72">
                                <Search
                                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500"
                                    aria-hidden="true"
                                />
                                <input
                                    type="text"
                                    dusk="talenta-search-input"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Cari nama talenta atau ringkasan keahlian..."
                                    aria-label="Cari talenta berdasarkan nama atau bio"
                                    className="w-full rounded-xl border border-[#DCE8F2] bg-[#F5FAFD] py-2.5 pr-4 pl-10 text-sm text-[#0F172A] placeholder-slate-400 transition-colors focus:border-[#105B80] focus:bg-white focus:ring-2 focus:ring-[#105B80]/15 focus:outline-none dark:border-slate-800 dark:bg-[#080E1E]/90 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-[#38BDF8] dark:focus:bg-[#080E1E]"
                                />
                            </form>

                            <div className="jm-talent-selects flex flex-wrap items-center gap-2.5">
                                <div className="flex items-center gap-1.5 text-xs font-medium text-[#475569] dark:text-slate-400">
                                    <Filter className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>Filter:</span>
                                </div>

                                <select
                                    dusk="talenta-tingkat-select"
                                    value={selectedTingkat}
                                    onChange={(e) => {
                                        setSelectedTingkat(e.target.value);
                                        applyFilters({ tingkat: e.target.value });
                                    }}
                                    aria-label="Filter berdasarkan tingkat pengalaman"
                                    className="rounded-xl border border-[#DCE8F2] bg-[#F5FAFD] px-3.5 py-2.5 text-xs font-semibold text-[#0F172A] transition-colors focus:border-[#105B80] focus:bg-white focus:ring-2 focus:ring-[#105B80]/15 focus:outline-none dark:border-slate-800 dark:bg-[#080E1E]/90 dark:text-slate-100 dark:focus:border-[#38BDF8]"
                                >
                                    <option value="">Semua Tingkat</option>
                                    {tingkatList.map((t) => (
                                        <option key={t.id} value={String(t.id)}>
                                            {t.nama}
                                        </option>
                                    ))}
                                </select>

                                <select
                                    dusk="talenta-skill-select"
                                    value={selectedSkill}
                                    onChange={(e) => {
                                        setSelectedSkill(e.target.value);
                                        applyFilters({ skill: e.target.value });
                                    }}
                                    disabled={keahlianList.length === 0}
                                    aria-label="Filter berdasarkan keahlian"
                                    className="rounded-xl border border-[#DCE8F2] bg-[#F5FAFD] px-3.5 py-2.5 text-xs font-semibold text-[#0F172A] transition-colors focus:border-[#105B80] focus:bg-white focus:ring-2 focus:ring-[#105B80]/15 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-800 dark:bg-[#080E1E]/90 dark:text-slate-100 dark:focus:border-[#38BDF8]"
                                >
                                    <option value="">{keahlianList.length > 0 ? 'Semua Keahlian' : 'Keahlian Belum Tersedia'}</option>
                                    {keahlianList.map((k) => (
                                        <option key={k.id} value={String(k.id)}>
                                            {k.nama}
                                        </option>
                                    ))}
                                </select>

                                <select
                                    dusk="talenta-sort-select"
                                    value={selectedSort}
                                    onChange={(e) => {
                                        setSelectedSort(e.target.value);
                                        applyFilters({ sort: e.target.value });
                                    }}
                                    aria-label="Urutkan daftar talenta"
                                    className="rounded-xl border border-[#DCE8F2] bg-[#F5FAFD] px-3.5 py-2.5 text-xs font-semibold text-[#0F172A] transition-colors focus:border-[#105B80] focus:bg-white focus:ring-2 focus:ring-[#105B80]/15 focus:outline-none dark:border-slate-800 dark:bg-[#080E1E]/90 dark:text-slate-100 dark:focus:border-[#38BDF8]"
                                >
                                    <option value="terbaru">Terbaru Bergabung</option>
                                    <option value="rating_tertinggi">Rating Tertinggi</option>
                                    <option value="pengalaman_terbanyak">Pengalaman Terbanyak</option>
                                </select>

                                {hasActiveFilters && (
                                    <button
                                        type="button"
                                        dusk="talenta-reset-filter"
                                        onClick={handleResetFilters}
                                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#CBDCEB] bg-white px-3.5 py-2 text-xs font-semibold text-[#475569] transition-colors hover:border-[#105B80] hover:bg-[#F0F8FF] hover:text-[#105B80] dark:border-slate-700/80 dark:bg-slate-900/80 dark:text-slate-300 dark:hover:border-sky-500/60 dark:hover:bg-sky-950/50 dark:hover:text-sky-300"
                                    >
                                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                                        <span>Reset</span>
                                    </button>
                                )}
                            </div>
                        </div>

                        <div className="mt-3 flex items-center justify-between border-t border-[#D6E6F2] pt-3 text-xs text-[#475569] dark:border-slate-800/80 dark:text-slate-400">
                            <span>
                                Menampilkan <strong className="font-semibold text-[#0F172A] dark:text-slate-100">{talentaList.total}</strong> talenta
                                aktif &amp; terverifikasi
                            </span>
                        </div>
                    </section>

                    {/* Talent Grid or Empty State */}
                    {talentaList.data.length === 0 ? (
                        <div className="rounded-2xl border border-[#D6E6F2] bg-white p-12 text-center shadow-[0_2px_10px_rgba(15,23,42,0.03)] dark:border-slate-800/80 dark:bg-[#0C1427]/85 dark:backdrop-blur-md">
                            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#BAE6FD] bg-[#E0F2FE] text-[#09496D] dark:border-sky-800/50 dark:bg-sky-950/60 dark:text-sky-300">
                                <Users className="h-6 w-6" aria-hidden="true" />
                            </div>
                            <h2 className="text-base font-bold text-[#0F172A] dark:text-slate-100">Talenta tidak ditemukan</h2>
                            <p className="mx-auto mt-1 mb-6 max-w-md text-xs leading-relaxed text-[#475569] dark:text-slate-400">
                                Tidak ada talenta terverifikasi yang cocok dengan kriteria pencarian atau filter saat ini.
                            </p>
                            {hasActiveFilters && (
                                <button
                                    type="button"
                                    onClick={handleResetFilters}
                                    className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#105B80] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#09496D] dark:bg-[#0EA5E9] dark:text-slate-950 dark:hover:bg-[#38BDF8]"
                                >
                                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>Reset Filter</span>
                                </button>
                            )}
                        </div>
                    ) : (
                        <div className="jm-talent-results grid gap-5">
                            {talentaList.data.map((talenta) => {
                                const isBusy = busyId === talenta.id;
                                const visibleSkills = talenta.keahlian.slice(0, 4);
                                const extraSkillsCount = Math.max(0, talenta.keahlian.length - 4);

                                return (
                                    <article
                                        key={talenta.id}
                                        dusk={`talenta-card-${talenta.id}`}
                                        className="flex flex-col justify-between rounded-2xl border border-[#D6E6F2] bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)] transition-colors hover:border-[#105B80]/50 dark:border-slate-800/80 dark:bg-[#0C1427]/85 dark:shadow-[0_4px_24px_rgba(2,6,23,0.45)] dark:backdrop-blur-md dark:hover:border-sky-500/50"
                                    >
                                        <div className="space-y-4">
                                            {/* Identity Header */}
                                            <div className="flex items-start justify-between gap-3">
                                                <div className="flex min-w-0 items-center gap-3">
                                                    {talenta.foto_url ? (
                                                        <img
                                                            src={talenta.foto_url}
                                                            alt={talenta.nama}
                                                            className="jm-avatar h-12 w-12 shrink-0 rounded-full border border-[#D6E6F2] object-cover dark:border-slate-700"
                                                        />
                                                    ) : (
                                                        <div className="jm-avatar flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#BAE6FD] bg-[#E0F2FE] text-sm font-bold text-[#09496D] dark:border-sky-800/50 dark:bg-sky-950/60 dark:text-sky-300">
                                                            {getInitials(talenta.nama)}
                                                        </div>
                                                    )}

                                                    <div className="min-w-0">
                                                        <h2 className="text-base font-bold break-words text-[#0F172A] dark:text-slate-100">
                                                            {talenta.nama}
                                                        </h2>
                                                        <div className="mt-1 flex flex-wrap items-center gap-1.5">
                                                            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700 dark:border-emerald-800/50 dark:bg-emerald-950/50 dark:text-emerald-300">
                                                                <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                                                                <span>Terverifikasi</span>
                                                            </span>
                                                            {talenta.tingkat_pengalaman && (
                                                                <span className="rounded-full border border-[#BAE6FD] bg-[#E0F2FE] px-2 py-0.5 text-xs font-semibold text-[#09496D] dark:border-sky-800/50 dark:bg-sky-950/60 dark:text-sky-300">
                                                                    {talenta.tingkat_pengalaman.nama}
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>

                                                <button
                                                    type="button"
                                                    dusk={`btn-toggle-shortlist-${talenta.id}`}
                                                    disabled={isBusy}
                                                    onClick={() => handleToggleShortlist(talenta.id)}
                                                    aria-label={
                                                        talenta.is_shortlisted
                                                            ? `Hapus ${talenta.nama} dari shortlist`
                                                            : `Simpan ${talenta.nama} ke shortlist`
                                                    }
                                                    title={talenta.is_shortlisted ? 'Tersimpan di Shortlist' : 'Simpan ke Shortlist'}
                                                    aria-pressed={talenta.is_shortlisted}
                                                    aria-busy={isBusy}
                                                    className={`jm-save inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border transition-colors disabled:opacity-50 ${
                                                        talenta.is_shortlisted
                                                            ? 'border-[#105B80] bg-[#105B80] text-white hover:bg-[#09496D] dark:border-[#0EA5E9] dark:bg-[#0EA5E9] dark:text-slate-950 dark:hover:bg-[#38BDF8]'
                                                            : 'border-[#CBDCEB] bg-white text-[#475569] hover:border-[#105B80] hover:bg-[#F0F8FF] hover:text-[#105B80] dark:border-slate-700/80 dark:bg-slate-900/80 dark:text-slate-300 dark:hover:border-sky-500/60 dark:hover:bg-sky-950/50 dark:hover:text-sky-300'
                                                    }`}
                                                >
                                                    <Bookmark
                                                        className="h-4 w-4"
                                                        fill={talenta.is_shortlisted ? 'currentColor' : 'none'}
                                                        aria-hidden="true"
                                                    />
                                                </button>
                                            </div>

                                            {/* Rating & Experience */}
                                            <div className="flex flex-wrap items-center gap-3 text-xs text-[#475569] dark:text-slate-400">
                                                <span className="inline-flex items-center gap-1 font-semibold text-[#0F172A] dark:text-slate-100">
                                                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                                                    {talenta.jumlah_ulasan > 0 && <span>{talenta.rata_rata_rating.toFixed(1)}</span>}
                                                    <span className="font-normal text-[#475569] dark:text-slate-400">
                                                        {talenta.jumlah_ulasan > 0 ? `(${talenta.jumlah_ulasan} ulasan)` : 'Belum ada ulasan'}
                                                    </span>
                                                </span>
                                                <span aria-hidden="true">•</span>
                                                <span>Pengalaman: {formatPengalaman(talenta.total_bulan_pengalaman)}</span>
                                            </div>

                                            {/* Bio */}
                                            <p className="line-clamp-3 text-sm leading-relaxed text-[#475569] dark:text-slate-400">
                                                {talenta.bio || 'Talenta belum menambahkan ringkasan bio profil.'}
                                            </p>

                                            {/* Skill Tags */}
                                            {talenta.keahlian.length > 0 && (
                                                <div className="flex flex-wrap items-center gap-1.5">
                                                    {visibleSkills.map((skill) => (
                                                        <span
                                                            key={skill.id}
                                                            className="rounded-full border border-[#DCE8F2] bg-[#F5FAFD] px-2.5 py-0.5 text-xs font-medium text-[#475569] dark:border-slate-800 dark:bg-[#080E1E]/90 dark:text-slate-300"
                                                        >
                                                            {skill.nama}
                                                        </span>
                                                    ))}
                                                    {extraSkillsCount > 0 && (
                                                        <span className="rounded-full border border-[#DCE8F2] bg-[#F5FAFD] px-2 py-0.5 text-xs font-medium text-[#475569] dark:border-slate-800 dark:bg-[#080E1E]/90 dark:text-slate-400">
                                                            +{extraSkillsCount}
                                                        </span>
                                                    )}
                                                </div>
                                            )}
                                        </div>

                                        {/* Footer Actions */}
                                        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[#D6E6F2] pt-4 dark:border-slate-800/80">
                                            <Link
                                                href={talenta.profil_url}
                                                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-[#CBDCEB] bg-white px-3.5 py-2 text-xs font-semibold text-[#0F172A] transition-colors hover:border-[#105B80] hover:bg-[#F0F8FF] hover:text-[#105B80] dark:border-slate-700/80 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:border-sky-500/60 dark:hover:bg-sky-950/50 dark:hover:text-sky-300"
                                            >
                                                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                                                <span>Profil Publik</span>
                                            </Link>

                                            {talenta.undang_url ? (
                                                <Link
                                                    href={talenta.undang_url}
                                                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#105B80] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#09496D] dark:bg-[#0EA5E9] dark:text-slate-950 dark:hover:bg-[#38BDF8]"
                                                >
                                                    <Send className="h-3.5 w-3.5" aria-hidden="true" />
                                                    <span>Undang</span>
                                                </Link>
                                            ) : (
                                                <button
                                                    type="button"
                                                    disabled
                                                    title="Undangan belum tersedia"
                                                    className="inline-flex flex-1 cursor-not-allowed items-center justify-center gap-1.5 rounded-full border border-[#DCE8F2] bg-[#F5FAFD] px-3.5 py-2 text-xs font-semibold text-slate-400 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-500"
                                                >
                                                    <Send className="h-3.5 w-3.5" aria-hidden="true" />
                                                    <span>Undang</span>
                                                </button>
                                            )}
                                        </div>
                                    </article>
                                );
                            })}
                        </div>
                    )}

                    {/* Pagination */}
                    {talentaList.last_page > 1 && (
                        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#D6E6F2] pt-6 dark:border-slate-800/80">
                            <span className="text-xs text-[#475569] dark:text-slate-400">
                                Menampilkan halaman{' '}
                                <strong className="font-semibold text-[#0F172A] dark:text-slate-100">{talentaList.current_page}</strong> dari{' '}
                                <strong className="font-semibold text-[#0F172A] dark:text-slate-100">{talentaList.last_page}</strong> (
                                {talentaList.total} talenta)
                            </span>
                            <nav aria-label="Halaman talenta" className="flex flex-wrap items-center gap-1.5">
                                {talentaList.links.map((link, idx) => {
                                    if (!link.url) {
                                        return (
                                            <span
                                                key={idx}
                                                className="rounded-full bg-[#F5FAFD] px-3.5 py-1.5 text-xs font-medium text-slate-400 dark:bg-slate-900/60 dark:text-slate-600"
                                                dangerouslySetInnerHTML={{ __html: link.label }}
                                            />
                                        );
                                    }
                                    return (
                                        <Link
                                            key={idx}
                                            href={link.url}
                                            aria-current={link.active ? 'page' : undefined}
                                            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                                                link.active
                                                    ? 'bg-[#105B80] text-white dark:bg-[#0EA5E9] dark:text-slate-950'
                                                    : 'border border-[#CBDCEB] bg-white text-[#0F172A] hover:border-[#105B80] hover:bg-[#F0F8FF] hover:text-[#105B80] dark:border-slate-700/80 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:border-sky-500/60 dark:hover:bg-sky-950/50 dark:hover:text-sky-300'
                                            }`}
                                            dangerouslySetInnerHTML={{ __html: link.label }}
                                        />
                                    );
                                })}
                            </nav>
                        </div>
                    )}
                </div>
            </div>
        </JobMateProyekShell>
    );
}
