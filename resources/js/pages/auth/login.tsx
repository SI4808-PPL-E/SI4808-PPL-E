import { AuthGlass, AuthSubmit } from '@/components/auth-glass';
import { Link, useForm } from '@inertiajs/react';
import { CircleCheck, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { FormEventHandler, useState } from 'react';

type LoginForm = {
    email: string;
    password: string;
    remember: boolean;
};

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
        <AuthGlass title="JobMate - Masuk">
            <h1 className="text-3xl font-bold tracking-tight">Selamat datang kembali</h1>
            <p className="mt-2 mb-8 text-sm">Masuk untuk melanjutkan ke ruang kerja Anda.</p>
            {status && (
                <div
                    role="status"
                    className="mb-5 flex items-center gap-2 rounded-xl border border-[#DCFCE7] bg-[#F0FDF4] px-4 py-3 text-xs font-semibold text-[#166534]"
                >
                    <CircleCheck size={16} aria-hidden="true" />
                    <span>{status}</span>
                </div>
            )}

            <form onSubmit={submit} className="space-y-4">
                <div className="flex flex-col gap-1.5">
                    <label htmlFor="email" className="text-xs font-semibold text-[#0F1115]">
                        Alamat email
                    </label>
                    <div className="relative">
                        <Mail
                            className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-500"
                            size={17}
                            aria-hidden="true"
                        />
                        <input
                            id="email"
                            type="email"
                            name="email"
                            value={data.email}
                            autoComplete="username"
                            required
                            placeholder="nama@email.com"
                            onChange={(e) => setData('email', e.target.value)}
                            className="h-12 w-full rounded-xl border border-[#D4D4D8] bg-white pr-3.5 pl-10 text-sm text-[#0F1115] transition-colors placeholder:text-[#71717A] focus:border-[#105B80] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#0A4463]"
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
                            Kata sandi
                        </label>
                        {canResetPassword && (
                            <Link
                                href={route('password.request')}
                                className="text-xs font-semibold text-[#0A4463] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A4463]"
                            >
                                Lupa kata sandi?
                            </Link>
                        )}
                    </div>
                    <div className="relative">
                        <Lock
                            className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-500"
                            size={17}
                            aria-hidden="true"
                        />
                        <input
                            id="password"
                            type={showPassword ? 'text' : 'password'}
                            name="password"
                            value={data.password}
                            autoComplete="current-password"
                            required
                            placeholder="Kata sandi"
                            onChange={(e) => setData('password', e.target.value)}
                            className="h-12 w-full rounded-xl border border-[#D4D4D8] bg-white pr-11 pl-10 text-sm text-[#0F1115] transition-colors placeholder:text-[#71717A] focus:border-[#105B80] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#0A4463]"
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword((prev) => !prev)}
                            aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                            className="absolute top-1/2 right-2 inline-flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-[#52525B] hover:bg-[#F6F6F9] hover:text-[#0F1115]"
                        >
                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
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
                        className="h-4 w-4 cursor-pointer rounded border-[#D4D4D8] text-[#105B80] accent-[#105B80] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A4463]"
                    />
                    <span>Ingat saya di perangkat ini</span>
                </label>

                <AuthSubmit processing={processing}>{processing ? 'Memproses...' : 'Masuk'}</AuthSubmit>
            </form>

            <p className="mt-8 text-center text-sm">
                Belum punya akun?{' '}
                <Link className="font-semibold text-[#105B80] hover:underline" href={route('register')}>
                    Daftar sekarang
                </Link>
            </p>
        </AuthGlass>
    );
}
