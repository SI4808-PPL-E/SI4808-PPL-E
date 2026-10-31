import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { ArrowRight, Briefcase } from 'lucide-react';

interface ProyekItem {
    id: number;
    status: string;
    harga_disepakati: string;
    tgl_mulai: string | null;
    tgl_selesai: string | null;
    klien_profile?: {
        nama_organisasi: string;
        user?: { name: string };
    };
    freelancer_profile?: {
        user?: { name: string };
    };
    milestones: Array<{
        id: number;
        status: string;
        bobot_nominal: string;
    }>;
}

interface IndexProps {
    proyekList: {
        data: ProyekItem[];
        current_page: number;
        last_page: number;
        total: number;
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
    {
        title: 'Proyek Berjalan',
        href: '/proyek',
    },
];

export default function ProyekIndex({ proyekList }: IndexProps) {
    const formatRupiah = (val: string | number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            maximumFractionDigits: 0,
        }).format(Number(val));
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Daftar Proyek" />

            <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 p-4 md:p-6">
                <div className="flex flex-col gap-1">
                    <h1 className="text-foreground text-2xl font-bold tracking-tight">Daftar Proyek</h1>
                    <p className="text-muted-foreground text-sm">Kelola milestone, pantau pengerjaan, dan koordinasikan progres pekerjaan Anda.</p>
                </div>

                {proyekList.data.length === 0 ? (
                    <Card className="p-8 text-center">
                        <CardHeader>
                            <div className="bg-muted mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full">
                                <Briefcase className="text-muted-foreground h-6 w-6" />
                            </div>
                            <CardTitle>Belum Ada Proyek Aktif</CardTitle>
                            <CardDescription>Anda belum memiliki proyek yang sedang berjalan saat ini.</CardDescription>
                        </CardHeader>
                    </Card>
                ) : (
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {proyekList.data.map((proyek) => {
                            const totalMilestones = proyek.milestones.length;
                            const doneMilestones = proyek.milestones.filter((m) => m.status === 'Done').length;
                            const percent = totalMilestones > 0 ? Math.round((doneMilestones / totalMilestones) * 100) : 0;

                            return (
                                <Card key={proyek.id} className="hover:border-primary/50 flex flex-col justify-between transition-colors">
                                    <CardHeader>
                                        <div className="mb-1 flex items-center justify-between gap-2">
                                            <span className="text-muted-foreground font-mono text-xs font-medium">
                                                #PRJ-{proyek.id.toString().padStart(4, '0')}
                                            </span>
                                            <Badge
                                                variant={
                                                    proyek.status === 'Berjalan' ? 'default' : proyek.status === 'Selesai' ? 'secondary' : 'outline'
                                                }
                                                className={proyek.status === 'Berjalan' ? 'bg-teal-600 text-white hover:bg-teal-700' : ''}
                                            >
                                                {proyek.status}
                                            </Badge>
                                        </div>
                                        <CardTitle className="line-clamp-2 text-base">Proyek Kontrak Kerja #{proyek.id}</CardTitle>
                                        <CardDescription>
                                            Klien: {proyek.klien_profile?.nama_organisasi ?? 'UMKM'} • Talenta:{' '}
                                            {proyek.freelancer_profile?.user?.name ?? 'Freelancer'}
                                        </CardDescription>
                                    </CardHeader>

                                    <CardContent className="space-y-4">
                                        <div className="flex items-center justify-between text-sm">
                                            <span className="text-muted-foreground">Nilai Kontrak:</span>
                                            <span className="text-primary font-semibold">{formatRupiah(proyek.harga_disepakati)}</span>
                                        </div>

                                        <div className="space-y-1.5">
                                            <div className="text-muted-foreground flex items-center justify-between text-xs">
                                                <span>Progres Milestone</span>
                                                <span className="text-foreground font-medium">
                                                    {percent}% ({doneMilestones}/{totalMilestones})
                                                </span>
                                            </div>
                                            <div className="bg-muted h-2 w-full overflow-hidden rounded-full">
                                                <div className="h-full rounded-full bg-teal-600 transition-all" style={{ width: `${percent}%` }} />
                                            </div>
                                        </div>

                                        <Button asChild className="mt-2 w-full bg-teal-700 text-white hover:bg-teal-800">
                                            <Link href={`/proyek/${proyek.id}`}>
                                                Buka Workspace
                                                <ArrowRight className="ml-1.5 h-4 w-4" />
                                            </Link>
                                        </Button>
                                    </CardContent>
                                </Card>
                            );
                        })}
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
