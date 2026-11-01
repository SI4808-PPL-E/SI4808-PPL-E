import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { router, useForm } from '@inertiajs/react';
import { ChevronLeft, ChevronRight, Edit2, MessageCircle, Trash2 } from 'lucide-react';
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
        <Card className="border-border shadow-sm">
            <CardHeader className="border-border border-b">
                <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                        <MessageCircle className="h-5 w-5 text-teal-700" />
                        <CardTitle className="text-lg">Diskusi Proyek</CardTitle>
                    </div>
                </div>
            </CardHeader>

            <CardContent className="space-y-4 p-4">
                {diskusi.can.kirim ? (
                    <form
                        className="space-y-3"
                        onSubmit={(event) => {
                            event.preventDefault();
                            messageForm.post(`/proyek/${proyekId}/diskusi`, {
                                preserveScroll: true,
                                only: ['diskusi'],
                                onSuccess: () => messageForm.reset(),
                            });
                        }}
                    >
                        <label htmlFor="diskusi-pesan" className="text-foreground text-sm font-medium">
                            Tulis pesan
                        </label>
                        <textarea
                            id="diskusi-pesan"
                            value={messageForm.data.pesan}
                            onChange={(event) => messageForm.setData('pesan', event.target.value)}
                            className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring min-h-28 w-full rounded-md border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                            placeholder="Tulis pesan diskusi proyek..."
                            disabled={messageForm.processing}
                        />
                        {messageForm.errors.pesan && <p className="text-destructive text-sm">{messageForm.errors.pesan}</p>}
                        <Button type="submit" disabled={messageForm.processing}>
                            {messageForm.processing ? 'Mengirim...' : 'Kirim Pesan'}
                        </Button>
                    </form>
                ) : (
                    <div className="bg-muted/50 text-muted-foreground rounded-lg border p-3 text-sm">
                        Diskusi hanya dapat dibaca karena proyek tidak sedang berjalan.
                    </div>
                )}

                {diskusi.data.length === 0 ? (
                    <div className="text-muted-foreground rounded-lg border border-dashed p-6 text-center text-sm">
                        Belum ada pesan dalam diskusi proyek.
                    </div>
                ) : (
                    <div className="space-y-4">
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
                    <div className="flex items-center justify-between border-t pt-4">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={diskusi.meta.current_page <= 1}
                            onClick={() => goToPage(diskusi.meta.current_page - 1)}
                        >
                            <ChevronLeft className="h-4 w-4" />
                            Sebelumnya
                        </Button>
                        <span className="text-muted-foreground text-xs">
                            Halaman {diskusi.meta.current_page} dari {diskusi.meta.last_page}
                        </span>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={diskusi.meta.current_page >= diskusi.meta.last_page}
                            onClick={() => goToPage(diskusi.meta.current_page + 1)}
                        >
                            Berikutnya
                            <ChevronRight className="h-4 w-4" />
                        </Button>
                    </div>
                )}
            </CardContent>
        </Card>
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
        <div className="space-y-3">
            <MessageCard message={message} formatDate={formatDate} proyekId={proyekId} canReply={canReply} />
            {message.replies.length > 0 && (
                <div className="ml-6 space-y-3 border-l-2 border-teal-100 pl-4 dark:border-teal-900">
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
    const editForm = useForm({
        pesan: message.is_deleted ? '' : (message.pesan ?? ''),
    });

    const messageUrl = `/proyek/${proyekId}/diskusi/${message.id}`;

    return (
        <div className={`rounded-lg border p-4 ${message.is_deleted ? 'bg-muted/40 opacity-75' : 'bg-card'}`}>
            <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-teal-100 text-sm font-semibold text-teal-800 dark:bg-teal-950 dark:text-teal-200">
                    {message.user.name.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="text-foreground text-sm font-semibold">{message.user.name}</span>
                        <span className="text-muted-foreground text-xs">{formatDate(message.created_at)}</span>
                        {message.diubah && !message.is_deleted && <span className="text-muted-foreground text-xs">(diubah)</span>}
                    </div>
                    {message.is_deleted ? (
                        <div className="text-muted-foreground flex items-center gap-2 text-sm italic">
                            <Trash2 className="h-4 w-4" />
                            Pesan ini telah dihapus
                        </div>
                    ) : editOpen ? (
                        <form
                            className="space-y-2"
                            onSubmit={(event) => {
                                event.preventDefault();
                                editForm.patch(messageUrl, {
                                    preserveScroll: true,
                                    only: ['diskusi'],
                                    onSuccess: () => setEditOpen(false),
                                });
                            }}
                        >
                            <textarea
                                value={editForm.data.pesan}
                                onChange={(event) => editForm.setData('pesan', event.target.value)}
                                className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring min-h-24 w-full rounded-md border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                disabled={editForm.processing}
                            />
                            {editForm.errors.pesan && <p className="text-destructive text-sm">{editForm.errors.pesan}</p>}
                            <div className="flex gap-2">
                                <Button type="submit" size="sm" disabled={editForm.processing}>
                                    {editForm.processing ? 'Menyimpan...' : 'Simpan'}
                                </Button>
                                <Button type="button" size="sm" variant="outline" onClick={() => setEditOpen(false)} disabled={editForm.processing}>
                                    Batal
                                </Button>
                            </div>
                        </form>
                    ) : (
                        <p className="text-foreground text-sm leading-relaxed whitespace-pre-wrap">{message.pesan}</p>
                    )}
                    {!message.is_deleted && !editOpen && (
                        <div className="pt-1">
                            <div className="flex flex-wrap items-center gap-3">
                                {canReply && message.parent_id === null && !replyOpen && (
                                    <Button type="button" variant="link" className="h-auto p-0 text-sm" onClick={() => setReplyOpen(true)}>
                                        Balas
                                    </Button>
                                )}
                                {message.can.sunting && (
                                    <Button
                                        type="button"
                                        variant="link"
                                        className="text-muted-foreground h-auto gap-1 p-0 text-sm"
                                        onClick={() => {
                                            editForm.setData('pesan', message.pesan ?? '');
                                            editForm.clearErrors();
                                            setEditOpen(true);
                                        }}
                                    >
                                        <Edit2 className="h-3.5 w-3.5" />
                                        Sunting
                                    </Button>
                                )}
                                {message.can.hapus && (
                                    <Button
                                        type="button"
                                        variant="link"
                                        className="text-destructive h-auto gap-1 p-0 text-sm"
                                        onClick={() => setDeleteOpen(true)}
                                    >
                                        <Trash2 className="h-3.5 w-3.5" />
                                        Hapus
                                    </Button>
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
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Konfirmasi Hapus Pesan</DialogTitle>
                        <DialogDescription>
                            Apakah Anda yakin ingin menghapus pesan ini? Pesan akan tetap terlihat sebagai pesan yang telah dihapus.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-2 sm:gap-0">
                        <Button type="button" variant="outline" onClick={() => setDeleteOpen(false)}>
                            Batal
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            onClick={() =>
                                router.delete(messageUrl, {
                                    preserveScroll: true,
                                    only: ['diskusi'],
                                    onSuccess: () => setDeleteOpen(false),
                                })
                            }
                        >
                            Hapus Sekarang
                        </Button>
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
            className="mt-3 space-y-2 border-t pt-3"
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
            <label htmlFor={`balasan-${messageId}`} className="text-foreground text-sm font-medium">
                Tulis balasan
            </label>
            <textarea
                id={`balasan-${messageId}`}
                value={replyForm.data.pesan}
                onChange={(event) => replyForm.setData('pesan', event.target.value)}
                className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring min-h-24 w-full rounded-md border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                placeholder="Tulis balasan..."
                disabled={replyForm.processing}
            />
            {replyForm.errors.pesan && <p className="text-destructive text-sm">{replyForm.errors.pesan}</p>}
            <div className="flex gap-2">
                <Button type="submit" size="sm" disabled={replyForm.processing}>
                    {replyForm.processing ? 'Mengirim...' : 'Kirim Balasan'}
                </Button>
                <Button type="button" size="sm" variant="outline" onClick={onCancel} disabled={replyForm.processing}>
                    Batal
                </Button>
            </div>
        </form>
    );
}
