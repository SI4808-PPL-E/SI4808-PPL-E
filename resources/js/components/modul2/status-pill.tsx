import { cn } from '@/lib/utils';

export type StatusTone = 'pending' | 'approved' | 'rejected' | 'cancelled' | 'info';

const toneClass: Record<StatusTone, string> = {
    pending: 'bg-amber-100 text-amber-900 ring-amber-800/20',
    approved: 'bg-emerald-100 text-emerald-900 ring-emerald-800/20',
    rejected: 'bg-red-100 text-red-900 ring-red-800/20',
    cancelled: 'bg-ws-tint text-ws-soft ring-ws-edge',
    info: 'bg-ws-tint text-ws-action ring-ws-tint',
};

const statusToneMap: Record<string, StatusTone> = {
    Pending: 'pending',
    Approved: 'approved',
    Rejected: 'rejected',
    Dibatalkan: 'cancelled',
    Aktif: 'approved',
    Nonaktif: 'cancelled',
    aktif: 'approved',
    kedaluwarsa: 'pending',
    tidak_valid: 'rejected',
    lewat_retensi: 'pending',
};

export function toneUntukStatus(status: string | null | undefined): StatusTone {
    return (status && statusToneMap[status]) || 'cancelled';
}

/**
 * Status selalu dibaca dari teks di dalam pill, bukan hanya warna, agar tetap
 * terbaca oleh pengguna dengan buta warna.
 */
export function StatusPill({ tone, children }: { tone: StatusTone; children: React.ReactNode }) {
    return (
        <span
            className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap ring-1 ring-inset',
                toneClass[tone],
            )}
        >
            {children}
        </span>
    );
}
