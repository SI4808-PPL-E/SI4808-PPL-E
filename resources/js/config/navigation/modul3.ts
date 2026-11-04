import { type NavItem } from '@/types';
import { PlusCircle } from 'lucide-react';

/**
 * Navigasi Modul 3 — Cari Talenta & Lowongan Kerja.
 * PIC: Dawai (feat/dawai)
 *
 * Tambahkan item menu di array ini.
 * JANGAN mengubah app-sidebar.tsx.
 */
const navItems: NavItem[] = [
    {
        title: 'Buat Lowongan',
        url: '/lowongan/buat',
        icon: PlusCircle,
        roles: ['Klien'],
    },
];

export default navItems;
