import { type NavItem } from '@/types';
import { Landmark, Megaphone, MessageSquareWarning, PiggyBank, Receipt, ShieldAlert, Star, TriangleAlert, Wallet } from 'lucide-react';

/**
 * Navigasi Modul 6 — Pengumuman, Reputasi, Escrow, dan Dompet.
 * PIC: I Gede Satriya Pradnya Wiguna (M6-01..05)
 *
 * Tambahkan item menu di array ini.
 * JANGAN mengubah app-sidebar.tsx.
 */
const navItems: NavItem[] = [
    // PBI-M6-01 — Kelola pengumuman (khusus Admin)
    {
        title: 'Kelola Pengumuman',
        url: '/admin/pengumuman',
        icon: Megaphone,
        roles: ['Admin'],
    },
    // PBI-M6-02 — Ulasan dan rating pasca-proyek
    {
        title: 'Ulasan',
        url: '/ulasan',
        icon: Star,
        roles: ['Klien', 'Freelancer'],
    },
    // PBI-M6-02 — Moderasi ulasan (khusus Admin)
    {
        title: 'Moderasi Ulasan',
        url: '/admin/ulasan',
        icon: MessageSquareWarning,
        roles: ['Admin'],
    },
    // PBI-M6-03 — Tagihan escrow (Klien setor/batal, Freelancer lihat)
    {
        title: 'Tagihan',
        url: '/tagihan',
        icon: Receipt,
        roles: ['Klien', 'Freelancer'],
    },
    // PBI-M6-03 — Pemantauan escrow (khusus Admin)
    {
        title: 'Pantau Escrow',
        url: '/admin/escrow',
        icon: Landmark,
        roles: ['Admin'],
    },
    // PBI-M6-04 — Dompet virtual (saldo, mutasi, tarik saldo simulasi)
    {
        title: 'Dompet',
        url: '/dompet',
        icon: Wallet,
        roles: ['Freelancer'],
    },
    // PBI-M6-04 — Pemantauan dompet dan pelepasan dana (khusus Admin)
    {
        title: 'Pantau Dompet',
        url: '/admin/dompet',
        icon: PiggyBank,
        roles: ['Admin'],
    },
    // PBI-M6-05 — Laporan kendala (Klien melapor, Freelancer melihat)
    {
        title: 'Laporan Kendala',
        url: '/kendala',
        icon: TriangleAlert,
        roles: ['Klien', 'Freelancer'],
    },
    // PBI-M6-05 — Antrean dan keputusan laporan kendala (khusus Admin)
    {
        title: 'Tangani Kendala',
        url: '/admin/kendala',
        icon: ShieldAlert,
        roles: ['Admin'],
    },
];

export default navItems;
