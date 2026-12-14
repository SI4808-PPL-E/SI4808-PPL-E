/**
 * Komponen dan format bersama halaman tagihan escrow (PBI-M6-03).
 * Nominal datang dari server sebagai string desimal; di sini hanya diformat untuk tampilan.
 */

import { Link } from '@inertiajs/react';

export type StatusTagihan = 'Belum Dibayar' | 'Dana Ditahan' | 'Dilepas' | 'Dikembalikan' | 'Dibatalkan' | 'Dibagi';

export type Paginated<T> = {
    data: T[];
    links: { url: string | null; label: string; active: boolean }[];
    last_page: number;
    total: number;
};

const formatterRupiah = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
});

export function formatRupiah(nominal: string | null | undefined): string {
    if (nominal === null || nominal === undefined || nominal === '') return '-';
    return formatterRupiah.format(Number(nominal));
}

export function formatPersen(persen: string): string {
    return `${Number(persen).toLocaleString('id-ID', { maximumFractionDigits: 2 })}%`;
}

export function formatWaktu(iso: string | null | undefined): string {
    if (!iso) return '-';
    return new Date(iso).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });
}

const warnaStatus: Record<StatusTagihan, string> = {
    'Belum Dibayar': 'bg-amber-100 text-amber-800 border-amber-200',
    'Dana Ditahan': 'bg-sky-100 text-sky-800 border-sky-200',
    Dilepas: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    Dikembalikan: 'bg-violet-100 text-violet-800 border-violet-200',
    Dibatalkan: 'bg-gray-100 text-gray-700 border-gray-200',
    Dibagi: 'bg-teal-100 text-teal-800 border-teal-200',
};

export function StatusTagihanBadge({ status, lewatJatuhTempo = false }: { status: string; lewatJatuhTempo?: boolean }) {
    const warna = warnaStatus[status as StatusTagihan] ?? 'bg-gray-100 text-gray-700 border-gray-200';

    return (
        <span className="inline-flex flex-wrap items-center gap-1.5">
            <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${warna}`}>{status}</span>
            {lewatJatuhTempo && (
                <span className="inline-flex items-center rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 text-xs font-semibold text-red-700">
                    Lewat batas setoran
                </span>
            )}
        </span>
    );
}

export function Paginasi<T>({ data }: { data: Paginated<T> }) {
    if (data.last_page <= 1) return null;

    return (
        <div className="flex flex-wrap gap-1">
            {data.links.map((l, i) =>
                l.url ? (
                    <Link
                        key={i}
                        href={l.url}
                        preserveScroll
                        className={`rounded-md border px-3 py-1 text-sm ${l.active ? 'bg-primary text-primary-foreground' : ''}`}
                        dangerouslySetInnerHTML={{ __html: l.label }}
                    />
                ) : (
                    <span
                        key={i}
                        className="text-muted-foreground rounded-md border px-3 py-1 text-sm"
                        dangerouslySetInnerHTML={{ __html: l.label }}
                    />
                ),
            )}
        </div>
    );
}
