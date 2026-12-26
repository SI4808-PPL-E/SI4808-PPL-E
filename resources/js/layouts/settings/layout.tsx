import { cn } from '@/lib/utils';
import { type SharedData } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { type ReactNode } from 'react';

interface SettingsNavItem {
    title: string;
    href: string;
}

const accountNavItems: SettingsNavItem[] = [
    {
        title: 'Informasi Akun',
        href: '/settings/profile',
    },
    {
        title: 'Kata Sandi & Keamanan',
        href: '/settings/password',
    },
    {
        title: 'Tampilan',
        href: '/settings/appearance',
    },
];

const freelancerNavItems: SettingsNavItem[] = [
    {
        title: 'Profil Saya',
        href: '/profil/freelancer/edit',
    },
    {
        title: 'Verifikasi Identitas',
        href: '/verifikasi',
    },
];

interface SettingsLayoutProps {
    title: string;
    children: ReactNode;
}

export default function SettingsLayout({ title, children }: SettingsLayoutProps) {
    const page = usePage<SharedData>();
    const currentPath = page.url.split('?')[0];
    const isFreelancer = page.props.auth?.user?.role === 'Freelancer';

    return (
        <div className="jm-home jm-page flex-1">
            <div className="flex flex-col gap-10 lg:flex-row lg:items-start lg:gap-16">
                <aside className="w-full shrink-0 lg:w-60">
                    <h1 className="text-ws-ink text-[28px] leading-tight font-bold tracking-tight">Pengaturan</h1>

                    <nav aria-label="Menu pengaturan" className="mt-7 space-y-7">
                        <div>
                            <h2 className="text-ws-ink text-sm font-bold">Pengaturan Akun</h2>
                            <ul className="border-ws-edge mt-3 space-y-1 border-l">
                                {accountNavItems.map((item) => {
                                    const isActive = currentPath === item.href;
                                    return (
                                        <li key={item.href}>
                                            <Link
                                                href={item.href}
                                                prefetch
                                                aria-current={isActive ? 'page' : undefined}
                                                className={cn(
                                                    'focus-visible:outline-ws-action -ml-[1px] block border-l-2 py-2 pl-4 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2',
                                                    isActive
                                                        ? 'border-ws-action text-ws-ink font-semibold'
                                                        : 'text-ws-soft hover:border-ws-edge hover:text-ws-ink border-transparent font-normal',
                                                )}
                                            >
                                                {item.title}
                                            </Link>
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>

                        {isFreelancer && (
                            <div>
                                <h2 className="text-ws-ink text-sm font-bold">Profil &amp; Identitas</h2>
                                <ul className="border-ws-edge mt-3 space-y-1 border-l">
                                    {freelancerNavItems.map((item) => {
                                        const isActive = currentPath === item.href;
                                        return (
                                            <li key={item.href}>
                                                <Link
                                                    href={item.href}
                                                    prefetch
                                                    aria-current={isActive ? 'page' : undefined}
                                                    className={cn(
                                                        'focus-visible:outline-ws-action -ml-[1px] block border-l-2 py-2 pl-4 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2',
                                                        isActive
                                                            ? 'border-ws-action text-ws-ink font-semibold'
                                                            : 'text-ws-soft hover:border-ws-edge hover:text-ws-ink border-transparent font-normal',
                                                    )}
                                                >
                                                    {item.title}
                                                </Link>
                                            </li>
                                        );
                                    })}
                                </ul>
                            </div>
                        )}
                    </nav>
                </aside>

                <div className="min-w-0 flex-1">
                    <h2 className="text-ws-ink text-2xl leading-tight font-semibold tracking-tight">{title}</h2>
                    <div className="mt-6 max-w-2xl space-y-6">{children}</div>
                </div>
            </div>
        </div>
    );
}
