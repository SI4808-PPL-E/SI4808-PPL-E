import BuktiKerja from '@/components/proyek/bukti-kerja';
import DiskusiProyek, { type DiskusiProyekProps } from '@/components/proyek/diskusi-proyek';
import { formatRupiah, formatTanggal, type MilestoneData } from '@/components/proyek/format';
import JobMateProyekShell from '@/components/proyek/jobmate-proyek-shell';
import KanbanBoard from '@/components/proyek/kanban-board';
import KonfirmasiPenyelesaian from '@/components/proyek/konfirmasi-penyelesaian';
import MilestoneDialogs from '@/components/proyek/milestone-dialogs';
import PanduanRencanaKerja from '@/components/proyek/panduan-rencana-kerja';
import { Head, Link } from '@inertiajs/react';
import { type ComponentProps, useState } from 'react';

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
        tambah_milestone: boolean;
        susun_rencana: boolean;
        setujui_rencana: boolean;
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
    const [editTarget, setEditTarget] = useState<MilestoneData | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<MilestoneData | null>(null);

    const handleTabKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
        if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
            event.preventDefault();
            setActiveTab((prev) => (prev === 'milestone' ? 'diskusi' : 'milestone'));
        }
    };

    const totalMilestones = proyek.milestones.length;
    const doneMilestones = proyek.milestones.filter((m) => m.status === 'Done').length;
    const progressPercent = totalMilestones > 0 ? Math.round((doneMilestones / totalMilestones) * 100) : 0;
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
                                    href={route('proyek.index')}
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
                                onClick={() => setCreateDialogOpen(true)}
                                disabled={!can.tambah_milestone}
                                title={
                                    can.tambah_milestone
                                        ? undefined
                                        : 'Selesaikan usulan milestone yang sedang ditinjau sebelum menambah task manual.'
                                }
                                className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center justify-center gap-1.5 self-start rounded-full bg-[#7C3AED] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#6D28D9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C3AED] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                <span className="material-symbols-outlined text-lg" aria-hidden="true">
                                    add
                                </span>
                                Tambah Milestone
                            </button>
                        )}
                    </div>

                    {/* Baris 2: Inline KPI Strip */}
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

                    {(templateRencana || rencana) && (
                        <PanduanRencanaKerja
                            proyekId={proyek.id}
                            harga={proyek.harga_disepakati}
                            adaMilestone={proyek.milestones.length > 0}
                            peran={can.is_freelancer ? 'Freelancer' : 'Klien'}
                            dapatSusun={can.susun_rencana}
                            dapatSetujui={can.setujui_rencana}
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
                            {can.is_klien && escrow === 'Belum Dibayar' && (
                                <Link
                                    href="/tagihan"
                                    className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full bg-[#0F1115] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#27272A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F1115]"
                                >
                                    <span className="material-symbols-outlined text-base" aria-hidden="true">
                                        payments
                                    </span>
                                    Lihat Tagihan & Simulasikan Pembayaran
                                </Link>
                            )}
                        </div>
                    ) : (
                        <KanbanBoard
                            proyekId={proyek.id}
                            milestones={proyek.milestones}
                            can={can}
                            onEditMilestone={setEditTarget}
                            onDeleteMilestone={setDeleteTarget}
                        />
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
                                    </div>
                                ))}
                        </section>
                    )}
                </div>

                {/* Panel 2: Diskusi Proyek */}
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

            <MilestoneDialogs
                proyekId={proyek.id}
                sisaAnggaran={sisaAnggaran}
                createOpen={createDialogOpen}
                onCreateOpenChange={setCreateDialogOpen}
                editTarget={editTarget}
                onCloseEdit={() => setEditTarget(null)}
                deleteTarget={deleteTarget}
                onCloseDelete={() => setDeleteTarget(null)}
            />
        </JobMateProyekShell>
    );
}
