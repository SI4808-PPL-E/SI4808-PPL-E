import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import DiskusiProyek, { type DiskusiProyekProps } from '@/components/proyek/diskusi-proyek';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, router, useForm } from '@inertiajs/react';
import { AlertCircle, Calendar, CheckCircle2, Clock, DollarSign, Edit2, Lock, Plus, ShieldCheck, Trash2 } from 'lucide-react';
import { useState } from 'react';

interface MilestoneData {
    id: number;
    proyek_id: number;
    judul: string;
    bobot_nominal: string;
    deadline: string;
    status: 'To-Do' | 'Perlu Perbaikan' | 'Done';
    can_be_marked_done: boolean;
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
    proyek: ProyekDetail;
    diskusi: DiskusiProyekProps;
    can: {
        manage_task: boolean;
        is_freelancer: boolean;
        is_klien: boolean;
    };
    authRole: string;
}

export default function ProyekShow({ proyek, diskusi, can }: ShowProps) {
    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: 'Dashboard',
            href: '/dashboard',
        },
        {
            title: 'Proyek Berjalan',
            href: '/proyek',
        },
        {
            title: `#PRJ-${proyek.id.toString().padStart(4, '0')}`,
            href: `/proyek/${proyek.id}`,
        },
    ];

    const formatRupiah = (val: string | number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            maximumFractionDigits: 0,
        }).format(Number(val));
    };

    // Dialog state
    const [createDialogOpen, setCreateDialogOpen] = useState(false);
    const [editDialogOpen, setEditDialogOpen] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [selectedMilestone, setSelectedMilestone] = useState<MilestoneData | null>(null);

    // Form Tambah
    const createForm = useForm({
        judul: '',
        bobot_nominal: '',
        deadline: '',
    });

    // Form Edit
    const editForm = useForm({
        judul: '',
        bobot_nominal: '',
        deadline: '',
    });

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

        router.delete(`/proyek/${proyek.id}/milestone/${selectedMilestone.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                setDeleteDialogOpen(false);
                setSelectedMilestone(null);
            },
        });
    };

    const handleTandaiDone = (m: MilestoneData) => {
        router.post(
            `/proyek/${proyek.id}/milestone/${m.id}/done`,
            {},
            {
                preserveScroll: true,
            },
        );
    };

    // Metrik Kalkulasi
    const totalMilestones = proyek.milestones.length;
    const doneMilestones = proyek.milestones.filter((m) => m.status === 'Done').length;
    const progressPercent = totalMilestones > 0 ? Math.round((doneMilestones / totalMilestones) * 100) : 0;

    const todoList = proyek.milestones.filter((m) => m.status === 'To-Do');
    const revisionList = proyek.milestones.filter((m) => m.status === 'Perlu Perbaikan');
    const doneList = proyek.milestones.filter((m) => m.status === 'Done');

    const sisaAnggaran = Math.max(0, Number(proyek.harga_disepakati) - Number(proyek.total_bobot_nominal));

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Workspace Proyek #PRJ-${proyek.id}`} />

            <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 p-4 md:p-6">
                {/* Header Proyek */}
                <Card className="border-border shadow-sm">
                    <CardHeader className="pb-4">
                        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                            <div className="space-y-2">
                                <div className="flex flex-wrap items-center gap-2">
                                    <Badge
                                        className={
                                            proyek.is_berjalan
                                                ? 'flex items-center gap-1.5 bg-teal-600 text-white hover:bg-teal-700'
                                                : 'bg-muted text-muted-foreground'
                                        }
                                    >
                                        {proyek.is_berjalan && <span className="h-2 w-2 animate-pulse rounded-full bg-white" />}
                                        Status: {proyek.status}
                                    </Badge>
                                    <span className="text-muted-foreground font-mono text-xs">
                                        ID Kontrak: #PRJ-{proyek.id.toString().padStart(4, '0')}
                                    </span>
                                </div>
                                <CardTitle className="text-foreground text-2xl font-bold tracking-tight">Proyek Kontrak Kerja #{proyek.id}</CardTitle>
                                <CardDescription className="text-sm">
                                    Klien: <strong>{proyek.klien.nama_organisasi}</strong> ({proyek.klien.user_name}) • Freelancer:{' '}
                                    <strong>{proyek.freelancer.user_name}</strong>
                                </CardDescription>
                            </div>

                            {/* Escrow badge */}
                            <div className="flex items-center gap-3 self-start rounded-xl border border-teal-200 bg-teal-50 p-3 text-teal-900 dark:border-teal-800 dark:bg-teal-950/30 dark:text-teal-200">
                                <ShieldCheck className="h-6 w-6 shrink-0 text-teal-600" />
                                <div className="flex flex-col text-xs">
                                    <span className="text-[11px] font-semibold tracking-wider uppercase">Rekening Bersama Escrow</span>
                                    <span className="text-sm font-bold text-teal-700 dark:text-teal-300">
                                        {formatRupiah(proyek.harga_disepakati)} Terproteksi
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Ringkasan Keuangan & Milestone */}
                        <div className="border-border mt-4 grid grid-cols-1 gap-3 border-t pt-4 sm:grid-cols-3">
                            <div className="bg-muted/40 rounded-lg p-3">
                                <span className="text-muted-foreground block text-xs">Nilai Kontrak Disepakati</span>
                                <span className="text-foreground text-lg font-bold">{formatRupiah(proyek.harga_disepakati)}</span>
                            </div>
                            <div className="bg-muted/40 rounded-lg p-3">
                                <span className="text-muted-foreground block text-xs">Total Bobot Dialokasikan</span>
                                <span className="text-lg font-bold text-teal-700 dark:text-teal-400">{formatRupiah(proyek.total_bobot_nominal)}</span>
                                <span className="text-muted-foreground mt-0.5 block text-[11px]">Sisa alokasi: {formatRupiah(sisaAnggaran)}</span>
                            </div>
                            <div className="bg-muted/40 rounded-lg p-3">
                                <span className="text-muted-foreground block text-xs">Penyelesaian Task</span>
                                <span className="text-foreground text-lg font-bold">
                                    {progressPercent}%{' '}
                                    <span className="text-muted-foreground text-xs font-normal">
                                        ({doneMilestones}/{totalMilestones} Selesai)
                                    </span>
                                </span>
                                <div className="bg-muted mt-1.5 h-1.5 w-full overflow-hidden rounded-full">
                                    <div className="h-full rounded-full bg-teal-600 transition-all" style={{ width: `${progressPercent}%` }} />
                                </div>
                            </div>
                        </div>
                    </CardHeader>
                </Card>

                {/* OVERLAY / KONDISI PROYEK BELUM BERJALAN */}
                {!proyek.is_berjalan ? (
                    <Card className="border-muted bg-muted/10 border-2 border-dashed p-8 text-center">
                        <CardContent className="mx-auto flex max-w-lg flex-col items-center justify-center gap-3 py-6">
                            <div className="bg-muted text-muted-foreground flex h-14 w-14 items-center justify-center rounded-full">
                                <Lock className="h-7 w-7" />
                            </div>
                            <h2 className="text-foreground text-lg font-bold">Workspace Proyek Terkunci (Status: {proyek.status})</h2>
                            <p className="text-muted-foreground text-sm leading-relaxed">
                                Pengelolaan task milestone dan pelacakan progres pengerjaan resmi hanya aktif ketika proyek berstatus{' '}
                                <strong>Berjalan</strong> (setelah Klien menyelesaikan setoran escrow ke Rekening Bersama).
                            </p>
                        </CardContent>
                    </Card>
                ) : (
                    /* WORKSPACE AKTIF: PAPAN PROGRES 3 KOLOM */
                    <div className="flex flex-col gap-4">
                        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                            <div>
                                <h2 className="text-foreground text-lg font-bold tracking-tight">Papan Milestone &amp; Task Proyek</h2>
                                <p className="text-muted-foreground text-xs">
                                    {can.manage_task
                                        ? 'Kelola alokasi pembayaran dan tenggat waktu per task pengerjaan.'
                                        : 'Perbarui status task yang telah Anda selesaikan menjadi Done.'}
                                </p>
                            </div>

                            {can.manage_task && (
                                <Button
                                    onClick={handleOpenCreate}
                                    className="flex items-center gap-1.5 self-start bg-teal-700 text-white hover:bg-teal-800 sm:self-auto"
                                >
                                    <Plus className="h-4 w-4" />
                                    <span>Tambah Milestone Baru</span>
                                </Button>
                            )}

                        </div>

                        {/* 3 Kolom Datar */}
                        <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-3">
                            {/* KOLOM 1: TO-DO */}
                            <div className="bg-muted/40 border-border flex min-h-[360px] flex-col gap-3 rounded-xl border p-3">
                                <div className="flex items-center justify-between px-1">
                                    <div className="flex items-center gap-2">
                                        <Clock className="text-muted-foreground h-4 w-4" />
                                        <h3 className="text-foreground text-sm font-bold tracking-wider uppercase">To-Do</h3>
                                    </div>
                                    <Badge variant="outline" className="text-xs font-semibold">
                                        {todoList.length}
                                    </Badge>
                                </div>

                                <div className="flex flex-col gap-2.5">
                                    {todoList.length === 0 ? (
                                        <div className="border-border text-muted-foreground rounded-lg border border-dashed p-4 text-center text-xs">
                                            Tidak ada task To-Do
                                        </div>
                                    ) : (
                                        todoList.map((m) => renderMilestoneCard(m))
                                    )}

                                </div>
                            </div>

                            {/* KOLOM 2: PERLU PERBAIKAN */}
                            <div className="flex min-h-[360px] flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50/40 p-3 dark:border-amber-900/40 dark:bg-amber-950/20">
                                <div className="flex items-center justify-between px-1">
                                    <div className="flex items-center gap-2">
                                        <AlertCircle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                                        <h3 className="text-sm font-bold tracking-wider text-amber-900 uppercase dark:text-amber-300">
                                            Perlu Perbaikan
                                        </h3>
                                    </div>
                                    <Badge variant="outline" className="border-amber-300 text-xs font-semibold text-amber-800 dark:text-amber-300">
                                        {revisionList.length}
                                    </Badge>
                                </div>

                                <div className="flex flex-col gap-2.5">
                                    {revisionList.length === 0 ? (
                                        <div className="text-muted-foreground rounded-lg border border-dashed border-amber-200 p-4 text-center text-xs dark:border-amber-900">
                                            Tidak ada task revisi
                                        </div>
                                    ) : (
                                        revisionList.map((m) => renderMilestoneCard(m))
                                    )}

                                </div>
                            </div>

                            {/* KOLOM 3: DONE */}
                            <div className="flex min-h-[360px] flex-col gap-3 rounded-xl border border-teal-200 bg-teal-50/40 p-3 dark:border-teal-900/40 dark:bg-teal-950/20">
                                <div className="flex items-center justify-between px-1">
                                    <div className="flex items-center gap-2">
                                        <CheckCircle2 className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                                        <h3 className="text-sm font-bold tracking-wider text-teal-900 uppercase dark:text-teal-300">Done</h3>
                                    </div>
                                    <Badge variant="outline" className="border-teal-300 text-xs font-semibold text-teal-800 dark:text-teal-300">
                                        {doneList.length}
                                    </Badge>
                                </div>

                                <div className="flex flex-col gap-2.5">
                                    {doneList.length === 0 ? (
                                        <div className="text-muted-foreground rounded-lg border border-dashed border-teal-200 p-4 text-center text-xs dark:border-teal-900">
                                            Belum ada task selesai
                                        </div>
                                    ) : (
                                        doneList.map((m) => renderMilestoneCard(m))
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                <DiskusiProyek proyekId={proyek.id} diskusi={diskusi} />
            </div>

            {/* Modal Tambah Milestone */}
            <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
                <DialogContent className="sm:max-w-md">
                    <form onSubmit={submitCreate}>
                        <DialogHeader>
                            <DialogTitle>Tambah Milestone Baru</DialogTitle>
                            <DialogDescription>Masukkan rincian milestone pengerjaan dan alokasi nilai pembayarannya.</DialogDescription>
                        </DialogHeader>

                        <div className="grid gap-4 py-4">
                            <div className="space-y-1.5">
                                <Label htmlFor="create-judul">Judul Milestone / Task</Label>
                                <Input
                                    id="create-judul"
                                    placeholder="Contoh: Wireframe UX & Alur Transaksi Kasir"
                                    value={createForm.data.judul}
                                    onChange={(e) => createForm.setData('judul', e.target.value)}
                                    required
                                />
                                {createForm.errors.judul && <span className="text-destructive text-xs">{createForm.errors.judul}</span>}
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="create-nominal">Bobot Nominal Pembayaran (Rp)</Label>
                                <Input
                                    id="create-nominal"
                                    type="number"
                                    step="1000"
                                    min="1"
                                    placeholder="Contoh: 450000"
                                    value={createForm.data.bobot_nominal}
                                    onChange={(e) => createForm.setData('bobot_nominal', e.target.value)}
                                    required
                                />
                                <span className="text-muted-foreground block text-[11px]">
                                    Sisa batas alokasi kontrak: {formatRupiah(sisaAnggaran)}
                                </span>
                                {createForm.errors.bobot_nominal && (
                                    <span className="text-destructive text-xs">{createForm.errors.bobot_nominal}</span>
                                )}
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="create-deadline">Tenggat Waktu (Deadline)</Label>
                                <Input
                                    id="create-deadline"
                                    type="date"
                                    value={createForm.data.deadline}
                                    onChange={(e) => createForm.setData('deadline', e.target.value)}
                                    required
                                />
                                {createForm.errors.deadline && <span className="text-destructive text-xs">{createForm.errors.deadline}</span>}
                            </div>
                        </div>

                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setCreateDialogOpen(false)} disabled={createForm.processing}>
                                Batal
                            </Button>
                            <Button type="submit" className="bg-teal-700 text-white hover:bg-teal-800" disabled={createForm.processing}>
                                Simpan Milestone
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Modal Edit Milestone */}
            <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
                <DialogContent className="sm:max-w-md">
                    <form onSubmit={submitEdit}>
                        <DialogHeader>
                            <DialogTitle>Sunting Milestone</DialogTitle>
                            <DialogDescription>Perbarui informasi judul, alokasi nominal, atau tenggat waktu milestone.</DialogDescription>
                        </DialogHeader>

                        <div className="grid gap-4 py-4">
                            <div className="space-y-1.5">
                                <Label htmlFor="edit-judul">Judul Milestone / Task</Label>
                                <Input
                                    id="edit-judul"
                                    value={editForm.data.judul}
                                    onChange={(e) => editForm.setData('judul', e.target.value)}
                                    required
                                />
                                {editForm.errors.judul && <span className="text-destructive text-xs">{editForm.errors.judul}</span>}
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="edit-nominal">Bobot Nominal Pembayaran (Rp)</Label>
                                <Input
                                    id="edit-nominal"
                                    type="number"
                                    step="1000"
                                    min="1"
                                    value={editForm.data.bobot_nominal}
                                    onChange={(e) => editForm.setData('bobot_nominal', e.target.value)}
                                    required
                                />
                                {editForm.errors.bobot_nominal && <span className="text-destructive text-xs">{editForm.errors.bobot_nominal}</span>}
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="edit-deadline">Tenggat Waktu (Deadline)</Label>
                                <Input
                                    id="edit-deadline"
                                    type="date"
                                    value={editForm.data.deadline}
                                    onChange={(e) => editForm.setData('deadline', e.target.value)}
                                    required
                                />
                                {editForm.errors.deadline && <span className="text-destructive text-xs">{editForm.errors.deadline}</span>}
                            </div>
                        </div>

                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setEditDialogOpen(false)} disabled={editForm.processing}>
                                Batal
                            </Button>
                            <Button type="submit" className="bg-teal-700 text-white hover:bg-teal-800" disabled={editForm.processing}>
                                Simpan Perubahan
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Modal Konfirmasi Hapus */}
            <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Konfirmasi Hapus Milestone</DialogTitle>
                        <DialogDescription>
                            Apakah Anda yakin ingin menghapus milestone &ldquo;{selectedMilestone?.judul}&rdquo;? Tindakan ini bersifat permanen dan
                            akan dicatat ke dalam log audit aktivitas sistem.
                        </DialogDescription>
                    </DialogHeader>

                    <DialogFooter className="gap-2 sm:gap-0">
                        <Button type="button" variant="outline" onClick={() => setDeleteDialogOpen(false)}>
                            Batal
                        </Button>
                        <Button type="button" variant="destructive" onClick={submitDelete}>
                            Hapus Sekarang
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );

    // Helper render kartu milestone
    function renderMilestoneCard(m: MilestoneData) {
        return (
            <Card key={m.id} className="bg-card border-border flex flex-col gap-2.5 border p-3 shadow-sm">
                <div className="flex items-start justify-between gap-2">
                    <h4 className="text-foreground line-clamp-2 text-sm leading-snug font-semibold">{m.judul}</h4>
                    {can.manage_task && (
                        <div className="flex shrink-0 items-center gap-1">
                            <button
                                onClick={() => handleOpenEdit(m)}
                                className="text-muted-foreground hover:text-foreground hover:bg-muted rounded p-1 transition-colors"
                                title="Sunting task"
                                type="button"
                            >
                                <Edit2 className="h-3.5 w-3.5" />
                            </button>
                            <button
                                onClick={() => handleOpenDelete(m)}
                                className="text-destructive hover:bg-destructive/10 rounded p-1 transition-colors"
                                title="Hapus task"
                                type="button"
                            >
                                <Trash2 className="h-3.5 w-3.5" />
                            </button>
                        </div>
                    )}
                </div>

                <div className="border-border/60 flex items-center justify-between border-t pt-1 text-xs">
                    <div className="flex items-center gap-1 font-semibold text-teal-700 dark:text-teal-400">
                        <DollarSign className="h-3.5 w-3.5" />
                        <span>{formatRupiah(m.bobot_nominal)}</span>
                    </div>
                    <div className="text-muted-foreground flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        <span>{m.deadline}</span>
                    </div>
                </div>

                {/* Tombol aksi Freelancer: Tandai Done */}
                {can.is_freelancer && m.can_be_marked_done && (
                    <Button
                        size="sm"
                        onClick={() => handleTandaiDone(m)}
                        className="mt-1 flex h-8 w-full items-center justify-center gap-1.5 bg-teal-600 text-xs text-white hover:bg-teal-700"
                    >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Tandai Selesai (Done)</span>
                    </Button>
                )}
            </Card>
        );
    }
}
