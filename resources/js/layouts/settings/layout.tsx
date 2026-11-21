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
        <div className="mx-auto w-full max-w-[1280px] flex-1 px-5 pt-6 pb-20 sm:px-8 lg:pr-12 lg:pl-16">
            <div className="flex flex-col gap-10 lg:flex-row lg:items-start lg:gap-16">
                <aside className="w-full shrink-0 lg:w-60">
                    <h1 className="text-[28px] leading-tight font-bold tracking-tight text-[#0F1115]">Pengaturan</h1>

                    <nav aria-label="Menu pengaturan" className="mt-7 space-y-7">
                        <div>
                            <h2 className="text-sm font-bold text-[#0F1115]">Pengaturan Akun</h2>
                            <ul className="mt-3 space-y-1 border-l border-[#E5E7EB]">
                                {accountNavItems.map((item) => {
                                    const isActive = currentPath === item.href;
                                    return (
                                        <li key={item.href}>
                                            <Link
                                                href={item.href}
                                                prefetch
                                                aria-current={isActive ? 'page' : undefined}
                                                className={cn(
                                                    '-ml-[1px] block border-l-2 py-2 pl-4 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C3AED]',
                                                    isActive
                                                        ? 'border-[#7C3AED] font-semibold text-[#0F1115]'
                                                        : 'border-transparent font-normal text-[#5A6270] hover:border-[#D1D5DB] hover:text-[#0F1115]',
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
                                <h2 className="text-sm font-bold text-[#0F1115]">Profil &amp; Identitas</h2>
                                <ul className="mt-3 space-y-1 border-l border-[#E5E7EB]">
                                    {freelancerNavItems.map((item) => {
                                        const isActive = currentPath === item.href;
                                        return (
                                            <li key={item.href}>
                                                <Link
                                                    href={item.href}
                                                    prefetch
                                                    aria-current={isActive ? 'page' : undefined}
                                                    className={cn(
                                                        '-ml-[1px] block border-l-2 py-2 pl-4 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C3AED]',
                                                        isActive
                                                            ? 'border-[#7C3AED] font-semibold text-[#0F1115]'
                                                            : 'border-transparent font-normal text-[#5A6270] hover:border-[#D1D5DB] hover:text-[#0F1115]',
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
                    <h2 className="text-2xl leading-tight font-semibold tracking-tight text-[#0F1115]">{title}</h2>
                    <div className="mt-6 max-w-2xl space-y-6">{children}</div>
                </div>
            </div>
        </div>
    );
}
