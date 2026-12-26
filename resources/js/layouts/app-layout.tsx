import JobMateProyekShell from '@/components/proyek/jobmate-proyek-shell';
import { useFlashToast } from '@/hooks/use-flash-toast';
import { type BreadcrumbItem } from '@/types';
import { Link } from '@inertiajs/react';
import { ChevronRight } from 'lucide-react';

interface AppLayoutProps {
    children: React.ReactNode;
    breadcrumbs?: BreadcrumbItem[];
}

/** Kerangka halaman Admin: kanvas kaca bersama, dengan data di permukaan solid. */
export default function AppLayout({ children, breadcrumbs = [] }: AppLayoutProps) {
    useFlashToast();

    return (
        <JobMateProyekShell toast>
            <div className="jm-home jm-page jm-admin">
                {breadcrumbs.length > 1 && (
                    <nav aria-label="Lokasi halaman" className="jm-jejak">
                        {breadcrumbs.map((item, index) =>
                            index === breadcrumbs.length - 1 ? (
                                <span key={item.href} aria-current="page">
                                    {item.title}
                                </span>
                            ) : (
                                <span key={item.href}>
                                    <Link href={item.href}>{item.title}</Link>
                                    <ChevronRight size={14} aria-hidden="true" />
                                </span>
                            ),
                        )}
                    </nav>
                )}
                {children}
            </div>
        </JobMateProyekShell>
    );
}
