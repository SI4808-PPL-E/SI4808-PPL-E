import { type NavItem } from '@/types';
import { UserCheck } from 'lucide-react';

/**
 * Navigasi Modul 1 — Profil & Portofolio.
 * PIC: M. Rafsanzani (feat/rafsan)
 *
 * Developer cukup mengubah file ini untuk menambah/mengubah menu modul 1.
 * JANGAN mengubah app-sidebar.tsx.
 */
const navItems: NavItem[] = [
    {
        title: 'Profil & Portofolio',
        url: '/profil/freelancer/edit',
        icon: UserCheck,
        roles: ['Freelancer'],
    },
];

export default navItems;
