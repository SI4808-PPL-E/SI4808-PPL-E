import DeleteUser from '@/components/delete-user';
import InputError from '@/components/input-error';
import JobMateProyekShell from '@/components/proyek/jobmate-proyek-shell';
import SettingsLayout from '@/layouts/settings/layout';
import { type SharedData } from '@/types';
import { Transition } from '@headlessui/react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { ReceiptText } from 'lucide-react';
import { FormEventHandler, useState } from 'react';

interface KlienProfileInfo {
    nama_organisasi: string | null;
    jenis: string | null;
    alamat: string | null;
}

export default function Profile({
    mustVerifyEmail,
    status,
    klienProfile = null,
}: {
    mustVerifyEmail: boolean;
    status?: string;
    klienProfile?: KlienProfileInfo | null;
}) {
    const { auth } = usePage<SharedData>().props;
    const isKlien = auth.user.role === 'Klien';

    const [isEditingAccount, setIsEditingAccount] = useState(false);
    const [isEditingCompany, setIsEditingCompany] = useState(false);

    const accountForm = useForm({
        name: auth.user.name,
        email: auth.user.email,
    });

    const companyForm = useForm({
        name: auth.user.name,
        email: auth.user.email,
        nama_organisasi: klienProfile?.nama_organisasi ?? '',
        jenis: klienProfile?.jenis ?? '',
        alamat: klienProfile?.alamat ?? '',
    });

    const userCode = `JM-${String(auth.user.id).padStart(4, '0')}`;
    const userInitial = auth.user.name.charAt(0).toUpperCase();

    const submitAccount: FormEventHandler = (e) => {
        e.preventDefault();

        accountForm.patch(route('profile.update'), {
            preserveScroll: true,
            onSuccess: () => setIsEditingAccount(false),
        });
    };

    const submitCompany: FormEventHandler = (e) => {
        e.preventDefault();

        companyForm.patch(route('profile.update'), {
            preserveScroll: true,
            onSuccess: () => setIsEditingCompany(false),
        });
    };

    const handleCancelAccount = () => {
        accountForm.reset();
        accountForm.clearErrors();
        setIsEditingAccount(false);
    };

    const handleCancelCompany = () => {
        companyForm.reset();
        companyForm.clearErrors();
        setIsEditingCompany(false);
    };

    return (
        <JobMateProyekShell activeNav="akun">
            <Head title="Profil & Informasi Akun - Pengaturan" />

            <SettingsLayout title="Profil & Informasi Akun">
                <div className="-mt-4 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-ws-soft text-sm">
                        {isKlien ? 'Ini adalah akun Klien / Organisasi Anda.' : 'Kelola identitas dasar dan keamanan akun Anda.'}
                    </p>
                    {isKlien && (
                        <Link
                            href="/tagihan"
                            className="border-ws-edge bg-ws-paper text-ws-ink hover:border-ws-action/40 hover:text-ws-action inline-flex min-h-11 items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
                        >
                            <ReceiptText size={16} aria-hidden="true" />
                            Tagihan
                        </Link>
                    )}
                </div>

                {/* Card 1: Akun (Account) */}
                <div className="border-ws-edge bg-ws-paper rounded-2xl border p-6 sm:p-8">
                    <div className="flex items-start justify-between gap-4">
                        <h3 className="text-ws-ink text-lg font-semibold">Akun</h3>

                        {!isEditingAccount && (
                            <button
                                type="button"
                                onClick={() => setIsEditingAccount(true)}
                                aria-label="Sunting informasi akun"
                                title="Sunting informasi akun"
                                className="border-ws-edge bg-ws-paper text-ws-action hover:border-ws-action hover:bg-ws-tint focus-visible:outline-ws-action inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
                            >
                                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                                    edit
                                </span>
                            </button>
                        )}
                    </div>

                    {isEditingAccount || accountForm.errors.name || accountForm.errors.email ? (
                        <form onSubmit={submitAccount} className="mt-6 space-y-5">
                            <div className="space-y-1.5">
                                <label htmlFor="name" className="text-ws-ink block text-sm font-semibold">
                                    Nama Lengkap
                                </label>
                                <input
                                    id="name"
                                    type="text"
                                    value={accountForm.data.name}
                                    onChange={(e) => accountForm.setData('name', e.target.value)}
                                    required
                                    autoComplete="name"
                                    placeholder="Nama lengkap Anda"
                                    className="border-ws-edge bg-ws-tint text-ws-ink placeholder-ws-soft focus:border-ws-action focus:bg-ws-paper focus:ring-ws-action/15 w-full rounded-xl border px-3.5 py-2.5 text-sm transition-colors focus:ring-2 focus:outline-none"
                                />
                                <InputError className="mt-1" message={accountForm.errors.name} />
                            </div>

                            <div className="space-y-1.5">
                                <label htmlFor="email" className="text-ws-ink block text-sm font-semibold">
                                    Email
                                </label>
                                <input
                                    id="email"
                                    type="email"
                                    value={accountForm.data.email}
                                    onChange={(e) => accountForm.setData('email', e.target.value)}
                                    required
                                    autoComplete="username"
                                    placeholder="nama@email.com"
                                    className="border-ws-edge bg-ws-tint text-ws-ink placeholder-ws-soft focus:border-ws-action focus:bg-ws-paper focus:ring-ws-action/15 w-full rounded-xl border px-3.5 py-2.5 text-sm transition-colors focus:ring-2 focus:outline-none"
                                />
                                <InputError className="mt-1" message={accountForm.errors.email} />
                            </div>

                            <div className="flex flex-wrap items-center gap-3 pt-2">
                                <button
                                    type="submit"
                                    disabled={accountForm.processing}
                                    className="bg-ws-brand hover:bg-ws-brand-deep inline-flex cursor-pointer items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold text-white transition-colors disabled:opacity-60"
                                >
                                    {accountForm.processing ? 'Menyimpan...' : 'Simpan'}
                                </button>
                                <button
                                    type="button"
                                    onClick={handleCancelAccount}
                                    className="border-ws-edge bg-ws-paper text-ws-soft hover:bg-ws-tint inline-flex cursor-pointer items-center rounded-full border px-4 py-2 text-sm font-semibold transition-colors"
                                >
                                    Batal
                                </button>
                            </div>
                        </form>
                    ) : (
                        <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-start sm:gap-7">
                            <span
                                className="bg-ws-tint text-ws-action ring-ws-edge flex h-16 w-16 shrink-0 items-center justify-center rounded-full text-xl font-bold ring-1"
                                aria-hidden="true"
                            >
                                {userInitial}
                            </span>

                            <div className="min-w-0 flex-1 space-y-4">
                                <div>
                                    <p className="text-ws-ink text-base font-bold">{auth.user.name}</p>
                                    <p className="text-ws-soft mt-0.5 text-xs">
                                        {auth.user.role} · ID {userCode}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-ws-soft text-xs font-medium">Email</p>
                                    <p className="text-ws-ink mt-0.5 text-sm font-medium">{auth.user.email}</p>
                                </div>

                                {mustVerifyEmail && auth.user.email_verified_at === null && (
                                    <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-900">
                                        <p>
                                            Alamat email Anda belum terverifikasi.{' '}
                                            <Link
                                                href={route('verification.send')}
                                                method="post"
                                                as="button"
                                                className="text-ws-action hover:text-ws-action font-semibold underline underline-offset-4"
                                            >
                                                Kirim ulang tautan verifikasi
                                            </Link>
                                        </p>

                                        {status === 'verification-link-sent' && (
                                            <p className="mt-1.5 font-medium text-emerald-700">
                                                Tautan verifikasi baru telah dikirim ke alamat email Anda.
                                            </p>
                                        )}
                                    </div>
                                )}

                                <Transition
                                    show={accountForm.recentlySuccessful}
                                    enter="transition ease-in-out duration-200"
                                    enterFrom="opacity-0"
                                    leave="transition ease-in-out duration-200"
                                    leaveTo="opacity-0"
                                >
                                    <p className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700">
                                        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                                            check_circle
                                        </span>
                                        Informasi akun tersimpan
                                    </p>
                                </Transition>

                                <div className="pt-1">
                                    <DeleteUser variant="link" />
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Card 2: Detail Organisasi (Upwork Company details card for Klien) */}
                {isKlien && (
                    <div className="border-ws-edge bg-ws-paper rounded-2xl border p-6 sm:p-8">
                        <div className="flex items-start justify-between gap-4">
                            <h3 className="text-ws-ink text-lg font-semibold">Detail Organisasi</h3>

                            {!isEditingCompany && (
                                <button
                                    type="button"
                                    onClick={() => setIsEditingCompany(true)}
                                    aria-label="Sunting detail organisasi"
                                    title="Sunting detail organisasi"
                                    className="border-ws-edge bg-ws-paper text-ws-action hover:border-ws-action hover:bg-ws-tint focus-visible:outline-ws-action inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
                                >
                                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                                        edit
                                    </span>
                                </button>
                            )}
                        </div>

                        {isEditingCompany || companyForm.errors.nama_organisasi || companyForm.errors.jenis || companyForm.errors.alamat ? (
                            <form onSubmit={submitCompany} className="mt-6 space-y-5">
                                <div className="space-y-1.5">
                                    <label htmlFor="nama_organisasi" className="text-ws-ink block text-sm font-semibold">
                                        Nama Organisasi / Usaha
                                    </label>
                                    <input
                                        id="nama_organisasi"
                                        type="text"
                                        value={companyForm.data.nama_organisasi}
                                        onChange={(e) => companyForm.setData('nama_organisasi', e.target.value)}
                                        required
                                        placeholder="Contoh: Feel Love Studio"
                                        className="border-ws-edge bg-ws-tint text-ws-ink placeholder-ws-soft focus:border-ws-action focus:bg-ws-paper focus:ring-ws-action/15 w-full rounded-xl border px-3.5 py-2.5 text-sm transition-colors focus:ring-2 focus:outline-none"
                                    />
                                    <InputError className="mt-1" message={companyForm.errors.nama_organisasi} />
                                </div>

                                <div className="space-y-1.5">
                                    <label htmlFor="jenis" className="text-ws-ink block text-sm font-semibold">
                                        Jenis Usaha
                                    </label>
                                    <input
                                        id="jenis"
                                        type="text"
                                        value={companyForm.data.jenis}
                                        onChange={(e) => companyForm.setData('jenis', e.target.value)}
                                        placeholder="Contoh: UMKM, Startup, Studio Kreatif"
                                        className="border-ws-edge bg-ws-tint text-ws-ink placeholder-ws-soft focus:border-ws-action focus:bg-ws-paper focus:ring-ws-action/15 w-full rounded-xl border px-3.5 py-2.5 text-sm transition-colors focus:ring-2 focus:outline-none"
                                    />
                                    <InputError className="mt-1" message={companyForm.errors.jenis} />
                                </div>

                                <div className="space-y-1.5">
                                    <label htmlFor="alamat" className="text-ws-ink block text-sm font-semibold">
                                        Alamat / Kota
                                    </label>
                                    <input
                                        id="alamat"
                                        type="text"
                                        value={companyForm.data.alamat}
                                        onChange={(e) => companyForm.setData('alamat', e.target.value)}
                                        placeholder="Contoh: Bandung, Jawa Barat"
                                        className="border-ws-edge bg-ws-tint text-ws-ink placeholder-ws-soft focus:border-ws-action focus:bg-ws-paper focus:ring-ws-action/15 w-full rounded-xl border px-3.5 py-2.5 text-sm transition-colors focus:ring-2 focus:outline-none"
                                    />
                                    <InputError className="mt-1" message={companyForm.errors.alamat} />
                                </div>

                                <div className="flex flex-wrap items-center gap-3 pt-2">
                                    <button
                                        type="submit"
                                        disabled={companyForm.processing}
                                        className="bg-ws-brand hover:bg-ws-brand-deep inline-flex cursor-pointer items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold text-white transition-colors disabled:opacity-60"
                                    >
                                        {companyForm.processing ? 'Menyimpan...' : 'Simpan'}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleCancelCompany}
                                        className="border-ws-edge bg-ws-paper text-ws-soft hover:bg-ws-tint inline-flex cursor-pointer items-center rounded-full border px-4 py-2 text-sm font-semibold transition-colors"
                                    >
                                        Batal
                                    </button>
                                </div>
                            </form>
                        ) : (
                            <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-start sm:gap-7">
                                <span
                                    className="bg-ws-tint text-ws-soft ring-ws-edge flex h-16 w-16 shrink-0 items-center justify-center rounded-full ring-1"
                                    aria-hidden="true"
                                >
                                    <span className="material-symbols-outlined text-[26px]">apartment</span>
                                </span>

                                <div className="min-w-0 flex-1 space-y-4">
                                    <div>
                                        <p className="text-ws-ink text-base font-bold">{klienProfile?.nama_organisasi || 'Belum diisi'}</p>
                                        <p className="text-ws-soft mt-0.5 text-xs">{klienProfile?.jenis || 'Jenis usaha belum diatur'}</p>
                                    </div>

                                    <div>
                                        <p className="text-ws-soft text-xs font-medium">Lokasi / Alamat</p>
                                        <p className="text-ws-ink mt-0.5 text-sm font-medium">{klienProfile?.alamat || 'Belum diisi'}</p>
                                    </div>

                                    <Transition
                                        show={companyForm.recentlySuccessful}
                                        enter="transition ease-in-out duration-200"
                                        enterFrom="opacity-0"
                                        leave="transition ease-in-out duration-200"
                                        leaveTo="opacity-0"
                                    >
                                        <p className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700">
                                            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                                                check_circle
                                            </span>
                                            Detail organisasi tersimpan
                                        </p>
                                    </Transition>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </SettingsLayout>
        </JobMateProyekShell>
    );
}
