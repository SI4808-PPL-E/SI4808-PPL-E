import { Head, Link, useForm } from '@inertiajs/react';
import { FormEventHandler, useState } from 'react';

interface LoginForm {
    email: string;
    password: string;
    remember: boolean;
}

interface LoginProps {
    status?: string;
    canResetPassword?: boolean;
}

export default function Login({ status, canResetPassword = true }: LoginProps) {
    const [showPassword, setShowPassword] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm<LoginForm>({
        email: '',
        password: '',
        remember: false,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('login'), {
            onFinish: () => reset('password'),
        });
    };

    return (
        <div className="jm-public-icons flex min-h-screen flex-col bg-gradient-to-b from-[#FAF8FF] via-white to-white font-sans text-[#0F1115] antialiased">
            <Head title="JobMate - Masuk" />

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
                </div>
            </header>

            <main className="mx-auto flex w-full max-w-[460px] flex-1 flex-col items-center justify-center px-4 pb-16 sm:px-6">
                <div className="w-full rounded-3xl border border-[#E4E4E7] bg-white px-7 py-9 shadow-[0_20px_50px_-24px_rgba(15,17,21,0.1)] sm:px-10 sm:py-11">
                    <div className="mb-7 text-center">
                        <h1 className="text-2xl font-extrabold tracking-tight text-[#0F1115]">Masuk ke JobMate</h1>
                        <p className="mt-1.5 text-xs text-[#52525B]">Gunakan email dan kata sandi akun Anda untuk melanjutkan.</p>
                    </div>

                    {status && (
                        <div
                            role="status"
                            className="mb-5 flex items-center gap-2 rounded-xl border border-[#DCFCE7] bg-[#F0FDF4] px-4 py-3 text-xs font-semibold text-[#166534]"
                        >
                            <span className="material-symbols-outlined text-base" aria-hidden="true">
                                check_circle
                            </span>
                            <span>{status}</span>
                        </div>
                    )}

                    <form onSubmit={submit} className="space-y-4">
                        <div className="flex flex-col gap-1.5">
                            <label htmlFor="email" className="text-xs font-semibold text-[#0F1115]">
                                Alamat Email
                            </label>
                            <div className="relative">
                                <span
                                    className="material-symbols-outlined pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-lg text-[#52525B]"
                                    aria-hidden="true"
                                >
                                    person
                                </span>
                                <input
                                    id="email"
                                    type="email"
                                    name="email"
                                    value={data.email}
                                    autoComplete="username"
                                    autoFocus
                                    required
                                    placeholder="Alamat email Anda"
                                    onChange={(e) => setData('email', e.target.value)}
                                    className="h-11 w-full rounded-xl border border-[#D4D4D8] bg-white pr-3.5 pl-10 text-sm text-[#0F1115] transition-colors placeholder:text-[#71717A] focus:border-[#7C3AED] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#6D28D9]"
                                />
                            </div>
                            {errors.email && (
                                <p role="alert" className="text-xs font-medium text-[#B91C1C]">
                                    {errors.email}
                                </p>
                            )}
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <div className="flex items-center justify-between">
                                <label htmlFor="password" className="text-xs font-semibold text-[#0F1115]">
                                    Kata Sandi
                                </label>
                                {canResetPassword && (
                                    <Link
                                        href={route('password.request')}
                                        className="text-xs font-semibold text-[#6D28D9] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9]"
                                    >
                                        Lupa kata sandi?
                                    </Link>
                                )}
                            </div>
                            <div className="relative">
                                <span
                                    className="material-symbols-outlined pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-lg text-[#52525B]"
                                    aria-hidden="true"
                                >
                                    lock
                                </span>
                                <input
                                    id="password"
                                    type={showPassword ? 'text' : 'password'}
                                    name="password"
                                    value={data.password}
                                    autoComplete="current-password"
                                    required
                                    placeholder="Kata sandi"
                                    onChange={(e) => setData('password', e.target.value)}
                                    className="h-11 w-full rounded-xl border border-[#D4D4D8] bg-white pr-11 pl-10 text-sm text-[#0F1115] transition-colors placeholder:text-[#71717A] focus:border-[#7C3AED] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#6D28D9]"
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

                        <label htmlFor="remember" className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[#52525B]">
                            <input
                                id="remember"
                                type="checkbox"
                                name="remember"
                                checked={data.remember}
                                onChange={(e) => setData('remember', e.target.checked)}
                                className="h-4 w-4 cursor-pointer rounded border-[#D4D4D8] text-[#7C3AED] accent-[#7C3AED] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9]"
                            />
                            <span>Ingat saya di perangkat ini</span>
                        </label>

                        <button
                            type="submit"
                            disabled={processing}
                            className="mt-2 inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center rounded-full bg-[#7C3AED] px-6 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#6D28D9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {processing ? 'Memproses...' : 'Melanjutkan'}
                        </button>
                    </form>

                    {/* Upwork-style Bottom Signup Section */}
                    <div className="mt-10 border-t border-[#E4E4E7] pt-7 text-center">
                        <p className="text-xs font-medium text-[#52525B]">Tidak punya akun JobMate?</p>
                        <Link
                            href={route('register')}
                            className="mt-3.5 inline-flex min-h-[44px] min-w-[180px] items-center justify-center rounded-full border border-[#7C3AED] bg-white px-7 text-sm font-semibold text-[#6D28D9] transition-colors hover:bg-[#F3EEFF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9]"
                        >
                            Mendaftar
                        </Link>
                    </div>
                </div>
            </main>
        </div>
    );
}
