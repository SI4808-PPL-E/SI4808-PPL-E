import BuktiKerja, { type BuktiKerjaData } from '@/components/proyek/bukti-kerja';
import DiskusiProyek, { type DiskusiProyekProps } from '@/components/proyek/diskusi-proyek';
import JobMateProyekShell from '@/components/proyek/jobmate-proyek-shell';
import KonfirmasiPenyelesaian from '@/components/proyek/konfirmasi-penyelesaian';
import PanduanRencanaKerja from '@/components/proyek/panduan-rencana-kerja';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { type ComponentProps, useState } from 'react';

interface MilestoneData {
    id: number;
    proyek_id: number;
    judul: string;
    bobot_nominal: string;
    deadline: string;
    status: 'To-Do' | 'In Progress' | 'In Review' | 'Perlu Perbaikan' | 'Done';
    can_be_marked_done: boolean;
    kriteria_penerimaan: string | null;
    panduan_bukti: string | null;
    bukti: BuktiKerjaData[];
}

interface ProyekDetail {
    id: number;
    status: string;
    is_berjalan: boolean;
    harga_disepakati: string;
    total_bobot_nominal: string;
    tgl_mulai: string | null;
    tgl_selesai: string | null;
    klien: {
        nama_organisasi: string;
        user_name: string;
    };
    freelancer: {
        user_name: string;
        bio: string | null;
        total_bulan_pengalaman: number;
    };
    milestones: MilestoneData[];
}

interface ShowProps {
    rencana: ComponentProps<typeof PanduanRencanaKerja>['rencana'];
    templateRencana: ComponentProps<typeof PanduanRencanaKerja>['templates'] | null;
    escrow: string | null;
    penghalangPenyelesaian: string | null;
    proyek: ProyekDetail;
    diskusi: DiskusiProyekProps['diskusi'];
    can: {
        manage_task: boolean;
        lihat_bukti: boolean;
        kirim_bukti: boolean;
        tinjau_bukti: boolean;
        is_freelancer: boolean;
        is_klien: boolean;
    };
    authRole: string;
}

type WorkspaceTab = 'milestone' | 'diskusi';

