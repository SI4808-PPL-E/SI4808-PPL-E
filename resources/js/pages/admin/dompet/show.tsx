import { KartuRingkasanDompet, type MutasiDompet, MutasiDompetTabel, type RingkasanDompet } from '@/components/pembayaran/mutasi-dompet-tabel';
import { type Paginated } from '@/components/pembayaran/tagihan-ui';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';

type Props = {
    dompet: { id: number; freelancer: string; email: string | null };
    ringkasan: RingkasanDompet;
    mutasi: Paginated<MutasiDompet>;
};

/**
 * PBI-M6-04 — Rincian satu dompet dan riwayat mutasinya (Admin, read-only).
 */
export default function RincianDompetAdmin({ dompet, ringkasan, mutasi }: Props) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Pantau Dompet', href: '/admin/dompet' },
        { title: dompet.freelancer, href: `/admin/dompet/${dompet.id}` },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Dompet ${dompet.freelancer}`} />

            <div className="flex flex-col gap-6 p-4">
                <div className="flex flex-col gap-1">
                    <Link href={route('admin.dompet.index')} className="text-muted-foreground text-sm hover:underline">
                        ← Kembali ke daftar dompet
                    </Link>
                    <h1 className="text-xl font-semibold">Dompet {dompet.freelancer}</h1>
                    {dompet.email && <p className="text-muted-foreground text-sm">{dompet.email}</p>}
                </div>

                <KartuRingkasanDompet ringkasan={ringkasan} />

                <MutasiDompetTabel mutasi={mutasi} pesanKosong="Dompet ini belum memiliki mutasi." />
            </div>
        </AppLayout>
    );
}
