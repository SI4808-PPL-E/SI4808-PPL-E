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
        <div className="min-h-screen bg-[#f7fafa] text-[#181c1d] flex items-center justify-center p-4 lg:p-8 font-sans antialiased">
            <Head title="JobMate - Masuk" />

            <main className="w-full max-w-7xl mx-auto py-4 lg:py-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
                    {/* Left Column: Rich Dark Teal Brand & Value Panel */}
                    <div className="lg:col-span-5 bg-[#003739] text-white rounded-[2rem] p-7 lg:p-10 flex flex-col justify-between relative overflow-hidden shadow-xl min-h-[560px]">
                        {/* Ambient Decorative Glows */}
                        <div className="absolute -right-20 -top-20 w-72 h-72 bg-[#7bf7e8]/15 rounded-full blur-3xl pointer-events-none" />
                        <div className="absolute -left-16 bottom-10 w-64 h-64 bg-[#0b4f52]/50 rounded-full blur-2xl pointer-events-none" />

                        <div className="relative z-10 flex flex-col">
                            {/* Logo & Brand Header */}
                            <div className="flex items-center gap-3 mb-8 lg:mb-10">
                                <div className="w-12 h-12 rounded-full overflow-hidden bg-white p-2 shadow-md flex items-center justify-center shrink-0">
                                    <div className="w-full h-full rounded-full bg-[#003739] flex items-center justify-center text-white font-extrabold text-base tracking-tighter">
                                        JM
                                    </div>
                                </div>
                                <div>
                                    <span className="text-xl font-bold tracking-tight text-white block leading-tight">JobMate</span>
                                    <span className="text-[11px] text-[#86bfc2] tracking-wider uppercase font-semibold">Indonesia</span>
                                </div>
                            </div>

                            {/* Hero Headline & Value Proposition */}
                            <div className="space-y-2 mb-8">
                                <h1 className="text-3xl lg:text-4xl text-white font-extrabold tracking-tight leading-tight">
                                    Masuk untuk <span className="text-[#7bf7e8]">melanjutkan</span>
                                </h1>
                                <p className="text-sm lg:text-base text-[#e0e3e3] max-w-md leading-relaxed">
                                    Platform kerja terkurasi untuk talenta pemula dan klien terpercaya di Indonesia.
                                </p>
                            </div>

                            {/* Key Benefit Cards / Features */}
                            <div className="space-y-3.5">
                                {/* Benefit Item 1 */}
                                <div className="flex items-start gap-3.5 bg-[#28323c]/40 p-4 rounded-2xl backdrop-blur-sm border border-white/5">
                                    <div className="w-10 h-10 rounded-full bg-[#7bf7e8]/20 text-[#7bf7e8] flex items-center justify-center shrink-0">
                                        <span className="material-symbols-outlined text-[20px]">verified_user</span>
                                    </div>
                                    <div className="space-y-0.5">
                                        <h2 className="text-sm text-white font-semibold leading-snug">
                                            Dokumen terverifikasi untuk Klien tepercaya
                                        </h2>
                                        <p className="text-xs text-[#acb6c3] leading-relaxed">
                                            Verifikasi identitas dan sertifikat langsung oleh admin untuk jaminan profesionalitas.
                                        </p>
                                    </div>
                                </div>

                                {/* Benefit Item 2 */}
                                <div className="flex items-start gap-3.5 bg-[#28323c]/40 p-4 rounded-2xl backdrop-blur-sm border border-white/5">
                                    <div className="w-10 h-10 rounded-full bg-[#7bf7e8]/20 text-[#7bf7e8] flex items-center justify-center shrink-0">
                                        <span className="material-symbols-outlined text-[20px]">balance</span>
                                    </div>
                                    <div className="space-y-0.5">
                                        <h2 className="text-sm text-white font-semibold leading-snug">
                                            Kuota lamaran adil untuk pemula
                                        </h2>
                                        <p className="text-xs text-[#acb6c3] leading-relaxed">
                                            Peluang setara tanpa persaingan bot berlebih dengan sistem alokasi pelamar berbasis mutu.
                                        </p>
                                    </div>
                                </div>

                                {/* Benefit Item 3 */}
                                <div className="flex items-start gap-3.5 bg-[#28323c]/40 p-4 rounded-2xl backdrop-blur-sm border border-white/5">
                                    <div className="w-10 h-10 rounded-full bg-[#7bf7e8]/20 text-[#7bf7e8] flex items-center justify-center shrink-0">
                                        <span className="material-symbols-outlined text-[20px]">shield_lock</span>
                                    </div>
                                    <div className="space-y-0.5">
                                        <h2 className="text-sm text-white font-semibold leading-snug">
                                            Pembayaran dilindungi escrow simulasi
                                        </h2>
                                        <p className="text-xs text-[#acb6c3] leading-relaxed">
                                            Dana aman ditahan di sistem hingga tugas terselesaikan dan disetujui kedua belah pihak.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Micro Footer Badge */}
                        <div className="relative z-10 pt-8 mt-4">
                            <div className="inline-flex items-center gap-2 py-1.5 px-4 bg-[#002021]/60 text-white rounded-full text-xs font-medium border border-white/10">
                                <span className="w-2 h-2 rounded-full bg-[#7bf7e8] animate-pulse" />
                                <span>JobMate Indonesia • Khusus Talenta Muda &amp; UMKM</span>
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Authentication Card */}
                    <div className="lg:col-span-7 flex items-center justify-center">
                        <div className="w-full max-w-xl bg-white rounded-[2rem] p-7 lg:p-10 shadow-lg border border-gray-100">
                            {/* Card Header */}
                            <div className="mb-6">
                                <div className="inline-flex items-center gap-1.5 text-[#006a62] mb-1 text-xs uppercase tracking-wider font-semibold">
                                    <span className="material-symbols-outlined text-[16px]">lock_open</span>
                                    <span>PORTAL KEAMANAN</span>
                                </div>
                                <h2 className="text-2xl lg:text-3xl text-[#181c1d] font-bold tracking-tight">
                                    Selamat Datang Kembali
                                </h2>
                                <p className="text-sm text-[#404849] mt-1">
                                    Silakan masukkan detail akun Anda untuk masuk ke dashboard.
                                </p>
                            </div>

                            {/* Session Status Banner (e.g. Password Reset) */}
                            {status && (
                                <div className="mb-5 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl p-3.5 text-sm flex items-center gap-2">
                                    <span className="material-symbols-outlined text-[20px] text-emerald-600">check_circle</span>
                                    <span>{status}</span>
                                </div>
                            )}

                            {/* Global Account Error Notice if present */}
                            {errors.email?.toLowerCase().includes('nonaktif') && (
                                <div className="mb-6 bg-[#ffdad6] text-[#93000a] rounded-xl p-4 flex items-start gap-3 shadow-xs" role="alert">
                                    <span className="material-symbols-outlined text-[#ba1a1a] text-[22px] shrink-0 mt-0.5">warning</span>
                                    <div className="flex-1">
                                        <p className="text-sm font-bold text-[#ba1a1a]">Akun Anda dinonaktifkan</p>
                                        <p className="text-xs text-[#93000a] mt-0.5 leading-relaxed">
                                            Harap hubungi Administrator melalui <a className="font-semibold underline hover:text-[#ba1a1a]" href="mailto:bantuan@jobmate.id">bantuan@jobmate.id</a> untuk verifikasi dan pembukaan kembali akses.
                                        </p>
                                    </div>
                                </div>
                            )}

                            {/* Login Form */}
                            <form className="space-y-4" onSubmit={submit}>
                                {/* Email Field */}
                                <div className="space-y-1.5">
                                    <label className="text-sm text-[#181c1d] block font-semibold" htmlFor="email">
                                        Alamat Email
                                    </label>
                                    <div className="relative flex items-center">
                                        <span className="material-symbols-outlined absolute left-3.5 text-[#404849] text-[20px] pointer-events-none">mail</span>
                                        <input
                                            id="email"
                                            name="email"
                                            type="email"
                                            required
                                            autoFocus
                                            autoComplete="email"
                                            value={data.email}
                                            onChange={(e) => setData('email', e.target.value)}
                                            placeholder="nama@email.com"
                                            className="w-full h-12 pl-11 pr-4 rounded-xl bg-[#f1f4f4] text-[#181c1d] text-sm border border-transparent focus:border-[#006a62] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#006a62]/20 transition-all placeholder:text-[#707979]"
                                        />
                                    </div>
                                    {errors.email && !errors.email.toLowerCase().includes('nonaktif') && (
                                        <p className="text-xs text-[#ba1a1a] flex items-center gap-1 mt-1">
                                            <span className="material-symbols-outlined text-[15px]">error</span>
                                            <span>{errors.email}</span>
                                        </p>
                                    )}
                                </div>

                                {/* Password Field */}
                                <div className="space-y-1.5">
                                    <div className="flex items-center justify-between">
                                        <label className="text-sm text-[#181c1d] block font-semibold" htmlFor="password">
                                            Kata Sandi
                                        </label>
                                        <span className="text-xs text-[#404849]">Min. 8 karakter</span>
                                    </div>
                                    <div className="relative flex items-center">
                                        <span className="material-symbols-outlined absolute left-3.5 text-[#404849] text-[20px] pointer-events-none">key</span>
                                        <input
                                            id="password"
                                            name="password"
                                            type={showPassword ? 'text' : 'password'}
                                            required
                                            autoComplete="current-password"
                                            value={data.password}
                                            onChange={(e) => setData('password', e.target.value)}
                                            placeholder="••••••••"
                                            className="w-full h-12 pl-11 pr-11 rounded-xl bg-[#f1f4f4] text-[#181c1d] text-sm border border-transparent focus:border-[#006a62] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#006a62]/20 transition-all placeholder:text-[#707979]"
                                        />
                                        <button
                                            type="button"
                                            aria-label="Tampilkan atau sembunyikan kata sandi"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute right-3.5 text-[#404849] hover:text-[#181c1d] p-1 rounded-full focus:outline-none transition-colors"
                                        >
                                            <span className="material-symbols-outlined text-[20px]">
                                                {showPassword ? 'visibility_off' : 'visibility'}
                                            </span>
                                        </button>
                                    </div>
                                    {errors.password && (
                                        <p className="text-xs text-[#ba1a1a] flex items-center gap-1 mt-1">
                                            <span className="material-symbols-outlined text-[15px]">error</span>
                                            <span>{errors.password}</span>
                                        </p>
                                    )}
                                </div>

                                {/* Meta Controls: Remember & Forgot Password */}
                                <div className="flex items-center justify-between pt-1">
                                    <label className="flex items-center gap-2 cursor-pointer select-none">
                                        <input
                                            id="remember"
                                            name="remember"
                                            type="checkbox"
                                            checked={data.remember}
                                            onChange={(e) => setData('remember', e.target.checked)}
                                            className="w-4 h-4 rounded text-[#006a62] border-gray-300 focus:ring-0 accent-[#006a62] cursor-pointer"
                                        />
                                        <span className="text-xs text-[#404849]">Ingat saya di perangkat ini</span>
                                    </label>
                                    {canResetPassword && (
                                        <Link
                                            href={route('password.request')}
                                            className="text-xs text-[#006a62] hover:text-[#004f47] font-semibold transition-colors"
                                        >
                                            Lupa kata sandi?
                                        </Link>
                                    )}
                                </div>

                                {/* Primary Action Button */}
                                <div className="pt-2">
                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="w-full py-3.5 px-6 rounded-full bg-[#7bf7e8] hover:bg-[#5cdacc] text-[#004f47] font-bold text-sm lg:text-base flex items-center justify-center gap-2 shadow-sm active:scale-[0.99] transition-all cursor-pointer disabled:opacity-60"
                                    >
                                        <span>{processing ? 'Memproses...' : 'Masuk Sekarang'}</span>
                                        <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
                                    </button>
                                </div>
                            </form>

                            {/* Alternative Registration Link */}
                            <div className="mt-8 text-center">
                                <p className="text-sm text-[#404849]">
                                    Belum punya akun?{' '}
                                    <Link href={route('register')} className="text-[#003739] font-bold hover:underline ml-1">
                                        Daftar sekarang
                                    </Link>
                                </p>
                            </div>

                            {/* Escrow & Security Trust Strip */}
                            <div className="mt-6 pt-4 bg-[#f1f4f4] rounded-2xl p-3.5 flex items-center justify-around text-center border border-gray-200/60">
                                <div className="flex items-center gap-1.5 text-[#404849]">
                                    <span className="material-symbols-outlined text-[18px] text-[#006a62]">verified</span>
                                    <span className="text-xs font-medium">Data Terenkripsi SSL</span>
                                </div>
                                <div className="w-px h-4 bg-[#bfc8c8]" />
                                <div className="flex items-center gap-1.5 text-[#404849]">
                                    <span className="material-symbols-outlined text-[18px] text-[#006a62]">lock</span>
                                    <span className="text-xs font-medium">Rekening Bersama UMKM</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}