export default function ProyekShow({ proyek, diskusi, can, escrow, penghalangPenyelesaian, rencana, templateRencana }: ShowProps) {
    const initialTab: WorkspaceTab =
        typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('page') ? 'diskusi' : 'milestone';

    const [activeTab, setActiveTab] = useState<WorkspaceTab>(initialTab);
    const [createDialogOpen, setCreateDialogOpen] = useState(false);
    const [editDialogOpen, setEditDialogOpen] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [selectedMilestone, setSelectedMilestone] = useState<MilestoneData | null>(null);
    const [markingId, setMarkingId] = useState<number | null>(null);
    const [deleting, setDeleting] = useState(false);
    const [draggedMilestone, setDraggedMilestone] = useState<MilestoneData | null>(null);
    const [overColumn, setOverColumn] = useState<string | null>(null);
    const [collapsedColumns, setCollapsedColumns] = useState<Record<string, boolean>>({});

    const toggleColumnCollapse = (colKey: string) => {
        setCollapsedColumns((prev) => ({ ...prev, [colKey]: !prev[colKey] }));
    };

    const createForm = useForm({
        judul: '',
        bobot_nominal: '',
        deadline: '',
    });

    const editForm = useForm({
        judul: '',
        bobot_nominal: '',
        deadline: '',
    });

    const formatRupiah = (val: string | number) =>
        new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            maximumFractionDigits: 0,
        }).format(Number(val));

    const formatTanggal = (val: string | null) => {
        if (!val) {
            return 'Belum ditentukan';
        }
        return new Intl.DateTimeFormat('id-ID', {
            dateStyle: 'medium',
        }).format(new Date(val));
    };

    const todayIso = new Date().toISOString().slice(0, 10);

    const isOverdue = (milestone: MilestoneData) => milestone.status !== 'Done' && Boolean(milestone.deadline) && milestone.deadline < todayIso;

    const sumNominal = (items: MilestoneData[]) => items.reduce((acc, item) => acc + Number(item.bobot_nominal), 0);

    const handleOpenCreate = () => {
        createForm.reset();
        createForm.clearErrors();
        setCreateDialogOpen(true);
    };

    const handleOpenEdit = (m: MilestoneData) => {
        setSelectedMilestone(m);
        editForm.setData({
            judul: m.judul,
            bobot_nominal: m.bobot_nominal,
            deadline: m.deadline,
        });
        editForm.clearErrors();
        setEditDialogOpen(true);
    };

    const handleOpenDelete = (m: MilestoneData) => {
        setSelectedMilestone(m);
        setDeleteDialogOpen(true);
    };

    const submitCreate = (e: React.FormEvent) => {
        e.preventDefault();
        createForm.post(`/proyek/${proyek.id}/milestone`, {
            preserveScroll: true,
            onSuccess: () => {
                setCreateDialogOpen(false);
                createForm.reset();
            },
        });
    };

    const submitEdit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedMilestone) return;

        editForm.put(`/proyek/${proyek.id}/milestone/${selectedMilestone.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                setEditDialogOpen(false);
                setSelectedMilestone(null);
            },
        });
    };

    const submitDelete = () => {
        if (!selectedMilestone) return;

        setDeleting(true);
        router.delete(`/proyek/${proyek.id}/milestone/${selectedMilestone.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                setDeleteDialogOpen(false);
                setSelectedMilestone(null);
            },
            onFinish: () => setDeleting(false),
        });
    };

    const handleTandaiDone = (m: MilestoneData) => {
        if (!m.can_be_marked_done || m.bukti[0]?.umpan_balik_klien) return;

        setMarkingId(m.id);
        router.post(
            `/proyek/${proyek.id}/milestone/${m.id}/done`,
            {},
            {
                preserveScroll: true,
                onFinish: () => setMarkingId(null),
            },
        );
    };

    const handleMoveStatus = (m: MilestoneData, targetStatus: string) => {
        if (m.status === targetStatus) return;

        if (targetStatus === 'Done') {
            handleTandaiDone(m);
            return;
        }

        setMarkingId(m.id);
        router.patch(
            `/proyek/${proyek.id}/milestone/${m.id}/status`,
            { status: targetStatus },
            {
                preserveScroll: true,
                onFinish: () => setMarkingId(null),
            },
        );
    };

    const handleDragStart = (event: React.DragEvent<HTMLElement>, milestone: MilestoneData) => {
        if (!can.is_freelancer || !milestone.can_be_marked_done) {
            event.preventDefault();
            return;
        }
        event.dataTransfer.effectAllowed = 'move';
        event.dataTransfer.setData('text/plain', String(milestone.id));
        setDraggedMilestone(milestone);
    };

    const handleDragEnd = () => {
        setDraggedMilestone(null);
        setOverColumn(null);
    };

    const handleColumnDragOver = (event: React.DragEvent<HTMLDivElement>, colStatus: string, canDrop: boolean) => {
        if (!canDrop || !draggedMilestone || !can.is_freelancer || !draggedMilestone.can_be_marked_done) {
            return;
        }
        if (draggedMilestone.status === colStatus) {
            return;
        }
        event.preventDefault();
        event.dataTransfer.dropEffect = 'move';
        if (overColumn !== colStatus) {
            setOverColumn(colStatus);
        }
    };

    const handleColumnDragLeave = (event: React.DragEvent<HTMLDivElement>, colStatus: string) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null) && overColumn === colStatus) {
            setOverColumn(null);
        }
    };

    const handleColumnDrop = (event: React.DragEvent<HTMLDivElement>, colStatus: string, canDrop: boolean) => {
        event.preventDefault();
        setOverColumn(null);

        if (canDrop && draggedMilestone && can.is_freelancer && draggedMilestone.can_be_marked_done) {
            const target = draggedMilestone;
            setDraggedMilestone(null);
            handleMoveStatus(target, colStatus);
        }
    };

    const handleTabKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
        if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
            event.preventDefault();
            setActiveTab((prev) => (prev === 'milestone' ? 'diskusi' : 'milestone'));
        }
    };

    const totalMilestones = proyek.milestones.length;
    const doneMilestones = proyek.milestones.filter((m) => m.status === 'Done').length;
    const progressPercent = totalMilestones > 0 ? Math.round((doneMilestones / totalMilestones) * 100) : 0;

    const kanbanColumns = [
        {
            key: 'To-Do',
            label: 'To-Do',
            icon: 'schedule',
            canDrop: true,
            items: proyek.milestones.filter((m) => m.status === 'To-Do'),
            emptyText: 'Belum ada task To-Do.',
            shellClass: 'border-[#E5E7EB] bg-[#F6F6F9]',
            activeDropClass: 'border-[#7C3AED] bg-[#F5F3FF] ring-2 ring-[#7C3AED]',
            titleClass: 'text-[#0F1115]',
            mutedClass: 'text-[#5A6270]',
            badgeClass: 'border-[#E5E7EB] bg-white text-[#0F1115]',
        },
        {
            key: 'In Progress',
            label: 'In Progress',
            icon: 'pending',
            canDrop: true,
            items: proyek.milestones.filter((m) => m.status === 'In Progress'),
            emptyText: 'Belum ada task dikerjakan.',
            shellClass: 'border-sky-200 bg-sky-50/70',
            activeDropClass: 'border-sky-500 bg-sky-100 ring-2 ring-sky-500',
            titleClass: 'text-sky-900',
            mutedClass: 'text-sky-700',
            badgeClass: 'border-sky-200 bg-white text-sky-800',
        },
        {
            key: 'In Review',
            label: 'In Review',
            icon: 'rate_review',
            canDrop: true,
            items: proyek.milestones.filter((m) => m.status === 'In Review'),
            emptyText: 'Belum ada task ditinjau.',
            shellClass: 'border-indigo-200 bg-indigo-50/70',
            activeDropClass: 'border-indigo-500 bg-indigo-100 ring-2 ring-indigo-500',
            titleClass: 'text-indigo-900',
            mutedClass: 'text-indigo-700',
            badgeClass: 'border-indigo-200 bg-white text-indigo-800',
        },
        {
            key: 'Perlu Perbaikan',
            label: 'Perlu Perbaikan',
            icon: 'error_outline',
            canDrop: false,
            items: proyek.milestones.filter((m) => m.status === 'Perlu Perbaikan'),
            emptyText: 'Tidak ada revisi.',
            shellClass: 'border-[#fde68a] bg-[#fef9e7]',
            activeDropClass: 'border-amber-500 bg-amber-100 ring-2 ring-amber-500',
            titleClass: 'text-[#7c4a03]',
            mutedClass: 'text-[#7c4a03]',
            badgeClass: 'border-[#fde68a] bg-white text-[#7c4a03]',
        },
        {
            key: 'Done',
            label: 'Done',
            icon: 'check_circle',
            canDrop: true,
            items: proyek.milestones.filter((m) => m.status === 'Done'),
            emptyText: 'Belum ada task selesai.',
            shellClass: 'border-[#DDD6FE] bg-[#F5F3FF]',
            activeDropClass: 'border-[#7C3AED] bg-[#EDE9FE] ring-2 ring-[#7C3AED]',
            titleClass: 'text-[#6D28D9]',
            mutedClass: 'text-[#6D28D9]',
            badgeClass: 'border-[#DDD6FE] bg-white text-[#6D28D9]',
        },
    ];

    const sisaAnggaran = Math.max(0, Number(proyek.harga_disepakati) - Number(proyek.total_bobot_nominal));
    const contractCode = `#PRJ-${proyek.id.toString().padStart(4, '0')}`;

    return (
        <JobMateProyekShell activeNav="proyek">
            <Head title={`JobMate - Workspace Proyek ${contractCode}`} />

            {/* Compact Workspace Header Strip */}
            <section className="w-full border-b border-[#E5E7EB] bg-white">
                <div className="mx-auto flex max-w-[1280px] flex-col gap-4 px-5 pt-6 sm:px-8 lg:pr-12 lg:pl-16">
                    {/* Baris 1: Breadcrumb + Status + Primary CTA */}
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                        <div className="flex flex-col gap-1.5">
                            <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-[#5A6270]">
                                <Link
                                    href="/proyek"
                                    className="inline-flex items-center gap-1 hover:text-[#0F1115] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C3AED]"
                                >
                                    <span className="material-symbols-outlined text-sm" aria-hidden="true">
                                        arrow_back
                                    </span>
                                    Daftar Proyek
                                </Link>
                                <span aria-hidden="true">/</span>
                                <span className="font-mono text-[#0F1115]">{contractCode}</span>
                            </nav>

                            <div className="flex flex-wrap items-center gap-2.5">
                                <h1 className="text-xl font-bold tracking-tight text-[#0F1115] sm:text-2xl">Proyek Kontrak Kerja #{proyek.id}</h1>
                                <span
                                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                                        proyek.is_berjalan
                                            ? 'border-[#DDD6FE] bg-[#F5F3FF] text-[#6D28D9]'
                                            : 'border-[#fde68a] bg-[#fef3c7] text-[#7c4a03]'
                                    }`}
                                >
                                    <span className="material-symbols-outlined text-sm" aria-hidden="true">
                                        {proyek.is_berjalan ? 'play_circle' : 'lock'}
                                    </span>
                                    {proyek.status}
                                </span>
                            </div>

                            <p className="wrap-anywhere text-xs text-[#5A6270] sm:text-sm">
                                Klien: <strong className="text-[#0F1115]">{proyek.klien.nama_organisasi}</strong> ({proyek.klien.user_name}){' · '}
                                Talenta: <strong className="text-[#0F1115]">{proyek.freelancer.user_name}</strong>
                                {(proyek.tgl_mulai || proyek.tgl_selesai) && (
                                    <>
                                        {' · '}
                                        <span>
                                            Jadwal: {formatTanggal(proyek.tgl_mulai)} s.d. {formatTanggal(proyek.tgl_selesai)}
                                        </span>
                                    </>
                                )}
                            </p>
                        </div>

                        {proyek.is_berjalan && can.manage_task && (
                            <button
                                type="button"
                                onClick={handleOpenCreate}
                                className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center justify-center gap-1.5 self-start rounded-full bg-[#7C3AED] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#6D28D9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C3AED]"
                            >
                                <span className="material-symbols-outlined text-lg" aria-hidden="true">
                                    add
                                </span>
                                Tambah Milestone
                            </button>
                        )}
                    </div>

                    {/* Baris 2: Inline KPI Strip (Ringkas, langsung terbaca tanpa scroll) */}
                    <div className="wrap-anywhere grid grid-cols-[repeat(auto-fit,minmax(min(100%,7rem),1fr))] gap-3 rounded-xl border border-[#E5E7EB] bg-[#F9F9FB] p-3 sm:gap-4">
                        <div className="flex flex-col">
                            <span className="text-[11px] font-semibold text-[#5A6270]">Nilai Kontrak (Escrow)</span>
                            <span className="mt-0.5 text-sm font-extrabold text-[#0F1115] sm:text-base">{formatRupiah(proyek.harga_disepakati)}</span>
                        </div>

                        <div className="flex flex-col">
                            <span className="text-[11px] font-semibold text-[#5A6270]">Dialokasikan</span>
                            <span className="mt-0.5 text-sm font-extrabold text-[#0F1115] sm:text-base">
                                {formatRupiah(proyek.total_bobot_nominal)}
                            </span>
                            <span className="text-[11px] text-[#5A6270]">Sisa: {formatRupiah(sisaAnggaran)}</span>
                        </div>

                        <div className="flex flex-col justify-center">
                            <div className="flex flex-wrap items-center justify-between gap-x-2 text-[11px]">
                                <span className="font-semibold text-[#5A6270]">Progres Task</span>
                                <span className="font-bold text-[#0F1115]">
                                    {progressPercent}% ({doneMilestones}/{totalMilestones})
                                </span>
                            </div>
                            <div
                                className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#E5E7EB]"
                                role="progressbar"
                                aria-valuenow={progressPercent}
                                aria-valuemin={0}
                                aria-valuemax={100}
                                aria-label="Progres penyelesaian task proyek"
                            >
                                <div className="h-full rounded-full bg-[#7C3AED] transition-all" style={{ width: `${progressPercent}%` }} />
                            </div>
                        </div>

                        <div className="flex flex-col justify-center">
                            <span className="text-[11px] font-semibold text-[#5A6270]">Peran Anda</span>
                            <span className="mt-0.5 text-sm font-bold text-[#0F1115]">
                                {can.manage_task ? 'Klien (Kelola Task)' : can.is_freelancer ? 'Talenta (Eksekusi)' : 'Pengamat'}
                            </span>
                        </div>
                    </div>
                    {templateRencana && (
                        <PanduanRencanaKerja
                            proyekId={proyek.id}
                            harga={proyek.harga_disepakati}
                            adaMilestone={proyek.milestones.length > 0}
                            dapatMengelola={can.manage_task}
                            rencana={rencana}
                            templates={templateRencana}
                        />
                    )}
                    {can.lihat_bukti && (proyek.is_berjalan || proyek.status === 'Selesai') && (
                        <KonfirmasiPenyelesaian
                            proyekId={proyek.id}
                            aktif={proyek.is_berjalan}
                            dapatMengelola={can.manage_task}
                            statusEscrow={escrow}
                            penghalang={penghalangPenyelesaian}
                        />
                    )}

                    {/* Baris 3: Local Workspace Tabs */}
                    <div role="tablist" aria-label="Area kerja proyek" className="-mb-px flex flex-wrap items-center gap-x-6 gap-y-1">
                        <button
                            id="tab-milestone"
                            type="button"
                            role="tab"
                            aria-selected={activeTab === 'milestone'}
                            aria-controls="panel-milestone"
                            tabIndex={activeTab === 'milestone' ? 0 : -1}
                            onClick={() => setActiveTab('milestone')}
                            onKeyDown={handleTabKeyDown}
                            className={`wrap-anywhere inline-flex min-h-[44px] max-w-full cursor-pointer items-center gap-2 border-b-2 px-1 text-left text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#7C3AED] ${
                                activeTab === 'milestone'
                                    ? 'border-[#7C3AED] text-[#0F1115]'
                                    : 'border-transparent text-[#5A6270] hover:text-[#0F1115]'
                            }`}
                        >
                            <span className="material-symbols-outlined text-lg" aria-hidden="true">
                                view_kanban
                            </span>
                            <span>Papan Milestone</span>
                            <span className="rounded-full bg-[#F6F6F9] px-2 py-0.5 text-xs font-bold text-[#0F1115]">{totalMilestones}</span>
                        </button>

                        <button
                            id="tab-diskusi"
                            type="button"
                            role="tab"
                            aria-selected={activeTab === 'diskusi'}
                            aria-controls="panel-diskusi"
                            tabIndex={activeTab === 'diskusi' ? 0 : -1}
                            onClick={() => setActiveTab('diskusi')}
                            onKeyDown={handleTabKeyDown}
                            className={`wrap-anywhere inline-flex min-h-[44px] max-w-full cursor-pointer items-center gap-2 border-b-2 px-1 text-left text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#7C3AED] ${
                                activeTab === 'diskusi' ? 'border-[#7C3AED] text-[#0F1115]' : 'border-transparent text-[#5A6270] hover:text-[#0F1115]'
                            }`}
                        >
                            <span className="material-symbols-outlined text-lg" aria-hidden="true">
                                forum
                            </span>
                            <span>Diskusi Proyek</span>
                            <span className="rounded-full bg-[#F6F6F9] px-2 py-0.5 text-xs font-bold text-[#0F1115]">{diskusi.meta.total}</span>
                        </button>
                    </div>
                </div>
            </section>

            {/* Konten Tab Aktif */}
            <section className="mx-auto flex w-full max-w-[1280px] flex-1 flex-col px-5 py-6 sm:px-8 lg:pr-12 lg:pl-16">
                {/* Panel 1: Papan Milestone */}
                <div
                    id="panel-milestone"
                    role="tabpanel"
                    aria-labelledby="tab-milestone"
                    hidden={activeTab !== 'milestone'}
                    className="flex flex-col gap-5"
                >
                    {!proyek.is_berjalan ? (
                        <div className="mx-auto flex max-w-xl flex-col items-center justify-center rounded-2xl border border-dashed border-[#D1D5DB] bg-white px-6 py-12 text-center">
                            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#F6F6F9] text-[#0F1115]">
                                <span className="material-symbols-outlined text-2xl" aria-hidden="true">
                                    lock
                                </span>
                            </div>
                            <h2 className="text-base font-bold text-[#0F1115]">Workspace Terkunci (Status: {proyek.status})</h2>
                            <p className="mt-1.5 text-sm leading-relaxed text-[#5A6270]">
                                Pengelolaan milestone dan pembaruan status task hanya aktif ketika proyek berstatus{' '}
                                <strong className="text-[#0F1115]">Berjalan</strong> setelah setoran Escrow diselesaikan oleh Klien.
                            </p>
                        </div>
                    ) : (
                        <>
                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5A6270]">
                                <p className="wrap-anywhere flex max-w-full min-w-0 items-start gap-1.5">
                                    <span
                                        className="material-symbols-outlined w-[1em] shrink-0 overflow-hidden text-base text-[#7C3AED]"
                                        aria-hidden="true"
                                    >
                                        {can.is_freelancer ? 'drag_pan' : 'info'}
                                    </span>
                                    <span>
                                        {can.is_freelancer
                                            ? 'Seret kartu antar kolom (To-Do, In Progress, In Review, Done) atau klik ikon panah kolom untuk menciutkan/melebarkan papan.'
                                            : 'Klik ikon panah di tiap kolom untuk menciutkan atau melebarkan papan. Pembaruan progres dilakukan oleh Talenta.'}
                                    </span>
                                </p>
                            </div>

                            <div className="flex flex-col items-stretch gap-3.5 overflow-x-auto pb-2 lg:flex-row">
                                {kanbanColumns.map((col) => {
                                    const isCollapsed = Boolean(collapsedColumns[col.key]);
                                    const isOver = overColumn === col.key;
                                    const isDropTarget = col.canDrop && Boolean(draggedMilestone) && draggedMilestone?.status !== col.key;

                                    if (isCollapsed) {
                                        return (
                                            <div
                                                key={col.key}
                                                onDragOver={(e) => handleColumnDragOver(e, col.key, col.canDrop)}
                                                onDragLeave={(e) => handleColumnDragLeave(e, col.key)}
                                                onDrop={(e) => handleColumnDrop(e, col.key, col.canDrop)}
                                                className={`flex items-center justify-between rounded-2xl border p-3 transition-all lg:min-h-[420px] lg:w-14 lg:shrink-0 lg:flex-col lg:justify-start lg:gap-4 ${
                                                    isOver ? col.activeDropClass : isDropTarget ? `border-dashed ${col.shellClass}` : col.shellClass
                                                }`}
                                            >
                                                <button
                                                    type="button"
                                                    onClick={() => toggleColumnCollapse(col.key)}
                                                    aria-label={`Perluas kolom ${col.label}`}
                                                    title={`Perluas kolom ${col.label}`}
                                                    className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg bg-white/80 hover:bg-white ${col.titleClass}`}
                                                >
                                                    <span className="material-symbols-outlined text-[18px]">expand_content</span>
                                                </button>

                                                <span
                                                    className={`rounded-full border px-2 py-0.5 text-[11px] font-bold tabular-nums ${col.badgeClass}`}
                                                >
                                                    {col.items.length}
                                                </span>

                                                <button
                                                    type="button"
                                                    onClick={() => toggleColumnCollapse(col.key)}
                                                    className={`cursor-pointer text-xs font-bold tracking-wide lg:rotate-180 lg:[writing-mode:vertical-rl] ${col.titleClass}`}
                                                >
                                                    {col.label}
                                                </button>
                                            </div>
                                        );
                                    }

                                    return (
                                        <div
                                            key={col.key}
                                            onDragOver={(e) => handleColumnDragOver(e, col.key, col.canDrop)}
                                            onDragLeave={(e) => handleColumnDragLeave(e, col.key)}
                                            onDrop={(e) => handleColumnDrop(e, col.key, col.canDrop)}
                                            className={`flex min-h-[380px] flex-1 flex-col gap-3 rounded-2xl border p-3.5 transition-all lg:min-w-[230px] ${
                                                isOver ? col.activeDropClass : isDropTarget ? `border-dashed ${col.shellClass}` : col.shellClass
                                            }`}
                                        >
                                            <div className="flex items-start justify-between gap-2 px-1">
                                                <div className="min-w-0">
                                                    <div className="flex items-center gap-1.5">
                                                        <span
                                                            className={`material-symbols-outlined text-[18px] ${col.titleClass}`}
                                                            aria-hidden="true"
                                                        >
                                                            {col.icon}
                                                        </span>
                                                        <h2 className={`wrap-anywhere text-sm font-bold ${col.titleClass}`}>{col.label}</h2>
                                                    </div>
                                                    <p className={`wrap-anywhere mt-0.5 text-[11px] font-semibold tabular-nums ${col.mutedClass}`}>
                                                        {formatRupiah(sumNominal(col.items))}
                                                    </p>
                                                </div>

                                                <div className="flex shrink-0 items-center gap-1.5">
                                                    <span
                                                        className={`rounded-full border px-2 py-0.5 text-[11px] font-bold tabular-nums ${col.badgeClass}`}
                                                    >
                                                        {col.items.length}
                                                    </span>
                                                    <button
                                                        type="button"
                                                        onClick={() => toggleColumnCollapse(col.key)}
                                                        aria-label={`Ciutkan kolom ${col.label}`}
                                                        title={`Ciutkan kolom ${col.label}`}
                                                        className={`flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg bg-white/70 hover:bg-white ${col.mutedClass}`}
                                                    >
                                                        <span className="material-symbols-outlined text-[16px]">collapse_content</span>
                                                    </button>
                                                </div>
                                            </div>

                                            {isDropTarget && (
                                                <div
                                                    className={`flex items-center justify-center gap-1.5 rounded-xl border border-dashed bg-white/85 px-3 py-2 text-[11px] font-semibold ${col.titleClass}`}
                                                >
                                                    <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                                                        move_to_inbox
                                                    </span>
                                                    <span>Lepaskan ke {col.label}</span>
                                                </div>
                                            )}

                                            <div className="flex flex-col gap-2.5">
                                                {col.items.length === 0 ? (
                                                    <div
                                                        className={`rounded-xl border border-dashed border-black/10 bg-white/70 p-5 text-center text-xs ${col.mutedClass}`}
                                                    >
                                                        {col.emptyText}
                                                    </div>
                                                ) : (
                                                    col.items.map((m) => renderMilestoneCard(m))
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </>
                    )}
                    {!proyek.is_berjalan && can.lihat_bukti && proyek.milestones.some((m) => m.bukti.length > 0) && (
                        <section aria-labelledby="judul-riwayat-bukti" className="grid gap-3">
                            <h2 id="judul-riwayat-bukti" className="text-base font-bold text-[#0F1115]">
                                Riwayat bukti kerja
                            </h2>
                            {proyek.milestones
                                .filter((m) => m.bukti.length > 0)
                                .map((m) => (
                                    <div key={m.id} className="grid gap-2 rounded-xl border border-[#E4E4E7] bg-white p-4">
                                        <h3 className="wrap-anywhere text-sm font-semibold text-[#0F1115]">{m.judul}</h3>
                                        {renderBuktiKerja(m)}
                                    </div>
                                ))}
                        </section>
                    )}
                </div>

                {/* Panel 2: Diskusi Proyek (Readable measure max-w-3xl) */}
                <div
                    id="panel-diskusi"
                    role="tabpanel"
                    aria-labelledby="tab-diskusi"
                    hidden={activeTab !== 'diskusi'}
                    className="mx-auto w-full max-w-3xl"
                >
                    <DiskusiProyek proyekId={proyek.id} diskusi={diskusi} />
                </div>
            </section>

            {/* Modal Tambah Milestone */}
            <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
                <DialogContent className="border border-[#E5E7EB] bg-white text-[#0F1115] sm:max-w-md">
                    <form onSubmit={submitCreate}>
                        <DialogHeader>
                            <DialogTitle className="text-lg font-bold text-[#0F1115]">Tambah Milestone Baru</DialogTitle>
                            <DialogDescription className="text-sm text-[#5A6270]">
                                Masukkan rincian milestone pengerjaan dan alokasi nilai pembayarannya.
                            </DialogDescription>
                        </DialogHeader>

                        {sisaAnggaran <= 0 && (
                            <div className="mt-3 flex items-start gap-2 rounded-xl border border-[#fde68a] bg-[#fef9e7] p-3 text-xs text-[#7c4a03]">
                                <span className="material-symbols-outlined mt-0.5 text-base" aria-hidden="true">
                                    warning
                                </span>
                                <p>
                                    <strong>Sisa alokasi kontrak Rp 0.</strong> Kurangi nominal milestone yang ada atau hapus satu milestone terlebih
                                    dahulu sebelum menambah milestone baru.
                                </p>
                            </div>
                        )}

                        <div className="grid gap-4 py-4">
                            <div className="flex flex-col gap-1.5">
                                <label htmlFor="create-judul" className="text-xs font-semibold text-[#0F1115]">
                                    Judul Milestone / Task
                                </label>
                                <input
                                    id="create-judul"
                                    type="text"
                                    placeholder="Contoh: Wireframe UX dan Alur Transaksi Kasir"
                                    value={createForm.data.judul}
                                    onChange={(e) => createForm.setData('judul', e.target.value)}
                                    required
                                    className="h-11 w-full rounded-xl border border-[#D1D5DB] bg-[#F6F6F9] px-3.5 text-sm text-[#0F1115] transition-colors focus:border-[#7C3AED] focus:bg-white focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#7C3AED]"
                                />
                                {createForm.errors.judul && <span className="text-xs font-medium text-[#93000a]">{createForm.errors.judul}</span>}
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <label htmlFor="create-nominal" className="text-xs font-semibold text-[#0F1115]">
                                    Bobot Nominal Pembayaran (Rp)
                                </label>
                                <input
                                    id="create-nominal"
                                    type="number"
                                    step="1"
                                    min="1"
                                    placeholder="Contoh: 450000"
                                    value={createForm.data.bobot_nominal}
                                    onChange={(e) => createForm.setData('bobot_nominal', e.target.value)}
                                    required
                                    className="h-11 w-full rounded-xl border border-[#D1D5DB] bg-[#F6F6F9] px-3.5 text-sm text-[#0F1115] transition-colors focus:border-[#7C3AED] focus:bg-white focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#7C3AED]"
                                />
                                <span className="text-xs text-[#5A6270]">Sisa batas alokasi kontrak: {formatRupiah(sisaAnggaran)}</span>
                                {createForm.errors.bobot_nominal && (
                                    <span className="text-xs font-medium text-[#93000a]">{createForm.errors.bobot_nominal}</span>
                                )}
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <label htmlFor="create-deadline" className="text-xs font-semibold text-[#0F1115]">
                                    Tenggat Waktu (Deadline)
                                </label>
                                <input
                                    id="create-deadline"
                                    type="date"
                                    value={createForm.data.deadline}
                                    onChange={(e) => createForm.setData('deadline', e.target.value)}
                                    required
                                    className="h-11 w-full rounded-xl border border-[#D1D5DB] bg-[#F6F6F9] px-3.5 text-sm text-[#0F1115] transition-colors focus:border-[#7C3AED] focus:bg-white focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#7C3AED]"
                                />
                                {createForm.errors.deadline && (
                                    <span className="text-xs font-medium text-[#93000a]">{createForm.errors.deadline}</span>
                                )}
                            </div>
                        </div>

                        <DialogFooter className="gap-2">
                            <button
                                type="button"
                                onClick={() => setCreateDialogOpen(false)}
                                disabled={createForm.processing}
                                className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-full border border-[#D1D5DB] bg-white px-5 text-sm font-semibold text-[#0F1115] hover:bg-[#F6F6F9] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                Batal
                            </button>
                            <button
                                type="submit"
                                disabled={createForm.processing || sisaAnggaran <= 0}
                                className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-full bg-[#7C3AED] px-6 text-sm font-semibold text-white hover:bg-[#6D28D9] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {createForm.processing ? 'Menyimpan...' : 'Simpan Milestone'}
                            </button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Modal Edit Milestone */}
            <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
                <DialogContent className="border border-[#E5E7EB] bg-white text-[#0F1115] sm:max-w-md">
                    <form onSubmit={submitEdit}>
                        <DialogHeader>
                            <DialogTitle className="text-lg font-bold text-[#0F1115]">Sunting Milestone</DialogTitle>
                            <DialogDescription className="text-sm text-[#5A6270]">
                                Perbarui judul, alokasi nominal, atau tenggat waktu milestone ini.
                            </DialogDescription>
                        </DialogHeader>

                        <div className="grid gap-4 py-4">
                            <div className="flex flex-col gap-1.5">
                                <label htmlFor="edit-judul" className="text-xs font-semibold text-[#0F1115]">
                                    Judul Milestone / Task
                                </label>
                                <input
                                    id="edit-judul"
                                    type="text"
                                    value={editForm.data.judul}
                                    onChange={(e) => editForm.setData('judul', e.target.value)}
                                    required
                                    className="h-11 w-full rounded-xl border border-[#D1D5DB] bg-[#F6F6F9] px-3.5 text-sm text-[#0F1115] transition-colors focus:border-[#7C3AED] focus:bg-white focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#7C3AED]"
                                />
                                {editForm.errors.judul && <span className="text-xs font-medium text-[#93000a]">{editForm.errors.judul}</span>}
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <label htmlFor="edit-nominal" className="text-xs font-semibold text-[#0F1115]">
                                    Bobot Nominal Pembayaran (Rp)
                                </label>
                                <input
                                    id="edit-nominal"
                                    type="number"
                                    step="1"
                                    min="1"
                                    value={editForm.data.bobot_nominal}
                                    onChange={(e) => editForm.setData('bobot_nominal', e.target.value)}
                                    required
                                    className="h-11 w-full rounded-xl border border-[#D1D5DB] bg-[#F6F6F9] px-3.5 text-sm text-[#0F1115] transition-colors focus:border-[#7C3AED] focus:bg-white focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#7C3AED]"
                                />
                                {editForm.errors.bobot_nominal && (
                                    <span className="text-xs font-medium text-[#93000a]">{editForm.errors.bobot_nominal}</span>
                                )}
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <label htmlFor="edit-deadline" className="text-xs font-semibold text-[#0F1115]">
                                    Tenggat Waktu (Deadline)
                                </label>
                                <input
                                    id="edit-deadline"
                                    type="date"
                                    value={editForm.data.deadline}
                                    onChange={(e) => editForm.setData('deadline', e.target.value)}
                                    required
                                    className="h-11 w-full rounded-xl border border-[#D1D5DB] bg-[#F6F6F9] px-3.5 text-sm text-[#0F1115] transition-colors focus:border-[#7C3AED] focus:bg-white focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#7C3AED]"
                                />
                                {editForm.errors.deadline && <span className="text-xs font-medium text-[#93000a]">{editForm.errors.deadline}</span>}
                            </div>
                        </div>

                        <DialogFooter className="gap-2">
                            <button
                                type="button"
                                onClick={() => setEditDialogOpen(false)}
                                disabled={editForm.processing}
                                className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-full border border-[#D1D5DB] bg-white px-5 text-sm font-semibold text-[#0F1115] hover:bg-[#F6F6F9] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                Batal
                            </button>
                            <button
                                type="submit"
                                disabled={editForm.processing}
                                className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-full bg-[#7C3AED] px-6 text-sm font-semibold text-white hover:bg-[#6D28D9] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {editForm.processing ? 'Menyimpan...' : 'Simpan Perubahan'}
                            </button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Modal Konfirmasi Hapus */}
            <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <DialogContent className="border border-[#E5E7EB] bg-white text-[#0F1115] sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="text-lg font-bold text-[#0F1115]">Hapus Milestone?</DialogTitle>
                        <DialogDescription className="text-sm text-[#5A6270]">
                            Milestone &ldquo;{selectedMilestone?.judul}&rdquo; akan dihapus permanen dan dicatat dalam log aktivitas proyek.
                        </DialogDescription>
                    </DialogHeader>

                    <DialogFooter className="gap-2">
                        <button
                            type="button"
                            onClick={() => setDeleteDialogOpen(false)}
                            disabled={deleting}
                            className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-full border border-[#D1D5DB] bg-white px-5 text-sm font-semibold text-[#0F1115] hover:bg-[#F6F6F9] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            Batal
                        </button>
                        <button
                            type="button"
                            onClick={submitDelete}
                            disabled={deleting}
                            className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-full bg-[#ba1a1a] px-6 text-sm font-semibold text-white hover:bg-[#93000a] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {deleting ? 'Menghapus...' : 'Hapus Permanen'}
                        </button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </JobMateProyekShell>
    );

    function renderMilestoneCard(m: MilestoneData) {
        const isMarking = markingId === m.id;
        const overdue = isOverdue(m);
        const canDrag = can.is_freelancer && m.can_be_marked_done && !isMarking;
        const isBeingDragged = draggedMilestone?.id === m.id;

        return (
            <article
                key={m.id}
                draggable={canDrag}
                onDragStart={(event) => handleDragStart(event, m)}
                onDragEnd={handleDragEnd}
                className={`wrap-anywhere flex min-w-0 flex-col gap-3 rounded-xl border bg-white p-4 shadow-xs transition-all ${
                    isBeingDragged
                        ? 'scale-[0.98] border-[#7C3AED] opacity-50'
                        : canDrag
                          ? 'cursor-grab border-[#E5E7EB] hover:border-[#7C3AED]/60 active:cursor-grabbing'
                          : 'border-[#E5E7EB]'
                }`}
            >
                <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-start gap-1.5">
                        {canDrag && (
                            <span
                                className="material-symbols-outlined mt-0.5 shrink-0 text-base text-[#5A6270]"
                                aria-hidden="true"
                                title="Seret ke kolom Done"
                            >
                                drag_indicator
                            </span>
                        )}
                        <h3 className="text-sm leading-snug font-bold text-[#0F1115]">{m.judul}</h3>
                    </div>
                    {can.manage_task && (
                        <div className="flex shrink-0 items-center gap-0.5">
                            <button
                                type="button"
                                onClick={() => handleOpenEdit(m)}
                                aria-label={`Sunting milestone ${m.judul}`}
                                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-[#5A6270] transition-colors hover:bg-[#F6F6F9] hover:text-[#0F1115] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#7C3AED]"
                            >
                                <span className="material-symbols-outlined text-lg" aria-hidden="true">
                                    edit
                                </span>
                            </button>
                            {m.bukti.length === 0 && (
                                <button
                                    type="button"
                                    onClick={() => handleOpenDelete(m)}
                                    aria-label={`Hapus milestone ${m.judul}`}
                                    className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-[#93000a] transition-colors hover:bg-[#ffdad6] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#93000a]"
                                >
                                    <span className="material-symbols-outlined text-lg" aria-hidden="true">
                                        delete
                                    </span>
                                </button>
                            )}
                        </div>
                    )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E5E7EB] pt-2.5 text-xs">
                    <span className="inline-flex max-w-full min-w-0 items-center gap-1 font-bold text-[#7C3AED]">
                        <span className="material-symbols-outlined w-[1em] shrink-0 overflow-hidden text-sm" aria-hidden="true">
                            payments
                        </span>
                        <span>{formatRupiah(m.bobot_nominal)}</span>
                    </span>

                    <span
                        className={`inline-flex max-w-full min-w-0 items-center gap-1 rounded-md px-2 py-0.5 font-semibold ${
                            overdue ? 'bg-[#ffdad6] text-[#93000a]' : 'text-[#5A6270]'
                        }`}
                    >
                        <span className="material-symbols-outlined w-[1em] shrink-0 overflow-hidden text-sm" aria-hidden="true">
                            {overdue ? 'event_busy' : 'calendar_today'}
                        </span>
                        <span>{overdue ? `Melewati tenggat (${m.deadline})` : m.deadline}</span>
                    </span>
                </div>

                {m.kriteria_penerimaan && (
                    <div className="mt-3 rounded-lg bg-[#F6F6F9] p-3 text-sm">
                        <p className="font-semibold text-[#0F1115]">Kriteria penerimaan</p>
                        <p className="mt-1 text-[#46505D]">{m.kriteria_penerimaan}</p>
                        {m.panduan_bukti && (
                            <p className="mt-2 text-[#46505D]">
                                <span className="font-semibold text-[#0F1115]">Bukti yang diperiksa: </span>
                                {m.panduan_bukti}
                            </p>
                        )}
                    </div>
                )}
                {can.lihat_bukti && renderBuktiKerja(m)}

                {can.is_freelancer && m.can_be_marked_done && m.bukti[0]?.umpan_balik_klien && (
                    <p className="text-sm text-[#46505D]">Kirim bukti pengganti sebelum menandai milestone selesai.</p>
                )}
                {can.is_freelancer && m.can_be_marked_done && !m.bukti[0]?.umpan_balik_klien && (
                    <button
                        type="button"
                        disabled={isMarking}
                        onClick={() => handleTandaiDone(m)}
                        className="mt-0.5 inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#7C3AED] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#6D28D9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C3AED] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        <span className="material-symbols-outlined text-base" aria-hidden="true">
                            check_circle
                        </span>
                        <span>{isMarking ? 'Memperbarui...' : 'Tandai Selesai'}</span>
                    </button>
                )}
            </article>
        );
    }

    function renderBuktiKerja(m: MilestoneData) {
        return (
            <BuktiKerja
                proyekId={proyek.id}
                milestoneId={m.id}
                judul={m.judul}
                kriteria={m.kriteria_penerimaan}
                panduanBukti={m.panduan_bukti}
                bukti={m.bukti}
                bolehKirim={can.kirim_bukti}
                bolehMeninjau={can.tinjau_bukti}
            />
        );
    }
}
