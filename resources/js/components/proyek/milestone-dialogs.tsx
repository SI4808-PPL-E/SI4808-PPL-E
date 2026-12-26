import { formatRupiah, type MilestoneData } from '@/components/proyek/format';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { router, useForm } from '@inertiajs/react';
import { useEffect, useState } from 'react';

interface MilestoneDialogsProps {
    proyekId: number;
    sisaAnggaran: number;
    createOpen: boolean;
    onCreateOpenChange: (open: boolean) => void;
    editTarget: MilestoneData | null;
    onCloseEdit: () => void;
    deleteTarget: MilestoneData | null;
    onCloseDelete: () => void;
}

export default function MilestoneDialogs({
    proyekId,
    sisaAnggaran,
    createOpen,
    onCreateOpenChange,
    editTarget,
    onCloseEdit,
    deleteTarget,
    onCloseDelete,
}: MilestoneDialogsProps) {
    const [deleting, setDeleting] = useState(false);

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

    useEffect(() => {
        if (createOpen) {
            createForm.reset();
            createForm.clearErrors();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [createOpen]);

    useEffect(() => {
        if (editTarget) {
            editForm.setData({
                judul: editTarget.judul,
                bobot_nominal: editTarget.bobot_nominal,
                deadline: editTarget.deadline,
            });
            editForm.clearErrors();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [editTarget]);

    const submitCreate = (e: React.FormEvent) => {
        e.preventDefault();
        createForm.post(route('proyek.milestone.store', proyekId), {
            preserveScroll: true,
            onSuccess: () => {
                onCreateOpenChange(false);
                createForm.reset();
            },
        });
    };

    const submitEdit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editTarget) return;

        editForm.put(route('proyek.milestone.update', [proyekId, editTarget.id]), {
            preserveScroll: true,
            onSuccess: () => {
                onCloseEdit();
            },
        });
    };

    const submitDelete = () => {
        if (!deleteTarget) return;

        setDeleting(true);
        router.delete(route('proyek.milestone.destroy', [proyekId, deleteTarget.id]), {
            preserveScroll: true,
            onSuccess: () => {
                onCloseDelete();
            },
            onFinish: () => setDeleting(false),
        });
    };

    return (
        <>
            {/* Modal Tambah Milestone */}
            <Dialog open={createOpen} onOpenChange={onCreateOpenChange}>
                <DialogContent className="border-ws-edge bg-ws-paper text-ws-ink border sm:max-w-md">
                    <form onSubmit={submitCreate}>
                        <DialogHeader>
                            <DialogTitle className="text-ws-ink text-lg font-bold">Tambah Milestone Baru</DialogTitle>
                            <DialogDescription className="text-ws-soft text-sm">
                                Masukkan rincian milestone pengerjaan dan alokasi nilai pembayarannya.
                            </DialogDescription>
                        </DialogHeader>

                        {sisaAnggaran <= 0 && (
                            <div className="border-ws-warn/30 bg-ws-warn-soft text-ws-warn mt-3 flex items-start gap-2 rounded-xl border p-3 text-xs">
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
                                <label htmlFor="create-judul" className="text-ws-ink text-xs font-semibold">
                                    Judul Milestone / Task
                                </label>
                                <input
                                    id="create-judul"
                                    type="text"
                                    placeholder="Contoh: Wireframe UX dan Alur Transaksi Kasir"
                                    value={createForm.data.judul}
                                    onChange={(e) => createForm.setData('judul', e.target.value)}
                                    required
                                    className="border-ws-edge bg-ws-tint text-ws-ink focus:border-ws-action focus:bg-ws-paper focus-visible:outline-ws-action h-11 w-full rounded-xl border px-3.5 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-1"
                                />
                                {createForm.errors.judul && <span className="text-ws-danger text-xs font-medium">{createForm.errors.judul}</span>}
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <label htmlFor="create-nominal" className="text-ws-ink text-xs font-semibold">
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
                                    className="border-ws-edge bg-ws-tint text-ws-ink focus:border-ws-action focus:bg-ws-paper focus-visible:outline-ws-action h-11 w-full rounded-xl border px-3.5 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-1"
                                />
                                <span className="text-ws-soft text-xs">Sisa batas alokasi kontrak: {formatRupiah(sisaAnggaran)}</span>
                                {createForm.errors.bobot_nominal && (
                                    <span className="text-ws-danger text-xs font-medium">{createForm.errors.bobot_nominal}</span>
                                )}
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <label htmlFor="create-deadline" className="text-ws-ink text-xs font-semibold">
                                    Tenggat Waktu (Deadline)
                                </label>
                                <input
                                    id="create-deadline"
                                    type="date"
                                    value={createForm.data.deadline}
                                    onChange={(e) => createForm.setData('deadline', e.target.value)}
                                    required
                                    className="border-ws-edge bg-ws-tint text-ws-ink focus:border-ws-action focus:bg-ws-paper focus-visible:outline-ws-action h-11 w-full rounded-xl border px-3.5 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-1"
                                />
                                {createForm.errors.deadline && (
                                    <span className="text-ws-danger text-xs font-medium">{createForm.errors.deadline}</span>
                                )}
                            </div>
                        </div>

                        <DialogFooter className="gap-2">
                            <button
                                type="button"
                                onClick={() => onCreateOpenChange(false)}
                                disabled={createForm.processing}
                                className="border-ws-edge bg-ws-paper text-ws-ink hover:bg-ws-tint inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-full border px-5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                Batal
                            </button>
                            <button
                                type="submit"
                                disabled={createForm.processing || sisaAnggaran <= 0}
                                className="bg-ws-brand hover:bg-ws-brand-deep inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-full px-6 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {createForm.processing ? 'Menyimpan...' : 'Simpan Milestone'}
                            </button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Modal Edit Milestone */}
            <Dialog open={Boolean(editTarget)} onOpenChange={(open) => !open && onCloseEdit()}>
                <DialogContent className="border-ws-edge bg-ws-paper text-ws-ink border sm:max-w-md">
                    <form onSubmit={submitEdit}>
                        <DialogHeader>
                            <DialogTitle className="text-ws-ink text-lg font-bold">Sunting Milestone</DialogTitle>
                            <DialogDescription className="text-ws-soft text-sm">
                                Perbarui judul, alokasi nominal, atau tenggat waktu milestone ini.
                            </DialogDescription>
                        </DialogHeader>

                        <div className="grid gap-4 py-4">
                            <div className="flex flex-col gap-1.5">
                                <label htmlFor="edit-judul" className="text-ws-ink text-xs font-semibold">
                                    Judul Milestone / Task
                                </label>
                                <input
                                    id="edit-judul"
                                    type="text"
                                    value={editForm.data.judul}
                                    onChange={(e) => editForm.setData('judul', e.target.value)}
                                    required
                                    className="border-ws-edge bg-ws-tint text-ws-ink focus:border-ws-action focus:bg-ws-paper focus-visible:outline-ws-action h-11 w-full rounded-xl border px-3.5 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-1"
                                />
                                {editForm.errors.judul && <span className="text-ws-danger text-xs font-medium">{editForm.errors.judul}</span>}
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <label htmlFor="edit-nominal" className="text-ws-ink text-xs font-semibold">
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
                                    className="border-ws-edge bg-ws-tint text-ws-ink focus:border-ws-action focus:bg-ws-paper focus-visible:outline-ws-action h-11 w-full rounded-xl border px-3.5 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-1"
                                />
                                {editForm.errors.bobot_nominal && (
                                    <span className="text-ws-danger text-xs font-medium">{editForm.errors.bobot_nominal}</span>
                                )}
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <label htmlFor="edit-deadline" className="text-ws-ink text-xs font-semibold">
                                    Tenggat Waktu (Deadline)
                                </label>
                                <input
                                    id="edit-deadline"
                                    type="date"
                                    value={editForm.data.deadline}
                                    onChange={(e) => editForm.setData('deadline', e.target.value)}
                                    required
                                    className="border-ws-edge bg-ws-tint text-ws-ink focus:border-ws-action focus:bg-ws-paper focus-visible:outline-ws-action h-11 w-full rounded-xl border px-3.5 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-1"
                                />
                                {editForm.errors.deadline && <span className="text-ws-danger text-xs font-medium">{editForm.errors.deadline}</span>}
                            </div>
                        </div>

                        <DialogFooter className="gap-2">
                            <button
                                type="button"
                                onClick={onCloseEdit}
                                disabled={editForm.processing}
                                className="border-ws-edge bg-ws-paper text-ws-ink hover:bg-ws-tint inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-full border px-5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                Batal
                            </button>
                            <button
                                type="submit"
                                disabled={editForm.processing}
                                className="bg-ws-brand hover:bg-ws-brand-deep inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-full px-6 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {editForm.processing ? 'Menyimpan...' : 'Simpan Perubahan'}
                            </button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Modal Konfirmasi Hapus */}
            <Dialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && onCloseDelete()}>
                <DialogContent className="border-ws-edge bg-ws-paper text-ws-ink border sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="text-ws-ink text-lg font-bold">Hapus Milestone?</DialogTitle>
                        <DialogDescription className="text-ws-soft text-sm">
                            Milestone &ldquo;{deleteTarget?.judul}&rdquo; akan dihapus permanen dan dicatat dalam log aktivitas proyek.
                        </DialogDescription>
                    </DialogHeader>

                    <DialogFooter className="gap-2">
                        <button
                            type="button"
                            onClick={onCloseDelete}
                            disabled={deleting}
                            className="border-ws-edge bg-ws-paper text-ws-ink hover:bg-ws-tint inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-full border px-5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            Batal
                        </button>
                        <button
                            type="button"
                            onClick={submitDelete}
                            disabled={deleting}
                            className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-full bg-rose-700 px-6 text-sm font-semibold text-white hover:bg-rose-800 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {deleting ? 'Menghapus...' : 'Hapus Permanen'}
                        </button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}
