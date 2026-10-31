import { type BreadcrumbItem } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { Bell, Briefcase, Building2, Calendar, ChevronRight, FileText, GraduationCap, Sparkles, UserCheck, Users } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';

interface PengumumanItem {
    id: number;
    judul: string;
    isi: string;
    banner_path: string | null;
    target: string;
    tanggal_mulai: string;
    tanggal_selesai: string;
}

interface FreelancerSummary {
    status_verifikasi: string;
    total_bulan_pengalaman: number;
    tingkat_pengalaman: string;
    pendidikan_count: number;
    pengalaman_count: number;
    portofolio_count: number;
}

interface KlienSummary {
    nama_organisasi: string;
    jenis_organisasi: string;
    alamat: string;
}

interface AdminSummary {
    total_users: number;
    total_freelancer: number;
    total_klien: number;
}

interface Props {
    role: 'Freelancer' | 'Klien' | 'Admin';
    summary: FreelancerSummary | KlienSummary | AdminSummary | Record<string, unknown>;
    pengumuman: PengumumanItem[];
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
];

export default function Dashboard({ role, summary, pengumuman = [] }: Props) {
    const { auth } = usePage().props as { auth: { user: { name: string; email: string } } };
    const userName = auth.user?.name ?? 'Pengguna';

    const freelancerSummary = role === 'Freelancer' ? (summary as FreelancerSummary) : null;
    const klienSummary = role === 'Klien' ? (summary as KlienSummary) : null;
    const adminSummary = role === 'Admin' ? (summary as AdminSummary) : null;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Dashboard - ${role}`} />

            <div className="flex flex-col gap-6 p-6">
                {/* Welcome Banner */}
                <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-teal-600 via-emerald-600 to-teal-700 p-6 text-white shadow-md md:p-8">
                    <div className="relative z-10 max-w-2xl">
                        <div className="flex items-center gap-2">
                            <Badge className="border-transparent bg-white/20 text-white backdrop-blur-xs hover:bg-white/30">Mode {role}</Badge>
                            {freelancerSummary && (
                                <Badge className="border-transparent bg-white/20 text-white backdrop-blur-xs hover:bg-white/30">
                                    {freelancerSummary.status_verifikasi}
                                </Badge>
                            )}
                        </div>
                        <h1 className="mt-3 text-2xl font-bold tracking-tight md:text-3xl">Selamat Datang, {userName}!</h1>
                        <p className="mt-2 text-sm text-teal-50 md:text-base">
                            {role === 'Freelancer' &&
                                'Kelola profil profesional, pantau riwayat pengalaman, dan kembangkan portofolio Anda untuk mendapatkan proyek terbaik.'}
                            {role === 'Klien' && 'Temukan talenta freelancer profesional dan kelola kebutuhan proyek Anda dengan cepat dan aman.'}
                            {role === 'Admin' && 'Kelola dan pantau seluruh ekosistem pengguna, verifikasi profil, dan pengumuman platform JobMate.'}
                        </p>

                        {role === 'Freelancer' && (
                            <div className="mt-6 flex flex-wrap gap-3">
                                <Button size="sm" className="bg-white text-teal-800 hover:bg-teal-50" asChild>
                                    <Link href={route('freelancer-profile.edit')}>
                                        Kelola Profil & Portofolio
                                        <ChevronRight className="ml-1 h-4 w-4" />
                                    </Link>
                                </Button>
                            </div>
                        )}
                    </div>

                    <div className="absolute -right-8 -bottom-8 h-48 w-48 rounded-full bg-white/10 blur-2xl" />
                </div>

                {/* Role Specific Summary Widgets */}
                {role === 'Freelancer' && freelancerSummary && (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between pb-2">
                                <CardTitle className="text-muted-foreground text-sm font-medium">Status Verifikasi</CardTitle>
                                <UserCheck className="h-4 w-4 text-teal-600" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-xl font-bold">{freelancerSummary.status_verifikasi}</div>
                                <p className="text-muted-foreground mt-1 text-xs">
                                    {freelancerSummary.status_verifikasi === 'Terverifikasi'
                                        ? 'Siap melamar lowongan proyek'
                                        : 'Lengkapi profil untuk pengajuan'}
                                </p>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between pb-2">
                                <CardTitle className="text-muted-foreground text-sm font-medium">Tingkat & Pengalaman</CardTitle>
                                <Briefcase className="h-4 w-4 text-teal-600" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-xl font-bold">{freelancerSummary.tingkat_pengalaman}</div>
                                <p className="text-muted-foreground mt-1 text-xs">Total: {freelancerSummary.total_bulan_pengalaman} Bulan</p>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between pb-2">
                                <CardTitle className="text-muted-foreground text-sm font-medium">Riwayat Pendidikan</CardTitle>
                                <GraduationCap className="h-4 w-4 text-teal-600" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-xl font-bold">{freelancerSummary.pendidikan_count} Data</div>
                                <p className="text-muted-foreground mt-1 text-xs">Institusi & pelatihan terdaftar</p>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between pb-2">
                                <CardTitle className="text-muted-foreground text-sm font-medium">Portofolio Karya</CardTitle>
                                <FileText className="h-4 w-4 text-teal-600" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-xl font-bold">{freelancerSummary.portofolio_count} Karya</div>
                                <p className="text-muted-foreground mt-1 text-xs">Bukti proyek aktif</p>
                            </CardContent>
                        </Card>
                    </div>
                )}

                {role === 'Klien' && klienSummary && (
                    <div className="grid gap-4 sm:grid-cols-3">
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between pb-2">
                                <CardTitle className="text-muted-foreground text-sm font-medium">Organisasi / Perusahaan</CardTitle>
                                <Building2 className="h-4 w-4 text-teal-600" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-xl font-bold">{klienSummary.nama_organisasi}</div>
                                <p className="text-muted-foreground mt-1 text-xs">Nama identitas bisnis Anda</p>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between pb-2">
                                <CardTitle className="text-muted-foreground text-sm font-medium">Tipe Akun</CardTitle>
                                <Briefcase className="h-4 w-4 text-teal-600" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-xl font-bold">Pemberi Kerja (Klien)</div>
                                <p className="text-muted-foreground mt-1 text-xs">Dapat memposting proyek & lowongan</p>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between pb-2">
                                <CardTitle className="text-muted-foreground text-sm font-medium">Status Akun</CardTitle>
                                <UserCheck className="h-4 w-4 text-teal-600" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-xl font-bold text-teal-600">Aktif</div>
                                <p className="text-muted-foreground mt-1 text-xs">Siap merekrut talenta</p>
                            </CardContent>
                        </Card>
                    </div>
                )}

                {role === 'Admin' && adminSummary && (
                    <div className="grid gap-4 sm:grid-cols-3">
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between pb-2">
                                <CardTitle className="text-muted-foreground text-sm font-medium">Total Pengguna</CardTitle>
                                <Users className="h-4 w-4 text-teal-600" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{adminSummary.total_users}</div>
                                <p className="text-muted-foreground mt-1 text-xs">Terdaftar di platform</p>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between pb-2">
                                <CardTitle className="text-muted-foreground text-sm font-medium">Total Freelancer</CardTitle>
                                <UserCheck className="h-4 w-4 text-teal-600" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{adminSummary.total_freelancer}</div>
                                <p className="text-muted-foreground mt-1 text-xs">Talenta aktif</p>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between pb-2">
                                <CardTitle className="text-muted-foreground text-sm font-medium">Total Klien</CardTitle>
                                <Building2 className="h-4 w-4 text-teal-600" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{adminSummary.total_klien}</div>
                                <p className="text-muted-foreground mt-1 text-xs">Pemberi kerja aktif</p>
                            </CardContent>
                        </Card>
                    </div>
                )}

                {/* Section Pengumuman */}
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <div className="flex items-center gap-2">
                            <Bell className="h-5 w-5 text-teal-600" />
                            <div>
                                <CardTitle className="text-lg">Pengumuman & Informasi Terbaru</CardTitle>
                                <CardDescription>Informasi resmi, pembaruan fitur, dan agenda penting platform JobMate.</CardDescription>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent>
                        {pengumuman.length === 0 ? (
                            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed py-10 text-center">
                                <Sparkles className="text-muted-foreground/30 h-10 w-10" />
                                <h3 className="text-foreground mt-2 text-sm font-semibold">Belum Ada Pengumuman Aktif</h3>
                                <p className="text-muted-foreground mt-0.5 text-xs">
                                    Semua pengumuman resmi untuk peran Anda akan ditampilkan di sini.
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {pengumuman.map((item) => (
                                    <div key={item.id} className="bg-card hover:bg-muted/20 rounded-lg border p-4 transition-colors">
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <div className="flex items-center gap-2">
                                                <h4 className="text-foreground font-semibold">{item.judul}</h4>
                                                <Badge variant="outline" className="text-xs">
                                                    Target: {item.target}
                                                </Badge>
                                            </div>
                                            <div className="text-muted-foreground flex items-center gap-1 text-xs">
                                                <Calendar className="h-3 w-3" />
                                                {item.tanggal_mulai} s.d. {item.tanggal_selesai}
                                            </div>
                                        </div>
                                        <p className="text-muted-foreground mt-2 text-sm whitespace-pre-line">{item.isi}</p>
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
