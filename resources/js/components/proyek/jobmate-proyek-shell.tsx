import GlassNav from '@/components/glass-nav';
import { readWorkspaceDark, saveWorkspaceTheme, THEME_EVENT } from '@/lib/workspace-theme';
import { Link, usePage } from '@inertiajs/react';
import { type ReactNode, useEffect, useState } from 'react';
import { Toaster } from 'sonner';

interface PageProps {
    auth?: {
        user?: { name: string; role?: string };
    };
    flash?: {
        success?: string;
        error?: string;
        status?: string;
    };
    [key: string]: unknown;
}

interface JobMateProyekShellProps {
    children: ReactNode;
    /** Tidak dipakai lagi: menu aktif dibaca dari URL. Dipertahankan agar pemanggil lama tetap valid. */
    activeNav?: 'dashboard' | 'lowongan' | 'lamaran' | 'proyek' | 'ulasan' | 'profil' | 'akun';
    /** Tidak dipakai lagi: semua peran memakai tampilan kaca. */
    themeVariant?: 'default' | 'arctic' | 'glass';
    /** Tampilkan pesan hasil aksi sebagai toast, untuk halaman panjang yang mempertahankan posisi gulir. */
    toast?: boolean;
}

export default function JobMateProyekShell({ children, toast = false }: JobMateProyekShellProps) {
    const { auth, flash } = usePage<PageProps>().props;
    const [isDark, setIsDark] = useState(readWorkspaceDark);

    useEffect(() => {
        document.documentElement.classList.toggle('dark', isDark);
    }, [isDark]);

    useEffect(() => {
        const sync = () => setIsDark(readWorkspaceDark());
        window.addEventListener(THEME_EVENT, sync);
        return () => {
            window.removeEventListener(THEME_EVENT, sync);
            document.documentElement.classList.remove('dark');
        };
    }, []);

    const role = auth?.user?.role;
    const tautanKaki = 'hover:text-[#0284C7] dark:hover:text-sky-300';

    return (
        <div className="jm-glass jm-workspace flex min-h-screen flex-col font-sans antialiased transition-colors duration-200">
            <a
                href="#konten-utama"
                className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#0F1115] focus:shadow-md"
            >
                Lewati ke konten utama
            </a>

            <GlassNav
                admin={role === 'Admin'}
                name={auth?.user?.name ?? 'Pengguna'}
                freelancer={role === 'Freelancer'}
                dark={isDark}
                toggle={() => saveWorkspaceTheme(isDark ? 'light' : 'dark')}
            />

            {toast && <Toaster theme={isDark ? 'dark' : 'light'} richColors closeButton position="top-right" />}
            {!toast && (flash?.success || flash?.error || flash?.status) && (
                <div className="jm-flash">
                    {flash.success && (
                        <div
                            role="status"
                            className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-900"
                        >
                            <span className="material-symbols-outlined text-[18px] text-emerald-700">check_circle</span>
                            <span>{flash.success}</span>
                        </div>
                    )}
                    {flash.error && (
                        <div
                            role="alert"
                            className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-900"
                        >
                            <span className="material-symbols-outlined text-[18px] text-rose-700">error</span>
                            <span>{flash.error}</span>
                        </div>
                    )}
                    {flash.status && !flash.success && (
                        <div
                            role="status"
                            className="border-ws-edge bg-ws-tint text-ws-action flex items-center gap-2 rounded-xl border px-4 py-3 text-xs font-medium"
                        >
                            <span className="material-symbols-outlined text-[18px]">info</span>
                            <span>{flash.status}</span>
                        </div>
                    )}
                </div>
            )}

            <main id="konten-utama" className="flex flex-1 flex-col">
                {children}
            </main>

            <footer className="mt-auto border-t border-[#D6E6F2] bg-white/80 py-6 backdrop-blur-sm dark:border-slate-800/80 dark:bg-[#0C1427]/80">
                <div className="mx-auto flex max-w-[1280px] flex-col items-center justify-between gap-2 px-5 text-xs text-[#475569] sm:flex-row sm:px-8 lg:px-12 dark:text-slate-400">
                    <span>JobMate · Platform Karier &amp; Proyek Freelance</span>
                    {role !== 'Admin' && (
                        <div className="flex items-center gap-4">
                            <Link href="/lowongan" className={tautanKaki}>
                                Lowongan
                            </Link>
                            <Link href="/proyek" className={tautanKaki}>
                                Proyek
                            </Link>
                            <Link href="/ulasan" className={tautanKaki}>
                                Ulasan
                            </Link>
                        </div>
                    )}
                </div>
            </footer>
        </div>
    );
}
