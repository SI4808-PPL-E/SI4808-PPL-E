export function formatTanggal(iso: string | null | undefined): string {
    if (!iso) {
        return '-';
    }

    return new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(iso));
}

export function formatTanggalWaktu(iso: string | null | undefined): string {
    if (!iso) {
        return '-';
    }

    return new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    }).format(new Date(iso));
}

export function formatUkuran(bytes: number | null | undefined): string {
    if (bytes === null || bytes === undefined) {
        return 'Berkas tidak ditemukan';
    }

    if (bytes < 1024) {
        return `${bytes} B`;
    }

    if (bytes < 1024 * 1024) {
        return `${(bytes / 1024).toFixed(1)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function formatRentangBulan(min: number, max: number | null): string {
    return max === null ? `mulai ${min} bulan` : `${min}-${max} bulan`;
}
