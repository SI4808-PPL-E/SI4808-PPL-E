import { Head, Link, useForm } from '@inertiajs/react';
import { FormEventHandler, useState } from 'react';

interface RegisterForm {
    [key: string]: string;
    name: string;
    email: string;
    role: 'Freelancer' | 'Klien';
    nama_organisasi: string;
    password: string;
    password_confirmation: string;
}

export default function Register() {
    const [step, setStep] = useState<'role' | 'form'>('role');
    const [showPassword, setShowPassword] = useState(false);
    const [showPasswordConfirm, setShowPasswordConfirm] = useState(false);

    const { data, setData, post, processing, errors, reset, clearErrors } = useForm<RegisterForm>({
        name: '',
        email: '',
        role: 'Freelancer',
        nama_organisasi: '',
        password: '',
        password_confirmation: '',
    });

    const hasErrors = Object.keys(errors).length > 0;
    const activeStep = hasErrors ? 'form' : step;

    const handleSelectRole = (role: 'Freelancer' | 'Klien') => {
        setData('role', role);
        clearErrors();
        setStep('form');
    };

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        post(route('register'), {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };

    return (
        <div className="flex min-h-screen flex-col bg-gradient-to-b from-[#FAF8FF] via-white to-white font-sans text-[#0F1115] antialiased">
            <Head title="JobMate - Daftar Akun" />

            {/* Minimal Top Bar */}
            <header className="w-full px-6 py-5 sm:px-10">
                <div className="mx-auto flex max-w-6xl items-center justify-between">
                    <Link
                        href="/"
                        className="inline-flex min-h-[44px] items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9]"
                    >
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#7C3AED] text-xs font-extrabold text-white shadow-xs">
                            JM
                        </span>
                        <span className="text-lg font-extrabold tracking-tight text-[#0F1115]">JobMate</span>
                    </Link>

                    {activeStep === 'form' && (
                        <button
                            type="button"
                            onClick={() => {
                                clearErrors();
                                setStep('role');
                            }}
                            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-[#52525B] transition-colors hover:bg-[#F6F6F9] hover:text-[#0F1115] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9]"
                        >
                            <span className="material-symbols-outlined text-base" aria-hidden="true">
                                arrow_back
                            </span>
                            Ganti Peran
                        </button>
                    )}
                </div>
            </header>

            <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-4 pb-16 sm:px-6">
                {activeStep === 'role' ? (
                    /* STEP 1: Upwork-style 2-Card Role Selection in Closewise Palette */
                    <div className="flex w-full flex-col items-center text-center">
                        <h1 className="text-3xl font-extrabold tracking-tight text-[#0F1115] sm:text-4xl">Selamat datang di JobMate</h1>
                        <p className="mt-2.5 text-sm text-[#52525B] sm:text-base">Manakah yang paling menggambarkan diri Anda?</p>

                        <div className="mt-10 grid w-full max-w-2xl grid-cols-1 gap-6 sm:grid-cols-2">
                            {/* Card 1: Klien / Membuka Lowongan */}
                            <button
                                type="button"
                                onClick={() => handleSelectRole('Klien')}
                                className="group flex cursor-pointer flex-col rounded-3xl border border-[#E4E4E7] bg-white p-5 text-center shadow-xs transition-all hover:border-[#7C3AED] hover:shadow-[0_16px_40px_-16px_rgba(124,58,237,0.22)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9]"
                            >
                                <div className="flex h-44 w-full items-center justify-center rounded-2xl bg-gradient-to-br from-[#F3EEFF] via-[#EDE9FE] to-[#F6F6F9] transition-colors group-hover:from-[#EDE9FE] group-hover:to-[#DDD6FE]">
                                    <span
                                        className="material-symbols-outlined text-5xl text-[#0F1115] transition-transform duration-200 group-hover:scale-105"
                                        aria-hidden="true"
                                    >
                                        business_center
                                    </span>
                                </div>

                                <div className="mt-6 flex flex-1 flex-col items-center justify-between px-2 pb-2">
                                    <div className="flex items-center justify-center gap-2">
                                        <span className="text-lg leading-snug font-bold text-[#0F1115] group-hover:text-[#6D28D9]">
                                            Saya sedang membuka lowongan pekerjaan.
                                        </span>
                                        <span
                                            className="material-symbols-outlined shrink-0 text-lg text-[#0F1115] transition-transform group-hover:translate-x-0.5 group-hover:text-[#6D28D9]"
                                            aria-hidden="true"
                                        >
                                            arrow_forward
                                        </span>
                                    </div>
                                    <p className="mt-2.5 text-xs leading-relaxed text-[#52525B]">
                                        Pasang lowongan kerja dan rekrut talenta mahasiswa terverifikasi.
                                    </p>
                                </div>
                            </button>

                            {/* Card 2: Freelancer / Talenta */}
                            <button
                                type="button"
                                onClick={() => handleSelectRole('Freelancer')}
                                className="group flex cursor-pointer flex-col rounded-3xl border border-[#E4E4E7] bg-white p-5 text-center shadow-xs transition-all hover:border-[#7C3AED] hover:shadow-[0_16px_40px_-16px_rgba(124,58,237,0.22)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9]"
                            >
                                <div className="flex h-44 w-full items-center justify-center rounded-2xl bg-gradient-to-br from-[#F6F6F9] via-[#F3EEFF] to-[#EDE9FE] transition-colors group-hover:from-[#EDE9FE] group-hover:to-[#DDD6FE]">
                                    <span
                                        className="material-symbols-outlined text-5xl text-[#0F1115] transition-transform duration-200 group-hover:scale-105"
                                        aria-hidden="true"
                                    >
                                        laptop_mac
                                    </span>
                                </div>

                                <div className="mt-6 flex flex-1 flex-col items-center justify-between px-2 pb-2">
                                    <div className="flex items-center justify-center gap-2">
                                        <span className="text-lg leading-snug font-bold text-[#0F1115] group-hover:text-[#6D28D9]">
                                            Saya seorang talenta / pekerja lepas.
                                        </span>
                                        <span
                                            className="material-symbols-outlined shrink-0 text-lg text-[#0F1115] transition-transform group-hover:translate-x-0.5 group-hover:text-[#6D28D9]"
                                            aria-hidden="true"
                                        >
                                            arrow_forward
                                        </span>
                                    </div>
                                    <p className="mt-2.5 text-xs leading-relaxed text-[#52525B]">
                                        Temukan proyek freelance atau karier dan dapatkan bayaran aman.
                                    </p>
                                </div>
                            </button>
                        </div>

                        <p className="mt-10 text-sm text-[#52525B]">
                            Sudah punya akun?{' '}
                            <Link
                                href={route('login')}
                                className="font-bold text-[#6D28D9] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9]"
                            >
                                Masuk
                            </Link>
                        </p>
                    </div>
                ) : (
                    /* STEP 2: Focused Registration Form for Selected Role */
                    <div className="w-full max-w-lg rounded-3xl border border-[#E4E4E7] bg-white p-7 shadow-[0_24px_60px_-24px_rgba(15,17,21,0.12)] sm:p-10">
                        <div className="mb-6 text-center">
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F3EEFF] px-3.5 py-1 font-mono text-[11px] font-semibold tracking-wider text-[#6D28D9] uppercase">
                                <span className="material-symbols-outlined text-sm" aria-hidden="true">
                                    {data.role === 'Klien' ? 'business_center' : 'laptop_mac'}
                                </span>
                                {data.role === 'Klien' ? 'Akun Klien / UMKM' : 'Akun Talenta / Freelancer'}
                            </span>
                            <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-[#0F1115]">
                                {data.role === 'Klien' ? 'Daftar untuk merekrut talenta' : 'Daftar untuk mulai bekerja'}
                            </h1>
                            <p className="mt-1 text-sm text-[#52525B]">Lengkapi detail akun Anda untuk mulai menggunakan JobMate.</p>
                        </div>

                        <form onSubmit={submit} className="space-y-4">
                            <div className="flex flex-col gap-1.5">
                                <label htmlFor="name" className="text-xs font-semibold text-[#0F1115]">
                                    Nama Lengkap
                                </label>
                                <input
                                    id="name"
                                    type="text"
                                    name="name"
                                    value={data.name}
                                    autoComplete="name"
                                    autoFocus
                                    required
                                    placeholder="Contoh: Fajar Pratama"
                                    onChange={(e) => setData('name', e.target.value)}
                                    className="h-11 w-full rounded-xl border border-[#D4D4D8] bg-[#FAFAFC] px-3.5 text-sm text-[#0F1115] placeholder:text-[#71717A] transition-colors focus:border-[#7C3AED] focus:bg-white focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#6D28D9]"
                                />
                                {errors.name && (
                                    <p role="alert" className="text-xs font-medium text-[#B91C1C]">
                                        {errors.name}
                                    </p>
                                )}
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <label htmlFor="email" className="text-xs font-semibold text-[#0F1115]">
                                    Alamat Email
                                </label>
                                <input
                                    id="email"
                                    type="email"
                                    name="email"
                                    value={data.email}
                                    autoComplete="username"
                                    required
                                    placeholder="nama@email.com"
                                    onChange={(e) => setData('email', e.target.value)}
                                    className="h-11 w-full rounded-xl border border-[#D4D4D8] bg-[#FAFAFC] px-3.5 text-sm text-[#0F1115] placeholder:text-[#71717A] transition-colors focus:border-[#7C3AED] focus:bg-white focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#6D28D9]"
                                />
                                {errors.email && (
                                    <p role="alert" className="text-xs font-medium text-[#B91C1C]">
                                        {errors.email}
                                    </p>
                                )}
                            </div>

                            {data.role === 'Klien' && (
                                <div className="flex flex-col gap-1.5">
                                    <label htmlFor="nama_organisasi" className="text-xs font-semibold text-[#0F1115]">
                                        Nama Organisasi / Usaha UMKM
                                    </label>
                                    <input
                                        id="nama_organisasi"
                                        type="text"
                                        name="nama_organisasi"
                                        value={data.nama_organisasi}
                                        required
                                        placeholder="Contoh: Toko Roti Lestari"
                                        onChange={(e) => setData('nama_organisasi', e.target.value)}
                                        className="h-11 w-full rounded-xl border border-[#D4D4D8] bg-[#FAFAFC] px-3.5 text-sm text-[#0F1115] placeholder:text-[#71717A] transition-colors focus:border-[#7C3AED] focus:bg-white focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#6D28D9]"
                                    />
                                    {errors.nama_organisasi && (
                                        <p role="alert" className="text-xs font-medium text-[#B91C1C]">
                                            {errors.nama_organisasi}
                                        </p>
                                    )}
                                </div>
                            )}

                            <div className="flex flex-col gap-1.5">
                                <label htmlFor="password" className="text-xs font-semibold text-[#0F1115]">
                                    Kata Sandi
                                </label>
                                <div className="relative">
                                    <input
                                        id="password"
                                        type={showPassword ? 'text' : 'password'}
                                        name="password"
                                        value={data.password}
                                        autoComplete="new-password"
                                        required
                                        placeholder="Minimal 8 karakter"
                                        onChange={(e) => setData('password', e.target.value)}
                                        className="h-11 w-full rounded-xl border border-[#D4D4D8] bg-[#FAFAFC] pr-11 pl-3.5 text-sm text-[#0F1115] placeholder:text-[#71717A] transition-colors focus:border-[#7C3AED] focus:bg-white focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#6D28D9]"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword((prev) => !prev)}
                                        aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                                        className="absolute top-1/2 right-2 inline-flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-[#52525B] hover:bg-[#F6F6F9] hover:text-[#0F1115]"
                                    >
                                        <span className="material-symbols-outlined text-lg" aria-hidden="true">
                                            {showPassword ? 'visibility_off' : 'visibility'}
                                        </span>
                                    </button>
                                </div>
                                {errors.password && (
                                    <p role="alert" className="text-xs font-medium text-[#B91C1C]">
                                        {errors.password}
                                    </p>
                                )}
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <label htmlFor="password_confirmation" className="text-xs font-semibold text-[#0F1115]">
                                    Konfirmasi Kata Sandi
                                </label>
                                <div className="relative">
                                    <input
                                        id="password_confirmation"
                                        type={showPasswordConfirm ? 'text' : 'password'}
                                        name="password_confirmation"
                                        value={data.password_confirmation}
                                        autoComplete="new-password"
                                        required
                                        placeholder="Ulangi kata sandi"
                                        onChange={(e) => setData('password_confirmation', e.target.value)}
                                        className="h-11 w-full rounded-xl border border-[#D4D4D8] bg-[#FAFAFC] pr-11 pl-3.5 text-sm text-[#0F1115] placeholder:text-[#71717A] transition-colors focus:border-[#7C3AED] focus:bg-white focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#6D28D9]"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPasswordConfirm((prev) => !prev)}
                                        aria-label={showPasswordConfirm ? 'Sembunyikan konfirmasi sandi' : 'Tampilkan konfirmasi sandi'}
                                        className="absolute top-1/2 right-2 inline-flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-[#52525B] hover:bg-[#F6F6F9] hover:text-[#0F1115]"
                                    >
                                        <span className="material-symbols-outlined text-lg" aria-hidden="true">
                                            {showPasswordConfirm ? 'visibility_off' : 'visibility'}
                                        </span>
                                    </button>
                                </div>
                                {errors.password_confirmation && (
                                    <p role="alert" className="text-xs font-medium text-[#B91C1C]">
                                        {errors.password_confirmation}
                                    </p>
                                )}
                            </div>

                            <button
                                type="submit"
                                disabled={processing}
                                className="mt-2 inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#7C3AED] px-6 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#6D28D9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9] disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                <span>
                                    {processing
                                        ? 'Mendaftarkan...'
                                        : data.role === 'Klien'
                                          ? 'Buat Akun Klien'
                                          : 'Buat Akun Freelancer'}
                                </span>
                                {!processing && (
                                    <span className="material-symbols-outlined text-base" aria-hidden="true">
                                        arrow_forward
                                    </span>
                                )}
                            </button>
                        </form>

                        <p className="mt-6 text-center text-xs text-[#52525B]">
                            Sudah punya akun?{' '}
                            <Link href={route('login')} className="font-bold text-[#6D28D9] hover:underline">
                                Masuk
                            </Link>
                        </p>
                    </div>
                )}
            </main>
        </div>
    );
}
