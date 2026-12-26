import JobMateProyekShell from '@/components/proyek/jobmate-proyek-shell';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { type FormEvent, type ReactNode, useState } from 'react';

type ApplicationStatus = 'Dikirim' | 'Under Review' | 'Accepted' | 'Rejected' | 'Ditarik' | 'Ditutup';
type DecisionStatus = 'Under Review' | 'Accepted' | 'Rejected';

interface Freelancer {
    name: string | null;
    bio: string | null;
    total_bulan_pengalaman: number | null;
    tingkat: string | null;
}

function jobStatusLabel(status: string): string {
    const labels: Record<string, string> = {
        draf: 'Draf',
        aktif: 'Aktif',
        ditutup: 'Ditutup',
        dibatalkan: 'Dibatalkan',
    };

    return labels[status] ?? status;
}

interface Applicant {
    id: number;
    proposal: string;
    penawaran_harga: string;
    estimasi_hari: number;
    status: ApplicationStatus;
    created_at: string | null;
    freelancer: Freelancer;
}

interface PaginatedApplicants {
    data: Applicant[];
    current_page: number;
    last_page: number;
    total: number;
    prev_page_url: string | null;
    next_page_url: string | null;
}

interface SelectionNote {
    id: number;
    isi: string;
    waktu_ubah: string | null;
    created_at: string | null;
    updated_at: string | null;
}

interface SelectedApplicant {
    lamaran: {
        id: number;
        proposal: string;
        penawaran_harga: string;
        estimasi_hari: number;
        status: ApplicationStatus;
        waktu_tinjau: string | null;
        created_at: string | null;
    };
    freelancer: Freelancer;
    catatanPelamar: SelectionNote[];
}

interface ApplicantWorkspaceProps {
    lowongan: {
        id: number;
        judul: string;
        status: string;
    };
    lamarans: PaginatedApplicants;
    statistik: Record<string, number>;
    status: ApplicationStatus | '';
    selectedPelamar: SelectedApplicant | null;
}

const statuses: ApplicationStatus[] = ['Dikirim', 'Under Review', 'Accepted', 'Rejected', 'Ditarik', 'Ditutup'];

function formatCurrency(value: string): string {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 2,
    }).format(Number(value));
}

function formatDate(value: string | null): string {
    if (!value) return 'Belum tersedia';

    return new Intl.DateTimeFormat('id-ID', {
        dateStyle: 'medium',
        timeZone: 'Asia/Jakarta',
    }).format(new Date(value));
}

function experienceLabel(months: number | null): string {
    if (months === null) return 'Belum dicantumkan';

    const years = Math.floor(months / 12);
    const remainingMonths = months % 12;

    if (years === 0) return `${remainingMonths} bulan`;
    if (remainingMonths === 0) return `${years} tahun`;

    return `${years} tahun ${remainingMonths} bulan`;
}

function initials(name: string | null): string {
    if (!name) return '?';

    return name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0].toLocaleUpperCase('id-ID'))
        .join('');
}

function statusStyles(status: ApplicationStatus): string {
    if (status === 'Accepted') return 'border-emerald-200 bg-emerald-50 text-emerald-800';
    if (status === 'Rejected' || status === 'Ditutup') return 'border-rose-200 bg-rose-50 text-rose-800';
    if (status === 'Ditarik') return 'border-[#E5E7EB] bg-[#F6F6F9] text-[#5A6270]';
    if (status === 'Under Review') return 'border-amber-200 bg-amber-50 text-amber-800';

    return 'border-[#AED6EB] bg-[#E4F4FC] text-[#09496D]';
}

