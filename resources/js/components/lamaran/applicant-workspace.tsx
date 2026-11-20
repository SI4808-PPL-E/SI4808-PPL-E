import { ModuleFooter, ModuleHeader } from '@/components/lamaran/module-chrome';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    ArrowLeft,
    ArrowRight,
    BriefcaseBusiness,
    Check,
    ChevronRight,
    CircleCheck,
    CircleX,
    Clock3,
    ExternalLink,
    FileText,
    LockKeyhole,
    Pencil,
    PlusCircle,
    Save,
    ShieldCheck,
    Trash2,
    UsersRound,
} from 'lucide-react';
import { useState, type FormEvent, type ReactNode } from 'react';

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
        aktif: 'Sedang Menerima Lamaran',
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
    if (status === 'Ditarik') return 'border-slate-200 bg-slate-100 text-slate-600';
    if (status === 'Under Review') return 'border-amber-200 bg-amber-50 text-amber-800';

    return 'border-teal-200 bg-teal-50 text-teal-800';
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
        <div className="flex min-h-screen flex-col bg-[#f5f9f9] text-[#183638]">
            <Head title={`Pelamar - ${lowongan.judul}`} />
            <ModuleHeader audience="client" activePage="pelamar" />

            <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 pb-10 sm:px-6 lg:px-8">
                <div className="-mx-4 border-b border-[#e4eceb] bg-white px-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
                    <div className="mx-auto max-w-[1280px] py-3">
                        <div className="flex items-center gap-2 text-xs text-[#52696a]">
                            <Link href="/dashboard" className="hover:text-[#006a62]">
                                Portal Klien
                            </Link>
                            <ChevronRight className="size-3.5" />
                            <Link href="/lowongan" className="hover:text-[#006a62]">
                                Manajemen Pekerjaan
                            </Link>
                            <ChevronRight className="size-3.5" />
                            <span className="font-medium text-[#06494a]">Kelola Pelamar</span>
                        </div>
                    </div>
                </div>

                <section className="mb-5 rounded-b-2xl bg-white px-4 py-5 shadow-sm sm:px-6">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                        <div>
                            <div className="mb-2 flex flex-wrap items-center gap-2">
                                <span className="h-7 w-1.5 rounded-full bg-[#70e4d7]" />
                                <h1 className="text-xl font-bold tracking-tight text-[#06494a] sm:text-2xl">Kelola Pelamar &amp; Seleksi Kandidat</h1>
                                <Badge className="border-0 bg-[#e6f4f2] text-[10px] font-semibold tracking-wide text-[#075451] uppercase">
                                    Modul 4 · UC-18 &amp; UC-35
                                </Badge>
                            </div>
                            <p className="ml-3.5 max-w-3xl text-sm text-[#52696a]">
                                Tinjau lamaran, perbarui status, dan kelola catatan seleksi privat untuk lowongan Anda.
                            </p>
                            <div className="mt-3 ml-3.5 flex flex-wrap gap-2">
                                <Link
                                    href={route('lowongan.show', { lowongan: lowongan.id })}
                                    className="inline-flex items-center gap-1.5 rounded-full bg-[#f0f5f4] px-3.5 py-2 text-xs font-semibold text-[#315d5b] transition hover:bg-[#e3efed]"
                                >
                                    <ExternalLink className="size-3.5" />
                                    Lihat Detail Lowongan
                                </Link>
                                <Link
                                    href={route('lowongan.create')}
                                    className="inline-flex items-center gap-1.5 rounded-full bg-[#08736d] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#06494a]"
                                >
                                    <PlusCircle className="size-3.5" />
                                    Buka Lowongan Baru
                                </Link>
                            </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-3 rounded-xl bg-[#f0f5f4] p-3">
                            <span className="flex size-11 items-center justify-center rounded-xl bg-[#06494a] text-[#8af2e6]">
                                <BriefcaseBusiness className="size-5" />
                            </span>
                            <div className="min-w-0">
                                <p className="text-[10px] font-bold tracking-wider text-[#08736d] uppercase">Lowongan</p>
                                <p className="max-w-sm truncate text-sm font-semibold text-[#183638]">{lowongan.judul}</p>
                                <div className="mt-1 flex items-center gap-2">
                                    <Badge variant="outline" className="border-[#d5e8e5] bg-white text-[10px] text-[#426462]">
                                        {jobStatusLabel(lowongan.status)}
                                    </Badge>
                                    <span className="text-xs text-[#52696a]">{lamarans.total} pelamar</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                    <SummaryCard icon={<UsersRound className="size-5" />} label="Pelamar Masuk" value={statistik.total} color="teal" />
                    <SummaryCard icon={<Clock3 className="size-5" />} label="Under Review" value={statistik['Under Review'] ?? 0} color="amber" />
                    <SummaryCard icon={<CircleCheck className="size-5" />} label="Diterima" value={statistik.Accepted ?? 0} color="green" />
                    <SummaryCard icon={<CircleX className="size-5" />} label="Ditolak" value={statistik.Rejected ?? 0} color="red" />
                    <SummaryCard icon={<FileText className="size-5" />} label="Belum Ditinjau" value={statistik.Dikirim ?? 0} color="slate" />
                </div>

                <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(280px,0.38fr)_minmax(0,0.62fr)]">
                    <section className="min-w-0">
                        <div className="rounded-2xl bg-white p-4 shadow-sm sm:p-5">
                            <div className="mb-4 flex items-center justify-between gap-3">
                                <h2 className="flex items-center gap-2 font-semibold text-[#06494a]">
                                    <UsersRound className="size-4 text-[#08736d]" />
                                    Daftar Pelamar ({lamarans.total})
                                </h2>
                                <span className="text-[11px] text-[#52696a]">Urut terbaru</span>
                            </div>
                            <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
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
                                <div className="rounded-xl border border-dashed border-[#cfdcda] px-5 py-10 text-center">
                                    <UsersRound className="mx-auto mb-3 size-8 text-[#8aa2a1]" />
                                    <h3 className="text-sm font-semibold text-[#183638]">Belum ada pelamar</h3>
                                    <p className="mt-1 text-xs text-[#52696a]">
                                        {status ? `Tidak ada lamaran berstatus “${status}”.` : 'Pelamar untuk lowongan ini akan tampil di sini.'}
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
                                                preserveScroll
                                                className={`block rounded-xl border p-3.5 transition hover:-translate-y-0.5 hover:shadow-md ${
                                                    isSelected
                                                        ? 'border-[#78d8ce] bg-gradient-to-r from-[#e8f8f6] to-white shadow-sm'
                                                        : 'border-[#edf1f0] bg-white hover:border-[#c5e7e2]'
                                                }`}
                                            >
                                                <div className="mb-3 flex items-start justify-between gap-2">
                                                    <div className="flex min-w-0 items-center gap-3">
                                                        <Avatar name={applicant.freelancer.name} selected={isSelected} />
                                                        <div className="min-w-0">
                                                            <h3 className="truncate text-sm font-semibold text-[#183638]">
                                                                {applicant.freelancer.name || 'Nama belum tersedia'}
                                                            </h3>
                                                            <p className="mt-0.5 truncate text-xs text-[#52696a]">
                                                                {applicant.freelancer.tingkat || 'Tingkat belum ditetapkan'}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <StatusBadge status={applicant.status} />
                                                </div>
                                                <div className="flex items-center justify-between gap-2 rounded-lg bg-[#f2f6f5] px-3 py-2.5">
                                                    <p className="truncate text-xs text-[#52696a]">
                                                        {experienceLabel(applicant.freelancer.total_bulan_pengalaman)}
                                                    </p>
                                                    <p className="shrink-0 text-right text-xs font-semibold text-[#06494a]">
                                                        {formatCurrency(applicant.penawaran_harga)}
                                                        <span className="font-normal text-[#52696a]"> · {applicant.estimasi_hari} hari</span>
                                                    </p>
                                                </div>
                                                <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-[#52696a]">{applicant.proposal}</p>
                                            </Link>
                                        );
                                    })}
                                </div>
                            )}

                            {(lamarans.prev_page_url || lamarans.next_page_url) && (
                                <div className="mt-4 flex items-center justify-between border-t border-[#edf1f0] pt-3 text-xs">
                                    {lamarans.prev_page_url ? (
                                        <button
                                            type="button"
                                            onClick={() => visitPage(lamarans.prev_page_url)}
                                            className="inline-flex items-center gap-1 font-semibold text-[#08736d] hover:underline"
                                        >
                                            <ArrowLeft className="size-3.5" />
                                            Sebelumnya
                                        </button>
                                    ) : (
                                        <span className="text-[#52696a]">Sebelumnya</span>
                                    )}
                                    <span className="text-[#52696a]">
                                        {lamarans.current_page} / {lamarans.last_page}
                                    </span>
                                    {lamarans.next_page_url ? (
                                        <button
                                            type="button"
                                            onClick={() => visitPage(lamarans.next_page_url)}
                                            className="inline-flex items-center gap-1 font-semibold text-[#08736d] hover:underline"
                                        >
                                            Berikutnya
                                            <ArrowRight className="size-3.5" />
                                        </button>
                                    ) : (
                                        <span className="text-[#52696a]">Berikutnya</span>
                                    )}
                                </div>
                            )}
                        </div>
                    </section>

                    <section className="min-w-0 space-y-4">
                        {!selected ? (
                            <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl bg-white px-6 py-12 text-center shadow-sm">
                                <FileText className="mb-3 size-9 text-[#78aaa5]" />
                                <h2 className="font-semibold text-[#06494a]">Pilih pelamar untuk ditinjau</h2>
                                <p className="mt-1 max-w-sm text-sm text-[#52696a]">
                                    Detail proposal, keputusan seleksi, dan catatan privat akan tampil di panel ini.
                                </p>
                            </div>
                        ) : (
                            <>
                                <section className="rounded-2xl bg-white p-5 shadow-sm">
                                    <div className="flex flex-col gap-4 border-b border-[#edf1f0] pb-4 sm:flex-row sm:items-center">
                                        <Avatar name={selected.freelancer.name} large />
                                        <div className="min-w-0 flex-1">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <h2 className="text-lg font-bold text-[#06494a]">
                                                    {selected.freelancer.name || 'Nama belum tersedia'}
                                                </h2>
                                                {selected.freelancer.tingkat && (
                                                    <Badge className="border-0 bg-[#d9f5ef] text-xs text-[#075451]">
                                                        {selected.freelancer.tingkat}
                                                    </Badge>
                                                )}
                                            </div>
                                            <p className="mt-1 flex items-center gap-1.5 text-xs text-[#52696a]">
                                                <ShieldCheck className="size-3.5 text-[#08736d]" />
                                                Profil Freelancer
                                            </p>
                                            <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[#52696a]">
                                                {selected.freelancer.bio || 'Freelancer belum menambahkan ringkasan profil.'}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="mt-4 grid grid-cols-2 gap-3">
                                        <Metric label="Pengalaman" value={experienceLabel(selected.freelancer.total_bulan_pengalaman)} />
                                        <Metric label="Lamaran dikirim" value={formatDate(selected.lamaran.created_at)} />
                                    </div>
                                </section>

                                <section className="rounded-2xl bg-white p-5 shadow-sm">
                                    <div className="mb-4 flex items-center justify-between gap-3">
                                        <h3 className="flex items-center gap-2 font-semibold text-[#06494a]">
                                            <FileText className="size-4 text-[#08736d]" />
                                            Penawaran &amp; Proposal
                                        </h3>
                                        <StatusBadge status={selected.lamaran.status} />
                                    </div>
                                    <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                                        <Metric label="Nilai penawaran" value={formatCurrency(selected.lamaran.penawaran_harga)} prominent />
                                        <Metric label="Estimasi pengerjaan" value={`${selected.lamaran.estimasi_hari} hari`} prominent />
                                    </div>
                                    <h4 className="mb-2 text-xs font-semibold tracking-wide text-[#52696a] uppercase">Surat lamaran</h4>
                                    <div className="rounded-xl bg-[#f2f6f5] p-4 text-sm leading-relaxed whitespace-pre-wrap text-[#354f50]">
                                        {selected.lamaran.proposal}
                                    </div>
                                </section>

                                <section className="rounded-2xl bg-white p-5 shadow-sm">
                                    <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                                        <h3 className="flex items-center gap-2 font-semibold text-[#06494a]">
                                            <Check className="size-4 text-[#08736d]" />
                                            Keputusan Seleksi Kandidat
                                        </h3>
                                        <span className="text-xs text-[#52696a]">Status saat ini: {selected.lamaran.status}</span>
                                    </div>
                                    <p className="mb-4 text-xs leading-relaxed text-[#52696a]">
                                        Perubahan status akan tercatat dan terlihat pada halaman lamaran terkait.
                                    </p>
                                    {canReview && (
                                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                                            {availableDecisions.includes('Under Review') && (
                                                <DecisionButton
                                                    label="Under Review"
                                                    icon={<Clock3 className="size-4" />}
                                                    selected={selected.lamaran.status === 'Under Review'}
                                                    disabled={updatingStatus !== null}
                                                    tone="amber"
                                                    onClick={() => changeStatus('Under Review')}
                                                />
                                            )}
                                            {availableDecisions.includes('Accepted') && (
                                                <DecisionButton
                                                    label="Terima"
                                                    icon={<CircleCheck className="size-4" />}
                                                    disabled={updatingStatus !== null}
                                                    tone="green"
                                                    onClick={() => changeStatus('Accepted')}
                                                />
                                            )}
                                            {availableDecisions.includes('Rejected') && (
                                                <DecisionButton
                                                    label="Tolak"
                                                    icon={<CircleX className="size-4" />}
                                                    disabled={updatingStatus !== null}
                                                    tone="red"
                                                    onClick={() => changeStatus('Rejected')}
                                                />
                                            )}
                                        </div>
                                    )}
                                    {statusError && <p className="mt-3 text-xs font-medium text-rose-700">{statusError}</p>}
                                    {!canReview && (
                                        <p className="rounded-lg bg-[#f2f6f5] px-3 py-2 text-xs text-[#52696a]">
                                            Status ini sudah final dan tidak dapat diubah.
                                        </p>
                                    )}
                                </section>

                                <section className="rounded-2xl bg-white p-5 shadow-sm">
                                    <div className="mb-4 flex items-start gap-3">
                                        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#06494a] text-[#8af2e6]">
                                            <LockKeyhole className="size-5" />
                                        </span>
                                        <div>
                                            <div className="flex flex-wrap items-center gap-2">
                                                <h3 className="font-semibold text-[#06494a]">Catatan Seleksi Kandidat</h3>
                                                <Badge variant="secondary" className="text-[10px]">
                                                    Privat
                                                </Badge>
                                            </div>
                                            <p className="mt-1 text-xs leading-relaxed text-[#52696a]">
                                                Hanya Klien pemilik lowongan yang dapat melihat catatan ini.
                                            </p>
                                        </div>
                                    </div>

                                    {selected.catatanPelamar.length > 0 ? (
                                        <div className="mb-4 space-y-3">
                                            {selected.catatanPelamar.map((note) => (
                                                <article key={note.id} className="rounded-xl bg-[#f2f6f5] p-4">
                                                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                                                        <span className="text-[11px] text-[#52696a]">
                                                            Diperbarui {formatDate(note.waktu_ubah || note.updated_at)}
                                                        </span>
                                                        <div className="flex items-center gap-1">
                                                            <Button
                                                                type="button"
                                                                variant="ghost"
                                                                size="sm"
                                                                onClick={() => editNote(note)}
                                                                className="h-8 px-2 text-xs text-[#315d5b] hover:bg-white"
                                                            >
                                                                <Pencil className="mr-1 size-3.5" />
                                                                Sunting
                                                            </Button>
                                                            <Button
                                                                type="button"
                                                                variant="ghost"
                                                                size="sm"
                                                                onClick={() => setNoteToDelete(note)}
                                                                className="h-8 px-2 text-xs text-rose-700 hover:bg-rose-50"
                                                            >
                                                                <Trash2 className="mr-1 size-3.5" />
                                                                Hapus
                                                            </Button>
                                                        </div>
                                                    </div>
                                                    <p className="text-sm leading-relaxed whitespace-pre-wrap text-[#354f50]">{note.isi}</p>
                                                </article>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="mb-4 rounded-lg border border-dashed border-[#cfdcda] px-3 py-3 text-xs text-[#52696a]">
                                            Belum ada catatan seleksi untuk pelamar ini.
                                        </p>
                                    )}

                                    <form onSubmit={submitNote} className="space-y-2">
                                        <label htmlFor="catatan-seleksi" className="text-xs font-semibold text-[#315d5b]">
                                            {editingNoteId === null ? 'Tambahkan catatan privat' : 'Sunting catatan privat'}
                                        </label>
                                        <Textarea
                                            id="catatan-seleksi"
                                            value={noteForm.data.isi}
                                            onChange={(event) => noteForm.setData('isi', event.target.value)}
                                            placeholder="Tulis evaluasi kandidat untuk catatan internal Anda."
                                            rows={4}
                                            aria-invalid={Boolean(noteForm.errors.isi)}
                                            className="resize-y rounded-xl border-[#d6e0df] bg-[#f8fbfa] text-sm focus-visible:ring-[#08736d]"
                                        />
                                        {noteForm.errors.isi && <p className="text-xs text-rose-700">{noteForm.errors.isi}</p>}
                                        <div className="flex flex-col-reverse justify-between gap-2 pt-1 sm:flex-row sm:items-center">
                                            <p className="flex items-center gap-1.5 text-[11px] text-[#52696a]">
                                                <LockKeyhole className="size-3.5 text-[#08736d]" />
                                                Catatan tidak ditampilkan kepada Freelancer.
                                            </p>
                                            <div className="flex items-center justify-end gap-2">
                                                {editingNoteId !== null && (
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={cancelNoteEdit}
                                                        disabled={noteForm.processing}
                                                    >
                                                        Batal
                                                    </Button>
                                                )}
                                                <Button
                                                    type="submit"
                                                    size="sm"
                                                    disabled={noteForm.processing || !noteForm.data.isi.trim()}
                                                    className="rounded-full bg-[#08736d] px-4 text-white hover:bg-[#06494a]"
                                                >
                                                    <Save className="mr-1.5 size-4" />
                                                    {noteForm.processing
                                                        ? 'Menyimpan...'
                                                        : editingNoteId === null
                                                          ? 'Simpan Catatan'
                                                          : 'Perbarui Catatan'}
                                                </Button>
                                            </div>
                                        </div>
                                    </form>
                                </section>
                            </>
                        )}
                    </section>
                </div>
            </main>

            <ModuleFooter section="Seleksi Pelamar" />

            <Dialog open={noteToDelete !== null} onOpenChange={(open) => !open && setNoteToDelete(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Hapus catatan seleksi?</DialogTitle>
                        <DialogDescription>Catatan privat ini akan dihapus. Lamaran dan status seleksi pelamar tidak berubah.</DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setNoteToDelete(null)}>
                            Batal
                        </Button>
                        <Button variant="destructive" onClick={deleteNote} disabled={noteToDelete === null}>
                            Hapus catatan
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}

function SummaryCard({
    icon,
    label,
    value,
    color,
}: {
    icon: ReactNode;
    label: string;
    value: number | string;
    color: 'teal' | 'amber' | 'green' | 'red' | 'slate';
}) {
    const colors = {
        teal: 'bg-[#e2f4f1] text-[#08736d]',
        amber: 'bg-amber-50 text-amber-700',
        green: 'bg-emerald-50 text-emerald-700',
        red: 'bg-rose-50 text-rose-700',
        slate: 'bg-slate-100 text-slate-600',
    };

    return (
        <div className="flex items-center justify-between gap-3 rounded-xl bg-white px-4 py-3 shadow-sm">
            <div className="min-w-0">
                <p className="text-[11px] text-[#52696a]">{label}</p>
                <p className="truncate text-sm font-bold text-[#183638]">{value}</p>
            </div>
            <span className={`flex size-9 shrink-0 items-center justify-center rounded-full ${colors[color]}`}>{icon}</span>
        </div>
    );
}

function FilterChip({ active, children, onClick }: { active: boolean; children: ReactNode; onClick: () => void }) {
    return (
        <button
            type="button"
            onClick={onClick}
            aria-pressed={active}
            className={`shrink-0 rounded-full px-3 py-1.5 text-[11px] font-semibold transition ${
                active ? 'bg-[#06494a] text-white shadow-sm' : 'bg-[#f0f5f4] text-[#52696a] hover:bg-[#e3efed]'
            }`}
        >
            {children}
        </button>
    );
}

function Avatar({ name, selected = false, large = false }: { name: string | null; selected?: boolean; large?: boolean }) {
    return (
        <span
            className={`flex shrink-0 items-center justify-center rounded-full font-semibold ${
                large ? 'size-16 text-lg' : 'size-11 text-sm'
            } ${selected ? 'bg-[#06494a] text-[#8af2e6]' : 'bg-[#e1efed] text-[#27615d]'}`}
            aria-label={name ? `Avatar ${name}` : 'Avatar Freelancer'}
        >
            {initials(name)}
        </span>
    );
}

function StatusBadge({ status }: { status: ApplicationStatus }) {
    return (
        <Badge variant="outline" className={`shrink-0 text-[10px] font-semibold whitespace-nowrap ${statusStyles(status)}`}>
            {status}
        </Badge>
    );
}

function Metric({ label, value, prominent = false }: { label: string; value: string; prominent?: boolean }) {
    return (
        <div className="rounded-xl bg-[#f0f5f4] px-3 py-3">
            <p className="text-[10px] font-medium tracking-wide text-[#52696a] uppercase">{label}</p>
            <p className={`mt-1 ${prominent ? 'text-base font-bold' : 'text-sm font-semibold'} text-[#06494a]`}>{value}</p>
        </div>
    );
}

function DecisionButton({
    label,
    icon,
    selected = false,
    disabled,
    tone,
    onClick,
}: {
    label: string;
    icon: ReactNode;
    selected?: boolean;
    disabled: boolean;
    tone: 'amber' | 'green' | 'red';
    onClick: () => void;
}) {
    const styles = {
        amber: selected ? 'border-amber-400 bg-amber-100 text-amber-900' : 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100',
        green: 'border-emerald-700 bg-emerald-700 text-white hover:bg-emerald-800',
        red: 'border-rose-200 bg-rose-50 text-rose-800 hover:bg-rose-100',
    };

    return (
        <Button
            type="button"
            variant="outline"
            onClick={onClick}
            disabled={disabled || selected}
            className={`h-11 rounded-xl border font-semibold ${styles[tone]}`}
        >
            {icon}
            {label}
        </Button>
    );
}
