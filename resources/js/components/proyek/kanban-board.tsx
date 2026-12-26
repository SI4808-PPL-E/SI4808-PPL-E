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
        shellClass: 'border-ws-edge bg-ws-tint',
        activeDropClass: 'border-ws-action bg-ws-tint ring-2 ring-ws-action',
        titleClass: 'text-ws-ink',
        mutedClass: 'text-ws-soft',
        badgeClass: 'border-ws-edge bg-ws-paper text-ws-ink',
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
        badgeClass: 'border-sky-200 bg-ws-paper text-sky-800',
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
        badgeClass: 'border-indigo-200 bg-ws-paper text-indigo-800',
    },
    {
        key: 'Perlu Perbaikan',
        label: 'Perlu Perbaikan',
        icon: 'error_outline',
        canDrop: false,
        emptyText: 'Tidak ada revisi.',
        shellClass: 'border-ws-warn/30 bg-ws-warn-soft',
        activeDropClass: 'border-amber-500 bg-amber-100 ring-2 ring-amber-500',
        titleClass: 'text-ws-warn',
        mutedClass: 'text-ws-warn',
        badgeClass: 'border-ws-warn/30 bg-ws-paper text-ws-warn',
    },
    {
        key: 'Done',
        label: 'Done',
        icon: 'check_circle',
        canDrop: true,
        emptyText: 'Belum ada task selesai.',
        shellClass: 'border-ws-edge bg-ws-tint',
        activeDropClass: 'border-ws-action bg-ws-tint ring-2 ring-ws-action',
        titleClass: 'text-ws-action',
        mutedClass: 'text-ws-action',
        badgeClass: 'border-ws-edge bg-ws-paper text-ws-action',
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
            <div className="text-ws-soft flex flex-wrap items-center justify-between gap-2 text-xs">
                <p className="wrap-anywhere flex max-w-full min-w-0 items-start gap-1.5">
                    <span className="material-symbols-outlined text-ws-action w-[1em] shrink-0 overflow-hidden text-base" aria-hidden="true">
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
                                    className={`bg-ws-paper hover:bg-ws-paper flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg ${col.titleClass}`}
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
                                        className={`bg-ws-paper hover:bg-ws-paper flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg ${col.mutedClass}`}
                                    >
                                        <span className="material-symbols-outlined text-[16px]">collapse_content</span>
                                    </button>
                                </div>
                            </div>

                            {isDropTarget && (
                                <div
                                    className={`bg-ws-paper flex items-center justify-center gap-1.5 rounded-xl border border-dashed px-3 py-2 text-[11px] font-semibold ${col.titleClass}`}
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
                                        className={`bg-ws-paper rounded-xl border border-dashed border-black/10 p-5 text-center text-xs ${col.mutedClass}`}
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
                                                className={`wrap-anywhere bg-ws-paper flex min-w-0 flex-col gap-3 rounded-xl border p-4 shadow-xs transition-all ${
                                                    isBeingDragged
                                                        ? 'border-ws-action scale-[0.98] opacity-50'
                                                        : canDrag
                                                          ? 'border-ws-edge hover:border-ws-action/60 cursor-grab active:cursor-grabbing'
                                                          : 'border-ws-edge'
                                                }`}
                                            >
                                                <div className="flex items-start justify-between gap-2">
                                                    <div className="flex min-w-0 items-start gap-1.5">
                                                        {canDrag && (
                                                            <span
                                                                className="material-symbols-outlined text-ws-soft mt-0.5 shrink-0 text-base"
                                                                aria-hidden="true"
                                                                title="Seret ke kolom Done"
                                                            >
                                                                drag_indicator
                                                            </span>
                                                        )}
                                                        <h3 className="text-ws-ink text-sm leading-snug font-bold">{m.judul}</h3>
                                                    </div>
                                                    {can.manage_task && (
                                                        <div className="flex shrink-0 items-center gap-0.5">
                                                            <button
                                                                type="button"
                                                                onClick={() => onEditMilestone(m)}
                                                                aria-label={`Sunting milestone ${m.judul}`}
                                                                className="text-ws-soft hover:bg-ws-tint hover:text-ws-ink focus-visible:outline-ws-action inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-offset-1"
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
                                                                    className="text-ws-danger hover:bg-ws-danger-soft focus-visible:outline-ws-danger inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-offset-1"
                                                                >
                                                                    <span className="material-symbols-outlined text-lg" aria-hidden="true">
                                                                        delete
                                                                    </span>
                                                                </button>
                                                            )}
                                                        </div>
                                                    )}
                                                </div>

                                                <div className="border-ws-edge flex flex-wrap items-center justify-between gap-2 border-t pt-2.5 text-xs">
                                                    <span className="text-ws-action inline-flex max-w-full min-w-0 items-center gap-1 font-bold">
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
                                                            overdue ? 'bg-ws-danger-soft text-ws-danger' : 'text-ws-soft'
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
                                                    <div className="bg-ws-tint mt-3 rounded-lg p-3 text-sm">
                                                        <p className="text-ws-ink font-semibold">Kriteria penerimaan</p>
                                                        <p className="text-ws-soft mt-1">{m.kriteria_penerimaan}</p>
                                                        {m.panduan_bukti && (
                                                            <p className="text-ws-soft mt-2">
                                                                <span className="text-ws-ink font-semibold">Bukti yang diperiksa: </span>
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
                                                    <p className="text-ws-soft text-sm">Kirim bukti pengganti sebelum menandai milestone selesai.</p>
                                                )}
                                                {can.is_freelancer && m.can_be_marked_done && !m.bukti[0]?.umpan_balik_klien && (
                                                    <button
                                                        type="button"
                                                        disabled={isMarking}
                                                        onClick={() => handleTandaiDone(m)}
                                                        className="bg-ws-brand hover:bg-ws-brand-deep focus-visible:outline-ws-action mt-0.5 inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-full px-4 text-xs font-semibold text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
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
