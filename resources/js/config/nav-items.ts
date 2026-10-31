import { type NavItem } from '@/types';

/**
 * Mengumpulkan item navigasi dari semua file modul secara otomatis.
 *
 * Developer TIDAK perlu mengedit file ini. Cukup tambahkan menu di
 * `resources/js/config/navigation/modulN.ts` milik masing-masing modul.
 * File baru yang cocok dengan pola `navigation/modul*.ts` akan terdeteksi
 * otomatis oleh Vite.
 */
const navModules = import.meta.glob<{ default: NavItem[] }>('./navigation/modul*.ts', { eager: true });

export const moduleNavItems: NavItem[] = Object.keys(navModules)
    .sort()
    .flatMap((path) => navModules[path].default);
