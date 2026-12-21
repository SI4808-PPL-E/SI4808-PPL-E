import { type BuktiKerjaData } from '@/components/proyek/bukti-kerja';

export interface MilestoneData {
    id: number;
    proyek_id: number;
    judul: string;
    bobot_nominal: string;
    deadline: string;
    status: 'To-Do' | 'In Progress' | 'In Review' | 'Perlu Perbaikan' | 'Done';
    can_be_marked_done: boolean;
    kriteria_penerimaan: string | null;
    panduan_bukti: string | null;
    bukti: BuktiKerjaData[];
}

const rupiahBulatFormatter = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
});

const rupiahDesimalFormatter = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
});

const tanggalMediumFormatter = new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
});

export function formatRupiah(val: string | number): string {
    return rupiahBulatFormatter.format(Number(val) || 0);
}

export function formatRupiahDesimal(val: string | number): string {
    return rupiahDesimalFormatter.format(Number(val) || 0);
}

export function formatTanggal(val: string | null): string {
    if (!val) {
        return 'Belum ditentukan';
    }

    return tanggalMediumFormatter.format(new Date(val));
}
