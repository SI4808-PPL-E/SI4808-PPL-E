import { type NavItem } from '@/types';
import { FileText, Mail } from 'lucide-react';

/**
 * Navigasi Modul 4 — Mode Freelance: Proyek & Lamaran.
 * PIC: Dimas (feat/dimas)
 *
 * Tambahkan item menu di array ini.
 * JANGAN mengubah app-sidebar.tsx.
 */
const navItems: NavItem[] = [
    {
        title: 'Lamaran',
        url: '/lamaran',
        icon: FileText,
        roles: ['Freelancer'],
    },
    {
        title: 'Undangan',
        url: '/undangan',
        icon: Mail,
        roles: ['Freelancer'],
    },
    {
        title: 'Undangan Terkirim',
        url: '/undangan-lowongan',
        icon: Mail,
        roles: ['Klien'],
    },
];

export default navItems;
