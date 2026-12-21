import { router, usePage } from '@inertiajs/react';
import { useCallback, useEffect, useRef, useState } from 'react';

interface NavCounts {
    bookmark?: number;
    lamaran?: number;
    lowongan_aktif?: number;
    pelamar?: number;
    proyek_aktif?: number;
    is_terverifikasi?: boolean;
    status_verifikasi?: string;
    has_foto?: boolean;
}

interface DynamicIslandNavProps {
    activeSection?: 'beranda' | 'peluang' | 'proyek' | 'profil' | 'akun';
    userName: string;
    userEmail: string;
    tingkatPengalaman: string;
    statusVerifikasi: string;
    isTerverifikasi: boolean;
    hasFoto: boolean;
    bookmarkCount?: number;
    lamaranCount?: number;
    proyekAktifCount?: number;
    portofolioCount?: number;
}

interface ChildItem {
    id: string;
    label: string;
    sublabel?: string;
    href: string;
    icon: string;
    method?: 'get' | 'post';
    danger?: boolean;
    match: (path: string) => boolean;
}

interface ParentItem {
    id: string;
    label: string;
    sublabel?: string;
    href?: string;
    icon: string;
    children?: ChildItem[];
    match: (path: string) => boolean;
}

const DISCOVERED_KEY = 'jobmate_logo_nav_discovered_v2';

function polarToCartesian(cx: number, cy: number, radius: number, angleDeg: number) {
    const rad = (angleDeg * Math.PI) / 180;
    return {
        x: cx + radius * Math.cos(rad),
        y: cy + radius * Math.sin(rad),
    };
}

function describeDonutWedge(cx: number, cy: number, innerR: number, outerR: number, startDeg: number, endDeg: number): string {
    const outerStart = polarToCartesian(cx, cy, outerR, startDeg);
    const outerEnd = polarToCartesian(cx, cy, outerR, endDeg);
    const innerEnd = polarToCartesian(cx, cy, innerR, endDeg);
    const innerStart = polarToCartesian(cx, cy, innerR, startDeg);
    const largeArc = endDeg - startDeg <= 180 ? '0' : '1';

    return [
        `M ${outerStart.x.toFixed(2)} ${outerStart.y.toFixed(2)}`,
        `A ${outerR} ${outerR} 0 ${largeArc} 1 ${outerEnd.x.toFixed(2)} ${outerEnd.y.toFixed(2)}`,
        `L ${innerEnd.x.toFixed(2)} ${innerEnd.y.toFixed(2)}`,
        `A ${innerR} ${innerR} 0 ${largeArc} 0 ${innerStart.x.toFixed(2)} ${innerStart.y.toFixed(2)}`,
        'Z',
    ].join(' ');
}

