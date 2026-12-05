import { type NavItem } from '@/types';
import { Bookmark, Briefcase, PlusCircle, Search } from 'lucide-react';

/**
 * Navigasi Modul 3 — Cari Talenta & Lowongan Kerja.
 * PIC: Dawai (feat/dawai)
 *
 * Tambahkan item menu di array ini.
 * JANGAN mengubah app-sidebar.tsx.
 */
const navItems: NavItem[] = [
    {
        title: 'Kelola Lowongan',
        url: '/lowongan/kelola',
        icon: Briefcase,
        roles: ['Klien'],
    },
    {
        title: 'Cari Lowongan',
        url: '/lowongan',
        icon: Search,
        roles: ['Freelancer', 'Klien'],
    },
    {
        title: 'Lowongan Tersimpan',
        url: '/lowongan/tersimpan',
        icon: Bookmark,
        roles: ['Freelancer'],
    },
    {
        title: 'Buat Lowongan',
        url: '/lowongan/buat',
        icon: PlusCircle,
        roles: ['Klien'],
    },
];

export default navItems;
