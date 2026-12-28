import ThemeLens from '@/components/theme-lens';
import { moduleNavItems } from '@/config/nav-items';
import { Link, usePage } from '@inertiajs/react';
import {
    BriefcaseBusiness,
    ChevronDown,
    ClipboardCheck,
    FolderKanban,
    Handshake,
    LayoutDashboard,
    LogOut,
    Menu,
    Moon,
    PanelLeft,
    Settings,
    SlidersHorizontal,
    Sun,
    UserSearch,
    Wallet,
    X,
    type LucideIcon,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

function illuminate(nav: HTMLElement, target: EventTarget) {
    const row = target instanceof Element ? target.closest('a,button') : null;
    if (!row) return;
    const parent = nav.getBoundingClientRect(),
        box = row.getBoundingClientRect();
    nav.style.setProperty('--x', box.left - parent.left + 'px');
    nav.style.setProperty('--y', box.top - parent.top + 'px');
    nav.style.setProperty('--w', box.width + 'px');
    nav.style.setProperty('--h', box.height + 'px');
    nav.dataset.lit = 'true';
}
type Group = { label: string; icon: LucideIcon; links: string[][] };
export default function GlassNav({
    name,
    freelancer,
    dark,
    toggle,
    admin = false,
}: {
    name: string;
    freelancer: boolean;
    dark: boolean;
    toggle: () => void;
    admin?: boolean;
}) {
    const page = usePage<{ nav_counts?: { is_terverifikasi?: boolean } | null }>();
    const terverifikasi = page.props.nav_counts?.is_terverifikasi === true;
    const path = page.url.split(/[?#]/)[0];
    const drawer = useRef<HTMLDialogElement>(null);
    const [compact, setCompact] = useState(() => {
        try {
            return sessionStorage.getItem('jm-compact') === '1';
        } catch {
            return false;
        }
    });
    function resize(value: boolean) {
        setCompact(value);
        try {
            sessionStorage.setItem('jm-compact', value ? '1' : '0');
        } catch {
            return;
        }
    }
    useEffect(() => {
        const desktop = matchMedia('(min-width:1200px)');
        const close = () => {
            if (desktop.matches) drawer.current?.close();
        };
        desktop.addEventListener('change', close);
        return () => desktop.removeEventListener('change', close);
    }, []);
    const groups: Group[] = [];
    if (admin) {
        const items = moduleNavItems.filter((i) => i.roles?.includes('Admin')).map((i) => [i.title, i.url]);
        const urutan: [string, LucideIcon, RegExp][] = [
            ['Tinjauan', ClipboardCheck, /verifikasi|dokumen|kendala|ulasan/],
            ['Keuangan', Wallet, /escrow|dompet|tagihan/],
            ['Platform', SlidersHorizontal, /./],
        ];
        urutan.forEach(([label, icon, pola]) =>
            groups.push({ label, icon, links: items.filter(([, url]) => urutan.find(([, , p]) => p.test(url))?.[2] === pola) }),
        );
    } else {
        groups.push({
            label: freelancer ? 'Peluang' : 'Rekrutmen',
            icon: BriefcaseBusiness,
            links: freelancer
                ? [
                      ['Cari Lowongan', '/lowongan'],
                      ['Lowongan Tersimpan', '/lowongan/tersimpan'],
                      ['Lamaran Saya', '/lamaran'],
                      ...(terverifikasi ? [['Undangan', '/undangan']] : []),
                  ]
                : [
                      ['Kelola Lowongan', '/lowongan/kelola'],
                      ['Direktori Lowongan', '/lowongan'],
                      ['Pelamar', '/pelamar'],
                  ],
        });
        if (!freelancer)
            groups.push({
                label: 'Talenta',
                icon: UserSearch,
                links: [
                    ['Cari Talenta', '/talenta'],
                    ['Talenta Tersimpan', '/talenta/tersimpan'],
                    ['Undangan', '/undangan-lowongan'],
                ],
            });
        groups.push(
            {
                label: 'Proyek',
                icon: FolderKanban,
                links: [
                    ['Proyek Saya', '/proyek'],
                    ['Ulasan', '/ulasan'],
                ],
            },
            {
                label: 'Keuangan',
                icon: Wallet,
                links: [...(freelancer ? [['Dompet', '/dompet']] : []), ['Tagihan', '/tagihan'], ['Kendala', '/kendala']],
            },
        );
    }
    groups.push({
        label: 'Pengaturan',
        icon: Settings,
        links: [
            ...(freelancer
                ? [
                      ['Profil Freelancer', '/profil/freelancer/edit'],
                      ['Verifikasi', '/verifikasi'],
                  ]
                : []),
            ['Akun', '/settings/profile'],
            ['Kata sandi', '/settings/password'],
        ],
    });
    const branch =
        !admin && !freelancer && /^\/profil\/freelancer\/\d+\/?$/.test(path)
            ? '/talenta'
            : !freelancer && /^\/lamaran\/lowongan\/[^/]+\/pelamar(?:\/|$)/.test(path)
              ? '/pelamar'
              : /^\/lowongan\/(buat|create|[^/]+\/edit)\/?$/.test(path)
                ? '/lowongan/kelola'
                : /^\/profil\/freelancer\/(?:pendidikan-pengalaman|portofolio|keahlian-cv|\d+)\/?$/.test(path)
                  ? '/profil/freelancer/edit'
                  : path === '/settings/appearance' || /^\/profil\/klien\/\d+\/?$/.test(path)
                    ? '/settings/profile'
                    : path;
    const current = groups
        .flatMap((g) => g.links)
        .map(([, href]) => href)
        .filter((href) => branch === href || branch.startsWith(href + '/'))
        .sort((a, b) => b.length - a.length)[0];
    const selected = groups.find((g) => g.links.some(([, href]) => href === current))?.label;
    const [open, setOpen] = useState<string | null>(selected ?? null);
    const brand = (
        <Link href="/dashboard" aria-label="JobMate">
            <b className="jm-mark">
                <Handshake size={20} />
            </b>
            <strong>JobMate</strong>
        </Link>
    );
    function panel(mobile: boolean) {
        return (
            <div className="jm-panel">
                <div className="jm-brand">
                    {brand}
                    <button
                        type="button"
                        aria-label={mobile ? 'Tutup menu' : compact ? 'Perluas menu' : 'Ringkas menu'}
                        onClick={() => (mobile ? drawer.current?.close() : resize(!compact))}
                    >
                        {mobile ? <X size={20} /> : <PanelLeft size={17} />}
                    </button>
                </div>
                <nav
                    onPointerOver={(e) => {
                        if (e.pointerType === 'mouse') illuminate(e.currentTarget, e.target);
                    }}
                    onPointerLeave={(e) => delete e.currentTarget.dataset.lit}
                    onFocus={(e) => illuminate(e.currentTarget, e.target)}
                    onBlur={(e) => delete e.currentTarget.dataset.lit}
                    onClick={(e) => delete e.currentTarget.dataset.lit}
                    aria-label={admin ? 'Navigasi Admin' : 'Navigasi utama'}
                >
                    <small>{admin ? 'Admin' : freelancer ? 'Ruang kerja' : 'Klien'}</small>
                    <Link
                        href="/dashboard"
                        title="Beranda"
                        aria-label="Beranda"
                        aria-current={path === '/dashboard' ? 'page' : undefined}
                        onClick={() => drawer.current?.close()}
                    >
                        <LayoutDashboard size={18} />
                        <span>Beranda</span>
                    </Link>
                    {groups
                        .filter((g) => g.links.length)
                        .map(({ label, icon: Icon, links }) => {
                            const expanded = (mobile || !compact) && open === label;
                            const id = (mobile ? 'drawer-' : 'rail-') + label;
                            return (
                                <div className="jm-group" key={label}>
                                    <button
                                        type="button"
                                        aria-label={label}
                                        title={label}
                                        aria-expanded={expanded}
                                        aria-controls={id}
                                        data-selected={selected === label}
                                        onClick={() => {
                                            if (!mobile && compact) resize(false);
                                            setOpen(expanded ? null : label);
                                        }}
                                    >
                                        <Icon size={18} />
                                        <span>{label}</span>
                                        <ChevronDown size={15} />
                                    </button>
                                    <div className="jm-branches" id={id} inert={!expanded}>
                                        <div>
                                            {links.map(([title, href]) => (
                                                <Link
                                                    key={href}
                                                    href={href}
                                                    aria-current={current === href ? (path === href ? 'page' : 'location') : undefined}
                                                    onClick={() => drawer.current?.close()}
                                                >
                                                    {title}
                                                </Link>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                </nav>
                <button
                    className="jm-theme"
                    role="switch"
                    aria-checked={dark}
                    onClick={toggle}
                    aria-label="Mode gelap"
                    title={dark ? 'Gunakan mode terang' : 'Gunakan mode gelap'}
                >
                    <Moon size={17} />
                    <span>Mode gelap</span>
                    <i className="jm-track" aria-hidden="true">
                        <Sun size={14} />
                        <Moon size={14} />
                        <b />
                    </i>
                </button>
                <div className="jm-account">
                    <Link href={freelancer ? '/profil/freelancer/edit' : '/settings/profile'} aria-label={'Profil ' + name}>
                        <b>
                            {name
                                .trim()
                                .split(/\s+/)
                                .slice(0, 2)
                                .map((word) => word[0])
                                .join('')
                                .toUpperCase()}
                        </b>
                        <span className="truncate">
                            {name}
                            <em>{admin ? 'Admin' : freelancer ? 'Talenta Freelancer' : 'Klien UMKM'}</em>
                        </span>
                    </Link>
                    <Link href="/logout" method="post" as="button" aria-label="Keluar">
                        <LogOut size={17} />
                    </Link>
                </div>
            </div>
        );
    }
    return (
        <>
            <ThemeLens />
            <div className="jm-mobile">
                {brand}
                <button aria-label="Buka menu" onClick={() => drawer.current?.showModal()}>
                    <Menu />
                </button>
            </div>
            <dialog aria-label="Menu JobMate" ref={drawer} className="jm-drawer">
                {panel(true)}
            </dialog>
            <aside className={'jm-rail' + (compact ? ' compact' : '')}>{panel(false)}</aside>
        </>
    );
}
