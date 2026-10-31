import { type NavItem } from '@/types';
import { Folder } from 'lucide-react';

/**
 * Navigasi Modul 5 — Workspace & Komunikasi Proyek.
 * PIC: Galih Hirpana (feat/galih)
 *
 * Developer cukup mengubah file ini untuk menambah/mengubah menu modul 5.
 * JANGAN mengubah app-sidebar.tsx.
 */
const navItems: NavItem[] = [
    {
        title: 'Proyek',
        url: '/proyek',
        icon: Folder,
    },
];

export default navItems;