export default function DynamicIslandNav({
    userName,
    isTerverifikasi,
    hasFoto,
    bookmarkCount,
    lamaranCount,
    proyekAktifCount,
}: DynamicIslandNavProps) {
    const page = usePage();
    const currentPath = page.url.split('?')[0];
    const pageProps = page.props as {
        auth?: { user?: { role?: string } };
        nav_counts?: NavCounts | null;
    };
    const isKlien = pageProps.auth?.user?.role === 'Klien';
    const isFreelancer = pageProps.auth?.user?.role === 'Freelancer';
    const sharedNavCounts = pageProps.nav_counts;

    const resolvedBookmarkCount = sharedNavCounts?.bookmark ?? bookmarkCount ?? 0;
    const resolvedLamaranCount = sharedNavCounts?.lamaran ?? lamaranCount ?? 0;
    const resolvedLowonganAktifCount = sharedNavCounts?.lowongan_aktif ?? 0;
    const resolvedPelamarCount = sharedNavCounts?.pelamar ?? 0;
    const resolvedProyekAktifCount = sharedNavCounts?.proyek_aktif ?? proyekAktifCount ?? 0;
    const resolvedIsTerverifikasi = isKlien ? false : (sharedNavCounts?.is_terverifikasi ?? isTerverifikasi);

    const [open, setOpen] = useState(false);
    const [activeParentId, setActiveParentId] = useState<string | null>(null);
    const [hoveredChildId, setHoveredChildId] = useState<string | null>(null);
    const [discovered, setDiscovered] = useState<boolean>(() => {
        if (typeof window === 'undefined') return true;
        try {
            return window.localStorage.getItem(DISCOVERED_KEY) === '1';
        } catch {
            return true;
        }
    });
    const [showHint, setShowHint] = useState<boolean>(!discovered);

    const containerRef = useRef<HTMLDivElement>(null);
    const closeTimerRef = useRef<number | null>(null);
    const userInitial = userName.charAt(0).toUpperCase();

    useEffect(() => {
        if (!showHint) return;
        const timer = window.setTimeout(() => setShowHint(false), 3500);
        return () => window.clearTimeout(timer);
    }, [showHint]);

    const clearCloseTimer = () => {
        if (closeTimerRef.current !== null) {
            window.clearTimeout(closeTimerRef.current);
            closeTimerRef.current = null;
        }
    };

    const markDiscovered = useCallback(() => {
        setDiscovered((prev) => {
            if (prev) return prev;
            try {
                window.localStorage.setItem(DISCOVERED_KEY, '1');
            } catch {
                // ignore storage errors
            }
            return true;
        });
        setShowHint(false);
    }, []);

    const handleOpen = () => {
        clearCloseTimer();
        markDiscovered();
        setOpen(true);
    };

    const handleClose = () => {
        clearCloseTimer();
        setOpen(false);
        setActiveParentId(null);
        setHoveredChildId(null);
    };

    const handleLeave = () => {
        clearCloseTimer();
        closeTimerRef.current = window.setTimeout(() => {
            setOpen(false);
            setActiveParentId(null);
            setHoveredChildId(null);
        }, 220);
    };

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                setOpen(false);
                setActiveParentId(null);
                setHoveredChildId(null);
            }
            if (e.altKey && e.key.toLowerCase() === 'm') {
                e.preventDefault();
                markDiscovered();
                setOpen((prev) => !prev);
            }
        };

        const handleClickOutside = (e: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
                setOpen(false);
                setActiveParentId(null);
                setHoveredChildId(null);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            clearCloseTimer();
            window.removeEventListener('keydown', handleKeyDown);
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [markDiscovered]);

    const peluangTotal = resolvedBookmarkCount + resolvedLamaranCount;

    const parentItems: ParentItem[] = isKlien
        ? [
              {
                  id: 'beranda',
                  label: 'Beranda',
                  href: '/dashboard',
                  icon: 'home',
                  match: (p) => p === '/dashboard',
              },
              {
                  id: 'pelamar-group',
                  label: 'Pelamar',
                  sublabel: resolvedPelamarCount > 0 ? `${resolvedPelamarCount} masuk` : '6 menu',
                  icon: 'groups',
                  match: (p) =>
                      p.startsWith('/pelamar') ||
                      p.startsWith('/lamaran') ||
                      p.startsWith('/lowongan') ||
                      p.startsWith('/talenta') ||
                      p.startsWith('/undangan-lowongan'),
                  children: [
                      {
                          id: 'pelamar',
                          label: 'Pelamar',
                          sublabel: resolvedPelamarCount > 0 ? `${resolvedPelamarCount} masuk` : `${resolvedLowonganAktifCount} lowongan`,
                          href: '/pelamar',
                          icon: 'fact_check',
                          match: (p) => p.startsWith('/pelamar') || p.startsWith('/lamaran'),
                      },
                      {
                          id: 'lowongan-kelola',
                          label: 'Kelola Lowongan',
                          sublabel: resolvedLowonganAktifCount > 0 ? `${resolvedLowonganAktifCount} aktif` : undefined,
                          href: '/lowongan/kelola',
                          icon: 'work_history',
                          match: (p) => p.startsWith('/lowongan/kelola') || /^\/lowongan\/\d+\/edit/.test(p),
                      },
                      {
                          id: 'cari-talenta',
                          label: 'Cari Talenta',
                          href: '/talenta',
                          icon: 'person_search',
                          match: (p) => p === '/talenta',
                      },
                      {
                          id: 'talenta-tersimpan',
                          label: 'Shortlist',
                          href: '/talenta/tersimpan',
                          icon: 'bookmark',
                          match: (p) => p.startsWith('/talenta/tersimpan'),
                      },
                      {
                          id: 'lowongan-buat',
                          label: 'Buat Baru',
                          href: '/lowongan/buat',
                          icon: 'add_circle',
                          match: (p) => p.startsWith('/lowongan/buat') || p.startsWith('/lowongan/create'),
                      },
                      {
                          id: 'undangan-terkirim',
                          label: 'Undangan',
                          href: '/undangan-lowongan',
                          icon: 'outgoing_mail',
                          match: (p) => p.startsWith('/undangan-lowongan'),
                      },
                  ],
              },
              {
                  id: 'proyek-group',
                  label: 'Proyek',
                  sublabel: resolvedProyekAktifCount > 0 ? `${resolvedProyekAktifCount} aktif` : '4 menu',
                  icon: 'work',
                  match: (p) =>
                      p.startsWith('/proyek') || p.startsWith('/ulasan') || p === '/tagihan' || p.startsWith('/tagihan/') || p.startsWith('/kendala'),
                  children: [
                      {
                          id: 'proyek-klien',
                          label: 'Proyek',
                          sublabel: resolvedProyekAktifCount > 0 ? `${resolvedProyekAktifCount} aktif` : undefined,
                          href: '/proyek',
                          icon: 'work',
                          match: (p) => p.startsWith('/proyek'),
                      },
                      {
                          id: 'ulasan-klien',
                          label: 'Ulasan',
                          href: '/ulasan',
                          icon: 'star',
                          match: (p) => p.startsWith('/ulasan'),
                      },
                      {
                          id: 'tagihan-klien',
                          label: 'Tagihan',
                          href: '/tagihan',
                          icon: 'receipt_long',
                          match: (p) => p === '/tagihan' || p.startsWith('/tagihan/'),
                      },
                      {
                          id: 'kendala-klien',
                          label: 'Kendala',
                          href: '/kendala',
                          icon: 'report',
                          match: (p) => p.startsWith('/kendala'),
                      },
                  ],
              },
              {
                  id: 'akun',
                  label: 'Akun',
                  sublabel: '3 menu',
                  icon: 'person',
                  match: (p) => p.startsWith('/settings'),
                  children: [
                      {
                          id: 'profil-klien',
                          label: 'Profil',
                          href: '/settings/profile',
                          icon: 'badge',
                          match: (p) => p === '/settings/profile',
                      },
                      {
                          id: 'keamanan-klien',
                          label: 'Keamanan',
                          href: '/settings/password',
                          icon: 'lock',
                          match: (p) => p === '/settings/password' || p === '/settings/appearance',
                      },
                      {
                          id: 'keluar',
                          label: 'Keluar',
                          href: '/logout',
                          icon: 'logout',
                          method: 'post',
                          danger: true,
                          match: () => false,
                      },
                  ],
              },
          ]
        : [
              {
                  id: 'beranda',
                  label: 'Beranda',
                  href: '/dashboard',
                  icon: 'home',
                  match: (p) => p === '/dashboard',
              },
              {
                  id: 'peluang',
                  label: 'Peluang',
                  sublabel: peluangTotal > 0 ? `${peluangTotal} item` : `${resolvedIsTerverifikasi ? 4 : 3} menu`,
                  icon: 'search',
                  match: (p) => p.startsWith('/lowongan') || p.startsWith('/lamaran') || p.startsWith('/undangan'),
                  children: [
                      {
                          id: 'lowongan',
                          label: 'Lowongan',
                          href: '/lowongan',
                          icon: 'search',
                          match: (p) => p === '/lowongan' || (p.startsWith('/lowongan/') && !p.startsWith('/lowongan/tersimpan')),
                      },
                      {
                          id: 'tersimpan',
                          label: 'Tersimpan',
                          sublabel: resolvedBookmarkCount > 0 ? `${resolvedBookmarkCount} item` : undefined,
                          href: '/lowongan/tersimpan',
                          icon: 'bookmark',
                          match: (p) => p.startsWith('/lowongan/tersimpan'),
                      },
                      {
                          id: 'lamaran',
                          label: 'Lamaran',
                          sublabel: resolvedLamaranCount > 0 ? `${resolvedLamaranCount} aktif` : undefined,
                          href: '/lamaran',
                          icon: 'description',
                          match: (p) => p.startsWith('/lamaran'),
                      },
                      ...(resolvedIsTerverifikasi
                          ? [
                                {
                                    id: 'undangan',
                                    label: 'Undangan',
                                    href: '/undangan',
                                    icon: 'mail',
                                    match: (p: string) => p.startsWith('/undangan'),
                                },
                            ]
                          : []),
                  ],
              },
              {
                  id: 'proyek',
                  label: 'Proyek',
                  sublabel: resolvedProyekAktifCount > 0 ? `${resolvedProyekAktifCount} aktif` : isFreelancer ? '5 menu' : '2 menu',
                  icon: 'work',
                  match: (p) =>
                      p.startsWith('/proyek') ||
                      p.startsWith('/ulasan') ||
                      p.startsWith('/kendala') ||
                      (isFreelancer && (p === '/dompet' || p === '/tagihan' || p.startsWith('/tagihan/'))),
                  children: [
                      {
                          id: 'proyek-list',
                          label: 'Proyek',
                          sublabel: resolvedProyekAktifCount > 0 ? `${resolvedProyekAktifCount} aktif` : undefined,
                          href: '/proyek',
                          icon: 'work',
                          match: (p) => p.startsWith('/proyek'),
                      },
                      {
                          id: 'ulasan',
                          label: 'Ulasan',
                          href: '/ulasan',
                          icon: 'star',
                          match: (p) => p.startsWith('/ulasan'),
                      },
                      ...(isFreelancer
                          ? [
                                {
                                    id: 'tagihan-freelancer',
                                    label: 'Tagihan',
                                    href: '/tagihan',
                                    icon: 'receipt_long',
                                    match: (p: string) => p === '/tagihan' || p.startsWith('/tagihan/'),
                                },
                                {
                                    id: 'dompet',
                                    label: 'Dompet',
                                    href: '/dompet',
                                    icon: 'account_balance_wallet',
                                    match: (p: string) => p === '/dompet',
                                },
                            ]
                          : []),
                      {
                          id: 'kendala',
                          label: 'Kendala',
                          href: '/kendala',
                          icon: 'report',
                          match: (p) => p.startsWith('/kendala'),
                      },
                  ],
              },
              {
                  id: 'akun',
                  label: 'Akun',
                  sublabel: '4 menu',
                  icon: 'person',
                  match: (p) => p.startsWith('/profil') || p.startsWith('/verifikasi') || p.startsWith('/settings'),
                  children: [
                      {
                          id: 'profil',
                          label: 'Profil',
                          href: '/profil/freelancer/edit',
                          icon: 'badge',
                          match: (p) => p.startsWith('/profil'),
                      },
                      {
                          id: 'verifikasi',
                          label: 'Verifikasi',
                          href: '/verifikasi',
                          icon: 'verified_user',
                          match: (p) => p.startsWith('/verifikasi'),
                      },
                      {
                          id: 'pengaturan',
                          label: 'Pengaturan',
                          href: '/settings/profile',
                          icon: 'settings',
                          match: (p) => p.startsWith('/settings'),
                      },
                      {
                          id: 'keluar',
                          label: 'Keluar',
                          href: '/logout',
                          icon: 'logout',
                          method: 'post',
                          danger: true,
                          match: () => false,
                      },
                  ],
              },
          ];

    // Corner Quarter-Pie Geometry optically aligned with the 48px JM orb at (top: 32px, left: 24px)
    const cx = 56;
    const cy = 56;
    const fanStart = -2;
    const fanEnd = 92;
    const fanSpan = fanEnd - fanStart;
    const parentInnerR = 60;
    const parentOuterR = 182;
    const parentLabelR = 134;
    const childInnerR = 190;
    const childOuterR = 286;
    const childLabelR = 239;

    const parentSliceDeg = fanSpan / parentItems.length;
    const parentGapDeg = 2.2;

    const activeParentIndex = activeParentId ? parentItems.findIndex((p) => p.id === activeParentId) : -1;
    const activeParent = activeParentIndex >= 0 ? parentItems[activeParentIndex] : null;
    const hoveredChild = activeParent?.children?.find((c) => c.id === hoveredChildId) ?? null;

    const handleNavigate = (href: string, method: 'get' | 'post' = 'get') => {
        handleClose();
        if (method === 'post') {
            router.post(href);
        } else {
            router.visit(href);
        }
    };

    // Compute child ring arc centered around the hovered parent wedge, clamped to [fanStart, fanEnd]
    const childWedges = (() => {
        if (!activeParent?.children || activeParentIndex < 0) return [];
        const children = activeParent.children;
        const parentMidDeg = fanStart + (activeParentIndex + 0.5) * parentSliceDeg;
        const childSpan = Math.min(21.5, fanSpan / children.length);
        const totalArc = children.length * childSpan;
        const idealStart = parentMidDeg - totalArc / 2;
        const start = Math.max(fanStart, Math.min(fanEnd - totalArc, idealStart));
        const gap = 2.0;

        return children.map((child, idx) => {
            const cStart = start + idx * childSpan + gap / 2;
            const cEnd = start + (idx + 1) * childSpan - gap / 2;
            const cMid = (cStart + cEnd) / 2;
            return { child, cStart, cEnd, cMid };
        });
    })();

    const hubDisplay = hoveredChild
        ? { icon: hoveredChild.icon, label: hoveredChild.label }
        : activeParent
          ? { icon: activeParent.icon, label: activeParent.label }
          : null;

    return (
        <>
            {/* Full-viewport subtle frosted blur with violet glow radiating from top-left whenever nav is open */}
            <div
                aria-hidden="true"
                className={`pointer-events-none fixed inset-0 z-40 transition-all duration-200 ease-out ${
                    open ? 'opacity-100 backdrop-blur-[5px]' : 'opacity-0 backdrop-blur-none'
                }`}
                style={{
                    background:
                        'radial-gradient(circle at 64px 64px, rgba(124, 58, 237, 0.22) 0%, rgba(139, 92, 246, 0.11) 34%, rgba(245, 243, 255, 0.42) 72%, rgba(255, 255, 255, 0.28) 100%)',
                }}
            />

            <div ref={containerRef} onMouseEnter={handleOpen} onMouseLeave={handleLeave} className="pointer-events-none fixed top-0 left-0 z-50">
                {/* Resting State: Balanced 48px JM Orb aligned with Page Title */}
                {!open ? (
                    <div className="pointer-events-auto pt-8 pl-6">
                        <div className="relative flex items-center">
                            {!discovered && (
                                <span
                                    aria-hidden="true"
                                    className="pointer-events-none absolute inset-0 animate-ping rounded-full bg-[#7C3AED]/30"
                                    style={{ animationDuration: '2.4s' }}
                                />
                            )}

                            <button
                                type="button"
                                onClick={handleOpen}
                                aria-expanded={false}
                                aria-label="Buka menu cepat JobMate"
                                className="relative flex h-12 w-12 cursor-pointer items-center justify-center rounded-full bg-[#7C3AED] text-sm font-extrabold tracking-tight text-white shadow-[0_8px_24px_rgba(124,58,237,0.34)] ring-2 ring-white transition-transform duration-200 hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C3AED]"
                            >
                                JM
                                {!discovered && (
                                    <span
                                        aria-hidden="true"
                                        className="absolute -top-0.5 -right-0.5 h-3 w-3 rounded-full bg-[#0F1115] ring-2 ring-white"
                                    />
                                )}
                            </button>

                            {showHint && (
                                <div
                                    role="status"
                                    className="pointer-events-none ml-3 rounded-full bg-[#0F1115] px-3.5 py-1.5 text-xs font-medium whitespace-nowrap text-white shadow-lg"
                                >
                                    Arahkan ke logo untuk menu cepat
                                </div>
                            )}
                        </div>
                    </div>
                ) : (
                    /* Expanded State: Corner Quarter-Pie with Progressive Child Ring on Hover */
                    <div
                        role="menu"
                        aria-label="Menu navigasi cepat JobMate"
                        className="animate-in fade-in zoom-in-95 relative origin-top-left duration-150"
                    >
                        <div className="pointer-events-none relative h-[368px] w-[368px]">
                            <svg
                                viewBox="0 0 368 368"
                                className="pointer-events-none h-[368px] w-[368px] overflow-visible drop-shadow-[0_14px_34px_rgba(15,17,21,0.16)]"
                            >
                                {/* Invisible hover bridge between parent ring & child ring so cursor crosses smoothly */}
                                {childWedges.length > 0 && (
                                    <path
                                        d={describeDonutWedge(cx, cy, parentOuterR - 4, childInnerR + 4, fanStart, fanEnd)}
                                        fill="transparent"
                                        className="pointer-events-auto"
                                    />
                                )}

                                {/* Parent Ring (4 core groups) */}
                                {parentItems.map((item, index) => {
                                    const startDeg = fanStart + index * parentSliceDeg + parentGapDeg / 2;
                                    const endDeg = fanStart + (index + 1) * parentSliceDeg - parentGapDeg / 2;
                                    const midDeg = (startDeg + endDeg) / 2;
                                    const pathD = describeDonutWedge(cx, cy, parentInnerR, parentOuterR, startDeg, endDeg);

                                    const isHovered = activeParentId === item.id;
                                    const isActivePage = item.match(currentPath);
                                    const isLeaf = !item.children;

                                    const popDist = isHovered && isLeaf ? 9 : isHovered ? 4 : 0;
                                    const midRad = (midDeg * Math.PI) / 180;
                                    const tx = Math.cos(midRad) * popDist;
                                    const ty = Math.sin(midRad) * popDist;

                                    const labelPos = polarToCartesian(cx, cy, parentLabelR, midDeg);

                                    return (
                                        <g
                                            key={item.id}
                                            role="menuitem"
                                            tabIndex={0}
                                            aria-label={item.label}
                                            aria-haspopup={item.children ? 'menu' : undefined}
                                            aria-expanded={item.children ? isHovered : undefined}
                                            aria-current={isActivePage ? 'page' : undefined}
                                            onMouseEnter={() => {
                                                setActiveParentId(item.id);
                                                setHoveredChildId(null);
                                            }}
                                            onFocus={() => {
                                                setActiveParentId(item.id);
                                                setHoveredChildId(null);
                                            }}
                                            onClick={() => {
                                                if (item.href) {
                                                    handleNavigate(item.href);
                                                } else {
                                                    setActiveParentId((prev) => (prev === item.id ? null : item.id));
                                                }
                                            }}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter' || e.key === ' ') {
                                                    e.preventDefault();
                                                    if (item.href) {
                                                        handleNavigate(item.href);
                                                    } else {
                                                        setActiveParentId(item.id);
                                                    }
                                                }
                                            }}
                                            style={{
                                                transform: `translate(${tx.toFixed(2)}px, ${ty.toFixed(2)}px)`,
                                                transition: 'transform 200ms cubic-bezier(0.22, 1, 0.36, 1)',
                                            }}
                                            className="pointer-events-auto cursor-pointer outline-none"
                                        >
                                            <path
                                                d={pathD}
                                                fill={isHovered ? '#7C3AED' : isActivePage ? '#F5F3FF' : '#FFFFFF'}
                                                stroke={isHovered ? '#6D28D9' : isActivePage ? '#C4B5FD' : '#E5E7EB'}
                                                strokeWidth={isHovered ? 1.5 : 1}
                                                style={{
                                                    transition: 'fill 150ms ease, stroke 150ms ease',
                                                    filter: isHovered ? 'drop-shadow(0 8px 18px rgba(124, 58, 237, 0.32))' : undefined,
                                                }}
                                            />

                                            <text
                                                x={labelPos.x}
                                                y={item.sublabel ? labelPos.y - 3 : labelPos.y + 4}
                                                textAnchor="middle"
                                                fill={isHovered ? '#FFFFFF' : isActivePage ? '#5B21B6' : '#0F1115'}
                                                fontSize="12.5"
                                                fontWeight="700"
                                                letterSpacing="-0.01em"
                                                style={{ pointerEvents: 'none', userSelect: 'none' }}
                                            >
                                                {item.label}
                                            </text>

                                            {item.sublabel && (
                                                <text
                                                    x={labelPos.x}
                                                    y={labelPos.y + 11.5}
                                                    textAnchor="middle"
                                                    fill={isHovered ? '#EDE9FE' : '#5A6270'}
                                                    fontSize="10"
                                                    fontWeight="600"
                                                    style={{ pointerEvents: 'none', userSelect: 'none' }}
                                                >
                                                    {item.sublabel}
                                                </text>
                                            )}
                                        </g>
                                    );
                                })}

                                {/* Child Ring (ONLY rendered when hovering a parent group with children!) */}
                                {childWedges.map(({ child, cStart, cEnd, cMid }) => {
                                    const pathD = describeDonutWedge(cx, cy, childInnerR, childOuterR, cStart, cEnd);
                                    const isHovered = hoveredChildId === child.id;
                                    const isActivePage = child.match(currentPath);

                                    const popDist = isHovered ? 10 : 0;
                                    const midRad = (cMid * Math.PI) / 180;
                                    const tx = Math.cos(midRad) * popDist;
                                    const ty = Math.sin(midRad) * popDist;

                                    const labelPos = polarToCartesian(cx, cy, childLabelR, cMid);

                                    const fill = isHovered ? (child.danger ? '#E11D48' : '#7C3AED') : isActivePage ? '#F5F3FF' : '#FFFFFF';

                                    const stroke = isHovered ? (child.danger ? '#BE123C' : '#6D28D9') : isActivePage ? '#C4B5FD' : '#E5E7EB';

                                    const textFill = isHovered ? '#FFFFFF' : child.danger ? '#E11D48' : isActivePage ? '#5B21B6' : '#0F1115';

                                    return (
                                        <g
                                            key={child.id}
                                            role="menuitem"
                                            tabIndex={0}
                                            aria-label={child.label}
                                            aria-current={isActivePage ? 'page' : undefined}
                                            onMouseEnter={() => setHoveredChildId(child.id)}
                                            onMouseLeave={() => setHoveredChildId(null)}
                                            onFocus={() => setHoveredChildId(child.id)}
                                            onBlur={() => setHoveredChildId(null)}
                                            onClick={() => handleNavigate(child.href, child.method ?? 'get')}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter' || e.key === ' ') {
                                                    e.preventDefault();
                                                    handleNavigate(child.href, child.method ?? 'get');
                                                }
                                            }}
                                            style={{
                                                transform: `translate(${tx.toFixed(2)}px, ${ty.toFixed(2)}px)`,
                                                transition: 'transform 180ms cubic-bezier(0.22, 1, 0.36, 1)',
                                            }}
                                            className="pointer-events-auto cursor-pointer outline-none"
                                        >
                                            <path
                                                d={pathD}
                                                fill={fill}
                                                stroke={stroke}
                                                strokeWidth={isHovered ? 1.5 : 1}
                                                style={{
                                                    transition: 'fill 140ms ease, stroke 140ms ease',
                                                    filter: isHovered
                                                        ? child.danger
                                                            ? 'drop-shadow(0 8px 18px rgba(225, 29, 72, 0.32))'
                                                            : 'drop-shadow(0 8px 18px rgba(124, 58, 237, 0.34))'
                                                        : undefined,
                                                }}
                                            />

                                            <text
                                                x={labelPos.x}
                                                y={child.sublabel ? labelPos.y - 3 : labelPos.y + 4}
                                                textAnchor="middle"
                                                fill={textFill}
                                                fontSize="12"
                                                fontWeight="700"
                                                letterSpacing="-0.01em"
                                                style={{ pointerEvents: 'none', userSelect: 'none' }}
                                            >
                                                {child.label}
                                            </text>

                                            {child.sublabel && (
                                                <text
                                                    x={labelPos.x}
                                                    y={labelPos.y + 11.5}
                                                    textAnchor="middle"
                                                    fill={isHovered ? '#EDE9FE' : '#5A6270'}
                                                    fontSize="10"
                                                    fontWeight="600"
                                                    style={{ pointerEvents: 'none', userSelect: 'none' }}
                                                >
                                                    {child.sublabel}
                                                </text>
                                            )}
                                        </g>
                                    );
                                })}
                            </svg>

                            {/* Corner Center Hub right over the JM orb position */}
                            <button
                                type="button"
                                onClick={handleClose}
                                aria-label="Tutup menu"
                                className="pointer-events-auto absolute top-[16px] left-[16px] flex h-[80px] w-[80px] cursor-pointer flex-col items-center justify-center rounded-full border border-[#E5E7EB] bg-white px-1.5 text-center shadow-[0_8px_22px_rgba(15,17,21,0.12)] transition-transform hover:scale-[1.03] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C3AED]"
                            >
                                {hubDisplay ? (
                                    <>
                                        <span className="material-symbols-outlined text-[20px] text-[#7C3AED]" aria-hidden="true">
                                            {hubDisplay.icon}
                                        </span>
                                        <span className="mt-0.5 max-w-[64px] truncate text-[10px] font-bold text-[#0F1115]">{hubDisplay.label}</span>
                                    </>
                                ) : (
                                    <>
                                        {hasFoto ? (
                                            <img
                                                src="/profil/freelancer/foto/saya"
                                                alt={`Foto ${userName}`}
                                                className="h-7 w-7 rounded-full object-cover ring-2 ring-[#EDE9FE]"
                                            />
                                        ) : (
                                            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#7C3AED] text-[11px] font-extrabold text-white">
                                                {userInitial}
                                            </span>
                                        )}
                                        <span className="mt-0.5 max-w-[64px] truncate text-[10px] font-bold text-[#0F1115]">
                                            {userName.split(' ')[0]}
                                        </span>
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}
