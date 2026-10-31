import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { ArrowRight, Briefcase, Calendar, CheckCircle2, Clock } from 'lucide-react';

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

            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6 max-w-7xl mx-auto w-full">
                <div className="flex flex-col gap-1">
                    <h1 className="text-2xl font-bold tracking-tight text-foreground">Daftar Proyek</h1>
                    <p className="text-sm text-muted-foreground">
                        Kelola milestone, pantau pengerjaan, dan koordinasikan progres pekerjaan Anda.
                    </p>
                </div>

                {proyekList.data.length === 0 ? (
                    <Card className="text-center p-8">
                        <CardHeader>
                            <div className="mx-auto w-12 h-12 rounded-full bg-muted flex items-center justify-center mb-2">
                                <Briefcase className="w-6 h-6 text-muted-foreground" />
                            </div>
                            <CardTitle>Belum Ada Proyek Aktif</CardTitle>
                            <CardDescription>
                                Anda belum memiliki proyek yang sedang berjalan saat ini.
                            </CardDescription>
                        </CardHeader>
                    </Card>
                ) : (
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {proyekList.data.map((proyek) => {
                            const totalMilestones = proyek.milestones.length;
                            const doneMilestones = proyek.milestones.filter((m) => m.status === 'Done').length;
                            const percent = totalMilestones > 0 ? Math.round((doneMilestones / totalMilestones) * 100) : 0;

                            return (
                                <Card key={proyek.id} className="flex flex-col justify-between hover:border-primary/50 transition-colors">
                                    <CardHeader>
                                        <div className="flex items-center justify-between gap-2 mb-1">
                                            <span className="text-xs font-mono font-medium text-muted-foreground">
                                                #PRJ-{proyek.id.toString().padStart(4, '0')}
                                            </span>
                                            <Badge
                                                variant={
                                                    proyek.status === 'Berjalan'
                                                        ? 'default'
                                                        : proyek.status === 'Selesai'
                                                        ? 'secondary'
                                                        : 'outline'
                                                }
                                                className={
                                                    proyek.status === 'Berjalan'
                                                        ? 'bg-teal-600 hover:bg-teal-700 text-white'
                                                        : ''
                                                }
                                            >
                                                {proyek.status}
                                            </Badge>
                                        </div>
                                        <CardTitle className="text-base line-clamp-2">
                                            Proyek Kontrak Kerja #{proyek.id}
                                        </CardTitle>
                                        <CardDescription>
                                            Klien: {proyek.klien_profile?.nama_organisasi ?? 'UMKM'} • Talenta: {proyek.freelancer_profile?.user?.name ?? 'Freelancer'}
                                        </CardDescription>
                                    </CardHeader>

                                    <CardContent className="space-y-4">
                                        <div className="flex items-center justify-between text-sm">
                                            <span className="text-muted-foreground">Nilai Kontrak:</span>
                                            <span className="font-semibold text-primary">
                                                {formatRupiah(proyek.harga_disepakati)}
                                            </span>
                                        </div>

                                        <div className="space-y-1.5">
                                            <div className="flex items-center justify-between text-xs text-muted-foreground">
                                                <span>Progres Milestone</span>
                                                <span className="font-medium text-foreground">{percent}% ({doneMilestones}/{totalMilestones})</span>
                                            </div>
                                            <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                                                <div
                                                    className="h-full bg-teal-600 rounded-full transition-all"
                                                    style={{ width: `${percent}%` }}
                                                />
                                            </div>
                                        </div>

                                        <Button asChild className="w-full bg-teal-700 hover:bg-teal-800 text-white mt-2">
                                            <Link href={`/proyek/${proyek.id}`}>
                                                Buka Workspace
                                                <ArrowRight className="w-4 h-4 ml-1.5" />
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

