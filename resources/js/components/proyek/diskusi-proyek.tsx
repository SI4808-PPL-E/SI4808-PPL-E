import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { router, useForm } from '@inertiajs/react';
import { useState } from 'react';

interface DiskusiUser {
    id: number;
    name: string;
}

interface DiskusiCan {
    sunting: boolean;
    hapus: boolean;
}

interface DiskusiMessage {
    id: number;
    parent_id: number | null;
    is_deleted: boolean;
    pesan?: string;
    diubah: boolean;
    user: DiskusiUser;
    created_at: string;
    can: DiskusiCan;
    replies: DiskusiMessage[];
}

interface DiskusiData {
    data: DiskusiMessage[];
    meta: {
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
    };
    can: {
        kirim: boolean;
    };
}

export interface DiskusiProyekProps {
    proyekId: number;
    diskusi: DiskusiData;
}

export default function DiskusiProyek({ proyekId, diskusi }: DiskusiProyekProps) {
    const messageForm = useForm({
        pesan: '',
    });

    const formatDate = (value: string) =>
        new Intl.DateTimeFormat('id-ID', {
            dateStyle: 'medium',
            timeStyle: 'short',
        }).format(new Date(value));

    const goToPage = (page: number) => {
        router.get(
            `/proyek/${proyekId}`,
            { page },
            {
                only: ['diskusi'],
                preserveScroll: true,
                preserveState: true,
            },
        );
    };

    return (
        <section
            aria-labelledby="judul-diskusi-proyek"
            className="overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white shadow-xs"
        >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] px-6 py-4">
                <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F5F3FF] text-[#7C3AED]">
                        <span className="material-symbols-outlined text-xl" aria-hidden="true">
                            forum
                        </span>
                    </div>
                    <div>
                        <h2 id="judul-diskusi-proyek" className="text-base font-bold text-[#0F1115]">
                            Diskusi Proyek
                        </h2>
                        <p className="text-xs text-[#5A6270]">Koordinasi tertulis antara Klien dan Talenta dalam proyek ini.</p>
                    </div>
                </div>
                <span className="rounded-full bg-[#F6F6F9] px-3 py-1 text-xs font-semibold text-[#0F1115]">
                    {diskusi.meta.total} Pesan
                </span>
            </div>

            <div className="flex flex-col gap-5 p-6">
                {diskusi.can.kirim ? (
                    <form
                        className="flex flex-col gap-3"
                        onSubmit={(event) => {
                            event.preventDefault();
                            messageForm.post(`/proyek/${proyekId}/diskusi`, {
                                preserveScroll: true,
                                only: ['diskusi'],
                                onSuccess: () => messageForm.reset(),
                            });
                        }}
                    >
                        <div className="flex items-center justify-between gap-2">
                            <label htmlFor="diskusi-pesan" className="text-xs font-semibold text-[#0F1115]">
                                Tulis pesan baru
                            </label>
                            <span
                                className={`font-mono text-xs ${
                                    messageForm.data.pesan.length > 2000 ? 'font-bold text-[#93000a]' : 'text-[#5A6270]'
                                }`}
                            >
                                {messageForm.data.pesan.length} / 2000
                            </span>
                        </div>
                        <textarea
                            id="diskusi-pesan"
                            value={messageForm.data.pesan}
                            onChange={(event) => messageForm.setData('pesan', event.target.value)}
                            maxLength={2000}
                            className="min-h-28 w-full resize-y rounded-xl border border-[#D1D5DB] bg-[#F6F6F9] p-3.5 text-sm text-[#0F1115] placeholder:text-[#5A6270] transition-colors focus:border-[#7C3AED] focus:bg-white focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#7C3AED] disabled:cursor-not-allowed disabled:opacity-60"
                            placeholder="Tulis pesan koordinasi atau pembaruan progres proyek..."
                            disabled={messageForm.processing}
                        />
                        {messageForm.errors.pesan && (
                            <p className="text-xs font-medium text-[#93000a]">{messageForm.errors.pesan}</p>
                        )}
                        <div className="flex justify-end">
                            <button
                                type="submit"
                                disabled={messageForm.processing || messageForm.data.pesan.trim().length === 0}
                                className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-full bg-[#7C3AED] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#6D28D9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C3AED] disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                <span className="material-symbols-outlined text-base" aria-hidden="true">
                                    send
                                </span>
                                {messageForm.processing ? 'Mengirim...' : 'Kirim Pesan'}
                            </button>
                        </div>
                    </form>
                ) : (
                    <div className="flex items-center gap-2.5 rounded-xl bg-[#F6F6F9] px-4 py-3 text-sm text-[#5A6270]">
                        <span className="material-symbols-outlined text-lg text-[#0F1115]" aria-hidden="true">
                            info
                        </span>
                        <span>Diskusi hanya dapat dibaca karena proyek tidak sedang berjalan.</span>
                    </div>
                )}

                {diskusi.data.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-[#D1D5DB] bg-[#F9F9FB] p-8 text-center text-sm text-[#5A6270]">
                        Belum ada pesan dalam diskusi proyek ini.
                    </div>
                ) : (
                    <div className="flex flex-col gap-4">
                        {diskusi.data.map((message) => (
                            <MessageThread
                                key={message.id}
                                message={message}
                                formatDate={formatDate}
                                proyekId={proyekId}
                                canReply={diskusi.can.kirim}
                            />
                        ))}
                    </div>
                )}

                {diskusi.meta.last_page > 1 && (
                    <div className="flex items-center justify-between border-t border-[#E5E7EB] pt-4">
                        <button
                            type="button"
                            disabled={diskusi.meta.current_page <= 1}
                            onClick={() => goToPage(diskusi.meta.current_page - 1)}
                            className="inline-flex min-h-[44px] cursor-pointer items-center gap-1 rounded-full border border-[#E5E7EB] bg-white px-4 text-xs font-semibold text-[#0F1115] hover:bg-[#F6F6F9] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <span className="material-symbols-outlined text-base" aria-hidden="true">
                                chevron_left
                            </span>
                            Sebelumnya
                        </button>
                        <span className="text-xs font-medium text-[#5A6270]">
                            Halaman {diskusi.meta.current_page} dari {diskusi.meta.last_page}
                        </span>
                        <button
                            type="button"
                            disabled={diskusi.meta.current_page >= diskusi.meta.last_page}
                            onClick={() => goToPage(diskusi.meta.current_page + 1)}
                            className="inline-flex min-h-[44px] cursor-pointer items-center gap-1 rounded-full border border-[#E5E7EB] bg-white px-4 text-xs font-semibold text-[#0F1115] hover:bg-[#F6F6F9] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            Berikutnya
                            <span className="material-symbols-outlined text-base" aria-hidden="true">
                                chevron_right
                            </span>
                        </button>
                    </div>
                )}
            </div>
        </section>
    );
}

