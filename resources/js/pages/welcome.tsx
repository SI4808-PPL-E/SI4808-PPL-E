import { type SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';

export default function Welcome() {
    const { auth } = usePage<SharedData>().props;

    return (
        <>
            <Head title="Selamat Datang di JobMate">
                <link rel="preconnect" href="https://fonts.googleapis.com" />
                <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
                <link
                    href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap"
                    rel="stylesheet"
                />
            </Head>

            <div className="flex min-h-screen flex-col bg-[#f7fafa] text-[#181c1d] selection:bg-[#7bf7e8] selection:text-[#00201d]">
                {/* Navbar */}
                <header className="sticky top-0 z-30 border-b border-[#e0e3e3] bg-[#0b4f52] px-6 py-4 text-white shadow-sm">
                    <div className="mx-auto flex max-w-7xl items-center justify-between">
                        <div className="flex items-center gap-3">
                            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#7bf7e8] font-black text-[#003739]">
                                J
                            </span>
                            <span className="text-xl font-bold tracking-tight">JobMate</span>
                        </div>

                        <div className="flex items-center gap-3">
                            {auth?.user ? (
                                <Link
                                    href={route('dashboard')}
                                    className="rounded-lg bg-[#7bf7e8] px-5 py-2 text-sm font-semibold text-[#00201d] transition-all hover:bg-[#5cdacc]"
                                >
                                    Buka Dashboard
                                </Link>
                            ) : (
                                <>
                                    <Link
                                        href={route('login')}
                                        className="rounded-lg px-4 py-2 text-sm font-semibold text-white/90 hover:bg-white/10"
                                    >
                                        Masuk
                                    </Link>
                                    <Link
                                        href={route('register')}
                                        className="rounded-lg bg-[#7bf7e8] px-5 py-2 text-sm font-semibold text-[#00201d] transition-all hover:bg-[#5cdacc]"
                                    >
                                        Daftar
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>
                </header>

                {/* Hero Section */}
                <main className="flex flex-1 items-center justify-center px-6 py-16">
                    <div className="mx-auto max-w-3xl text-center">
                        <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-[#b2edf0] px-3 py-1 text-xs font-semibold text-[#003739]">
                            Platform Karier & Freelance Terpercaya
                        </div>
                        <h1 className="text-4xl font-extrabold tracking-tight text-[#003739] sm:text-5xl">
                            Wujudkan Potensi Mahasiswa & Fresh Graduate bersama JobMate
                        </h1>
                        <p className="mt-5 text-base leading-relaxed text-[#404849] sm:text-lg">
                            Platform web hybrid terintegrasi dengan dua mode fleksibel: <strong>Mode Freelance</strong> (proyek mikro, pembayaran aman dengan escrow, dompet virtual) dan <strong>Mode Karier</strong> (lowongan magang & junior full-time).
                        </p>

                        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                            {auth?.user ? (
                                <Link
                                    href={route('dashboard')}
                                    className="rounded-xl bg-[#0b4f52] px-7 py-3 text-sm font-semibold text-white shadow-md transition-all hover:bg-[#003739]"
                                >
                                    Masuk ke Dashboard
                                </Link>
                            ) : (
                                <>
                                    <Link
                                        href={route('register')}
                                        className="rounded-xl bg-[#0b4f52] px-7 py-3 text-sm font-semibold text-white shadow-md transition-all hover:bg-[#003739]"
                                    >
                                        Mulai Sekarang
                                    </Link>
                                    <Link
                                        href={route('login')}
                                        className="rounded-xl border border-[#bfc8c8] bg-white px-7 py-3 text-sm font-semibold text-[#003739] shadow-sm transition-all hover:bg-gray-50"
                                    >
                                        Masuk ke Akun
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>
                </main>

                {/* Footer */}
                <footer className="border-t border-[#e0e3e3] bg-white px-6 py-6 text-center text-xs text-[#707979]">
                    &copy; 2026 JobMate Indonesia. Platform Karier & Proyek Terpercaya.
                </footer>
            </div>
        </>
    );
}
