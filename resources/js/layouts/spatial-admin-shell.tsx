import { moduleNavItems } from '@/config/nav-items';
import { useAppearance } from '@/hooks/use-appearance';
import { Link, usePage } from '@inertiajs/react';
import { Gauge, Menu, Moon, Sun } from 'lucide-react';
import { useId, useState, type ReactNode } from 'react';
import '../../css/spatial-admin.css';

const adminNavigation = [
    { title: 'Dashboard', url: '/dashboard', icon: Gauge },
    ...moduleNavItems.filter((item) => item.roles?.includes('Admin')),
];

function isInPath(pathname: string, url: string) {
    return pathname === url || pathname.startsWith(`${url}/`);
}

export function SpatialShell({ name, children, sample = false }: { name: string; children: ReactNode; sample?: boolean }) {
    const { appearance, updateAppearance } = useAppearance();
    const dark = appearance === 'dark' || (appearance === 'system' && typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    const themeGroup = useId();
    const pathname = usePage().url.split(/[?#]/, 1)[0];
    const [openOn, setOpenOn] = useState<string | null>(null);
    const menuOpen = openOn === pathname;
    const initials =
        name
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map((part) => part[0])
            .join('')
            .toUpperCase() || 'A';

    return (
        <div className="spatial-admin">
            <a className="sp-skip" href="#spatial-main">
                Lewati ke konten
            </a>
            <header className="sp-rail">
                <Link href="/dashboard" className="sp-brand">
                    <span aria-hidden="true" className="sp-mark">
                        JM
                    </span>
                    <span>
                        JobMate<small>Ruang Admin</small>
                    </span>
                </Link>
                <button
                    type="button"
                    className="sp-btn sp-menu-toggle"
                    aria-controls="sp-admin-navigation"
                    aria-expanded={menuOpen}
                    onClick={() => setOpenOn(menuOpen ? null : pathname)}
                >
                    <Menu size={17} aria-hidden="true" /> Menu Admin
                </button>
                <nav id="sp-admin-navigation" className="sp-nav" aria-label="Navigasi Admin" data-expanded={menuOpen}>
                    {adminNavigation.map(({ icon: Icon, title, url }) => {
                        const current = !sample && isInPath(pathname, url);

                        return (
                            <Link
                                key={url}
                                href={url}
                                aria-current={current ? (pathname === url ? 'page' : 'location') : undefined}
                                onClick={() => setOpenOn(null)}
                            >
                                {Icon && <Icon size={17} aria-hidden="true" />}
                                {title}
                            </Link>
                        );
                    })}
                </nav>
                <Link href="/settings/profile" className="sp-account">
                    <span aria-hidden="true">{initials}</span>
                    <span>
                        <span className="sp-account-name">{name}</span>
                        <small>Akun Admin</small>
                    </span>
                </Link>
                <div className="sp-appearance-controls">
                    <fieldset className="sp-theme-switch">
                        <legend className="sr-only">Tema tampilan</legend>
                        <label>
                            <input
                                className="sr-only"
                                type="radio"
                                name={themeGroup}
                                checked={!dark}
                                onChange={() => updateAppearance('light')}
                            />
                            <span>
                                <Sun size={15} aria-hidden="true" /> Terang
                            </span>
                        </label>
                        <label>
                            <input
                                className="sr-only"
                                type="radio"
                                name={themeGroup}
                                checked={dark}
                                onChange={() => updateAppearance('dark')}
                            />
                            <span>
                                <Moon size={15} aria-hidden="true" /> Gelap
                            </span>
                        </label>
                    </fieldset>
                </div>
            </header>
            <main id="spatial-main" tabIndex={-1} className="sp-main">
                {children}
            </main>
        </div>
    );
}
