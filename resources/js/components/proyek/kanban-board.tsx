import BuktiKerja from '@/components/proyek/bukti-kerja';
import { formatRupiah, type MilestoneData } from '@/components/proyek/format';
import { router } from '@inertiajs/react';
import { useState } from 'react';

interface KanbanBoardProps {
    proyekId: number;
    milestones: MilestoneData[];
    can: {
        manage_task: boolean;
        lihat_bukti: boolean;
        kirim_bukti: boolean;
        tinjau_bukti: boolean;
        is_freelancer: boolean;
    };
    onEditMilestone: (milestone: MilestoneData) => void;
    onDeleteMilestone: (milestone: MilestoneData) => void;
}

interface KanbanColumnConfig {
    key: MilestoneData['status'];
    label: string;
    icon: string;
    canDrop: boolean;
    emptyText: string;
    shellClass: string;
    activeDropClass: string;
    titleClass: string;
    mutedClass: string;
    badgeClass: string;
}

const KANBAN_COLUMNS: KanbanColumnConfig[] = [
    {
        key: 'To-Do',
        label: 'To-Do',
        icon: 'schedule',
        canDrop: true,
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
        emptyText: 'Belum ada task selesai.',
        shellClass: 'border-[#DDD6FE] bg-[#F5F3FF]',
        activeDropClass: 'border-[#7C3AED] bg-[#EDE9FE] ring-2 ring-[#7C3AED]',
        titleClass: 'text-[#6D28D9]',
        mutedClass: 'text-[#6D28D9]',
        badgeClass: 'border-[#DDD6FE] bg-white text-[#6D28D9]',
    },
];

function sumNominal(items: MilestoneData[]): number {
    return items.reduce((acc, item) => acc + Number(item.bobot_nominal), 0);
}

export default function KanbanBoard({ proyekId, milestones, can, onEditMilestone, onDeleteMilestone }: KanbanBoardProps) {
    const [markingId, setMarkingId] = useState<number | null>(null);
    const [draggedMilestone, setDraggedMilestone] = useState<MilestoneData | null>(null);
    const [overColumn, setOverColumn] = useState<string | null>(null);
    const [collapsedColumns, setCollapsedColumns] = useState<Record<string, boolean>>({});

    const todayIso = new Date().toISOString().slice(0, 10);
    const isOverdue = (milestone: MilestoneData) => milestone.status !== 'Done' && Boolean(milestone.deadline) && milestone.deadline < todayIso;

    const toggleColumnCollapse = (colKey: string) => {
        setCollapsedColumns((prev) => ({ ...prev, [colKey]: !prev[colKey] }));
    };

    const handleTandaiDone = (m: MilestoneData) => {
        if (!m.can_be_marked_done || m.bukti[0]?.umpan_balik_klien) return;

        setMarkingId(m.id);
        router.post(
            route('proyek.milestone.done', [proyekId, m.id]),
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
            route('proyek.milestone.status', [proyekId, m.id]),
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

    return (
        <>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5A6270]">
                <p className="wrap-anywhere flex max-w-full min-w-0 items-start gap-1.5">
                    <span className="material-symbols-outlined w-[1em] shrink-0 overflow-hidden text-base text-[#7C3AED]" aria-hidden="true">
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
                {KANBAN_COLUMNS.map((col) => {
                    const items = milestones.filter((m) => m.status === col.key);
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

                                <span className={`rounded-full border px-2 py-0.5 text-[11px] font-bold tabular-nums ${col.badgeClass}`}>
                                    {items.length}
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
                                        <span className={`material-symbols-outlined text-[18px] ${col.titleClass}`} aria-hidden="true">
                                            {col.icon}
                                        </span>
                                        <h2 className={`wrap-anywhere text-sm font-bold ${col.titleClass}`}>{col.label}</h2>
                                    </div>
                                    <p className={`wrap-anywhere mt-0.5 text-[11px] font-semibold tabular-nums ${col.mutedClass}`}>
                                        {formatRupiah(sumNominal(items))}
                                    </p>
                                </div>

                                <div className="flex shrink-0 items-center gap-1.5">
                                    <span className={`rounded-full border px-2 py-0.5 text-[11px] font-bold tabular-nums ${col.badgeClass}`}>
                                        {items.length}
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
                                {items.length === 0 ? (
                                    <div
                                        className={`rounded-xl border border-dashed border-black/10 bg-white/70 p-5 text-center text-xs ${col.mutedClass}`}
                                    >
                                        {col.emptyText}
                                    </div>
                                ) : (
                                    items.map((m) => {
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
                                                                onClick={() => onEditMilestone(m)}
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
                                                                    onClick={() => onDeleteMilestone(m)}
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
                                                        <span
                                                            className="material-symbols-outlined w-[1em] shrink-0 overflow-hidden text-sm"
                                                            aria-hidden="true"
                                                        >
                                                            payments
                                                        </span>
                                                        <span>{formatRupiah(m.bobot_nominal)}</span>
                                                    </span>

                                                    <span
                                                        className={`inline-flex max-w-full min-w-0 items-center gap-1 rounded-md px-2 py-0.5 font-semibold ${
                                                            overdue ? 'bg-[#ffdad6] text-[#93000a]' : 'text-[#5A6270]'
                                                        }`}
                                                    >
                                                        <span
                                                            className="material-symbols-outlined w-[1em] shrink-0 overflow-hidden text-sm"
                                                            aria-hidden="true"
                                                        >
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
                                                {can.lihat_bukti && (
                                                    <BuktiKerja
                                                        proyekId={proyekId}
                                                        milestoneId={m.id}
                                                        judul={m.judul}
                                                        kriteria={m.kriteria_penerimaan}
                                                        panduanBukti={m.panduan_bukti}
                                                        bukti={m.bukti}
                                                        bolehKirim={can.kirim_bukti}
                                                        bolehMeninjau={can.tinjau_bukti}
                                                    />
                                                )}

                                                {can.is_freelancer && m.can_be_marked_done && m.bukti[0]?.umpan_balik_klien && (
                                                    <p className="text-sm text-[#46505D]">
                                                        Kirim bukti pengganti sebelum menandai milestone selesai.
                                                    </p>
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
                                    })
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </>
    );
}
