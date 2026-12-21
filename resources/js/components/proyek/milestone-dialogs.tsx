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
                                onClick={() => onCreateOpenChange(false)}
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
            <Dialog open={Boolean(editTarget)} onOpenChange={(open) => !open && onCloseEdit()}>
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
                                onClick={onCloseEdit}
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
            <Dialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && onCloseDelete()}>
                <DialogContent className="border border-[#E5E7EB] bg-white text-[#0F1115] sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="text-lg font-bold text-[#0F1115]">Hapus Milestone?</DialogTitle>
                        <DialogDescription className="text-sm text-[#5A6270]">
                            Milestone &ldquo;{deleteTarget?.judul}&rdquo; akan dihapus permanen dan dicatat dalam log aktivitas proyek.
                        </DialogDescription>
                    </DialogHeader>

                    <DialogFooter className="gap-2">
                        <button
                            type="button"
                            onClick={onCloseDelete}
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
        </>
    );
}
