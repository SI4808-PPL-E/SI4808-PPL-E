import { type NavItem } from '@/types';
import { BadgeCheck, BarChart3, ClipboardCheck, FileUser, FolderLock, SlidersHorizontal, Users } from 'lucide-react';

/**
 * Navigasi Modul 2 — Verifikasi & Manajemen Akun.
 * PIC: M. Rafsanzani (PBI-M2-01), Noval (PBI-M2-02 s.d. M2-05)
 *
 * Tambahkan item menu di array ini. Contoh:
 * {
 *     title: 'Verifikasi Akun',
 *     url: '/verifikasi',
 *     icon: BadgeCheck,
 *     roles: ['Admin'],
 * }
 *
 * JANGAN mengubah app-sidebar.tsx.
 */
const navItems: NavItem[] = [
    {
        title: 'Verifikasi Akun',
        url: '/verifikasi',
        icon: BadgeCheck,
        roles: ['Freelancer'],
    },
    {
        title: 'Skill & CV',
        url: '/profil/freelancer/keahlian-cv',
        icon: FileUser,
        roles: ['Freelancer'],
    },
    {
        title: 'Konfigurasi Platform',
        url: '/admin/konfigurasi',
        icon: SlidersHorizontal,
        roles: ['Admin'],
    },
    {
        title: 'Analitik Platform',
        url: '/admin/analitik',
        icon: BarChart3,
        roles: ['Admin'],
    },
    {
        title: 'Antrean Verifikasi',
        url: '/admin/verifikasi',
        icon: ClipboardCheck,
        roles: ['Admin'],
    },
    {
        title: 'Dokumen Verifikasi',
        url: '/admin/dokumen',
        icon: FolderLock,
        roles: ['Admin'],
    },
    {
        title: 'Kelola Pengguna',
        url: '/admin/pengguna',
        icon: Users,
        roles: ['Admin'],
    },
];

export default navItems;
