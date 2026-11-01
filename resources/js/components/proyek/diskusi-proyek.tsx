import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { router, useForm } from '@inertiajs/react';
import { ChevronLeft, ChevronRight, MessageCircle, Trash2 } from 'lucide-react';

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
                            <MessageThread key={message.id} message={message} formatDate={formatDate} />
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
}

function MessageThread({ message, formatDate }: MessageThreadProps) {
    return (
        <div className="space-y-3">
            <MessageCard message={message} formatDate={formatDate} />
            {message.replies.length > 0 && (
                <div className="ml-6 space-y-3 border-l-2 border-teal-100 pl-4 dark:border-teal-900">
                    {message.replies.map((reply) => (
                        <MessageCard key={reply.id} message={reply} formatDate={formatDate} />
                    ))}
                </div>
            )}
        </div>
    );
}

function MessageCard({ message, formatDate }: MessageThreadProps) {
    return (
        <div className={`rounded-lg border p-4 ${message.is_deleted ? 'bg-muted/40 opacity-75' : 'bg-card'}`}>
            <div className="flex items-start gap-3">
                <div className="bg-teal-100 text-teal-800 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold dark:bg-teal-950 dark:text-teal-200">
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
                    ) : (
                        <p className="text-foreground text-sm leading-relaxed whitespace-pre-wrap">{message.pesan}</p>
                    )}
                </div>
            </div>
        </div>
    );
}
