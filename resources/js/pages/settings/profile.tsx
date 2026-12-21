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
                    <p className="text-sm text-[#5A6270]">
                        {isKlien ? 'Ini adalah akun Klien / Organisasi Anda.' : 'Kelola identitas dasar dan keamanan akun Anda.'}
                    </p>
                    {isKlien && (
                        <Link
                            href="/tagihan"
                            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#E5E7EB] bg-white px-4 py-2 text-xs font-semibold text-[#0F1115] transition-colors hover:border-[#7C3AED]/40 hover:text-[#6D28D9] focus-visible:outline-2 focus-visible:outline-offset-2"
                        >
                            <ReceiptText size={16} aria-hidden="true" />
                            Tagihan
                        </Link>
                    )}
                </div>

                {/* Card 1: Akun (Account) */}
                <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 sm:p-8">
                    <div className="flex items-start justify-between gap-4">
                        <h3 className="text-lg font-semibold text-[#0F1115]">Akun</h3>

                        {!isEditingAccount && (
                            <button
                                type="button"
                                onClick={() => setIsEditingAccount(true)}
                                aria-label="Sunting informasi akun"
                                title="Sunting informasi akun"
                                className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#E5E7EB] bg-white text-[#7C3AED] transition-colors hover:border-[#7C3AED] hover:bg-[#F5F3FF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C3AED]"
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
                                <label htmlFor="name" className="block text-sm font-semibold text-[#0F1115]">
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
                                    className="w-full rounded-xl border border-[#E5E7EB] bg-[#F9F9FB] px-3.5 py-2.5 text-sm text-[#0F1115] placeholder-[#9CA3AF] transition-colors focus:border-[#7C3AED] focus:bg-white focus:ring-2 focus:ring-[#7C3AED]/15 focus:outline-none"
                                />
                                <InputError className="mt-1" message={accountForm.errors.name} />
                            </div>

                            <div className="space-y-1.5">
                                <label htmlFor="email" className="block text-sm font-semibold text-[#0F1115]">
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
                                    className="w-full rounded-xl border border-[#E5E7EB] bg-[#F9F9FB] px-3.5 py-2.5 text-sm text-[#0F1115] placeholder-[#9CA3AF] transition-colors focus:border-[#7C3AED] focus:bg-white focus:ring-2 focus:ring-[#7C3AED]/15 focus:outline-none"
                                />
                                <InputError className="mt-1" message={accountForm.errors.email} />
                            </div>

                            <div className="flex flex-wrap items-center gap-3 pt-2">
                                <button
                                    type="submit"
                                    disabled={accountForm.processing}
                                    className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#7C3AED] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#6D28D9] disabled:opacity-60"
                                >
                                    {accountForm.processing ? 'Menyimpan...' : 'Simpan'}
                                </button>
                                <button
                                    type="button"
                                    onClick={handleCancelAccount}
                                    className="inline-flex cursor-pointer items-center rounded-full border border-[#E5E7EB] bg-white px-4 py-2 text-sm font-semibold text-[#374151] transition-colors hover:bg-[#F9F9FB]"
                                >
                                    Batal
                                </button>
                            </div>
                        </form>
                    ) : (
                        <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-start sm:gap-7">
                            <span
                                className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#F5F3FF] text-xl font-bold text-[#7C3AED] ring-1 ring-[#DDD6FE]"
                                aria-hidden="true"
                            >
                                {userInitial}
                            </span>

                            <div className="min-w-0 flex-1 space-y-4">
                                <div>
                                    <p className="text-base font-bold text-[#0F1115]">{auth.user.name}</p>
                                    <p className="mt-0.5 text-xs text-[#5A6270]">
                                        {auth.user.role} · ID {userCode}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs font-medium text-[#5A6270]">Email</p>
                                    <p className="mt-0.5 text-sm font-medium text-[#0F1115]">{auth.user.email}</p>
                                </div>

                                {mustVerifyEmail && auth.user.email_verified_at === null && (
                                    <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-900">
                                        <p>
                                            Alamat email Anda belum terverifikasi.{' '}
                                            <Link
                                                href={route('verification.send')}
                                                method="post"
                                                as="button"
                                                className="font-semibold text-[#6D28D9] underline underline-offset-4 hover:text-[#5B21B6]"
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
                    <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 sm:p-8">
                        <div className="flex items-start justify-between gap-4">
                            <h3 className="text-lg font-semibold text-[#0F1115]">Detail Organisasi</h3>

                            {!isEditingCompany && (
                                <button
                                    type="button"
                                    onClick={() => setIsEditingCompany(true)}
                                    aria-label="Sunting detail organisasi"
                                    title="Sunting detail organisasi"
                                    className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#E5E7EB] bg-white text-[#7C3AED] transition-colors hover:border-[#7C3AED] hover:bg-[#F5F3FF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C3AED]"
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
                                    <label htmlFor="nama_organisasi" className="block text-sm font-semibold text-[#0F1115]">
                                        Nama Organisasi / Usaha
                                    </label>
                                    <input
                                        id="nama_organisasi"
                                        type="text"
                                        value={companyForm.data.nama_organisasi}
                                        onChange={(e) => companyForm.setData('nama_organisasi', e.target.value)}
                                        required
                                        placeholder="Contoh: Feel Love Studio"
                                        className="w-full rounded-xl border border-[#E5E7EB] bg-[#F9F9FB] px-3.5 py-2.5 text-sm text-[#0F1115] placeholder-[#9CA3AF] transition-colors focus:border-[#7C3AED] focus:bg-white focus:ring-2 focus:ring-[#7C3AED]/15 focus:outline-none"
                                    />
                                    <InputError className="mt-1" message={companyForm.errors.nama_organisasi} />
                                </div>

                                <div className="space-y-1.5">
                                    <label htmlFor="jenis" className="block text-sm font-semibold text-[#0F1115]">
                                        Jenis Usaha
                                    </label>
                                    <input
                                        id="jenis"
                                        type="text"
                                        value={companyForm.data.jenis}
                                        onChange={(e) => companyForm.setData('jenis', e.target.value)}
                                        placeholder="Contoh: UMKM, Startup, Studio Kreatif"
                                        className="w-full rounded-xl border border-[#E5E7EB] bg-[#F9F9FB] px-3.5 py-2.5 text-sm text-[#0F1115] placeholder-[#9CA3AF] transition-colors focus:border-[#7C3AED] focus:bg-white focus:ring-2 focus:ring-[#7C3AED]/15 focus:outline-none"
                                    />
                                    <InputError className="mt-1" message={companyForm.errors.jenis} />
                                </div>

                                <div className="space-y-1.5">
                                    <label htmlFor="alamat" className="block text-sm font-semibold text-[#0F1115]">
                                        Alamat / Kota
                                    </label>
                                    <input
                                        id="alamat"
                                        type="text"
                                        value={companyForm.data.alamat}
                                        onChange={(e) => companyForm.setData('alamat', e.target.value)}
                                        placeholder="Contoh: Bandung, Jawa Barat"
                                        className="w-full rounded-xl border border-[#E5E7EB] bg-[#F9F9FB] px-3.5 py-2.5 text-sm text-[#0F1115] placeholder-[#9CA3AF] transition-colors focus:border-[#7C3AED] focus:bg-white focus:ring-2 focus:ring-[#7C3AED]/15 focus:outline-none"
                                    />
                                    <InputError className="mt-1" message={companyForm.errors.alamat} />
                                </div>

                                <div className="flex flex-wrap items-center gap-3 pt-2">
                                    <button
                                        type="submit"
                                        disabled={companyForm.processing}
                                        className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#7C3AED] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#6D28D9] disabled:opacity-60"
                                    >
                                        {companyForm.processing ? 'Menyimpan...' : 'Simpan'}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleCancelCompany}
                                        className="inline-flex cursor-pointer items-center rounded-full border border-[#E5E7EB] bg-white px-4 py-2 text-sm font-semibold text-[#374151] transition-colors hover:bg-[#F9F9FB]"
                                    >
                                        Batal
                                    </button>
                                </div>
                            </form>
                        ) : (
                            <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-start sm:gap-7">
                                <span
                                    className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#F6F6F9] text-[#5A6270] ring-1 ring-[#E5E7EB]"
                                    aria-hidden="true"
                                >
                                    <span className="material-symbols-outlined text-[26px]">apartment</span>
                                </span>

                                <div className="min-w-0 flex-1 space-y-4">
                                    <div>
                                        <p className="text-base font-bold text-[#0F1115]">{klienProfile?.nama_organisasi || 'Belum diisi'}</p>
                                        <p className="mt-0.5 text-xs text-[#5A6270]">{klienProfile?.jenis || 'Jenis usaha belum diatur'}</p>
                                    </div>

                                    <div>
                                        <p className="text-xs font-medium text-[#5A6270]">Lokasi / Alamat</p>
                                        <p className="mt-0.5 text-sm font-medium text-[#0F1115]">{klienProfile?.alamat || 'Belum diisi'}</p>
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
