/**
 * Komponen dan format bersama halaman tagihan escrow (PBI-M6-03).
 * Nominal datang dari server sebagai string desimal; di sini hanya diformat untuk tampilan.
 */

import { badge, paginasiAktif, paginasiNonaktif, paginasiTautan, warnaBadge } from '@/components/modul6/theme';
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

/** Untuk kolom tabel sempit dengan `whitespace-pre`: tanggal di atas, jam di bawah. */
export function formatWaktuDuaBaris(iso: string | null | undefined): string {
    return formatWaktu(iso).replace(', ', '\n');
}

const warnaStatus: Record<StatusTagihan, string> = {
    'Belum Dibayar': warnaBadge.kuning,
    'Dana Ditahan': warnaBadge.biru,
    Dilepas: warnaBadge.hijau,
    Dikembalikan: warnaBadge.ungu,
    Dibatalkan: warnaBadge.abu,
    Dibagi: warnaBadge.toska,
};

export function StatusTagihanBadge({ status, lewatJatuhTempo = false }: { status: string; lewatJatuhTempo?: boolean }) {
    const warna = warnaStatus[status as StatusTagihan] ?? warnaBadge.abu;

    return (
        <span className="inline-flex flex-wrap items-center gap-1.5">
            <span className={`${badge} ${warna}`}>{status}</span>
            {lewatJatuhTempo && <span className={`${badge} ${warnaBadge.merah}`}>Lewat batas setoran</span>}
        </span>
    );
}

export function Paginasi<T>({ data }: { data: Paginated<T> }) {
    if (data.last_page <= 1) return null;

    return (
        <div className="flex flex-wrap gap-1.5">
            {data.links.map((l, i) =>
                l.url ? (
                    <Link
                        key={i}
                        href={l.url}
                        preserveScroll
                        className={l.active ? paginasiAktif : paginasiTautan}
                        dangerouslySetInnerHTML={{ __html: l.label }}
                    />
                ) : (
                    <span key={i} className={paginasiNonaktif} dangerouslySetInnerHTML={{ __html: l.label }} />
                ),
            )}
        </div>
    );
}
