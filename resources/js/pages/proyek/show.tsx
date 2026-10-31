import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, router, useForm } from '@inertiajs/react';
import {
    AlertCircle,
    Calendar,
    CheckCircle2,
    Clock,
    DollarSign,
    Edit2,
    Lock,
    Plus,
    ShieldCheck,
    Trash2,
    User as UserIcon,
} from 'lucide-react';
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
    can: {
        manage_task: boolean;
        is_freelancer: boolean;
        is_klien: boolean;
    };
    authRole: string;
}

export default function ProyekShow({ proyek, can }: ShowProps) {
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
        router.post(`/proyek/${proyek.id}/milestone/${m.id}/done`, {}, {
            preserveScroll: true,
        });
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

            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6 max-w-7xl mx-auto w-full">
                {/* Header Proyek */}
                <Card className="border-border shadow-sm">
                    <CardHeader className="pb-4">
                        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                            <div className="space-y-2">
                                <div className="flex flex-wrap items-center gap-2">
                                    <Badge
                                        className={
                                            proyek.is_berjalan
                                                ? 'bg-teal-600 hover:bg-teal-700 text-white flex items-center gap-1.5'
                                                : 'bg-muted text-muted-foreground'
                                        }
                                    >
                                        {proyek.is_berjalan && (
                                            <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                                        )}
                                        Status: {proyek.status}
                                    </Badge>
                                    <span className="text-xs text-muted-foreground font-mono">
                                        ID Kontrak: #PRJ-{proyek.id.toString().padStart(4, '0')}
                                    </span>
                                </div>
                                <CardTitle className="text-2xl font-bold tracking-tight text-foreground">
                                    Proyek Kontrak Kerja #{proyek.id}
                                </CardTitle>
                                <CardDescription className="text-sm">
                                    Klien: <strong>{proyek.klien.nama_organisasi}</strong> ({proyek.klien.user_name}) • Freelancer: <strong>{proyek.freelancer.user_name}</strong>
                                </CardDescription>
                            </div>

                            {/* Escrow badge */}
                            <div className="flex items-center gap-3 p-3 rounded-xl bg-teal-50 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-800 text-teal-900 dark:text-teal-200 self-start">
                                <ShieldCheck className="w-6 h-6 text-teal-600 shrink-0" />
                                <div className="flex flex-col text-xs">
                                    <span className="font-semibold uppercase tracking-wider text-[11px]">Rekening Bersama Escrow</span>
                                    <span className="font-bold text-sm text-teal-700 dark:text-teal-300">
                                        {formatRupiah(proyek.harga_disepakati)} Terproteksi
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Ringkasan Keuangan & Milestone */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-border mt-4">
                            <div className="p-3 rounded-lg bg-muted/40">
                                <span className="text-xs text-muted-foreground block">Nilai Kontrak Disepakati</span>
                                <span className="text-lg font-bold text-foreground">
                                    {formatRupiah(proyek.harga_disepakati)}
                                </span>
                            </div>
                            <div className="p-3 rounded-lg bg-muted/40">
                                <span className="text-xs text-muted-foreground block">Total Bobot Dialokasikan</span>
                                <span className="text-lg font-bold text-teal-700 dark:text-teal-400">
                                    {formatRupiah(proyek.total_bobot_nominal)}
                                </span>
                                <span className="text-[11px] text-muted-foreground block mt-0.5">
                                    Sisa alokasi: {formatRupiah(sisaAnggaran)}
                                </span>
                            </div>
                            <div className="p-3 rounded-lg bg-muted/40">
                                <span className="text-xs text-muted-foreground block">Penyelesaian Task</span>
                                <span className="text-lg font-bold text-foreground">
                                    {progressPercent}% <span className="text-xs font-normal text-muted-foreground">({doneMilestones}/{totalMilestones} Selesai)</span>
                                </span>
                                <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden mt-1.5">
                                    <div
                                        className="h-full bg-teal-600 rounded-full transition-all"
                                        style={{ width: `${progressPercent}%` }}
                                    />
                                </div>
                            </div>
                        </div>
                    </CardHeader>
                </Card>

                {/* OVERLAY / KONDISI PROYEK BELUM BERJALAN */}
                {!proyek.is_berjalan ? (
                    <Card className="border-dashed border-2 border-muted p-8 text-center bg-muted/10">
                        <CardContent className="flex flex-col items-center justify-center gap-3 max-w-lg mx-auto py-6">
                            <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center text-muted-foreground">
                                <Lock className="w-7 h-7" />
                            </div>
                            <h2 className="text-lg font-bold text-foreground">
                                Workspace Proyek Terkunci (Status: {proyek.status})
                            </h2>
                            <p className="text-sm text-muted-foreground leading-relaxed">
                                Pengelolaan task milestone dan pelacakan progres pengerjaan resmi hanya aktif ketika proyek berstatus <strong>Berjalan</strong> (setelah Klien menyelesaikan setoran escrow ke Rekening Bersama).
                            </p>
                        </CardContent>
                    </Card>
                ) : (
                    /* WORKSPACE AKTIF: PAPAN PROGRES 3 KOLOM */
                    <div className="flex flex-col gap-4">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div>
                                <h2 className="text-lg font-bold tracking-tight text-foreground">
                                    Papan Milestone &amp; Task Proyek
                                </h2>
                                <p className="text-xs text-muted-foreground">
                                    {can.manage_task
                                        ? 'Kelola alokasi pembayaran dan tenggat waktu per task pengerjaan.'
                                        : 'Perbarui status task yang telah Anda selesaikan menjadi Done.'}
                                </p>
                            </div>

                            {can.manage_task && (
                                <Button
                                    onClick={handleOpenCreate}
                                    className="bg-teal-700 hover:bg-teal-800 text-white self-start sm:self-auto flex items-center gap-1.5"
                                >
                                    <Plus className="w-4 h-4" />
                                    <span>Tambah Milestone Baru</span>
                                </Button>
                            )}
                        </div>

                        {/* 3 Kolom Datar */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
                            {/* KOLOM 1: TO-DO */}
                            <div className="flex flex-col gap-3 p-3 rounded-xl bg-muted/40 border border-border min-h-[360px]">
                                <div className="flex items-center justify-between px-1">
                                    <div className="flex items-center gap-2">
                                        <Clock className="w-4 h-4 text-muted-foreground" />
                                        <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">
                                            To-Do
                                        </h3>
                                    </div>
                                    <Badge variant="outline" className="text-xs font-semibold">
                                        {todoList.length}
                                    </Badge>
                                </div>

                                <div className="flex flex-col gap-2.5">
                                    {todoList.length === 0 ? (
                                        <div className="p-4 rounded-lg border border-dashed border-border text-center text-xs text-muted-foreground">
                                            Tidak ada task To-Do
                                        </div>
                                    ) : (
                                        todoList.map((m) => renderMilestoneCard(m))
                                    )}
                                </div>
                            </div>

                            {/* KOLOM 2: PERLU PERBAIKAN */}
                            <div className="flex flex-col gap-3 p-3 rounded-xl bg-amber-50/40 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40 min-h-[360px]">
                                <div className="flex items-center justify-between px-1">
                                    <div className="flex items-center gap-2">
                                        <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                                        <h3 className="text-sm font-bold text-amber-900 dark:text-amber-300 uppercase tracking-wider">
                                            Perlu Perbaikan
                                        </h3>
                                    </div>
                                    <Badge variant="outline" className="text-xs font-semibold border-amber-300 text-amber-800 dark:text-amber-300">
                                        {revisionList.length}
                                    </Badge>
                                </div>

                                <div className="flex flex-col gap-2.5">
                                    {revisionList.length === 0 ? (
                                        <div className="p-4 rounded-lg border border-dashed border-amber-200 dark:border-amber-900 text-center text-xs text-muted-foreground">
                                            Tidak ada task revisi
                                        </div>
                                    ) : (
                                        revisionList.map((m) => renderMilestoneCard(m))
                                    )}
                                </div>
                            </div>

                            {/* KOLOM 3: DONE */}
                            <div className="flex flex-col gap-3 p-3 rounded-xl bg-teal-50/40 dark:bg-teal-950/20 border border-teal-200 dark:border-teal-900/40 min-h-[360px]">
                                <div className="flex items-center justify-between px-1">
                                    <div className="flex items-center gap-2">
                                        <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                                        <h3 className="text-sm font-bold text-teal-900 dark:text-teal-300 uppercase tracking-wider">
                                            Done
                                        </h3>
                                    </div>
                                    <Badge variant="outline" className="text-xs font-semibold border-teal-300 text-teal-800 dark:text-teal-300">
                                        {doneList.length}
                                    </Badge>
                                </div>

                                <div className="flex flex-col gap-2.5">
                                    {doneList.length === 0 ? (
                                        <div className="p-4 rounded-lg border border-dashed border-teal-200 dark:border-teal-900 text-center text-xs text-muted-foreground">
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
            </div>

            {/* Modal Tambah Milestone */}
            <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
                <DialogContent className="sm:max-w-md">
                    <form onSubmit={submitCreate}>
                        <DialogHeader>
                            <DialogTitle>Tambah Milestone Baru</DialogTitle>
                            <DialogDescription>
                                Masukkan rincian milestone pengerjaan dan alokasi nilai pembayarannya.
                            </DialogDescription>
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
                                {createForm.errors.judul && (
                                    <span className="text-xs text-destructive">{createForm.errors.judul}</span>
                                )}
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
                                <span className="text-[11px] text-muted-foreground block">
                                    Sisa batas alokasi kontrak: {formatRupiah(sisaAnggaran)}
                                </span>
                                {createForm.errors.bobot_nominal && (
                                    <span className="text-xs text-destructive">{createForm.errors.bobot_nominal}</span>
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
                                {createForm.errors.deadline && (
                                    <span className="text-xs text-destructive">{createForm.errors.deadline}</span>
                                )}
                            </div>
                        </div>

                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setCreateDialogOpen(false)}
                                disabled={createForm.processing}
                            >
                                Batal
                            </Button>
                            <Button
                                type="submit"
                                className="bg-teal-700 hover:bg-teal-800 text-white"
                                disabled={createForm.processing}
                            >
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
                            <DialogDescription>
                                Perbarui informasi judul, alokasi nominal, atau tenggat waktu milestone.
                            </DialogDescription>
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
                                {editForm.errors.judul && (
                                    <span className="text-xs text-destructive">{editForm.errors.judul}</span>
                                )}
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
                                {editForm.errors.bobot_nominal && (
                                    <span className="text-xs text-destructive">{editForm.errors.bobot_nominal}</span>
                                )}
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
                                {editForm.errors.deadline && (
                                    <span className="text-xs text-destructive">{editForm.errors.deadline}</span>
                                )}
                            </div>
                        </div>

                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setEditDialogOpen(false)}
                                disabled={editForm.processing}
                            >
                                Batal
                            </Button>
                            <Button
                                type="submit"
                                className="bg-teal-700 hover:bg-teal-800 text-white"
                                disabled={editForm.processing}
                            >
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
                            Apakah Anda yakin ingin menghapus milestone &ldquo;{selectedMilestone?.judul}&rdquo;?
                            Tindakan ini bersifat permanen dan akan dicatat ke dalam log audit aktivitas sistem.
                        </DialogDescription>
                    </DialogHeader>

                    <DialogFooter className="gap-2 sm:gap-0">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setDeleteDialogOpen(false)}
                        >
                            Batal
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            onClick={submitDelete}
                        >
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
            <Card key={m.id} className="bg-card shadow-sm border border-border p-3 flex flex-col gap-2.5">
                <div className="flex items-start justify-between gap-2">
                    <h4 className="text-sm font-semibold text-foreground leading-snug line-clamp-2">
                        {m.judul}
                    </h4>
                    {can.manage_task && (
                        <div className="flex items-center gap-1 shrink-0">
                            <button
                                onClick={() => handleOpenEdit(m)}
                                className="p-1 rounded text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                                title="Sunting task"
                                type="button"
                            >
                                <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                                onClick={() => handleOpenDelete(m)}
                                className="p-1 rounded text-destructive hover:bg-destructive/10 transition-colors"
                                title="Hapus task"
                                type="button"
                            >
                                <Trash2 className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    )}
                </div>

                <div className="flex items-center justify-between text-xs pt-1 border-t border-border/60">
                    <div className="flex items-center gap-1 text-teal-700 dark:text-teal-400 font-semibold">
                        <DollarSign className="w-3.5 h-3.5" />
                        <span>{formatRupiah(m.bobot_nominal)}</span>
                    </div>
                    <div className="flex items-center gap-1 text-muted-foreground">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>{m.deadline}</span>
                    </div>
                </div>

                {/* Tombol aksi Freelancer: Tandai Done */}
                {can.is_freelancer && m.can_be_marked_done && (
                    <Button
                        size="sm"
                        onClick={() => handleTandaiDone(m)}
                        className="w-full mt-1 bg-teal-600 hover:bg-teal-700 text-white text-xs h-8 flex items-center justify-center gap-1.5"
                    >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Tandai Selesai (Done)</span>
                    </Button>
                )}
            </Card>
        );
    }
}

