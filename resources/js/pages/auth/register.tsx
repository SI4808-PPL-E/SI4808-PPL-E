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
    const [showPassword, setShowPassword] = useState(false);
    const [showPasswordConfirm, setShowPasswordConfirm] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm<RegisterForm>({
        name: '',
        email: '',
        role: 'Freelancer',
        nama_organisasi: '',
        password: '',
        password_confirmation: '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        post(route('register'), {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-[#f7fafa] p-4 font-sans text-[#181c1d] antialiased lg:p-8">
            <Head title="JobMate - Daftar Akun" />

            <main className="mx-auto w-full max-w-7xl py-4 lg:py-8">
                <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12 lg:gap-8">
                    {/* Left Column: Rich Dark Teal Brand & Value Panel */}
                    <div className="relative flex min-h-[580px] flex-col justify-between overflow-hidden rounded-[2rem] bg-[#003739] p-7 text-white shadow-xl lg:col-span-5 lg:p-10">
                        {/* Ambient Decorative Glows */}
                        <div className="pointer-events-none absolute -top-20 -right-20 h-72 w-72 rounded-full bg-[#7bf7e8]/15 blur-3xl" />
                        <div className="pointer-events-none absolute bottom-10 -left-16 h-64 w-64 rounded-full bg-[#0b4f52]/50 blur-2xl" />

                        <div className="relative z-10 flex flex-col">
                            {/* Logo & Brand Header */}
                            <div className="mb-8 flex items-center gap-3 lg:mb-10">
                                <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white p-2 shadow-md">
                                    <div className="flex h-full w-full items-center justify-center rounded-full bg-[#003739] text-base font-extrabold tracking-tighter text-white">
                                        JM
                                    </div>
                                </div>
                                <div>
                                    <span className="block text-xl font-bold leading-tight tracking-tight text-white">JobMate</span>
                                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#86bfc2]">Indonesia</span>
                                </div>
                            </div>

                            {/* Hero Headline & Value Proposition */}
                            <div className="mb-8 space-y-2">
                                <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-white lg:text-4xl">
                                    Mulai langkah karier <span className="text-[#7bf7e8]">hebatmu</span>
                                </h1>
                                <p className="max-w-md text-sm leading-relaxed text-[#e0e3e3] lg:text-base">
                                    Gabung bersama ribuan mahasiswa, fresh graduate, dan UMKM di platform kerja terpercaya Indonesia.
                                </p>
                            </div>

                            {/* Key Benefit Cards / Features */}
                            <div className="space-y-3.5">
                                {/* Benefit Item 1 */}
                                <div className="flex items-start gap-3.5 rounded-2xl border border-white/5 bg-[#28323c]/40 p-4 backdrop-blur-sm">
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#7bf7e8]/20 text-[#7bf7e8]">
                                        <span className="material-symbols-outlined text-[20px]">workspace_premium</span>
                                    </div>
                                    <div className="space-y-0.5">
                                        <h2 className="text-sm font-semibold leading-snug text-white">
                                            Portofolio &amp; Pengalaman Terkurasi
                                        </h2>
                                        <p className="text-xs leading-relaxed text-[#acb6c3]">
                                            Catat rekam jejak, sertifikat, dan proyek terverifikasi untuk memikat klien profesional.
                                        </p>
                                    </div>
                                </div>

                                {/* Benefit Item 2 */}
                                <div className="flex items-start gap-3.5 rounded-2xl border border-white/5 bg-[#28323c]/40 p-4 backdrop-blur-sm">
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#7bf7e8]/20 text-[#7bf7e8]">
                                        <span className="material-symbols-outlined text-[20px]">account_balance_wallet</span>
                                    </div>
                                    <div className="space-y-0.5">
                                        <h2 className="text-sm font-semibold leading-snug text-white">
                                            Dompet Virtual &amp; Escrow Terjamin
                                        </h2>
                                        <p className="text-xs leading-relaxed text-[#acb6c3]">
                                            Dana proyek dijamin aman dalam rekening bersama sebelum pengerjaan dimulai.
                                        </p>
                                    </div>
                                </div>

                                {/* Benefit Item 3 */}
                                <div className="flex items-start gap-3.5 rounded-2xl border border-white/5 bg-[#28323c]/40 p-4 backdrop-blur-sm">
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#7bf7e8]/20 text-[#7bf7e8]">
                                        <span className="material-symbols-outlined text-[20px]">handshake</span>
                                    </div>
                                    <div className="space-y-0.5">
                                        <h2 className="text-sm font-semibold leading-snug text-white">
                                            Dukungan Dual-Mode Karier &amp; Proyek
                                        </h2>
                                        <p className="text-xs leading-relaxed text-[#acb6c3]">
                                            Bebas berpindah antara pencarian lowongan magang tetap atau proyek lepas harian.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Micro Footer Badge */}
                        <div className="relative z-10 mt-6 pt-6">
                            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#002021]/60 px-4 py-1.5 text-xs font-medium text-white">
                                <span className="h-2 w-2 animate-pulse rounded-full bg-[#7bf7e8]" />
                                <span>JobMate Indonesia • Khusus Talenta Muda &amp; UMKM</span>
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Registration Card */}
                    <div className="flex items-center justify-center lg:col-span-7">
                        <div className="w-full max-w-xl rounded-[2rem] border border-gray-100 bg-white p-7 shadow-lg lg:p-10">
                            {/* Card Header */}
                            <div className="mb-6">
                                <div className="mb-1 inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[#006a62] uppercase">
                                    <span className="material-symbols-outlined text-[16px]">person_add</span>
                                    <span>PENDAFTARAN AKUN</span>
                                </div>
                                <h2 className="text-2xl font-bold tracking-tight text-[#181c1d] lg:text-3xl">
                                    Buat Akun Baru
                                </h2>
                                <p className="mt-1 text-sm text-[#404849]">
                                    Pilih peran Anda dan lengkapi identitas untuk memulai di JobMate.
                                </p>
                            </div>

                            {/* Registration Form */}
                            <form className="space-y-4" onSubmit={submit}>
                                {/* Role Selection Radio Cards */}
                                <div className="space-y-1.5">
                                    <label className="block text-sm font-semibold text-[#181c1d]">
                                        Daftar Sebagai <span className="text-[#ba1a1a]">*</span>
                                    </label>
                                    <div className="grid grid-cols-2 gap-3">
                                        <button
                                            type="button"
                                            onClick={() => setData('role', 'Freelancer')}
                                            className={`flex cursor-pointer flex-col items-start rounded-2xl border p-3.5 text-left transition-all ${
                                                data.role === 'Freelancer'
                                                    ? 'border-[#006a62] bg-[#b2edf0]/25 shadow-xs ring-2 ring-[#006a62]/20'
                                                    : 'border-[#bfc8c8]/60 bg-[#f7fafa] hover:border-[#006a62]/50'
                                            }`}
                                        >
                                            <div className="mb-1.5 flex w-full items-center justify-between">
                                                <span
                                                    className={`material-symbols-outlined text-[22px] ${
                                                        data.role === 'Freelancer' ? 'text-[#006a62]' : 'text-[#404849]'
                                                    }`}
                                                >
                                                    school
                                                </span>
                                                <span
                                                    className={`h-4 w-4 rounded-full border flex items-center justify-center ${
                                                        data.role === 'Freelancer'
                                                            ? 'border-[#006a62] bg-[#006a62]'
                                                            : 'border-[#bfc8c8]'
                                                    }`}
                                                >
                                                    {data.role === 'Freelancer' && (
                                                        <span className="h-1.5 w-1.5 rounded-full bg-white" />
                                                    )}
                                                </span>
                                            </div>
                                            <span className="text-sm font-bold text-[#181c1d]">Freelancer</span>
                                            <span className="text-xs text-[#707979]">Mahasiswa / Talenta Muda</span>
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => setData('role', 'Klien')}
                                            className={`flex cursor-pointer flex-col items-start rounded-2xl border p-3.5 text-left transition-all ${
                                                data.role === 'Klien'
                                                    ? 'border-[#006a62] bg-[#b2edf0]/25 shadow-xs ring-2 ring-[#006a62]/20'
                                                    : 'border-[#bfc8c8]/60 bg-[#f7fafa] hover:border-[#006a62]/50'
                                            }`}
                                        >
                                            <div className="mb-1.5 flex w-full items-center justify-between">
                                                <span
                                                    className={`material-symbols-outlined text-[22px] ${
                                                        data.role === 'Klien' ? 'text-[#006a62]' : 'text-[#404849]'
                                                    }`}
                                                >
                                                    apartment
                                                </span>
                                                <span
                                                    className={`h-4 w-4 rounded-full border flex items-center justify-center ${
                                                        data.role === 'Klien'
                                                            ? 'border-[#006a62] bg-[#006a62]'
                                                            : 'border-[#bfc8c8]'
                                                    }`}
                                                >
                                                    {data.role === 'Klien' && (
                                                        <span className="h-1.5 w-1.5 rounded-full bg-white" />
                                                    )}
                                                </span>
                                            </div>
                                            <span className="text-sm font-bold text-[#181c1d]">Klien / Pemberi Kerja</span>
                                            <span className="text-xs text-[#707979]">UMKM &amp; Bisnis</span>
                                        </button>
                                    </div>
                                    {errors.role && (
                                        <p className="mt-1 flex items-center gap-1 text-xs text-[#ba1a1a]">
                                            <span className="material-symbols-outlined text-[15px]">error</span>
                                            <span>{errors.role}</span>
                                        </p>
                                    )}
                                </div>

                                {/* Full Name Field */}
                                <div className="space-y-1.5">
                                    <label className="block text-sm font-semibold text-[#181c1d]" htmlFor="name">
                                        Nama Lengkap <span className="text-[#ba1a1a]">*</span>
                                    </label>
                                    <div className="relative flex items-center">
                                        <span className="pointer-events-none absolute left-3.5 text-[20px] text-[#404849] material-symbols-outlined">
                                            person
                                        </span>
                                        <input
                                            id="name"
                                            name="name"
                                            type="text"
                                            required
                                            autoFocus
                                            autoComplete="name"
                                            value={data.name}
                                            onChange={(e) => setData('name', e.target.value)}
                                            placeholder="Nama lengkap Anda (sesuai identitas)"
                                            className="h-12 w-full rounded-xl border border-transparent bg-[#f1f4f4] pr-4 pl-11 text-sm text-[#181c1d] placeholder:text-[#707979] transition-all focus:border-[#006a62] focus:bg-white focus:ring-2 focus:ring-[#006a62]/20 focus:outline-none"
                                        />
                                    </div>
                                    {errors.name && (
                                        <p className="mt-1 flex items-center gap-1 text-xs text-[#ba1a1a]">
                                            <span className="material-symbols-outlined text-[15px]">error</span>
                                            <span>{errors.name}</span>
                                        </p>
                                    )}
                                </div>

                                {/* Organization Name (Only if Klien) */}
                                {data.role === 'Klien' && (
                                    <div className="space-y-1.5 animate-in fade-in duration-200">
                                        <label className="block text-sm font-semibold text-[#181c1d]" htmlFor="nama_organisasi">
                                            Nama Perusahaan / Organisasi / Usaha <span className="text-[#ba1a1a]">*</span>
                                        </label>
                                        <div className="relative flex items-center">
                                            <span className="pointer-events-none absolute left-3.5 text-[20px] text-[#404849] material-symbols-outlined">
                                                business
                                            </span>
                                            <input
                                                id="nama_organisasi"
                                                name="nama_organisasi"
                                                type="text"
                                                required
                                                value={data.nama_organisasi}
                                                onChange={(e) => setData('nama_organisasi', e.target.value)}
                                                placeholder="cth. PT Solusi Digital atau Toko Kopi Sumber Urip"
                                                className="h-12 w-full rounded-xl border border-transparent bg-[#f1f4f4] pr-4 pl-11 text-sm text-[#181c1d] placeholder:text-[#707979] transition-all focus:border-[#006a62] focus:bg-white focus:ring-2 focus:ring-[#006a62]/20 focus:outline-none"
                                            />
                                        </div>
                                        {errors.nama_organisasi && (
                                            <p className="mt-1 flex items-center gap-1 text-xs text-[#ba1a1a]">
                                                <span className="material-symbols-outlined text-[15px]">error</span>
                                                <span>{errors.nama_organisasi}</span>
                                            </p>
                                        )}
                                    </div>
                                )}

                                {/* Email Field */}
                                <div className="space-y-1.5">
                                    <label className="block text-sm font-semibold text-[#181c1d]" htmlFor="email">
                                        Alamat Email <span className="text-[#ba1a1a]">*</span>
                                    </label>
                                    <div className="relative flex items-center">
                                        <span className="pointer-events-none absolute left-3.5 text-[20px] text-[#404849] material-symbols-outlined">
                                            mail
                                        </span>
                                        <input
                                            id="email"
                                            name="email"
                                            type="email"
                                            required
                                            autoComplete="email"
                                            value={data.email}
                                            onChange={(e) => setData('email', e.target.value)}
                                            placeholder="nama@email.com"
                                            className="h-12 w-full rounded-xl border border-transparent bg-[#f1f4f4] pr-4 pl-11 text-sm text-[#181c1d] placeholder:text-[#707979] transition-all focus:border-[#006a62] focus:bg-white focus:ring-2 focus:ring-[#006a62]/20 focus:outline-none"
                                        />
                                    </div>
                                    {errors.email && (
                                        <p className="mt-1 flex items-center gap-1 text-xs text-[#ba1a1a]">
                                            <span className="material-symbols-outlined text-[15px]">error</span>
                                            <span>{errors.email}</span>
                                        </p>
                                    )}
                                </div>

                                {/* Password Grid (2 Columns on Desktop) */}
                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                    {/* Password Field */}
                                    <div className="space-y-1.5">
                                        <label className="block text-sm font-semibold text-[#181c1d]" htmlFor="password">
                                            Kata Sandi <span className="text-[#ba1a1a]">*</span>
                                        </label>
                                        <div className="relative flex items-center">
                                            <span className="pointer-events-none absolute left-3.5 text-[20px] text-[#404849] material-symbols-outlined">
                                                key
                                            </span>
                                            <input
                                                id="password"
                                                name="password"
                                                type={showPassword ? 'text' : 'password'}
                                                required
                                                autoComplete="new-password"
                                                value={data.password}
                                                onChange={(e) => setData('password', e.target.value)}
                                                placeholder="Min. 8 karakter"
                                                className="h-12 w-full rounded-xl border border-transparent bg-[#f1f4f4] pr-10 pl-11 text-sm text-[#181c1d] placeholder:text-[#707979] transition-all focus:border-[#006a62] focus:bg-white focus:ring-2 focus:ring-[#006a62]/20 focus:outline-none"
                                            />
                                            <button
                                                type="button"
                                                aria-label="Tampilkan atau sembunyikan kata sandi"
                                                onClick={() => setShowPassword(!showPassword)}
                                                className="absolute right-3 rounded-full p-1 text-[#404849] transition-colors hover:text-[#181c1d] focus:outline-none"
                                            >
                                                <span className="material-symbols-outlined text-[18px]">
                                                    {showPassword ? 'visibility_off' : 'visibility'}
                                                </span>
                                            </button>
                                        </div>
                                        {errors.password && (
                                            <p className="mt-1 flex items-center gap-1 text-xs text-[#ba1a1a]">
                                                <span className="material-symbols-outlined text-[15px]">error</span>
                                                <span>{errors.password}</span>
                                            </p>
                                        )}
                                    </div>

                                    {/* Confirm Password Field */}
                                    <div className="space-y-1.5">
                                        <label className="block text-sm font-semibold text-[#181c1d]" htmlFor="password_confirmation">
                                            Ulangi Sandi <span className="text-[#ba1a1a]">*</span>
                                        </label>
                                        <div className="relative flex items-center">
                                            <span className="pointer-events-none absolute left-3.5 text-[20px] text-[#404849] material-symbols-outlined">
                                                lock
                                            </span>
                                            <input
                                                id="password_confirmation"
                                                name="password_confirmation"
                                                type={showPasswordConfirm ? 'text' : 'password'}
                                                required
                                                autoComplete="new-password"
                                                value={data.password_confirmation}
                                                onChange={(e) => setData('password_confirmation', e.target.value)}
                                                placeholder="Ulangi kata sandi"
                                                className="h-12 w-full rounded-xl border border-transparent bg-[#f1f4f4] pr-10 pl-11 text-sm text-[#181c1d] placeholder:text-[#707979] transition-all focus:border-[#006a62] focus:bg-white focus:ring-2 focus:ring-[#006a62]/20 focus:outline-none"
                                            />
                                            <button
                                                type="button"
                                                aria-label="Tampilkan atau sembunyikan konfirmasi kata sandi"
                                                onClick={() => setShowPasswordConfirm(!showPasswordConfirm)}
                                                className="absolute right-3 rounded-full p-1 text-[#404849] transition-colors hover:text-[#181c1d] focus:outline-none"
                                            >
                                                <span className="material-symbols-outlined text-[18px]">
                                                    {showPasswordConfirm ? 'visibility_off' : 'visibility'}
                                                </span>
                                            </button>
                                        </div>
                                        {errors.password_confirmation && (
                                            <p className="mt-1 flex items-center gap-1 text-xs text-[#ba1a1a]">
                                                <span className="material-symbols-outlined text-[15px]">error</span>
                                                <span>{errors.password_confirmation}</span>
                                            </p>
                                        )}
                                    </div>
                                </div>

                                {/* Submit Button */}
                                <div className="pt-2">
                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#7bf7e8] px-6 py-3.5 text-sm font-bold text-[#004f47] shadow-sm transition-all hover:bg-[#5cdacc] active:scale-[0.99] disabled:opacity-60 lg:text-base"
                                    >
                                        <span>{processing ? 'Mendaftarkan Akun...' : 'Daftar Sekarang'}</span>
                                        <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
                                    </button>
                                </div>
                            </form>

                            {/* Alternative Login Link */}
                            <div className="mt-6 text-center">
                                <p className="text-sm text-[#404849]">
                                    Sudah memiliki akun?{' '}
                                    <Link href={route('login')} className="ml-1 font-bold text-[#003739] hover:underline">
                                        Masuk sekarang
                                    </Link>
                                </p>
                            </div>

                            {/* Escrow & Security Trust Strip */}
                            <div className="mt-6 flex items-center justify-around rounded-2xl border border-gray-200/60 bg-[#f1f4f4] p-3.5 text-center">
                                <div className="flex items-center gap-1.5 text-[#404849]">
                                    <span className="material-symbols-outlined text-[18px] text-[#006a62]">verified</span>
                                    <span className="text-xs font-medium">Data Terenkripsi SSL</span>
                                </div>
                                <div className="h-4 w-px bg-[#bfc8c8]" />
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
