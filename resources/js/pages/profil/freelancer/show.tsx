import { type BreadcrumbItem } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { Briefcase, Building2, Calendar, ChevronLeft, Edit3, ExternalLink, FileText, GraduationCap, UserCheck } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';

interface PublicFreelancer {
    id: number;
    name: string;
    email: string;
    bio: string | null;
    has_photo: boolean;
    photo_url: string | null;
    status_verifikasi: string;
    total_bulan_pengalaman: number;
    tingkat_pengalaman: string | null;
}

interface RiwayatPendidikanItem {
    id: number;
    institusi: string;
    jurusan: string;
    tahun_lulus: number;
    jenis: string;
}

interface PengalamanKerjaItem {
    id: number;
    posisi: string;
    instansi: string;
    tanggal_mulai: string;
    tanggal_selesai: string | null;
}

interface PortofolioItem {
    id: number;
    judul: string;
    deskripsi: string | null;
    file_path: string | null;
    tautan: string | null;
}

interface Props {
    freelancer: PublicFreelancer;
    pendidikan: RiwayatPendidikanItem[];
    pengalaman: PengalamanKerjaItem[];
    portofolio: PortofolioItem[];
}

export default function ShowFreelancerProfile({ freelancer, pendidikan = [], pengalaman = [], portofolio = [] }: Props) {
    const { auth } = usePage().props as { auth: { user: { id: number; role: string } } };
    const isOwner = auth.user?.id === freelancer.id;

    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: 'Dashboard',
            href: '/dashboard',
        },
        {
            title: `Profil ${freelancer.name}`,
            href: `/profil/freelancer/${freelancer.id}`,
        },
    ];

    const formatDuration = (totalMonths: number) => {
        const years = Math.floor(totalMonths / 12);
        const months = totalMonths % 12;
        if (years > 0 && months > 0) return `${years} Tahun ${months} Bulan (${totalMonths} Bulan)`;
        if (years > 0) return `${years} Tahun (${totalMonths} Bulan)`;
        return `${totalMonths} Bulan`;
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Profil ${freelancer.name}`} />

            <div className="flex flex-col gap-6 p-6">
                {/* Back Link */}
                <div className="flex items-center justify-between">
                    <Link href={route('dashboard')} className="text-muted-foreground hover:text-foreground inline-flex items-center text-sm">
                        <ChevronLeft className="mr-1 h-4 w-4" />
                        Kembali ke Dashboard
                    </Link>

                    {isOwner && (
                        <Button size="sm" asChild>
                            <Link href={route('freelancer-profile.edit')}>
                                <Edit3 className="mr-1.5 h-4 w-4" />
                                Edit Profil Saya
                            </Link>
                        </Button>
                    )}
                </div>

                {/* Profile Header Card */}
                <Card className="overflow-hidden">
                    <div className="via-primary/20 h-28 bg-gradient-to-r from-teal-500/20 to-teal-500/10" />
                    <CardContent className="relative px-6 pt-0 pb-6">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
                            <div className="border-background bg-muted -mt-12 flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border-4 shadow-md">
                                {freelancer.has_photo && freelancer.photo_url ? (
                                    <img src={freelancer.photo_url} alt={freelancer.name} className="h-full w-full object-cover" />
                                ) : (
                                    <div className="bg-primary/10 text-primary flex h-full w-full items-center justify-center text-2xl font-bold">
                                        {freelancer.name.substring(0, 2).toUpperCase()}
                                    </div>
                                )}
                            </div>

                            <div className="flex flex-1 flex-col justify-between gap-2 sm:flex-row sm:items-center">
                                <div>
                                    <div className="flex items-center gap-2">
                                        <h1 className="text-2xl font-bold">{freelancer.name}</h1>
                                        <Badge variant={freelancer.status_verifikasi === 'Terverifikasi' ? 'default' : 'secondary'}>
                                            <UserCheck className="mr-1 h-3.5 w-3.5" />
                                            {freelancer.status_verifikasi}
                                        </Badge>
                                    </div>
                                    <p className="text-muted-foreground text-sm">{freelancer.email}</p>
                                </div>

                                <div className="flex gap-2">
                                    <div className="bg-background rounded-lg border px-3 py-1.5 text-center">
                                        <span className="text-muted-foreground block text-xs">Tingkat</span>
                                        <span className="text-primary text-sm font-semibold">{freelancer.tingkat_pengalaman ?? 'Pemula'}</span>
                                    </div>
                                    <div className="bg-background rounded-lg border px-3 py-1.5 text-center">
                                        <span className="text-muted-foreground block text-xs">Pengalaman</span>
                                        <span className="text-sm font-semibold">{formatDuration(freelancer.total_bulan_pengalaman)}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Bio */}
                        {freelancer.bio && (
                            <div className="mt-6 border-t pt-4">
                                <h3 className="text-foreground text-sm font-semibold">Tentang Saya</h3>
                                <p className="text-muted-foreground mt-1 text-sm leading-relaxed whitespace-pre-line">{freelancer.bio}</p>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Grid for Education, Experience, and Portfolio */}
                <div className="grid gap-6 md:grid-cols-2">
                    {/* Riwayat Pendidikan */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-lg">
                                <GraduationCap className="text-primary h-5 w-5" />
                                Riwayat Pendidikan & Pelatihan
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            {pendidikan.length === 0 ? (
                                <p className="text-muted-foreground text-sm">Belum ada data pendidikan.</p>
                            ) : (
                                <div className="space-y-4">
                                    {pendidikan.map((item) => (
                                        <div key={item.id} className="border-primary/40 border-l-2 pl-3">
                                            <div className="flex items-center gap-2">
                                                <h4 className="text-foreground font-semibold">{item.institusi}</h4>
                                                <Badge variant="outline" className="text-xs">
                                                    {item.jenis}
                                                </Badge>
                                            </div>
                                            <p className="text-muted-foreground text-sm">{item.jurusan}</p>
                                            <p className="text-muted-foreground mt-0.5 text-xs">Lulus Tahun {item.tahun_lulus}</p>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Pengalaman Kerja */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-lg">
                                <Briefcase className="text-primary h-5 w-5" />
                                Pengalaman Kerja
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            {pengalaman.length === 0 ? (
                                <p className="text-muted-foreground text-sm">Belum ada data pengalaman kerja.</p>
                            ) : (
                                <div className="space-y-4">
                                    {pengalaman.map((item) => (
                                        <div key={item.id} className="border-primary/40 border-l-2 pl-3">
                                            <h4 className="text-foreground font-semibold">{item.posisi}</h4>
                                            <div className="text-muted-foreground flex items-center gap-1.5 text-sm">
                                                <Building2 className="h-3.5 w-3.5" />
                                                {item.instansi}
                                            </div>
                                            <div className="text-muted-foreground mt-0.5 flex items-center gap-1 text-xs">
                                                <Calendar className="h-3 w-3" />
                                                {item.tanggal_mulai ? item.tanggal_mulai.substring(0, 7) : ''} s.d.{' '}
                                                {item.tanggal_selesai ? item.tanggal_selesai.substring(0, 7) : 'Sekarang'}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>

                {/* Portofolio Full Width */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-lg">
                            <FileText className="text-primary h-5 w-5" />
                            Portofolio Karya & Proyek
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {portofolio.length === 0 ? (
                            <p className="text-muted-foreground text-sm">Belum ada portofolio yang dibagikan.</p>
                        ) : (
                            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                {portofolio.map((item) => (
                                    <div key={item.id} className="bg-card flex flex-col justify-between rounded-lg border p-4 shadow-xs">
                                        <div>
                                            <h4 className="text-foreground font-semibold">{item.judul}</h4>
                                            {item.deskripsi && <p className="text-muted-foreground mt-1 line-clamp-3 text-xs">{item.deskripsi}</p>}
                                        </div>

                                        <div className="mt-4 flex flex-wrap items-center gap-2 border-t pt-3">
                                            {item.tautan && (
                                                <a
                                                    href={item.tautan}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="text-primary inline-flex items-center gap-1 text-xs hover:underline"
                                                >
                                                    <ExternalLink className="h-3 w-3" />
                                                    Demo Proyek
                                                </a>
                                            )}
                                            {item.file_path && (
                                                <a
                                                    href={route('portofolio.file', item.id)}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="text-foreground inline-flex items-center gap-1 text-xs hover:underline"
                                                >
                                                    <FileText className="text-muted-foreground h-3 w-3" />
                                                    Unduh Berkas
                                                </a>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