interface MessageThreadProps {
    message: DiskusiMessage;
    formatDate: (value: string) => string;
    proyekId: number;
    canReply: boolean;
}

function MessageThread({ message, formatDate, proyekId, canReply }: MessageThreadProps) {
    return (
        <div className="flex flex-col gap-3">
            <MessageCard message={message} formatDate={formatDate} proyekId={proyekId} canReply={canReply} />
            {message.replies.length > 0 && (
                <div className="ml-4 flex flex-col gap-3 border-l-2 border-[#DDD6FE] pl-4 sm:ml-6">
                    {message.replies.map((reply) => (
                        <MessageCard key={reply.id} message={reply} formatDate={formatDate} proyekId={proyekId} canReply={false} />
                    ))}
                </div>
            )}
        </div>
    );
}

function MessageCard({ message, formatDate, proyekId, canReply }: MessageThreadProps) {
    const [replyOpen, setReplyOpen] = useState(false);
    const [editOpen, setEditOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const editForm = useForm({
        pesan: message.is_deleted ? '' : (message.pesan ?? ''),
    });

    const messageUrl = `/proyek/${proyekId}/diskusi/${message.id}`;

    return (
        <div
            className={`rounded-xl border p-4 ${
                message.is_deleted ? 'border-[#E5E7EB] bg-[#F6F6F9]' : 'border-[#E5E7EB] bg-[#F9F9FB]'
            }`}
        >
            <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0F1115] text-xs font-bold text-white">
                    {message.user.name.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span className="text-sm font-bold text-[#0F1115]">{message.user.name}</span>
                        <span className="text-xs text-[#5A6270]">{formatDate(message.created_at)}</span>
                        {message.diubah && !message.is_deleted && <span className="text-xs text-[#5A6270]">(diubah)</span>}
                    </div>

                    {message.is_deleted ? (
                        <div className="flex items-center gap-1.5 text-sm text-[#5A6270] italic">
                            <span className="material-symbols-outlined text-base" aria-hidden="true">
                                delete_outline
                            </span>
                            Pesan ini telah dihapus
                        </div>
                    ) : editOpen ? (
                        <form
                            className="flex flex-col gap-2.5"
                            onSubmit={(event) => {
                                event.preventDefault();
                                editForm.patch(messageUrl, {
                                    preserveScroll: true,
                                    only: ['diskusi'],
                                    onSuccess: () => setEditOpen(false),
                                });
                            }}
                        >
                            <label htmlFor={`edit-pesan-${message.id}`} className="sr-only">
                                Sunting pesan
                            </label>
                            <textarea
                                id={`edit-pesan-${message.id}`}
                                value={editForm.data.pesan}
                                onChange={(event) => editForm.setData('pesan', event.target.value)}
                                className="min-h-24 w-full rounded-xl border border-[#D1D5DB] bg-white p-3 text-sm text-[#0F1115] focus:border-[#7C3AED] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#7C3AED] disabled:cursor-not-allowed disabled:opacity-60"
                                disabled={editForm.processing}
                            />
                            {editForm.errors.pesan && (
                                <p className="text-xs font-medium text-[#93000a]">{editForm.errors.pesan}</p>
                            )}
                            <div className="flex flex-wrap gap-2">
                                <button
                                    type="submit"
                                    disabled={editForm.processing}
                                    className="inline-flex min-h-[40px] cursor-pointer items-center rounded-full bg-[#7C3AED] px-4 text-xs font-semibold text-white hover:bg-[#6D28D9] disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {editForm.processing ? 'Menyimpan...' : 'Simpan'}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setEditOpen(false)}
                                    disabled={editForm.processing}
                                    className="inline-flex min-h-[40px] cursor-pointer items-center rounded-full border border-[#D1D5DB] bg-white px-4 text-xs font-semibold text-[#0F1115] hover:bg-[#F6F6F9] disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    Batal
                                </button>
                            </div>
                        </form>
                    ) : (
                        <p className="text-sm leading-relaxed whitespace-pre-wrap text-[#0F1115]">{message.pesan}</p>
                    )}

                    {!message.is_deleted && !editOpen && (
                        <div className="pt-1">
                            <div className="flex flex-wrap items-center gap-4">
                                {canReply && message.parent_id === null && !replyOpen && (
                                    <button
                                        type="button"
                                        onClick={() => setReplyOpen(true)}
                                        className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 text-xs font-semibold text-[#7C3AED] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C3AED]"
                                    >
                                        <span className="material-symbols-outlined text-sm" aria-hidden="true">
                                            reply
                                        </span>
                                        Balas
                                    </button>
                                )}
                                {message.can.sunting && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            editForm.setData('pesan', message.pesan ?? '');
                                            editForm.clearErrors();
                                            setEditOpen(true);
                                        }}
                                        className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 text-xs font-semibold text-[#5A6270] hover:text-[#0F1115] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C3AED]"
                                    >
                                        <span className="material-symbols-outlined text-sm" aria-hidden="true">
                                            edit
                                        </span>
                                        Sunting
                                    </button>
                                )}
                                {message.can.hapus && (
                                    <button
                                        type="button"
                                        onClick={() => setDeleteOpen(true)}
                                        className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 text-xs font-semibold text-[#93000a] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#93000a]"
                                    >
                                        <span className="material-symbols-outlined text-sm" aria-hidden="true">
                                            delete
                                        </span>
                                        Hapus
                                    </button>
                                )}
                            </div>
                            {canReply && message.parent_id === null && replyOpen && (
                                <ReplyForm proyekId={proyekId} messageId={message.id} onCancel={() => setReplyOpen(false)} />
                            )}
                        </div>
                    )}
                </div>
            </div>

            <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
                <DialogContent className="border border-[#E5E7EB] bg-white text-[#0F1115] sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="text-lg font-bold text-[#0F1115]">Konfirmasi Hapus Pesan</DialogTitle>
                        <DialogDescription className="text-sm text-[#5A6270]">
                            Apakah Anda yakin ingin menghapus pesan ini? Pesan akan tetap terlihat sebagai pesan yang telah dihapus.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-2">
                        <button
                            type="button"
                            onClick={() => setDeleteOpen(false)}
                            disabled={deleting}
                            className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-full border border-[#D1D5DB] bg-white px-5 text-sm font-semibold text-[#0F1115] hover:bg-[#F6F6F9] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            Batal
                        </button>
                        <button
                            type="button"
                            disabled={deleting}
                            onClick={() => {
                                setDeleting(true);
                                router.delete(messageUrl, {
                                    preserveScroll: true,
                                    only: ['diskusi'],
                                    onSuccess: () => setDeleteOpen(false),
                                    onFinish: () => setDeleting(false),
                                });
                            }}
                            className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-full bg-[#ba1a1a] px-6 text-sm font-semibold text-white hover:bg-[#93000a] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {deleting ? 'Menghapus...' : 'Hapus Sekarang'}
                        </button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}

interface ReplyFormProps {
    proyekId: number;
    messageId: number;
    onCancel: () => void;
}

function ReplyForm({ proyekId, messageId, onCancel }: ReplyFormProps) {
    const replyForm = useForm({
        pesan: '',
    });

    return (
        <form
            className="mt-3 flex flex-col gap-2.5 border-t border-[#E5E7EB] pt-3"
            onSubmit={(event) => {
                event.preventDefault();
                replyForm.post(`/proyek/${proyekId}/diskusi/${messageId}/balas`, {
                    preserveScroll: true,
                    only: ['diskusi'],
                    onSuccess: () => {
                        replyForm.reset();
                        onCancel();
                    },
                });
            }}
        >
            <label htmlFor={`balasan-${messageId}`} className="text-xs font-semibold text-[#0F1115]">
                Tulis balasan
            </label>
            <textarea
                id={`balasan-${messageId}`}
                value={replyForm.data.pesan}
                onChange={(event) => replyForm.setData('pesan', event.target.value)}
                className="min-h-24 w-full rounded-xl border border-[#D1D5DB] bg-white p-3 text-sm text-[#0F1115] placeholder:text-[#5A6270] focus:border-[#7C3AED] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#7C3AED] disabled:cursor-not-allowed disabled:opacity-60"
                placeholder="Tulis balasan..."
                disabled={replyForm.processing}
            />
            {replyForm.errors.pesan && <p className="text-xs font-medium text-[#93000a]">{replyForm.errors.pesan}</p>}
            <div className="flex flex-wrap gap-2">
                <button
                    type="submit"
                    disabled={replyForm.processing}
                    className="inline-flex min-h-[40px] cursor-pointer items-center rounded-full bg-[#7C3AED] px-4 text-xs font-semibold text-white hover:bg-[#6D28D9] disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {replyForm.processing ? 'Mengirim...' : 'Kirim Balasan'}
                </button>
                <button
                    type="button"
                    onClick={onCancel}
                    disabled={replyForm.processing}
                    className="inline-flex min-h-[40px] cursor-pointer items-center rounded-full border border-[#D1D5DB] bg-white px-4 text-xs font-semibold text-[#0F1115] hover:bg-[#F6F6F9] disabled:cursor-not-allowed disabled:opacity-50"
                >
                    Batal
                </button>
            </div>
        </form>
    );
}