export default function ApplicantWorkspace({ lowongan, lamarans, statistik, status, selectedPelamar }: ApplicantWorkspaceProps) {
    const [noteToDelete, setNoteToDelete] = useState<SelectionNote | null>(null);
    const [editingNoteId, setEditingNoteId] = useState<number | null>(null);
    const [statusError, setStatusError] = useState<string | null>(null);
    const [updatingStatus, setUpdatingStatus] = useState<DecisionStatus | null>(null);
    const noteForm = useForm({ isi: '' });

    const selected = selectedPelamar;
    const canReview = selected?.lamaran.status === 'Dikirim' || selected?.lamaran.status === 'Under Review';
    const availableDecisions: DecisionStatus[] =
        selected?.lamaran.status === 'Dikirim'
            ? ['Under Review', 'Accepted', 'Rejected']
            : selected?.lamaran.status === 'Under Review'
              ? ['Accepted', 'Rejected']
              : [];

    const applyStatusFilter = (value: ApplicationStatus | '') => {
        router.get(route('lamaran.pelamar.index', { lowonganId: lowongan.id }), value ? { status: value } : {}, {
            preserveScroll: true,
            preserveState: true,
            replace: true,
        });
    };

    const changeStatus = (nextStatus: DecisionStatus) => {
        if (!selected) return;

        setStatusError(null);
        setUpdatingStatus(nextStatus);
        router.patch(
            route('lamaran.pelamar.status', { lowonganId: lowongan.id, lamaran: selected.lamaran.id }),
            { status: nextStatus },
            {
                preserveScroll: true,
                onError: (errors) => setStatusError(errors.status ?? 'Status lamaran tidak berhasil diperbarui.'),
                onFinish: () => setUpdatingStatus(null),
            },
        );
    };

    const submitNote = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!selected) return;

        const options = {
            preserveScroll: true,
            onSuccess: () => {
                noteForm.reset();
                setEditingNoteId(null);
            },
        };

        if (editingNoteId !== null) {
            noteForm.put(
                route('lamaran.pelamar.catatan.update', {
                    lowonganId: lowongan.id,
                    lamaran: selected.lamaran.id,
                    catatan: editingNoteId,
                }),
                options,
            );
        } else {
            noteForm.post(
                route('lamaran.pelamar.catatan.store', {
                    lowonganId: lowongan.id,
                    lamaran: selected.lamaran.id,
                }),
                options,
            );
        }
    };

    const editNote = (note: SelectionNote) => {
        setEditingNoteId(note.id);
        noteForm.setData('isi', note.isi);
        noteForm.clearErrors();
    };

    const cancelNoteEdit = () => {
        setEditingNoteId(null);
        noteForm.reset();
        noteForm.clearErrors();
    };

    const deleteNote = () => {
        if (!selected || !noteToDelete) return;

        router.delete(
            route('lamaran.pelamar.catatan.destroy', {
                lowonganId: lowongan.id,
                lamaran: selected.lamaran.id,
                catatan: noteToDelete.id,
            }),
            {
                preserveScroll: true,
                onFinish: () => setNoteToDelete(null),
            },
        );
    };

    const visitPage = (url: string | null) => {
        if (url) router.visit(url);
    };

    return (
        <JobMateProyekShell activeNav="lamaran" themeVariant="glass">
            <Head title={`Pelamar - ${lowongan.judul}`} />

            <div className="jm-recruit jm-selection">
                <div className="flex flex-col gap-7">
                    {/* Header */}
                    <header className="flex flex-col justify-between gap-4 border-b border-[#E5E7EB] pb-6 lg:flex-row lg:items-end">
                        <div className="min-w-0">
                            <Link
                                href={route('lamaran.pelamar.lowongan')}
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5A6270] transition-colors hover:text-[#09496D]"
                            >
                                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                                    arrow_back
                                </span>
                                <span>Semua lowongan saya</span>
                            </Link>
                            <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#142F40] sm:text-[28px]">{lowongan.judul}</h1>
                            <p className="mt-1 text-sm text-[#5A6270]">
                                Tinjau proposal, perbarui status seleksi, dan simpan catatan internal untuk setiap kandidat.
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-auto">
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-[#F9F9FB] px-3.5 py-1.5 text-xs font-semibold text-[#142F40]">
                                {jobStatusLabel(lowongan.status)} · {lamarans.total} pelamar
                            </span>
                            <Link
                                href={route('lowongan.create')}
                                className="inline-flex items-center gap-1.5 rounded-full bg-[#105B80] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#09496D]"
                            >
                                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                                    add
                                </span>
                                <span>Buat Lowongan</span>
                            </Link>
                        </div>
                    </header>

                    {/* 5 Summary Stats */}
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                        <SummaryCard label="Pelamar Masuk" value={statistik.total ?? 0} icon="groups" accent="violet" />
                        <SummaryCard label="Under Review" value={statistik['Under Review'] ?? 0} icon="schedule" accent="amber" />
                        <SummaryCard label="Diterima" value={statistik.Accepted ?? 0} icon="check_circle" accent="emerald" />
                        <SummaryCard label="Ditolak" value={statistik.Rejected ?? 0} icon="cancel" accent="rose" />
                        <SummaryCard label="Belum Ditinjau" value={statistik.Dikirim ?? 0} icon="description" accent="neutral" />
                    </div>

                    {/* Split Workspace: Applicant List + Detail Panel */}
                    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(300px,0.38fr)_minmax(0,0.62fr)]">
                        {/* Left Column: Applicant List */}
                        <section id="candidate-list" tabIndex={-1} className="min-w-0 rounded-2xl border border-[#E5E7EB] bg-white p-5">
                            <div className="mb-4 flex items-center justify-between gap-3">
                                <h2 className="text-sm font-bold text-[#142F40]">Daftar Pelamar ({lamarans.total})</h2>
                                <span className="text-xs text-[#5A6270]">Urut terbaru</span>
                            </div>

                            <div className="mb-4 flex gap-1.5 overflow-x-auto pb-1">
                                <FilterChip active={!status} onClick={() => applyStatusFilter('')}>
                                    Semua
                                </FilterChip>
                                {statuses.map((item) => (
                                    <FilterChip key={item} active={status === item} onClick={() => applyStatusFilter(item)}>
                                        {item}
                                    </FilterChip>
                                ))}
                            </div>

                            {lamarans.data.length === 0 ? (
                                <div className="rounded-xl border border-dashed border-[#D1D5DB] bg-[#F9F9FB] px-5 py-10 text-center">
                                    <span className="material-symbols-outlined text-[28px] text-[#9CA3AF]" aria-hidden="true">
                                        groups
                                    </span>
                                    <h3 className="mt-2 text-sm font-semibold text-[#142F40]">Belum ada pelamar</h3>
                                    <p className="mt-1 text-xs text-[#5A6270]">
                                        {status ? `Tidak ada lamaran berstatus "${status}".` : 'Pelamar untuk lowongan ini akan tampil di sini.'}
                                    </p>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {lamarans.data.map((applicant) => {
                                        const isSelected = selected?.lamaran.id === applicant.id;
                                        const detailUrl = route('lamaran.pelamar.show', {
                                            lowonganId: lowongan.id,
                                            lamaran: applicant.id,
                                            status: status || undefined,
                                        });

                                        return (
                                            <Link
                                                key={applicant.id}
                                                href={detailUrl}
                                                aria-current={isSelected ? 'page' : undefined}
                                                onSuccess={() => {
                                                    if (matchMedia('(max-width:1023px)').matches)
                                                        requestAnimationFrame(() => document.getElementById('candidate-detail')?.focus());
                                                }}
                                                preserveScroll
                                                className={`block rounded-xl border p-4 transition-colors ${
                                                    isSelected
                                                        ? 'border-[#105B80] bg-[#E4F4FC]/60'
                                                        : 'border-[#E5E7EB] bg-white hover:border-[#78BBDA] hover:bg-[#F9F9FB]'
                                                }`}
                                            >
                                                <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
                                                    <div className="flex min-w-0 flex-1 basis-44 items-center gap-3">
                                                        <Avatar name={applicant.freelancer.name} selected={isSelected} />
                                                        <div className="min-w-0">
                                                            <h3 className="truncate text-sm font-bold text-[#142F40]">
                                                                {applicant.freelancer.name || 'Nama belum tersedia'}
                                                            </h3>
                                                            <p className="truncate text-xs text-[#5A6270]">
                                                                {applicant.freelancer.tingkat || 'Tingkat belum ditetapkan'}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <StatusBadge status={applicant.status} />
                                                </div>

                                                <div className="flex items-center justify-between gap-2 rounded-lg bg-[#F9F9FB] px-3 py-2 text-xs">
                                                    <span className="truncate text-[#5A6270]">
                                                        {experienceLabel(applicant.freelancer.total_bulan_pengalaman)}
                                                    </span>
                                                    <span className="shrink-0 font-semibold text-[#142F40] tabular-nums">
                                                        {formatCurrency(applicant.penawaran_harga)} · {applicant.estimasi_hari} hari
                                                    </span>
                                                </div>

                                                <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-[#5A6270]">{applicant.proposal}</p>
                                            </Link>
                                        );
                                    })}
                                </div>
                            )}

                            {(lamarans.prev_page_url || lamarans.next_page_url) && (
                                <div className="mt-4 flex items-center justify-between border-t border-[#F3F4F6] pt-3 text-xs">
                                    {lamarans.prev_page_url ? (
                                        <button
                                            type="button"
                                            onClick={() => visitPage(lamarans.prev_page_url)}
                                            className="cursor-pointer font-semibold text-[#09496D] hover:underline"
                                        >
                                            Sebelumnya
                                        </button>
                                    ) : (
                                        <span className="text-[#9CA3AF]">Sebelumnya</span>
                                    )}
                                    <span className="text-[#5A6270] tabular-nums">
                                        {lamarans.current_page} / {lamarans.last_page}
                                    </span>
                                    {lamarans.next_page_url ? (
                                        <button
                                            type="button"
                                            onClick={() => visitPage(lamarans.next_page_url)}
                                            className="cursor-pointer font-semibold text-[#09496D] hover:underline"
                                        >
                                            Berikutnya
                                        </button>
                                    ) : (
                                        <span className="text-[#9CA3AF]">Berikutnya</span>
                                    )}
                                </div>
                            )}
                        </section>

                        {/* Right Column: Selected Applicant Detail */}
                        <section id="candidate-detail" tabIndex={-1} className="min-w-0 space-y-5">
                            {selected && (
                                <a className="jm-return lg:hidden" href="#candidate-list">
                                    Kembali ke daftar pelamar
                                </a>
                            )}
                            {!selected ? (
                                <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-dashed border-[#D1D5DB] bg-[#F9F9FB]/70 px-6 py-12 text-center">
                                    <span className="material-symbols-outlined text-[32px] text-[#9CA3AF]" aria-hidden="true">
                                        description
                                    </span>
                                    <h2 className="mt-3 text-sm font-bold text-[#142F40]">Pilih pelamar untuk ditinjau</h2>
                                    <p className="mt-1 max-w-sm text-xs text-[#5A6270]">
                                        Detail proposal, keputusan seleksi, dan catatan privat akan tampil di panel ini.
                                    </p>
                                </div>
                            ) : (
                                <>
                                    {/* Profile Summary Card */}
                                    <section className="rounded-2xl border border-[#E5E7EB] bg-white p-6">
                                        <div className="flex flex-col gap-4 border-b border-[#F3F4F6] pb-4 sm:flex-row sm:items-center">
                                            <Avatar name={selected.freelancer.name} large />
                                            <div className="min-w-0 flex-1">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <h2 className="text-lg font-bold text-[#142F40]">
                                                        {selected.freelancer.name || 'Nama belum tersedia'}
                                                    </h2>
                                                    {selected.freelancer.tingkat && (
                                                        <span className="rounded-full bg-[#E4F4FC] px-2.5 py-0.5 text-xs font-semibold text-[#09496D]">
                                                            {selected.freelancer.tingkat}
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="mt-1 text-xs text-[#5A6270]">Profil Freelancer</p>
                                                <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[#5A6270]">
                                                    {selected.freelancer.bio || 'Freelancer belum menambahkan ringkasan profil.'}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="mt-4 grid grid-cols-2 gap-3">
                                            <Metric label="Pengalaman" value={experienceLabel(selected.freelancer.total_bulan_pengalaman)} />
                                            <Metric label="Lamaran dikirim" value={formatDate(selected.lamaran.created_at)} />
                                        </div>
                                    </section>

                                    {/* Proposal Card */}
                                    <section className="rounded-2xl border border-[#E5E7EB] bg-white p-6">
                                        <div className="mb-4 flex items-center justify-between gap-3">
                                            <h3 className="text-base font-bold text-[#142F40]">Penawaran &amp; Proposal</h3>
                                            <StatusBadge status={selected.lamaran.status} />
                                        </div>
                                        <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                                            <Metric label="Nilai penawaran" value={formatCurrency(selected.lamaran.penawaran_harga)} prominent />
                                            <Metric label="Estimasi pengerjaan" value={`${selected.lamaran.estimasi_hari} hari`} prominent />
                                        </div>
                                        <h4 className="mb-2 text-xs font-semibold tracking-wider text-[#5A6270] uppercase">Surat Lamaran</h4>
                                        <div className="rounded-xl border border-[#E5E7EB] bg-[#F9F9FB] p-4 text-sm leading-relaxed whitespace-pre-wrap text-[#142F40]">
                                            {selected.lamaran.proposal}
                                        </div>
                                    </section>

                                    {/* Decision Card */}
                                    <section className="rounded-2xl border border-[#E5E7EB] bg-white p-6">
                                        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                                            <h3 className="text-base font-bold text-[#142F40]">Keputusan Seleksi</h3>
                                            <span className="text-xs text-[#5A6270]">Status saat ini: {selected.lamaran.status}</span>
                                        </div>
                                        <p className="mb-4 text-xs text-[#5A6270]">
                                            Perubahan status tercatat dan langsung terlihat pada halaman lamaran terkait.
                                        </p>

                                        {canReview && (
                                            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                                                {availableDecisions.includes('Under Review') && (
                                                    <DecisionButton
                                                        label="Under Review"
                                                        selected={selected.lamaran.status === 'Under Review'}
                                                        disabled={updatingStatus !== null}
                                                        tone="amber"
                                                        onClick={() => changeStatus('Under Review')}
                                                    />
                                                )}
                                                {availableDecisions.includes('Accepted') && (
                                                    <DecisionButton
                                                        label="Terima"
                                                        disabled={updatingStatus !== null}
                                                        tone="green"
                                                        onClick={() => changeStatus('Accepted')}
                                                    />
                                                )}
                                                {availableDecisions.includes('Rejected') && (
                                                    <DecisionButton
                                                        label="Tolak"
                                                        disabled={updatingStatus !== null}
                                                        tone="red"
                                                        onClick={() => changeStatus('Rejected')}
                                                    />
                                                )}
                                            </div>
                                        )}

                                        {statusError && <p className="mt-3 text-xs font-medium text-rose-600">{statusError}</p>}

                                        {!canReview && (
                                            <p className="rounded-xl bg-[#F9F9FB] px-3.5 py-2.5 text-xs text-[#5A6270]">
                                                Status ini sudah final dan tidak dapat diubah.
                                            </p>
                                        )}
                                    </section>

                                    {/* Private Notes Card */}
                                    <section className="rounded-2xl border border-[#E5E7EB] bg-white p-6">
                                        <div className="mb-4 flex items-center justify-between gap-3">
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <h3 className="text-base font-bold text-[#142F40]">Catatan Seleksi Privat</h3>
                                                    <span className="rounded-full bg-[#F6F6F9] px-2.5 py-0.5 text-[10px] font-semibold text-[#5A6270]">
                                                        Hanya Anda
                                                    </span>
                                                </div>
                                                <p className="mt-0.5 text-xs text-[#5A6270]">
                                                    Catatan evaluasi ini tidak ditampilkan kepada Freelancer.
                                                </p>
                                            </div>
                                        </div>

                                        {selected.catatanPelamar.length > 0 ? (
                                            <div className="mb-4 space-y-3">
                                                {selected.catatanPelamar.map((note) => (
                                                    <article key={note.id} className="rounded-xl border border-[#E5E7EB] bg-[#F9F9FB] p-4">
                                                        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                                                            <span className="text-[11px] text-[#5A6270]">
                                                                Diperbarui {formatDate(note.waktu_ubah || note.updated_at)}
                                                            </span>
                                                            <div className="flex items-center gap-2">
                                                                <button
                                                                    type="button"
                                                                    onClick={() => editNote(note)}
                                                                    className="cursor-pointer text-xs font-semibold text-[#09496D] hover:underline"
                                                                >
                                                                    Sunting
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => setNoteToDelete(note)}
                                                                    className="text-ws-danger cursor-pointer text-xs font-semibold hover:underline"
                                                                >
                                                                    Hapus
                                                                </button>
                                                            </div>
                                                        </div>
                                                        <p className="text-sm leading-relaxed whitespace-pre-wrap text-[#142F40]">{note.isi}</p>
                                                    </article>
                                                ))}
                                            </div>
                                        ) : (
                                            <p className="mb-4 rounded-xl border border-dashed border-[#D1D5DB] px-4 py-3 text-xs text-[#5A6270]">
                                                Belum ada catatan seleksi untuk pelamar ini.
                                            </p>
                                        )}

                                        <form onSubmit={submitNote} className="space-y-2.5">
                                            <label htmlFor="catatan-seleksi" className="block text-xs font-semibold text-[#142F40]">
                                                {editingNoteId === null ? 'Tambahkan catatan privat' : 'Sunting catatan privat'}
                                            </label>
                                            <textarea
                                                id="catatan-seleksi"
                                                value={noteForm.data.isi}
                                                onChange={(event) => noteForm.setData('isi', event.target.value)}
                                                placeholder="Tulis evaluasi kandidat untuk catatan internal Anda..."
                                                rows={3}
                                                aria-invalid={Boolean(noteForm.errors.isi)}
                                                className="w-full resize-y rounded-xl border border-[#E5E7EB] bg-[#F9F9FB] p-3.5 text-sm text-[#142F40] placeholder-[#9CA3AF] transition-colors focus:border-[#105B80] focus:bg-white focus:ring-2 focus:ring-[#105B80]/15 focus:outline-none"
                                            />
                                            {noteForm.errors.isi && <p className="text-xs text-rose-600">{noteForm.errors.isi}</p>}
                                            <div className="flex items-center justify-end gap-2 pt-1">
                                                {editingNoteId !== null && (
                                                    <button
                                                        type="button"
                                                        onClick={cancelNoteEdit}
                                                        disabled={noteForm.processing}
                                                        className="cursor-pointer rounded-full border border-[#E5E7EB] bg-white px-4 py-2 text-xs font-semibold text-[#374151] hover:bg-[#F9F9FB]"
                                                    >
                                                        Batal
                                                    </button>
                                                )}
                                                <button
                                                    type="submit"
                                                    disabled={noteForm.processing || !noteForm.data.isi.trim()}
                                                    className="cursor-pointer rounded-full bg-[#105B80] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#09496D] disabled:opacity-50"
                                                >
                                                    {noteForm.processing
                                                        ? 'Menyimpan...'
                                                        : editingNoteId === null
                                                          ? 'Simpan Catatan'
                                                          : 'Perbarui Catatan'}
                                                </button>
                                            </div>
                                        </form>
                                    </section>
                                </>
                            )}
                        </section>
                    </div>
                </div>
            </div>

            <Dialog open={noteToDelete !== null} onOpenChange={(open) => !open && setNoteToDelete(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle className="text-ws-ink text-lg font-bold">Hapus catatan seleksi?</DialogTitle>
                        <DialogDescription className="text-ws-soft text-sm">
                            Catatan privat ini akan dihapus permanen. Lamaran dan status seleksi pelamar tidak berubah.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-2">
                        <button
                            type="button"
                            onClick={() => setNoteToDelete(null)}
                            className="border-ws-edge bg-ws-paper text-ws-ink hover:bg-ws-tint cursor-pointer rounded-full border px-4 py-2 text-sm font-semibold"
                        >
                            Batal
                        </button>
                        <button
                            type="button"
                            onClick={deleteNote}
                            disabled={noteToDelete === null}
                            className="cursor-pointer rounded-full bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
                        >
                            Hapus Catatan
                        </button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </JobMateProyekShell>
    );
}

function SummaryCard({
    icon,
    label,
    value,
    accent,
}: {
    icon: string;
    label: string;
    value: number | string;
    accent: 'violet' | 'amber' | 'emerald' | 'rose' | 'neutral';
}) {
    const styles = {
        violet: 'bg-[#E4F4FC] text-[#105B80]',
        amber: 'bg-amber-50 text-amber-700',
        emerald: 'bg-emerald-50 text-emerald-700',
        rose: 'bg-rose-50 text-rose-700',
        neutral: 'bg-[#F6F6F9] text-[#5A6270]',
    };

    return (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#E5E7EB] bg-white px-4 py-3.5">
            <div className="min-w-0">
                <p className="text-xs text-[#5A6270]">{label}</p>
                <p className="mt-0.5 truncate text-base font-bold text-[#142F40] tabular-nums">{value}</p>
            </div>
            <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${styles[accent]}`} aria-hidden="true">
                <span className="material-symbols-outlined text-[18px]">{icon}</span>
            </span>
        </div>
    );
}

function FilterChip({ active, children, onClick }: { active: boolean; children: ReactNode; onClick: () => void }) {
    return (
        <button
            type="button"
            onClick={onClick}
            aria-pressed={active}
            className={`shrink-0 cursor-pointer rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                active ? 'bg-[#105B80] text-white' : 'bg-[#F6F6F9] text-[#5A6270] hover:bg-[#D6EFF9] hover:text-[#09496D]'
            }`}
        >
            {children}
        </button>
    );
}

function Avatar({ name, selected = false, large = false }: { name: string | null; selected?: boolean; large?: boolean }) {
    return (
        <span
            className={`flex shrink-0 items-center justify-center rounded-full font-bold ${
                large ? 'h-14 w-14 text-base' : 'h-10 w-10 text-xs'
            } ${selected ? 'bg-[#105B80] text-white' : 'bg-[#E4F4FC] text-[#09496D]'}`}
            aria-label={name ? `Avatar ${name}` : 'Avatar Freelancer'}
        >
            {initials(name)}
        </span>
    );
}

function StatusBadge({ status }: { status: ApplicationStatus }) {
    return (
        <span className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap ${statusStyles(status)}`}>
            {status}
        </span>
    );
}

function Metric({ label, value, prominent = false }: { label: string; value: string; prominent?: boolean }) {
    return (
        <div className="rounded-xl border border-[#E5E7EB] bg-[#F9F9FB] px-3.5 py-3">
            <p className="text-[11px] font-medium text-[#5A6270]">{label}</p>
            <p className={`mt-0.5 ${prominent ? 'text-base font-bold' : 'text-sm font-semibold'} text-[#142F40] tabular-nums`}>{value}</p>
        </div>
    );
}

function DecisionButton({
    label,
    selected = false,
    disabled,
    tone,
    onClick,
}: {
    label: string;
    selected?: boolean;
    disabled: boolean;
    tone: 'amber' | 'green' | 'red';
    onClick: () => void;
}) {
    const styles = {
        amber: selected ? 'border-amber-400 bg-amber-100 text-amber-900' : 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100',
        green: 'border-[#105B80] bg-[#105B80] text-white hover:bg-[#09496D]',
        red: 'border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100',
    };

    return (
        <button
            type="button"
            onClick={onClick}
            disabled={disabled || selected}
            className={`h-10 cursor-pointer rounded-full border px-4 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${styles[tone]}`}
        >
            {label}
        </button>
    );
}
