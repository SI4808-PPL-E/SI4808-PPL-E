import { type NavItem } from '@/types';
import { Landmark, Megaphone, MessageSquareWarning, PiggyBank, Receipt, Star, Wallet } from 'lucide-react';

/**
 * Navigasi Modul 6 — Pengumuman, Reputasi, Escrow, dan Dompet.
 * PIC: I Gede Satriya (M6-01..04), Galih Hirpana (M6-05)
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
];

export default navItems;
