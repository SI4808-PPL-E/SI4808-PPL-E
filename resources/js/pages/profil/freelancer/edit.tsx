import { type BreadcrumbItem } from '@/types';
import { Head, router, useForm } from '@inertiajs/react';
import {
    Briefcase,
    Building2,
    Calendar,
    Camera,
    ExternalLink,
    FileText,
    GraduationCap,
    Info,
    LoaderCircle,
    Plus,
    Trash2,
    Upload,
    UserCheck,
} from 'lucide-react';
import { FormEventHandler, useRef, useState } from 'react';

import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';

interface FreelancerProfileData {
    id: number;
    user_id: number;
    name: string;
    email: string;
    bio: string | null;
    foto_path: string | null;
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
    profile: FreelancerProfileData;
    pendidikan: RiwayatPendidikanItem[];
    pengalaman: PengalamanKerjaItem[];
    portofolio: PortofolioItem[];
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
    {
        title: 'Profil Freelancer',
        href: '/profil/freelancer/edit',
    },
];

export default function EditFreelancerProfile({ profile, pendidikan = [], pengalaman = [], portofolio = [] }: Props) {
    const [activeTab, setActiveTab] = useState<'biodata' | 'pendidikan' | 'pengalaman' | 'portofolio'>('biodata');

    // ----------------------------------------------------
    // TAB 1: BIODATA & FOTO PROFIL
    // ----------------------------------------------------
    const [selectedPhotoFile, setSelectedPhotoFile] = useState<File | null>(null);
    const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
    const [showDeletePhotoConfirm, setShowDeletePhotoConfirm] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const {
        data: bioData,
        setData: setBioData,
        post: postProfile,
        processing: profileProcessing,
        errors: profileErrors,
    } = useForm({
        bio: profile.bio ?? '',
        foto: null as File | null,
        _method: 'put',
    });

    const handlePhotoChange = (file: File | null) => {
        if (!file) {
            setSelectedPhotoFile(null);
            setPhotoPreviewUrl(null);
            setBioData('foto', null);
            return;
        }

        setSelectedPhotoFile(file);
        setBioData('foto', file);

        const reader = new FileReader();
        reader.onload = () => {
            const result = typeof reader.result === 'string' ? reader.result : null;
            const safeDataUrlPattern = /^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/;

            if (!result || !safeDataUrlPattern.test(result)) {
                setPhotoPreviewUrl(null);
                return;
            }

            setPhotoPreviewUrl(result);
        };
        reader.onerror = () => {
            setPhotoPreviewUrl(null);
        };
        reader.readAsDataURL(file);
    };

    const submitProfile: FormEventHandler = (e) => {
        e.preventDefault();
        postProfile(route('freelancer-profile.update'), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                setSelectedPhotoFile(null);
                setPhotoPreviewUrl(null);
            },
        });
    };

    const handleDeletePhoto = () => {
        router.delete(route('freelancer-profile.photo.destroy'), {
            preserveScroll: true,
            onSuccess: () => {
                setShowDeletePhotoConfirm(false);
                setSelectedPhotoFile(null);
                setPhotoPreviewUrl(null);
            },
        });
    };

    // ----------------------------------------------------
    // TAB 2: RIWAYAT PENDIDIKAN
    // ----------------------------------------------------
    const [showPendidikanModal, setShowPendidikanModal] = useState(false);
    const [editingPendidikan, setEditingPendidikan] = useState<RiwayatPendidikanItem | null>(null);
    const [deletingPendidikan, setDeletingPendidikan] = useState<RiwayatPendidikanItem | null>(null);

    const {
        data: pendidikanForm,
        setData: setPendidikanForm,
        post: postPendidikan,
        put: putPendidikan,
        processing: pendidikanProcessing,
        errors: pendidikanErrors,
        reset: resetPendidikanForm,
    } = useForm({
        institusi: '',
        jurusan: '',
        tahun_lulus: new Date().getFullYear(),
        jenis: 'Formal',
    });

    const openAddPendidikan = () => {
        setEditingPendidikan(null);
        resetPendidikanForm();
        setShowPendidikanModal(true);
    };

    const openEditPendidikan = (item: RiwayatPendidikanItem) => {
        setEditingPendidikan(item);
        setPendidikanForm({
            institusi: item.institusi,
            jurusan: item.jurusan,
            tahun_lulus: item.tahun_lulus,
            jenis: item.jenis,
        });
        setShowPendidikanModal(true);
    };

    const submitPendidikan: FormEventHandler = (e) => {
        e.preventDefault();
        if (editingPendidikan) {
            putPendidikan(route('riwayat-pendidikan.update', editingPendidikan.id), {
                preserveScroll: true,
                onSuccess: () => {
                    setShowPendidikanModal(false);
                    resetPendidikanForm();
                },
            });
        } else {
            postPendidikan(route('riwayat-pendidikan.store'), {
                preserveScroll: true,
                onSuccess: () => {
                    setShowPendidikanModal(false);
                    resetPendidikanForm();
                },
            });
        }
    };

    const confirmDeletePendidikan = () => {
        if (!deletingPendidikan) return;
        router.delete(route('riwayat-pendidikan.destroy', deletingPendidikan.id), {
            preserveScroll: true,
            onSuccess: () => setDeletingPendidikan(null),
        });
    };

    // ----------------------------------------------------
    // TAB 3: PENGALAMAN KERJA
    // ----------------------------------------------------
    const [showPengalamanModal, setShowPengalamanModal] = useState(false);
    const [editingPengalaman, setEditingPengalaman] = useState<PengalamanKerjaItem | null>(null);
    const [deletingPengalaman, setDeletingPengalaman] = useState<PengalamanKerjaItem | null>(null);
    const [isCurrentlyWorking, setIsCurrentlyWorking] = useState(false);

    const {
        data: pengalamanForm,
        setData: setPengalamanForm,
        processing: pengalamanProcessing,
        errors: pengalamanErrors,
        reset: resetPengalamanForm,
    } = useForm({
        posisi: '',
        instansi: '',
        tanggal_mulai: '',
        tanggal_selesai: '',
    });

    const openAddPengalaman = () => {
        setEditingPengalaman(null);
        setIsCurrentlyWorking(false);
        resetPengalamanForm();
        setShowPengalamanModal(true);
    };

    const openEditPengalaman = (item: PengalamanKerjaItem) => {
        setEditingPengalaman(item);
        setIsCurrentlyWorking(item.tanggal_selesai === null);
        setPengalamanForm({
            posisi: item.posisi,
            instansi: item.instansi,
            tanggal_mulai: item.tanggal_mulai ? item.tanggal_mulai.substring(0, 10) : '',
            tanggal_selesai: item.tanggal_selesai ? item.tanggal_selesai.substring(0, 10) : '',
        });
        setShowPengalamanModal(true);
    };

    const submitPengalaman: FormEventHandler = (e) => {
        e.preventDefault();
        const payload = {
            ...pengalamanForm,
            tanggal_selesai: isCurrentlyWorking ? '' : pengalamanForm.tanggal_selesai,
        };

        if (editingPengalaman) {
            router.put(route('pengalaman-kerja.update', editingPengalaman.id), payload, {
                preserveScroll: true,
                onSuccess: () => {
                    setShowPengalamanModal(false);
                    resetPengalamanForm();
                },
            });
        } else {
            router.post(route('pengalaman-kerja.store'), payload, {
                preserveScroll: true,
                onSuccess: () => {
                    setShowPengalamanModal(false);
                    resetPengalamanForm();
                },
            });
        }
    };

    const confirmDeletePengalaman = () => {
        if (!deletingPengalaman) return;
        router.delete(route('pengalaman-kerja.destroy', deletingPengalaman.id), {
            preserveScroll: true,
            onSuccess: () => setDeletingPengalaman(null),
        });
    };

    // ----------------------------------------------------
    // TAB 4: PORTOFOLIO
    // ----------------------------------------------------
    const [showPortofolioModal, setShowPortofolioModal] = useState(false);
    const [editingPortofolio, setEditingPortofolio] = useState<PortofolioItem | null>(null);
    const [deletingPortofolio, setDeletingPortofolio] = useState<PortofolioItem | null>(null);

    const {
        data: portofolioForm,
        setData: setPortofolioForm,
        post: postPortofolio,
        processing: portofolioProcessing,
        errors: portofolioErrors,
        reset: resetPortofolioForm,
    } = useForm({
        judul: '',
        deskripsi: '',
        tautan: '',
        berkas: null as File | null,
        remove_berkas: false as boolean,
        _method: 'post',
    });

    const openAddPortofolio = () => {
        setEditingPortofolio(null);
        resetPortofolioForm();
        setPortofolioForm('_method', 'post');
        setShowPortofolioModal(true);
    };

    const openEditPortofolio = (item: PortofolioItem) => {
        setEditingPortofolio(item);
        setPortofolioForm({
            judul: item.judul,
            deskripsi: item.deskripsi ?? '',
            tautan: item.tautan ?? '',
            berkas: null,
            remove_berkas: false,
            _method: 'put',
        });
        setShowPortofolioModal(true);
    };

    const submitPortofolio: FormEventHandler = (e) => {
        e.preventDefault();
        if (editingPortofolio) {
            postPortofolio(route('portofolio.update', editingPortofolio.id), {
                forceFormData: true,
                preserveScroll: true,
                onSuccess: () => {
                    setShowPortofolioModal(false);
                    resetPortofolioForm();
                },
            });
        } else {
            postPortofolio(route('portofolio.store'), {
                forceFormData: true,
                preserveScroll: true,
                onSuccess: () => {
                    setShowPortofolioModal(false);
                    resetPortofolioForm();
                },
            });
        }
    };

    const confirmDeletePortofolio = () => {
        if (!deletingPortofolio) return;
        router.delete(route('portofolio.destroy', deletingPortofolio.id), {
            preserveScroll: true,
            onSuccess: () => setDeletingPortofolio(null),
        });
    };

    // Format years and months helper
    const formatDuration = (totalMonths: number) => {
        const years = Math.floor(totalMonths / 12);
        const months = totalMonths % 12;
        if (years > 0 && months > 0) return `${years} Tahun ${months} Bulan (${totalMonths} Bulan)`;
        if (years > 0) return `${years} Tahun (${totalMonths} Bulan)`;
        return `${totalMonths} Bulan`;
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Profil & Portofolio Freelancer" />

            <div className="flex flex-col gap-6 p-6">
                {/* Header Profile Summary */}
                <div className="bg-card flex flex-col justify-between gap-4 rounded-xl border p-6 shadow-xs md:flex-row md:items-center">
                    <div>
                        <div className="flex items-center gap-3">
                            <h1 className="text-2xl font-bold tracking-tight">{profile.name}</h1>
                            <Badge variant={profile.status_verifikasi === 'Terverifikasi' ? 'default' : 'secondary'}>
                                <UserCheck className="mr-1 h-3.5 w-3.5" />
                                {profile.status_verifikasi}
                            </Badge>
                        </div>
                        <p className="text-muted-foreground mt-1 text-sm">{profile.email}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <div className="bg-background rounded-lg border px-4 py-2 text-center">
                            <span className="text-muted-foreground block text-xs">Tingkat Pengalaman</span>
                            <span className="text-primary text-sm font-semibold">{profile.tingkat_pengalaman ?? 'Pemula'}</span>
                        </div>
                        <div className="bg-background rounded-lg border px-4 py-2 text-center">
                            <span className="text-muted-foreground block text-xs">Total Durasi Pengalaman</span>
                            <span className="text-sm font-semibold">{formatDuration(profile.total_bulan_pengalaman)}</span>
                        </div>
                        <Button variant="outline" size="sm" onClick={() => window.open(route('freelancer-profile.show', profile.user_id), '_blank')}>
                            <ExternalLink className="mr-1.5 h-3.5 w-3.5" />
                            Lihat Profil Publik
                        </Button>
                    </div>
                </div>

                {/* Tabs Navigation */}
                <div className="flex border-b">
                    <button
                        type="button"
                        onClick={() => setActiveTab('biodata')}
                        className={`flex items-center gap-2 border-b-2 px-5 py-3 text-sm font-medium transition-colors ${
                            activeTab === 'biodata' ? 'border-primary text-primary' : 'text-muted-foreground hover:text-foreground border-transparent'
                        }`}
                    >
                        <Camera className="h-4 w-4" />
                        Biodata & Foto
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveTab('pendidikan')}
                        className={`flex items-center gap-2 border-b-2 px-5 py-3 text-sm font-medium transition-colors ${
                            activeTab === 'pendidikan'
                                ? 'border-primary text-primary'
                                : 'text-muted-foreground hover:text-foreground border-transparent'
                        }`}
                    >
                        <GraduationCap className="h-4 w-4" />
                        Riwayat Pendidikan ({pendidikan.length})
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveTab('pengalaman')}
                        className={`flex items-center gap-2 border-b-2 px-5 py-3 text-sm font-medium transition-colors ${
                            activeTab === 'pengalaman'
                                ? 'border-primary text-primary'
                                : 'text-muted-foreground hover:text-foreground border-transparent'
                        }`}
                    >
                        <Briefcase className="h-4 w-4" />
                        Pengalaman Kerja ({pengalaman.length})
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveTab('portofolio')}
                        className={`flex items-center gap-2 border-b-2 px-5 py-3 text-sm font-medium transition-colors ${
                            activeTab === 'portofolio'
                                ? 'border-primary text-primary'
                                : 'text-muted-foreground hover:text-foreground border-transparent'
                        }`}
                    >
                        <FileText className="h-4 w-4" />
                        Portofolio ({portofolio.length})
                    </button>
                </div>

                {/* TAB 1: BIODATA & FOTO */}
                {activeTab === 'biodata' && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Biodata & Foto Profil</CardTitle>
                            <CardDescription>Perbarui deskripsi diri dan foto profil Anda agar klien mengenal keahlian Anda.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={submitProfile} className="max-w-2xl space-y-6">
                                {/* Upload Foto Dropzone & Preview */}
                                <div className="space-y-3">
                                    <Label>Foto Profil</Label>

                                    <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
                                        {/* Current / Preview Avatar */}
                                        <div className="border-border bg-muted/40 relative flex h-32 w-32 shrink-0 items-center justify-center overflow-hidden rounded-xl border-2 border-dashed shadow-inner">
                                            {photoPreviewUrl ? (
                                                <img src={photoPreviewUrl} alt="Preview Foto" className="h-full w-full object-cover" />
                                            ) : profile.foto_path ? (
                                                <img
                                                    src={route('freelancer-profile.photo')}
                                                    alt={profile.name}
                                                    className="h-full w-full object-cover"
                                                />
                                            ) : (
                                                <div className="text-muted-foreground flex flex-col items-center justify-center">
                                                    <Camera className="h-10 w-10 opacity-40" />
                                                    <span className="mt-1 text-xs">Belum ada foto</span>
                                                </div>
                                            )}
                                        </div>

                                        {/* Controls */}
                                        <div className="flex flex-1 flex-col gap-3">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <input
                                                    ref={fileInputRef}
                                                    type="file"
                                                    accept=".jpg,.jpeg,.png,.webp"
                                                    className="hidden"
                                                    onChange={(e) => handlePhotoChange(e.target.files?.[0] ?? null)}
                                                />
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => fileInputRef.current?.click()}
                                                    disabled={profileProcessing}
                                                >
                                                    <Upload className="mr-1.5 h-4 w-4" />
                                                    Pilih Foto
                                                </Button>

                                                {profile.foto_path && (
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="sm"
                                                        className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                                                        onClick={() => setShowDeletePhotoConfirm(true)}
                                                        disabled={profileProcessing}
                                                    >
                                                        <Trash2 className="mr-1.5 h-4 w-4" />
                                                        Hapus Foto
                                                    </Button>
                                                )}
                                            </div>

                                            {selectedPhotoFile && (
                                                <div className="bg-muted/30 text-muted-foreground rounded-md border px-3 py-1.5 text-xs">
                                                    Berkas dipilih: <strong className="text-foreground">{selectedPhotoFile.name}</strong> (
                                                    {(selectedPhotoFile.size / 1024).toFixed(1)} KB)
                                                </div>
                                            )}

                                            <p className="text-muted-foreground text-xs">
                                                Format yang diperbolehkan: JPG, JPEG, PNG, atau WEBP. Ukuran maksimal 2 MB. Disimpan secara aman di
                                                direktori privat.
                                            </p>
                                            <InputError message={profileErrors.foto} />
                                        </div>
                                    </div>
                                </div>

                                {/* Deskripsi / Bio */}
                                <div className="space-y-2">
                                    <Label htmlFor="bio">Bio & Ringkasan Keahlian</Label>
                                    <textarea
                                        id="bio"
                                        value={bioData.bio}
                                        onChange={(e) => setBioData('bio', e.target.value)}
                                        rows={6}
                                        placeholder="Ceritakan pengalaman, fokus keahlian, dan teknologi yang Anda kuasai..."
                                        className="border-input bg-background focus-visible:ring-ring w-full rounded-md border px-3 py-2 text-sm shadow-xs focus-visible:ring-2 focus-visible:outline-hidden"
                                    />
                                    <p className="text-muted-foreground text-xs">
                                        Deskripsi ini akan muncul di profil publik Anda dan dapat dibaca oleh klien.
                                    </p>
                                    <InputError message={profileErrors.bio} />
                                </div>

                                <Button type="submit" disabled={profileProcessing}>
                                    {profileProcessing ? (
                                        <>
                                            <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                                            Menyimpan...
                                        </>
                                    ) : (
                                        'Simpan Perubahan'
                                    )}
                                </Button>
                            </form>
                        </CardContent>
                    </Card>
                )}

                {/* TAB 2: RIWAYAT PENDIDIKAN */}
                {activeTab === 'pendidikan' && (
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div>
                                <CardTitle>Riwayat Pendidikan & Pelatihan</CardTitle>
                                <CardDescription>Daftar latar belakang pendidikan formal, non-formal, atau sertifikasi keahlian.</CardDescription>
                            </div>
                            <Button size="sm" onClick={openAddPendidikan}>
                                <Plus className="mr-1.5 h-4 w-4" />
                                Tambah Pendidikan
                            </Button>
                        </CardHeader>
                        <CardContent>
                            {pendidikan.length === 0 ? (
                                <div className="flex flex-col items-center justify-center rounded-xl border border-dashed py-12 text-center">
                                    <GraduationCap className="text-muted-foreground/40 h-12 w-12" />
                                    <h3 className="mt-3 text-base font-semibold">Belum Ada Riwayat Pendidikan</h3>
                                    <p className="text-muted-foreground mt-1 text-sm">
                                        Tambahkan riwayat studi atau pelatihan Anda untuk meningkatkan kepercayaan klien.
                                    </p>
                                    <Button size="sm" className="mt-4" onClick={openAddPendidikan}>
                                        <Plus className="mr-1.5 h-4 w-4" />
                                        Tambah Sekarang
                                    </Button>
                                </div>
                            ) : (
                                <div className="divide-y">
                                    {pendidikan.map((item) => (
                                        <div key={item.id} className="flex items-center justify-between py-4 first:pt-0 last:pb-0">
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <h4 className="text-foreground font-semibold">{item.institusi}</h4>
                                                    <Badge variant="outline" className="text-xs">
                                                        {item.jenis}
                                                    </Badge>
                                                </div>
                                                <p className="text-muted-foreground text-sm">{item.jurusan}</p>
                                                <div className="text-muted-foreground mt-1 flex items-center gap-1 text-xs">
                                                    <Calendar className="h-3 w-3" />
                                                    Lulus Tahun {item.tahun_lulus}
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Button variant="outline" size="sm" onClick={() => openEditPendidikan(item)}>
                                                    Ubah
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="text-destructive hover:bg-destructive/10"
                                                    onClick={() => setDeletingPendidikan(item)}
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                )}

                {/* TAB 3: PENGALAMAN KERJA */}
                {activeTab === 'pengalaman' && (
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div>
                                <CardTitle>Pengalaman Kerja</CardTitle>
                                <CardDescription>
                                    Catatan riwayat pekerjaan profesional. Durasi dihitung otomatis dan periode tumpang tindih digabungkan.
                                </CardDescription>
                            </div>
                            <Button size="sm" onClick={openAddPengalaman}>
                                <Plus className="mr-1.5 h-4 w-4" />
                                Tambah Pengalaman
                            </Button>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            {/* Calculation Banner */}
                            <div className="border-primary/20 bg-primary/5 text-foreground flex items-start gap-3 rounded-lg border p-4 text-sm">
                                <Info className="text-primary mt-0.5 h-5 w-5 shrink-0" />
                                <div>
                                    <p className="text-primary font-semibold">
                                        Total Pengalaman Terhitung: {formatDuration(profile.total_bulan_pengalaman)}
                                    </p>
                                    <p className="text-muted-foreground mt-0.5 text-xs">
                                        Algoritma sistem secara cerdas menggabungkan periode kerja yang saling beririsan (overlapping) agar durasi
                                        dihitung adil dan akurat.
                                    </p>
                                </div>
                            </div>

                            {pengalaman.length === 0 ? (
                                <div className="flex flex-col items-center justify-center rounded-xl border border-dashed py-12 text-center">
                                    <Briefcase className="text-muted-foreground/40 h-12 w-12" />
                                    <h3 className="mt-3 text-base font-semibold">Belum Ada Pengalaman Kerja</h3>
                                    <p className="text-muted-foreground mt-1 text-sm">
                                        Tambahkan pengalaman proyek atau kerja Anda untuk memperkuat tingkat kualifikasi.
                                    </p>
                                    <Button size="sm" className="mt-4" onClick={openAddPengalaman}>
                                        <Plus className="mr-1.5 h-4 w-4" />
                                        Tambah Sekarang
                                    </Button>
                                </div>
                            ) : (
                                <div className="divide-y">
                                    {pengalaman.map((item) => (
                                        <div key={item.id} className="flex items-center justify-between py-4 first:pt-0 last:pb-0">
                                            <div>
                                                <h4 className="text-foreground font-semibold">{item.posisi}</h4>
                                                <div className="text-muted-foreground flex items-center gap-1.5 text-sm">
                                                    <Building2 className="h-3.5 w-3.5" />
                                                    {item.instansi}
                                                </div>
                                                <div className="text-muted-foreground mt-1 flex items-center gap-1 text-xs">
                                                    <Calendar className="h-3 w-3" />
                                                    {item.tanggal_mulai ? item.tanggal_mulai.substring(0, 7) : ''} s.d.{' '}
                                                    {item.tanggal_selesai ? item.tanggal_selesai.substring(0, 7) : 'Sekarang (Masih Berlangsung)'}
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Button variant="outline" size="sm" onClick={() => openEditPengalaman(item)}>
                                                    Ubah
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="text-destructive hover:bg-destructive/10"
                                                    onClick={() => setDeletingPengalaman(item)}
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                )}

                {/* TAB 4: PORTOFOLIO */}
                {activeTab === 'portofolio' && (
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div>
                                <CardTitle>Portofolio Karya & Proyek</CardTitle>
                                <CardDescription>
                                    Unggah bukti proyek nyata Anda dalam bentuk tautan URL dan/atau berkas (PDF, JPG, PNG maks 5 MB).
                                </CardDescription>
                            </div>
                            <Button size="sm" onClick={openAddPortofolio}>
                                <Plus className="mr-1.5 h-4 w-4" />
                                Tambah Portofolio
                            </Button>
                        </CardHeader>
                        <CardContent>
                            {portofolio.length === 0 ? (
                                <div className="flex flex-col items-center justify-center rounded-xl border border-dashed py-12 text-center">
                                    <FileText className="text-muted-foreground/40 h-12 w-12" />
                                    <h3 className="mt-3 text-base font-semibold">Belum Ada Item Portofolio</h3>
                                    <p className="text-muted-foreground mt-1 text-sm">
                                        Portofolio adalah faktor utama klien dalam memilih freelancer. Unggah karya terbaik Anda.
                                    </p>
                                    <Button size="sm" className="mt-4" onClick={openAddPortofolio}>
                                        <Plus className="mr-1.5 h-4 w-4" />
                                        Tambah Sekarang
                                    </Button>
                                </div>
                            ) : (
                                <div className="grid gap-4 sm:grid-cols-2">
                                    {portofolio.map((item) => (
                                        <div key={item.id} className="bg-card flex flex-col justify-between rounded-lg border p-5 shadow-xs">
                                            <div>
                                                <h4 className="text-foreground font-semibold">{item.judul}</h4>
                                                {item.deskripsi && (
                                                    <p className="text-muted-foreground mt-1 line-clamp-3 text-xs">{item.deskripsi}</p>
                                                )}

                                                <div className="mt-3 flex flex-wrap items-center gap-2">
                                                    {item.tautan && (
                                                        <a
                                                            href={item.tautan}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="bg-muted/30 text-primary inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs hover:underline"
                                                        >
                                                            <ExternalLink className="h-3 w-3" />
                                                            Kunjungi Tautan
                                                        </a>
                                                    )}
                                                    {item.file_path && (
                                                        <a
                                                            href={route('portofolio.file', item.id)}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="bg-muted/30 text-foreground hover:bg-muted inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs"
                                                        >
                                                            <FileText className="text-muted-foreground h-3 w-3" />
                                                            Lihat / Unduh Berkas
                                                        </a>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="mt-4 flex items-center justify-end gap-2 border-t pt-3">
                                                <Button variant="outline" size="sm" onClick={() => openEditPortofolio(item)}>
                                                    Ubah
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="text-destructive hover:bg-destructive/10"
                                                    onClick={() => setDeletingPortofolio(item)}
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                )}
            </div>

            {/* MODAL: DELETE PHOTO CONFIRMATION */}
            <Dialog open={showDeletePhotoConfirm} onOpenChange={setShowDeletePhotoConfirm}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Hapus Foto Profil?</DialogTitle>
                        <DialogDescription>
                            Foto profil Anda yang tersimpan akan dihapus secara permanen dari server dan diganti dengan avatar standar.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <DialogClose asChild>
                            <Button variant="outline">Batal</Button>
                        </DialogClose>
                        <Button variant="destructive" onClick={handleDeletePhoto} disabled={profileProcessing}>
                            Hapus Foto
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* MODAL: ADD / EDIT PENDIDIKAN */}
            <Dialog open={showPendidikanModal} onOpenChange={setShowPendidikanModal}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{editingPendidikan ? 'Ubah Riwayat Pendidikan' : 'Tambah Riwayat Pendidikan'}</DialogTitle>
                        <DialogDescription>Isi informasi lembaga pendidikan, jurusan, dan tahun kelulusan Anda.</DialogDescription>
                    </DialogHeader>

                    <form onSubmit={submitPendidikan} className="space-y-4">
                        <div className="space-y-1">
                            <Label htmlFor="institusi">Institusi / Lembaga</Label>
                            <Input
                                id="institusi"
                                required
                                value={pendidikanForm.institusi}
                                onChange={(e) => setPendidikanForm('institusi', e.target.value)}
                                placeholder="Contoh: Universitas Telkom, Hacktiv8, dll"
                            />
                            <InputError message={pendidikanErrors.institusi} />
                        </div>

                        <div className="space-y-1">
                            <Label htmlFor="jurusan">Jurusan / Bidang Studi</Label>
                            <Input
                                id="jurusan"
                                required
                                value={pendidikanForm.jurusan}
                                onChange={(e) => setPendidikanForm('jurusan', e.target.value)}
                                placeholder="Contoh: Sistem Informasi, Fullstack Web Development"
                            />
                            <InputError message={pendidikanErrors.jurusan} />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1">
                                <Label htmlFor="tahun_lulus">Tahun Kelulusan</Label>
                                <Input
                                    id="tahun_lulus"
                                    type="number"
                                    required
                                    min="1950"
                                    max={new Date().getFullYear() + 10}
                                    value={pendidikanForm.tahun_lulus}
                                    onChange={(e) => setPendidikanForm('tahun_lulus', parseInt(e.target.value) || 0)}
                                />
                                <InputError message={pendidikanErrors.tahun_lulus} />
                            </div>

                            <div className="space-y-1">
                                <Label htmlFor="jenis">Jenis Pendidikan</Label>
                                <select
                                    id="jenis"
                                    value={pendidikanForm.jenis}
                                    onChange={(e) => setPendidikanForm('jenis', e.target.value)}
                                    className="border-input bg-background focus-visible:ring-ring flex h-9 w-full rounded-md border px-3 py-1 text-sm shadow-xs focus-visible:ring-2 focus-visible:outline-hidden"
                                >
                                    <option value="Formal">Formal (Kuliah / Sekolah)</option>
                                    <option value="Bootcamp">Bootcamp / Pelatihan</option>
                                    <option value="Sertifikasi">Sertifikasi Profesional</option>
                                    <option value="Non-Formal">Non-Formal Lainnya</option>
                                </select>
                                <InputError message={pendidikanErrors.jenis} />
                            </div>
                        </div>

                        <DialogFooter className="pt-2">
                            <DialogClose asChild>
                                <Button type="button" variant="outline">
                                    Batal
                                </Button>
                            </DialogClose>
                            <Button type="submit" disabled={pendidikanProcessing}>
                                {pendidikanProcessing ? 'Menyimpan...' : 'Simpan'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* MODAL: DELETE PENDIDIKAN CONFIRMATION */}
            <Dialog open={!!deletingPendidikan} onOpenChange={(open) => !open && setDeletingPendidikan(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Hapus Riwayat Pendidikan?</DialogTitle>
                        <DialogDescription>
                            Apakah Anda yakin ingin menghapus data pendidikan di <strong>{deletingPendidikan?.institusi}</strong>? Tindakan ini tidak
                            dapat dibatalkan.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDeletingPendidikan(null)}>
                            Batal
                        </Button>
                        <Button variant="destructive" onClick={confirmDeletePendidikan}>
                            Hapus
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* MODAL: ADD / EDIT PENGALAMAN KERJA */}
            <Dialog open={showPengalamanModal} onOpenChange={setShowPengalamanModal}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{editingPengalaman ? 'Ubah Pengalaman Kerja' : 'Tambah Pengalaman Kerja'}</DialogTitle>
                        <DialogDescription>Isi posisi pekerjaan, nama instansi, serta rentang tanggal kerja Anda.</DialogDescription>
                    </DialogHeader>

                    <form onSubmit={submitPengalaman} className="space-y-4">
                        <div className="space-y-1">
                            <Label htmlFor="posisi">Posisi / Peran</Label>
                            <Input
                                id="posisi"
                                required
                                value={pengalamanForm.posisi}
                                onChange={(e) => setPengalamanForm('posisi', e.target.value)}
                                placeholder="Contoh: Frontend Developer, UI/UX Designer"
                            />
                            <InputError message={pengalamanErrors.posisi} />
                        </div>

                        <div className="space-y-1">
                            <Label htmlFor="instansi">Instansi / Perusahaan / Klien</Label>
                            <Input
                                id="instansi"
                                required
                                value={pengalamanForm.instansi}
                                onChange={(e) => setPengalamanForm('instansi', e.target.value)}
                                placeholder="Contoh: PT Teknologi Maju, Freelance Client"
                            />
                            <InputError message={pengalamanErrors.instansi} />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1">
                                <Label htmlFor="tanggal_mulai">Tanggal Mulai</Label>
                                <Input
                                    id="tanggal_mulai"
                                    type="date"
                                    required
                                    value={pengalamanForm.tanggal_mulai}
                                    onChange={(e) => setPengalamanForm('tanggal_mulai', e.target.value)}
                                />
                                <InputError message={pengalamanErrors.tanggal_mulai} />
                            </div>

                            <div className="space-y-1">
                                <Label htmlFor="tanggal_selesai">Tanggal Selesai</Label>
                                <Input
                                    id="tanggal_selesai"
                                    type="date"
                                    disabled={isCurrentlyWorking}
                                    value={isCurrentlyWorking ? '' : pengalamanForm.tanggal_selesai}
                                    onChange={(e) => setPengalamanForm('tanggal_selesai', e.target.value)}
                                />
                                <InputError message={pengalamanErrors.tanggal_selesai} />
                            </div>
                        </div>

                        <div className="flex items-center gap-2 pt-1">
                            <input
                                id="current_working"
                                type="checkbox"
                                checked={isCurrentlyWorking}
                                onChange={(e) => {
                                    setIsCurrentlyWorking(e.target.checked);
                                    if (e.target.checked) {
                                        setPengalamanForm('tanggal_selesai', '');
                                    }
                                }}
                                className="text-primary focus:ring-primary h-4 w-4 rounded border-gray-300"
                            />
                            <Label htmlFor="current_working" className="cursor-pointer text-xs font-normal">
                                Saya masih bekerja di posisi ini (sampai sekarang)
                            </Label>
                        </div>

                        <DialogFooter className="pt-2">
                            <DialogClose asChild>
                                <Button type="button" variant="outline">
                                    Batal
                                </Button>
                            </DialogClose>
                            <Button type="submit" disabled={pengalamanProcessing}>
                                {pengalamanProcessing ? 'Menyimpan...' : 'Simpan'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* MODAL: DELETE PENGALAMAN CONFIRMATION */}
            <Dialog open={!!deletingPengalaman} onOpenChange={(open) => !open && setDeletingPengalaman(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Hapus Pengalaman Kerja?</DialogTitle>
                        <DialogDescription>
                            Apakah Anda yakin ingin menghapus pengalaman sebagai <strong>{deletingPengalaman?.posisi}</strong> di{' '}
                            <strong>{deletingPengalaman?.instansi}</strong>? Total durasi pengalaman akan dihitung ulang secara otomatis.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDeletingPengalaman(null)}>
                            Batal
                        </Button>
                        <Button variant="destructive" onClick={confirmDeletePengalaman}>
                            Hapus
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* MODAL: ADD / EDIT PORTOFOLIO */}
            <Dialog open={showPortofolioModal} onOpenChange={setShowPortofolioModal}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{editingPortofolio ? 'Ubah Portofolio' : 'Tambah Portofolio'}</DialogTitle>
                        <DialogDescription>
                            Isi detail proyek, tautan live preview, dan unggah berkas PDF atau gambar bukti karya Anda (maksimal 5 MB).
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={submitPortofolio} className="space-y-4">
                        <div className="space-y-1">
                            <Label htmlFor="judul">Judul Portofolio</Label>
                            <Input
                                id="judul"
                                required
                                value={portofolioForm.judul}
                                onChange={(e) => setPortofolioForm('judul', e.target.value)}
                                placeholder="Contoh: Redesign Aplikasi E-Commerce JobMate"
                            />
                            <InputError message={portofolioErrors.judul} />
                        </div>

                        <div className="space-y-1">
                            <Label htmlFor="deskripsi">Deskripsi Proyek</Label>
                            <textarea
                                id="deskripsi"
                                rows={3}
                                value={portofolioForm.deskripsi}
                                onChange={(e) => setPortofolioForm('deskripsi', e.target.value)}
                                placeholder="Jelaskan peran Anda, tantangan yang dihadapi, dan hasil proyek..."
                                className="border-input bg-background focus-visible:ring-ring w-full rounded-md border px-3 py-2 text-sm shadow-xs focus-visible:ring-2 focus-visible:outline-hidden"
                            />
                            <InputError message={portofolioErrors.deskripsi} />
                        </div>

                        <div className="space-y-1">
                            <Label htmlFor="tautan">Tautan Proyek / Demo (Opsional)</Label>
                            <Input
                                id="tautan"
                                type="url"
                                value={portofolioForm.tautan}
                                onChange={(e) => setPortofolioForm('tautan', e.target.value)}
                                placeholder="https://github.com/username/project atau https://myproject.com"
                            />
                            <InputError message={portofolioErrors.tautan} />
                        </div>

                        <div className="space-y-1">
                            <Label htmlFor="berkas">Unggah Berkas Bukti / Desain / PDF (Opsional)</Label>
                            <Input
                                id="berkas"
                                type="file"
                                accept=".pdf,.jpg,.jpeg,.png"
                                onChange={(e) => setPortofolioForm('berkas', e.target.files?.[0] ?? null)}
                            />
                            <p className="text-muted-foreground text-xs">Format: PDF, JPG, JPEG, PNG. Ukuran maksimal 5 MB.</p>
                            <InputError message={portofolioErrors.berkas} />

                            {editingPortofolio?.file_path && (
                                <div className="bg-muted/40 mt-2 flex items-center justify-between rounded-md border p-2 text-xs">
                                    <span>Sudah ada berkas terunggah pada item ini.</span>
                                    <label className="text-destructive flex cursor-pointer items-center gap-1.5">
                                        <input
                                            type="checkbox"
                                            checked={portofolioForm.remove_berkas}
                                            onChange={(e) => setPortofolioForm('remove_berkas', e.target.checked)}
                                        />
                                        Hapus berkas ini
                                    </label>
                                </div>
                            )}
                        </div>

                        <DialogFooter className="pt-2">
                            <DialogClose asChild>
                                <Button type="button" variant="outline">
                                    Batal
                                </Button>
                            </DialogClose>
                            <Button type="submit" disabled={portofolioProcessing}>
                                {portofolioProcessing ? 'Menyimpan...' : 'Simpan'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* MODAL: DELETE PORTOFOLIO CONFIRMATION */}
            <Dialog open={!!deletingPortofolio} onOpenChange={(open) => !open && setDeletingPortofolio(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Hapus Item Portofolio?</DialogTitle>
                        <DialogDescription>
                            Apakah Anda yakin ingin menghapus <strong>{deletingPortofolio?.judul}</strong>? Berkas fisik yang tersimpan di disk privat
                            juga akan ikut terhapus.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDeletingPortofolio(null)}>
                            Batal
                        </Button>
                        <Button variant="destructive" onClick={confirmDeletePortofolio}>
                            Hapus
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
