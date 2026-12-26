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
        <section aria-labelledby="judul-diskusi-proyek" className="border-ws-edge bg-ws-paper overflow-hidden rounded-2xl border shadow-xs">
            <div className="border-ws-edge flex flex-wrap items-center justify-between gap-3 border-b px-6 py-4">
                <div className="flex items-center gap-2.5">
                    <div className="bg-ws-tint text-ws-action flex h-9 w-9 items-center justify-center rounded-xl">
                        <span className="material-symbols-outlined text-xl" aria-hidden="true">
                            forum
                        </span>
                    </div>
                    <div>
                        <h2 id="judul-diskusi-proyek" className="text-ws-ink text-base font-bold">
                            Diskusi Proyek
                        </h2>
                        <p className="text-ws-soft text-xs">Koordinasi tertulis antara Klien dan Talenta dalam proyek ini.</p>
                    </div>
                </div>
                <span className="bg-ws-tint text-ws-ink rounded-full px-3 py-1 text-xs font-semibold">{diskusi.meta.total} Pesan</span>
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
                            <label htmlFor="diskusi-pesan" className="text-ws-ink text-xs font-semibold">
                                Tulis pesan baru
                            </label>
                            <span
                                className={`font-mono text-xs ${messageForm.data.pesan.length > 2000 ? 'text-ws-danger font-bold' : 'text-ws-soft'}`}
                            >
                                {messageForm.data.pesan.length} / 2000
                            </span>
                        </div>
                        <textarea
                            id="diskusi-pesan"
                            value={messageForm.data.pesan}
                            onChange={(event) => messageForm.setData('pesan', event.target.value)}
                            maxLength={2000}
                            className="border-ws-edge bg-ws-tint text-ws-ink placeholder:text-ws-soft focus:border-ws-action focus:bg-ws-paper focus-visible:outline-ws-action min-h-28 w-full resize-y rounded-xl border p-3.5 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 disabled:cursor-not-allowed disabled:opacity-60"
                            placeholder="Tulis pesan koordinasi atau pembaruan progres proyek..."
                            disabled={messageForm.processing}
                        />
                        {messageForm.errors.pesan && <p className="text-ws-danger text-xs font-medium">{messageForm.errors.pesan}</p>}
                        <div className="flex justify-end">
                            <button
                                type="submit"
                                disabled={messageForm.processing || messageForm.data.pesan.trim().length === 0}
                                className="bg-ws-brand hover:bg-ws-brand-deep focus-visible:outline-ws-action inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                <span className="material-symbols-outlined text-base" aria-hidden="true">
                                    send
                                </span>
                                {messageForm.processing ? 'Mengirim...' : 'Kirim Pesan'}
                            </button>
                        </div>
                    </form>
                ) : (
                    <div className="bg-ws-tint text-ws-soft flex items-center gap-2.5 rounded-xl px-4 py-3 text-sm">
                        <span className="material-symbols-outlined text-ws-ink text-lg" aria-hidden="true">
                            info
                        </span>
                        <span>Diskusi hanya dapat dibaca karena proyek tidak sedang berjalan.</span>
                    </div>
                )}

                {diskusi.data.length === 0 ? (
                    <div className="border-ws-edge bg-ws-tint text-ws-soft rounded-xl border border-dashed p-8 text-center text-sm">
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
                    <div className="border-ws-edge flex items-center justify-between border-t pt-4">
                        <button
                            type="button"
                            disabled={diskusi.meta.current_page <= 1}
                            onClick={() => goToPage(diskusi.meta.current_page - 1)}
                            className="border-ws-edge bg-ws-paper text-ws-ink hover:bg-ws-tint inline-flex min-h-[44px] cursor-pointer items-center gap-1 rounded-full border px-4 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <span className="material-symbols-outlined text-base" aria-hidden="true">
                                chevron_left
                            </span>
                            Sebelumnya
                        </button>
                        <span className="text-ws-soft text-xs font-medium">
                            Halaman {diskusi.meta.current_page} dari {diskusi.meta.last_page}
                        </span>
                        <button
                            type="button"
                            disabled={diskusi.meta.current_page >= diskusi.meta.last_page}
                            onClick={() => goToPage(diskusi.meta.current_page + 1)}
                            className="border-ws-edge bg-ws-paper text-ws-ink hover:bg-ws-tint inline-flex min-h-[44px] cursor-pointer items-center gap-1 rounded-full border px-4 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-50"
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
                <div className="border-ws-edge ml-4 flex flex-col gap-3 border-l-2 pl-4 sm:ml-6">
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
        <div className={`rounded-xl border p-4 ${message.is_deleted ? 'border-ws-edge bg-ws-tint' : 'border-ws-edge bg-ws-tint'}`}>
            <div className="flex items-start gap-3">
                <div className="bg-ws-brand flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white">
                    {message.user.name.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span className="text-ws-ink text-sm font-bold">{message.user.name}</span>
                        <span className="text-ws-soft text-xs">{formatDate(message.created_at)}</span>
                        {message.diubah && !message.is_deleted && <span className="text-ws-soft text-xs">(diubah)</span>}
                    </div>

                    {message.is_deleted ? (
                        <div className="text-ws-soft flex items-center gap-1.5 text-sm italic">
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
                                className="border-ws-edge bg-ws-paper text-ws-ink focus:border-ws-action focus-visible:outline-ws-action min-h-24 w-full rounded-xl border p-3 text-sm focus-visible:outline-2 focus-visible:outline-offset-1 disabled:cursor-not-allowed disabled:opacity-60"
                                disabled={editForm.processing}
                            />
                            {editForm.errors.pesan && <p className="text-ws-danger text-xs font-medium">{editForm.errors.pesan}</p>}
                            <div className="flex flex-wrap gap-2">
                                <button
                                    type="submit"
                                    disabled={editForm.processing}
                                    className="bg-ws-brand hover:bg-ws-brand-deep inline-flex min-h-[40px] cursor-pointer items-center rounded-full px-4 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {editForm.processing ? 'Menyimpan...' : 'Simpan'}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setEditOpen(false)}
                                    disabled={editForm.processing}
                                    className="border-ws-edge bg-ws-paper text-ws-ink hover:bg-ws-tint inline-flex min-h-[40px] cursor-pointer items-center rounded-full border px-4 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    Batal
                                </button>
                            </div>
                        </form>
                    ) : (
                        <p className="text-ws-ink text-sm leading-relaxed whitespace-pre-wrap">{message.pesan}</p>
                    )}

                    {!message.is_deleted && !editOpen && (
                        <div className="pt-1">
                            <div className="flex flex-wrap items-center gap-4">
                                {canReply && message.parent_id === null && !replyOpen && (
                                    <button
                                        type="button"
                                        onClick={() => setReplyOpen(true)}
                                        className="text-ws-action focus-visible:outline-ws-action inline-flex min-h-[36px] cursor-pointer items-center gap-1 text-xs font-semibold hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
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
                                        className="text-ws-soft hover:text-ws-ink focus-visible:outline-ws-action inline-flex min-h-[36px] cursor-pointer items-center gap-1 text-xs font-semibold hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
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
                                        className="text-ws-danger focus-visible:outline-ws-danger inline-flex min-h-[36px] cursor-pointer items-center gap-1 text-xs font-semibold hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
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
                <DialogContent className="border-ws-edge bg-ws-paper text-ws-ink border sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="text-ws-ink text-lg font-bold">Konfirmasi Hapus Pesan</DialogTitle>
                        <DialogDescription className="text-ws-soft text-sm">
                            Apakah Anda yakin ingin menghapus pesan ini? Pesan akan tetap terlihat sebagai pesan yang telah dihapus.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-2">
                        <button
                            type="button"
                            onClick={() => setDeleteOpen(false)}
                            disabled={deleting}
                            className="border-ws-edge bg-ws-paper text-ws-ink hover:bg-ws-tint inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-full border px-5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50"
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
                            className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-full bg-rose-700 px-6 text-sm font-semibold text-white hover:bg-rose-800 disabled:cursor-not-allowed disabled:opacity-50"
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
            className="border-ws-edge mt-3 flex flex-col gap-2.5 border-t pt-3"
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
            <label htmlFor={`balasan-${messageId}`} className="text-ws-ink text-xs font-semibold">
                Tulis balasan
            </label>
            <textarea
                id={`balasan-${messageId}`}
                value={replyForm.data.pesan}
                onChange={(event) => replyForm.setData('pesan', event.target.value)}
                className="border-ws-edge bg-ws-paper text-ws-ink placeholder:text-ws-soft focus:border-ws-action focus-visible:outline-ws-action min-h-24 w-full rounded-xl border p-3 text-sm focus-visible:outline-2 focus-visible:outline-offset-1 disabled:cursor-not-allowed disabled:opacity-60"
                placeholder="Tulis balasan..."
                disabled={replyForm.processing}
            />
            {replyForm.errors.pesan && <p className="text-ws-danger text-xs font-medium">{replyForm.errors.pesan}</p>}
            <div className="flex flex-wrap gap-2">
                <button
                    type="submit"
                    disabled={replyForm.processing}
                    className="bg-ws-brand hover:bg-ws-brand-deep inline-flex min-h-[40px] cursor-pointer items-center rounded-full px-4 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {replyForm.processing ? 'Mengirim...' : 'Kirim Balasan'}
                </button>
                <button
                    type="button"
                    onClick={onCancel}
                    disabled={replyForm.processing}
                    className="border-ws-edge bg-ws-paper text-ws-ink hover:bg-ws-tint inline-flex min-h-[40px] cursor-pointer items-center rounded-full border px-4 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-50"
                >
                    Batal
                </button>
            </div>
        </form>
    );
}
