import LottiePlayer from '@/components/lottie-player';
import { Head, Link, usePage } from '@inertiajs/react';
import { useState } from 'react';

interface PageProps {
    auth?: {
        user?: {
            id: number;
            name: string;
            role?: string;
        };
    };
    [key: string]: unknown;
}

type AudienceMode = 'talenta' | 'klien';
type CategoryKey = 'dev' | 'design' | 'marketing' | 'data' | 'writing';

interface TalentSample {
    name: string;
    initials: string;
    location: string;
    tier: string;
    rating: string;
    projects: number;
    bio: string;
    skills: string[];
}

interface CategoryData {
    key: CategoryKey;
    label: string;
    icon: string;
    specialties: Array<{ title: string; count: string }>;
    talents: TalentSample[];
}

const PARTNER_NAMES = [
    'Kampus Merdeka',
    'Kopi Kenangan Senja',
    'Toko Roti Lestari',
    'Koperasi Lereng Kawi',
    'Batik Srikandi',
    'UMKM Digital ID',
];

const CATEGORIES: CategoryData[] = [
    {
        key: 'dev',
        label: 'Pengembangan & TI',
        icon: 'code',
        specialties: [
            { title: 'Pengembang Full Stack', count: '120+ talenta' },
            { title: 'Pengembang React & Inertia', count: '85+ talenta' },
            { title: 'Pengembang Laravel', count: '110+ talenta' },
            { title: 'Aplikasi Mobile & Kasir', count: '64+ talenta' },
        ],
        talents: [
            {
                name: 'Fajar Pratama',
                initials: 'FP',
                location: 'Yogyakarta',
                tier: 'Tier Menengah',
                rating: '4.9',
                projects: 14,
                bio: 'Full Stack Developer fokus Laravel & React untuk aplikasi kasir UMKM, katalog online, dan sistem inventaris.',
                skills: ['Laravel', 'React', 'PostgreSQL'],
            },
            {
                name: 'Dimas Pratama',
                initials: 'DP',
                location: 'Bandung',
                tier: 'Tier Lanjutan',
                rating: '5.0',
                projects: 22,
                bio: 'Membangun web app transaksi cepat dengan arsitektur bersih dan dokumentasi siap serah-terima.',
                skills: ['TypeScript', 'Next.js', 'REST API'],
            },
            {
                name: 'Aulia Rahman',
                initials: 'AR',
                location: 'Malang',
                tier: 'Tier Pemula',
                rating: '4.8',
                projects: 6,
                bio: 'Mahasiswa Informatika yang membantu UMKM go-digital lewat landing page responsif dan integrasi WhatsApp.',
                skills: ['Tailwind CSS', 'PHP', 'Landing Page'],
            },
        ],
    },
    {
        key: 'design',
        label: 'Desain & Kreatif',
        icon: 'palette',
        specialties: [
            { title: 'UI/UX Desain Aplikasi', count: '95+ talenta' },
            { title: 'Desain Kemasan UMKM', count: '78+ talenta' },
            { title: 'Identitas Visual & Logo', count: '104+ talenta' },
            { title: 'Konten Sosial Media', count: '130+ talenta' },
        ],
        talents: [
            {
                name: 'Nadia Kusuma',
                initials: 'NK',
                location: 'Surabaya',
                tier: 'Tier Menengah',
                rating: '4.9',
                projects: 18,
                bio: 'UI/UX Designer spesialis redesain aplikasi kasir, prototipe Figma interaktif, dan mini design system.',
                skills: ['Figma', 'UI/UX', 'Prototyping'],
            },
            {
                name: 'Rizky Aditya',
                initials: 'RA',
                location: 'Semarang',
                tier: 'Tier Menengah',
                rating: '4.8',
                projects: 11,
                bio: 'Membantu UMKM kuliner dan kopi tampil menonjol lewat desain kemasan modern dan katalog produk.',
                skills: ['Packaging', 'Branding', 'Illustrator'],
            },
            {
                name: 'Salsa Putri',
                initials: 'SP',
                location: 'Jakarta',
                tier: 'Tier Lanjutan',
                rating: '5.0',
                projects: 27,
                bio: 'Desainer visual untuk kampanye produk, deck presentasi bisnis, dan sistem konten Instagram.',
                skills: ['Brand Identity', 'Social Media', 'Motion'],
            },
        ],
    },
    {
        key: 'marketing',
        label: 'Pemasaran Digital',
        icon: 'campaign',
        specialties: [
            { title: 'Manajemen Media Sosial', count: '90+ talenta' },
            { title: 'SEO & Artikel Produk', count: '58+ talenta' },
            { title: 'Iklan Meta & TikTok Ads', count: '72+ talenta' },
            { title: 'Strategi Marketplace', count: '66+ talenta' },
        ],
        talents: [
            {
                name: 'Bagas Wijaya',
                initials: 'BW',
                location: 'Solo',
                tier: 'Tier Menengah',
                rating: '4.9',
                projects: 16,
                bio: 'Optimasi toko Shopee dan Tokopedia untuk UMKM fashion dan batik dengan laporan performa mingguan.',
                skills: ['Marketplace', 'Meta Ads', 'Copywriting'],
            },
            {
                name: 'Clara Yosefin',
                initials: 'CY',
                location: 'Bandung',
                tier: 'Tier Menengah',
                rating: '4.9',
                projects: 13,
                bio: 'Perencanaan kalender konten, skrip video pendek, dan evaluasi engagement untuk brand lokal.',
                skills: ['Content Strategy', 'TikTok', 'Analytics'],
            },
            {
                name: 'Hendra Saputra',
                initials: 'HS',
                location: 'Makassar',
                tier: 'Tier Pemula',
                rating: '4.7',
                projects: 5,
                bio: 'Riset kata kunci dan optimasi SEO artikel blog untuk mendatangkan trafik organik jangka panjang.',
                skills: ['SEO', 'Google Analytics', 'Copywriting'],
            },
        ],
    },
    {
        key: 'data',
        label: 'Data & Analisis',
        icon: 'monitoring',
        specialties: [
            { title: 'Dashboard Penjualan UMKM', count: '44+ talenta' },
            { title: 'Pengolahan Data Excel/SQL', count: '82+ talenta' },
            { title: 'Riset Pasar & Survei', count: '51+ talenta' },
            { title: 'Otomasi Laporan Keuangan', count: '39+ talenta' },
        ],
        talents: [
            {
                name: 'Kevin Tanuwijaya',
                initials: 'KT',
                location: 'Jakarta',
                tier: 'Tier Lanjutan',
                rating: '5.0',
                projects: 19,
                bio: 'Merancang dashboard penjualan dan stok otomatis agar pemilik usaha melihat margin harian dalam sekejap.',
                skills: ['SQL', 'Looker Studio', 'Python'],
            },
            {
                name: 'Putri Wulandari',
                initials: 'PW',
                location: 'Yogyakarta',
                tier: 'Tier Menengah',
                rating: '4.9',
                projects: 12,
                bio: 'Pembersihan data transaksi, rekap pembukuan UMKM, dan visualisasi laporan bulanan yang rapi.',
                skills: ['Excel', 'PostgreSQL', 'Data Cleaning'],
            },
            {
                name: 'Rafi Akbar',
                initials: 'RA',
                location: 'Depok',
                tier: 'Tier Pemula',
                rating: '4.8',
                projects: 7,
                bio: 'Analisis survei pelanggan dan riset kompetitor untuk peluncuran produk baru UMKM.',
                skills: ['Market Research', 'Python', 'Spreadsheet'],
            },
        ],
    },
    {
        key: 'writing',
        label: 'Penulisan & Konten',
        icon: 'edit_note',
        specialties: [
            { title: 'Copywriting Landing Page', count: '68+ talenta' },
            { title: 'Artikel SEO & Blog', count: '94+ talenta' },
            { title: 'Penerjemahan ID - EN', count: '61+ talenta' },
            { title: 'Deskripsi Katalog Produk', count: '77+ talenta' },
        ],
        talents: [
            {
                name: 'Larasati Dewi',
                initials: 'LD',
                location: 'Surakarta',
                tier: 'Tier Menengah',
                rating: '4.9',
                projects: 21,
                bio: 'Penulis copywriting ramah pembaca untuk katalog produk kuliner, batik, dan website profil usaha.',
                skills: ['Copywriting', 'SEO Writing', 'Editing'],
            },
            {
                name: 'Taufik Hidayat',
                initials: 'TH',
                location: 'Malang',
                tier: 'Tier Menengah',
                rating: '4.8',
                projects: 10,
                bio: 'Menyusun artikel edukasi, skrip video promosi, dan naskah presentasi bisnis yang terstruktur.',
                skills: ['Content Writing', 'Scriptwriting', 'Research'],
            },
            {
                name: 'Mona Lestari',
                initials: 'ML',
                location: 'Bali',
                tier: 'Tier Lanjutan',
                rating: '5.0',
                projects: 25,
                bio: 'Penerjemah bilingual Indonesia-Inggris untuk website pariwisata, profil UMKM ekspor, dan dokumen bisnis.',
                skills: ['Translation', 'Proofreading', 'UX Writing'],
            },
        ],
    },
];

const HOW_IT_WORKS: Record<
    AudienceMode,
    Array<{ step: string; title: string; desc: string; tag: string }>
> = {
    talenta: [
        {
            step: '01',
            title: 'Verifikasi Profil & Portofolio',
            desc: 'Unggah KTM, ijazah, atau sertifikat bootcamp untuk verifikasi admin dan dapatkan tingkat pengalaman serta kuota lamaran harian.',
            tag: 'Jalur Akademik / Profesional',
        },
        {
            step: '02',
            title: 'Lamar Lowongan Karier atau Proyek',
            desc: 'Kirim proposal dengan penawaran harga dan estimasi hari kerja yang jelas. Pantau status seleksi dari Dikirim hingga Accepted.',
            tag: 'Kuota Harian Adil',
        },
        {
            step: '03',
            title: 'Selesaikan Milestone & Cairkan Dana',
            desc: 'Geser task selesai di papan Kanban, berdiskusi langsung dengan klien, lalu terima pencairan dana Escrow ke dompet virtual.',
            tag: 'Dana Terproteksi Escrow',
        },
    ],
    klien: [
        {
            step: '01',
            title: 'Pasang Lowongan Gratis',
            desc: 'Buat lowongan Mode Freelance atau Mode Karier, simpan sebagai draf atau terbitkan langsung ke talenta mahasiswa terverifikasi.',
            tag: 'Tanpa Biaya Pasang',
        },
        {
            step: '02',
            title: 'Tinjau Pelamar & Catatan Seleksi',
            desc: 'Bandingkan portofolio, rating pasca-proyek, dan penawaran harga pelamar. Simpan catatan seleksi privat sebelum menyetujui kandidat.',
            tag: 'Seleksi Terstruktur',
        },
        {
            step: '03',
            title: 'Setor Escrow & Pantau Papan Milestone',
            desc: 'Dana ditahan aman di Rekening Bersama. Kelola daftar milestone, pantau progres Kanban, dan lepaskan dana setelah hasil sesuai.',
            tag: 'Transparan & Aman',
        },
    ],
};

const TESTIMONIALS = [
    {
        name: 'Fajar Pratama',
        role: 'Mahasiswa Informatika · Freelancer',
        initials: 'FP',
        quote: 'Di JobMate, dana proyek masuk Escrow dulu sebelum milestone pertama dimulai. Kerja jadi tenang tanpa khawatir pembayaran tertunda.',
    },
    {
        name: 'Budi Santoso',
        role: 'Pemilik Toko Roti Lestari · Klien UMKM',
        initials: 'BS',
        quote: 'Papan milestone dan diskusi proyek berada di satu layar. Saya bisa memantau progres redesain aplikasi kasir tanpa bolak-balik chat.',
    },
    {
        name: 'Nadia Kusuma',
        role: 'Fresh Graduate Desain · Freelancer',
        initials: 'NK',
        quote: 'Sistem kuota lamaran harian membuat persaingan jauh lebih sehat. Proposal saya benar-benar dibaca klien, bukan tenggelam oleh spam.',
    },
    {
        name: 'Raka Mahendra',
        role: 'Koperasi Kopi Lereng Kawi · Klien UMKM',
        initials: 'RM',
        quote: 'Verifikasi dokumen oleh admin membuat kami percaya memilih mahasiswa dengan portofolio nyata untuk proyek kemasan dan katalog digital.',
    },
];

const FAQ_ITEMS = [
    {
        q: 'Bagaimana sistem Escrow JobMate melindungi Klien dan Freelancer?',
        a: 'Sebelum pengerjaan dimulai pada Mode Freelance, Klien menyetorkan dana sesuai nilai kontrak ke Rekening Bersama (Escrow). Dana ditahan sistem dan dicairkan ke dompet virtual Freelancer setelah seluruh milestone berstatus Done dan dikonfirmasi.',
    },
    {
        q: 'Mengapa ada batas kuota lamaran harian untuk Freelancer?',
        a: 'Kuota harian mencegah spam lamaran sehingga Klien dapat meninjau setiap proposal secara adil. Besaran kuota menyesuaikan tingkat pengalaman (Pemula, Menengah, Lanjutan) yang ditetapkan saat verifikasi.',
    },
    {
        q: 'Apa perbedaan Mode Freelance dan Mode Karier di JobMate?',
        a: 'Mode Freelance membentuk proyek kerja berbasis milestone, diskusi terpadu, dan proteksi Escrow. Mode Karier ditujukan untuk lowongan magang atau kerja tetap yang selesai di sistem setelah konfirmasi penerimaan.',
    },
    {
        q: 'Dokumen apa yang dibutuhkan agar akun Freelancer terverifikasi?',
        a: 'Cukup pilih jalur akademik (minimal satu dari KTM, SKL, atau ijazah) atau jalur profesional (minimal satu sertifikat bootcamp atau portofolio awal). Semua dokumen disimpan aman di penyimpanan privat.',
    },
];

export default function Welcome() {
    const { auth } = usePage<PageProps>().props;
    const isLoggedIn = Boolean(auth?.user);

    const [audience, setAudience] = useState<AudienceMode>('talenta');
    const [activeCategory, setActiveCategory] = useState<CategoryKey>('dev');
    const [openFaq, setOpenFaq] = useState<number | null>(0);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const selectedCategory = CATEGORIES.find((c) => c.key === activeCategory) ?? CATEGORIES[0];
    const currentSteps = HOW_IT_WORKS[audience];

    return (
        <div className="min-h-screen bg-white font-sans text-[#0F1115] antialiased selection:bg-[#EDE9FE] selection:text-[#5B21B6]">
            <Head title="JobMate - Platform Karier dan Proyek Freelance Terpercaya" />

            {/* Sticky Clean White Navbar (Closewise Visual + Upwork Clarity) */}
            <header className="sticky top-0 z-50 border-b border-[#E4E4E7]/80 bg-white/95 backdrop-blur-md">
                <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
                    <Link
                        href="/"
                        className="inline-flex min-h-[44px] items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9]"
                    >
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#7C3AED] text-xs font-extrabold text-white shadow-xs">
                            JM
                        </span>
                        <span className="text-lg font-extrabold tracking-tight text-[#0F1115]">JobMate</span>
                    </Link>

                    <nav aria-label="Navigasi utama" className="hidden items-center gap-7 text-sm font-medium text-[#52525B] md:flex">
                        <a href="#eksplorasi" className="transition-colors hover:text-[#0F1115]">
                            Kategori &amp; Talenta
                        </a>
                        <a href="#cara-kerja" className="transition-colors hover:text-[#0F1115]">
                            Cara Kerja
                        </a>
                        <a href="#mode-kerja" className="transition-colors hover:text-[#0F1115]">
                            Dual-Mode
                        </a>
                        <a href="#testimoni" className="transition-colors hover:text-[#0F1115]">
                            Testimoni
                        </a>
                        <a href="#faq" className="transition-colors hover:text-[#0F1115]">
                            FAQ
                        </a>
                    </nav>

                    <div className="hidden items-center gap-2.5 md:flex">
                        {isLoggedIn ? (
                            <Link
                                href="/dashboard"
                                className="inline-flex min-h-[40px] items-center rounded-full bg-[#0F1115] px-5 text-xs font-semibold text-white transition-colors hover:bg-[#27272A]"
                            >
                                Buka Dashboard
                            </Link>
                        ) : (
                            <>
                                <Link
                                    href="/login"
                                    className="inline-flex min-h-[40px] items-center rounded-full px-4 text-xs font-semibold text-[#52525B] transition-colors hover:text-[#0F1115]"
                                >
                                    Masuk
                                </Link>
                                <Link
                                    href="/register"
                                    className="inline-flex min-h-[40px] items-center rounded-full bg-[#0F1115] px-5 text-xs font-semibold text-white transition-colors hover:bg-[#27272A]"
                                >
                                    Daftar Gratis
                                </Link>
                            </>
                        )}
                    </div>

                    <button
                        type="button"
                        onClick={() => setMobileMenuOpen((prev) => !prev)}
                        aria-expanded={mobileMenuOpen}
                        aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
                        className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-xl text-[#0F1115] hover:bg-[#F6F6F9] md:hidden"
                    >
                        <span className="material-symbols-outlined text-2xl" aria-hidden="true">
                            {mobileMenuOpen ? 'close' : 'menu'}
                        </span>
                    </button>
                </div>

                {mobileMenuOpen && (
                    <div className="border-t border-[#E4E4E7] bg-white px-4 py-4 md:hidden">
                        <div className="flex flex-col gap-1">
                            {[
                                { href: '#eksplorasi', label: 'Kategori & Talenta' },
                                { href: '#cara-kerja', label: 'Cara Kerja' },
                                { href: '#mode-kerja', label: 'Dual-Mode' },
                                { href: '#testimoni', label: 'Testimoni' },
                                { href: '#faq', label: 'FAQ' },
                            ].map((item) => (
                                <a
                                    key={item.href}
                                    href={item.href}
                                    onClick={() => setMobileMenuOpen(false)}
                                    className="flex min-h-[44px] items-center rounded-xl px-3 text-sm font-medium text-[#0F1115] hover:bg-[#F6F6F9]"
                                >
                                    {item.label}
                                </a>
                            ))}
                            <div className="mt-2 flex flex-col gap-2 border-t border-[#E4E4E7] pt-3">
                                {isLoggedIn ? (
                                    <Link
                                        href="/dashboard"
                                        className="flex min-h-[44px] items-center justify-center rounded-full bg-[#0F1115] text-sm font-semibold text-white"
                                    >
                                        Buka Dashboard
                                    </Link>
                                ) : (
                                    <>
                                        <Link
                                            href="/login"
                                            className="flex min-h-[44px] items-center justify-center rounded-full border border-[#E4E4E7] text-sm font-semibold text-[#0F1115]"
                                        >
                                            Masuk
                                        </Link>
                                        <Link
                                            href="/register"
                                            className="flex min-h-[44px] items-center justify-center rounded-full bg-[#7C3AED] text-sm font-semibold text-white"
                                        >
                                            Daftar Gratis
                                        </Link>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </header>

            <main>
                {/* SECTION 1: HERO (Closewise Visual Hierarchy + Upwork Two-Sided Audience Toggle + Welcome Lottie) */}
                <section className="bg-gradient-to-b from-white via-[#FAF8FF] to-white pt-10 pb-16 sm:pt-14 sm:pb-20">
                    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
                            <div className="flex flex-col items-start text-left lg:col-span-7">
                                {/* Two-Sided Audience Toggle (Synced with How It Works) */}
                                <div
                                    role="tablist"
                                    aria-label="Pilih peran pengunjung"
                                    className="inline-flex items-center rounded-full border border-[#E4E4E7] bg-[#F6F6F9] p-1"
                                >
                                    <button
                                        type="button"
                                        role="tab"
                                        aria-selected={audience === 'talenta'}
                                        onClick={() => setAudience('talenta')}
                                        className={`min-h-[38px] cursor-pointer rounded-full px-4 text-xs font-semibold transition-all focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#6D28D9] sm:px-5 ${
                                            audience === 'talenta'
                                                ? 'bg-[#0F1115] text-white shadow-xs'
                                                : 'text-[#52525B] hover:text-[#0F1115]'
                                        }`}
                                    >
                                        Untuk Talenta (Cari Kerja)
                                    </button>
                                    <button
                                        type="button"
                                        role="tab"
                                        aria-selected={audience === 'klien'}
                                        onClick={() => setAudience('klien')}
                                        className={`min-h-[38px] cursor-pointer rounded-full px-4 text-xs font-semibold transition-all focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#6D28D9] sm:px-5 ${
                                            audience === 'klien'
                                                ? 'bg-[#0F1115] text-white shadow-xs'
                                                : 'text-[#52525B] hover:text-[#0F1115]'
                                        }`}
                                    >
                                        Untuk Klien UMKM (Rekrut)
                                    </button>
                                </div>

                                <h1 className="mt-6 text-4xl leading-[1.08] font-extrabold tracking-tight text-[#0F1115] sm:text-5xl">
                                    {audience === 'talenta' ? (
                                        <>
                                            Bangun karier dan proyek freelance{' '}
                                            <span className="text-[#7C3AED]">lebih aman.</span>
                                        </>
                                    ) : (
                                        <>
                                            Rekrut talenta mahasiswa terverifikasi{' '}
                                            <span className="text-[#7C3AED]">lebih cepat.</span>
                                        </>
                                    )}
                                </h1>

                                <p className="mt-5 max-w-xl text-base leading-relaxed text-[#52525B]">
                                    {audience === 'talenta'
                                        ? 'Temukan lowongan magang, kerja tetap, dan proyek UMKM dengan sistem kuota lamaran adil, papan Kanban milestone, serta proteksi dana Escrow.'
                                        : 'Pasang lowongan gratis, seleksi pelamar berdasarkan portofolio terverifikasi, pantau progres milestone Kanban, dan bayar aman lewat Rekening Bersama.'}
                                </p>

                                <div className="mt-7 flex flex-wrap items-center gap-3">
                                    <Link
                                        href={isLoggedIn ? '/dashboard' : '/register'}
                                        className="inline-flex min-h-[46px] items-center justify-center rounded-full bg-[#7C3AED] px-7 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#6D28D9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9]"
                                    >
                                        {isLoggedIn
                                            ? 'Buka Dashboard'
                                            : audience === 'talenta'
                                              ? 'Daftar Sebagai Talenta'
                                              : 'Pasang Lowongan Gratis'}
                                    </Link>
                                    <Link
                                        href={isLoggedIn ? '/proyek' : '/login'}
                                        className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-full border border-[#E4E4E7] bg-white px-6 text-sm font-semibold text-[#0F1115] transition-colors hover:bg-[#F6F6F9]"
                                    >
                                        <span>{isLoggedIn ? 'Buka Workspace Proyek' : 'Masuk ke Akun'}</span>
                                        <span className="material-symbols-outlined text-base" aria-hidden="true">
                                            arrow_forward
                                        </span>
                                    </Link>
                                </div>
                            </div>

                            {/* Right Column: Lottie Welcome Animation */}
                            <div className="lg:col-span-5">
                                <div className="overflow-hidden rounded-3xl border border-[#E4E4E7] bg-gradient-to-br from-[#F3EEFF]/70 via-white to-[#F6F6F9] p-4 shadow-[0_20px_50px_-24px_rgba(124,58,237,0.22)]">
                                    <LottiePlayer
                                        src="/animations/welcome.json"
                                        label="Ilustrasi kolaborasi talenta dan klien di JobMate"
                                        className="aspect-[4/3] w-full"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Closewise Crisp Dashboard Preview (Adapts to Talenta vs Klien) */}
                        <div className="mt-10 rounded-3xl border border-[#E4E4E7] bg-[#F6F6F9] p-3 shadow-[0_24px_60px_-20px_rgba(15,17,21,0.12)] sm:p-5">
                            <div className="overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white">
                                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4E4E7] px-5 py-3.5">
                                    <div className="flex items-center gap-2.5">
                                        <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#7C3AED] text-[10px] font-bold text-white">
                                            JM
                                        </span>
                                        <span className="text-sm font-bold text-[#0F1115]">
                                            {audience === 'talenta'
                                                ? 'Ruang Kerja Talenta · Proyek #PRJ-0001'
                                                : 'Panel Perekrutan Klien · Toko Roti Lestari'}
                                        </span>
                                        <span className="rounded-full bg-[#F3EEFF] px-2.5 py-0.5 text-[11px] font-semibold text-[#6D28D9]">
                                            {audience === 'talenta' ? 'Escrow Aktif' : '3 Kandidat Ditinjau'}
                                        </span>
                                    </div>
                                    <span className="font-mono text-xs text-[#52525B]">
                                        {audience === 'talenta' ? 'app.jobmate.id/proyek/1' : 'app.jobmate.id/lowongan'}
                                    </span>
                                </div>

                                <div className="p-5 sm:p-6">
                                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                                        <div className="rounded-2xl bg-[#0F1115] p-4 text-white">
                                            <span className="text-xs font-medium text-[#A1A1AA]">
                                                {audience === 'talenta' ? 'Nilai Kontrak Escrow' : 'Total Anggaran Aktif'}
                                            </span>
                                            <p className="mt-1.5 text-2xl font-extrabold tracking-tight">
                                                {audience === 'talenta' ? 'Rp 1.500.000' : 'Rp 4.500.000'}
                                            </p>
                                            <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-[#C4B5FD]">
                                                <span className="material-symbols-outlined text-sm" aria-hidden="true">
                                                    verified_user
                                                </span>
                                                Dana ditahan Rekening Bersama
                                            </span>
                                        </div>

                                        <div className="rounded-2xl border border-[#E4E4E7] bg-white p-4">
                                            <span className="text-xs font-medium text-[#52525B]">
                                                {audience === 'talenta' ? 'Progres Milestone' : 'Pelamar Terverifikasi'}
                                            </span>
                                            <p className="mt-1.5 text-2xl font-extrabold tracking-tight text-[#0F1115]">
                                                {audience === 'talenta' ? '2 / 3 Done' : '14 Pelamar'}
                                            </p>
                                            <span className="mt-2 inline-block text-[11px] font-semibold text-[#166534]">
                                                {audience === 'talenta' ? '67% selesai tepat waktu' : '8 lolos verifikasi admin'}
                                            </span>
                                        </div>

                                        <div className="rounded-2xl border border-[#E4E4E7] bg-white p-4">
                                            <span className="text-xs font-medium text-[#52525B]">
                                                {audience === 'talenta' ? 'Kuota Lamaran Harian' : 'Proyek Berjalan'}
                                            </span>
                                            <p className="mt-1.5 text-2xl font-extrabold tracking-tight text-[#0F1115]">
                                                {audience === 'talenta' ? '3 / 5 Tersisa' : '2 Kontrak'}
                                            </p>
                                            <span className="mt-2 inline-block text-[11px] text-[#52525B]">
                                                {audience === 'talenta' ? 'Tier Menengah · reset 00:00 WIB' : 'Terpantau lewat papan Kanban'}
                                            </span>
                                        </div>

                                        <div className="rounded-2xl border border-[#E4E4E7] bg-white p-4">
                                            <span className="text-xs font-medium text-[#52525B]">
                                                {audience === 'talenta' ? 'Rating Reputasi' : 'Biaya Layanan'}
                                            </span>
                                            <p className="mt-1.5 text-2xl font-extrabold tracking-tight text-[#0F1115]">
                                                {audience === 'talenta' ? '4.9 / 5.0' : '5% Transparan'}
                                            </p>
                                            <span className="mt-2 inline-block text-[11px] font-semibold text-[#6D28D9]">
                                                {audience === 'talenta' ? 'Dari 14 proyek selesai' : 'Tanpa biaya langganan bulanan'}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Partner Strip + Headline Metrics */}
                        <div className="mt-12 flex flex-col items-center gap-8">
                            <div className="text-center">
                                <p className="font-mono text-[11px] font-semibold tracking-widest text-[#52525B] uppercase">
                                    DIPERCAYA KOMUNITAS TALENTA KAMPUS &amp; MITRA UMKM INDONESIA
                                </p>
                                <div className="mt-5 flex flex-wrap items-center justify-center gap-x-10 gap-y-3">
                                    {PARTNER_NAMES.map((partner) => (
                                        <span key={partner} className="text-sm font-bold tracking-tight text-[#71717A]">
                                            {partner}
                                        </span>
                                    ))}
                                </div>
                            </div>

                            <div className="grid w-full grid-cols-1 gap-6 border-t border-[#E4E4E7] pt-8 text-center sm:grid-cols-3">
                                <div>
                                    <p className="text-3xl font-extrabold tracking-tight text-[#0F1115]">Rp 1,2M+</p>
                                    <p className="mt-1 text-xs text-[#52525B]">Nilai simulasi kontrak Escrow berbasis milestone</p>
                                </div>
                                <div>
                                    <p className="text-3xl font-extrabold tracking-tight text-[#0F1115]">2.400+</p>
                                    <p className="mt-1 text-xs text-[#52525B]">Mahasiswa, fresh graduate, dan mitra UMKM terdaftar</p>
                                </div>
                                <div>
                                    <p className="text-3xl font-extrabold tracking-tight text-[#7C3AED]">96%</p>
                                    <p className="mt-1 text-xs text-[#52525B]">Tingkat penyelesaian milestone tepat sesuai tenggat</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* SECTION 2: EKSPLORASI KATEGORI & TALENTA TERVERIFIKASI (Upwork Combined Section — Reduced Cognitive Load) */}
                <section id="eksplorasi" className="border-t border-[#E4E4E7] bg-white py-20">
                    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
                            <div>
                                <span className="font-mono text-[11px] font-semibold tracking-widest text-[#6D28D9] uppercase">
                                    KATEGORI KEAHLIAN &amp; TALENTA
                                </span>
                                <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#0F1115] sm:text-4xl">
                                    Temukan talenta untuk <span className="text-[#7C3AED]">setiap jenis pekerjaan.</span>
                                </h2>
                            </div>
                            <Link
                                href="/lowongan"
                                className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-[#6D28D9] hover:underline"
                            >
                                <span>Jelajahi semua lowongan</span>
                                <span className="material-symbols-outlined text-base" aria-hidden="true">
                                    arrow_forward
                                </span>
                            </Link>
                        </div>

                        {/* Category Tabs (Upwork Style, Closewise Violet Active Border) */}
                        <div
                            role="tablist"
                            aria-label="Kategori keahlian JobMate"
                            className="mt-8 flex items-center gap-2 overflow-x-auto border-b border-[#E4E4E7] pb-3"
                        >
                            {CATEGORIES.map((category) => {
                                const active = activeCategory === category.key;
                                return (
                                    <button
                                        key={category.key}
                                        type="button"
                                        role="tab"
                                        aria-selected={active}
                                        onClick={() => setActiveCategory(category.key)}
                                        className={`inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-2 rounded-full px-4 text-xs font-semibold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9] ${
                                            active
                                                ? 'bg-[#0F1115] text-white'
                                                : 'bg-[#F6F6F9] text-[#52525B] hover:bg-[#EDE9FE] hover:text-[#5B21B6]'
                                        }`}
                                    >
                                        <span className="material-symbols-outlined text-base" aria-hidden="true">
                                            {category.icon}
                                        </span>
                                        <span>{category.label}</span>
                                    </button>
                                );
                            })}
                        </div>

                        {/* Specialty Quick Cards */}
                        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                            {selectedCategory.specialties.map((spec) => (
                                <Link
                                    key={spec.title}
                                    href="/lowongan"
                                    className="group flex flex-col justify-between rounded-2xl border border-[#E4E4E7] bg-[#FAFAFC] p-4 transition-all hover:border-[#7C3AED] hover:bg-white"
                                >
                                    <span className="text-sm font-bold text-[#0F1115] group-hover:text-[#6D28D9]">{spec.title}</span>
                                    <span className="mt-2 text-xs font-medium text-[#52525B]">{spec.count}</span>
                                </Link>
                            ))}
                        </div>

                        {/* Verified Talent Cards Grid (Upwork Talent Card Pattern in Closewise Visual) */}
                        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
                            {selectedCategory.talents.map((talent) => (
                                <article
                                    key={talent.name}
                                    className="flex flex-col justify-between rounded-2xl border border-[#E4E4E7] bg-white p-5 transition-colors hover:border-[#7C3AED]/60"
                                >
                                    <div>
                                        <div className="flex items-start gap-3">
                                            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#0F1115] text-xs font-bold text-white">
                                                {talent.initials}
                                            </span>
                                            <div className="min-w-0 flex-1">
                                                <div className="flex items-center gap-1.5">
                                                    <h3 className="truncate text-sm font-bold text-[#0F1115]">{talent.name}</h3>
                                                    <span
                                                        className="material-symbols-outlined text-sm text-[#7C3AED]"
                                                        aria-hidden="true"
                                                        title="Terverifikasi Admin"
                                                    >
                                                        verified
                                                    </span>
                                                </div>
                                                <p className="text-xs text-[#52525B]">
                                                    {talent.location} · {talent.tier}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="mt-3 flex flex-wrap items-center gap-3 text-xs font-semibold text-[#0F1115]">
                                            <span className="inline-flex items-center gap-1">
                                                <span className="material-symbols-outlined text-sm text-[#D97706]" aria-hidden="true">
                                                    star
                                                </span>
                                                {talent.rating}
                                            </span>
                                            <span className="text-[#52525B]">{talent.projects} proyek selesai</span>
                                        </div>

                                        <p className="mt-3 text-xs leading-relaxed text-[#52525B]">{talent.bio}</p>

                                        <div className="mt-4 flex flex-wrap gap-1.5">
                                            {talent.skills.map((skill) => (
                                                <span
                                                    key={skill}
                                                    className="rounded-full bg-[#F6F6F9] px-2.5 py-1 text-[11px] font-semibold text-[#52525B]"
                                                >
                                                    {skill}
                                                </span>
                                            ))}
                                        </div>
                                    </div>

                                    <Link
                                        href={isLoggedIn ? '/lowongan' : '/register'}
                                        className="mt-5 inline-flex min-h-[42px] w-full items-center justify-center rounded-full border border-[#D4D4D8] bg-white px-4 text-xs font-semibold text-[#0F1115] transition-colors hover:border-[#7C3AED] hover:bg-[#F3EEFF] hover:text-[#6D28D9]"
                                    >
                                        Lihat Profil
                                    </Link>
                                </article>
                            ))}
                        </div>
                    </div>
                </section>

                {/* SECTION 3: CARA KERJA DUAL-SISI (Synced with Hero Audience Toggle) */}
                <section id="cara-kerja" className="border-t border-[#E4E4E7] bg-[#F6F6F9] py-20">
                    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                            <div>
                                <span className="font-mono text-[11px] font-semibold tracking-widest text-[#6D28D9] uppercase">CARA KERJA</span>
                                <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#0F1115] sm:text-4xl">
                                    Alur kerja jelas dari awal hingga <span className="text-[#7C3AED]">selesai.</span>
                                </h2>
                            </div>

                            <div className="inline-flex self-start rounded-full border border-[#E4E4E7] bg-white p-1 md:self-auto">
                                <button
                                    type="button"
                                    onClick={() => setAudience('talenta')}
                                    className={`min-h-[38px] cursor-pointer rounded-full px-4 text-xs font-semibold transition-colors ${
                                        audience === 'talenta' ? 'bg-[#7C3AED] text-white' : 'text-[#52525B] hover:text-[#0F1115]'
                                    }`}
                                >
                                    Untuk Talenta
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setAudience('klien')}
                                    className={`min-h-[38px] cursor-pointer rounded-full px-4 text-xs font-semibold transition-colors ${
                                        audience === 'klien' ? 'bg-[#7C3AED] text-white' : 'text-[#52525B] hover:text-[#0F1115]'
                                    }`}
                                >
                                    Untuk Klien UMKM
                                </button>
                            </div>
                        </div>

                        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
                            {currentSteps.map((item) => (
                                <div key={item.step} className="flex flex-col justify-between rounded-3xl border border-[#E4E4E7] bg-white p-6">
                                    <div>
                                        <div className="flex items-center justify-between">
                                            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F3EEFF] font-mono text-xs font-extrabold text-[#6D28D9]">
                                                {item.step}
                                            </span>
                                            <span className="rounded-full bg-[#F6F6F9] px-3 py-1 text-[11px] font-semibold text-[#52525B]">
                                                {item.tag}
                                            </span>
                                        </div>
                                        <h3 className="mt-5 text-lg font-bold text-[#0F1115]">{item.title}</h3>
                                        <p className="mt-2 text-sm leading-relaxed text-[#52525B]">{item.desc}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* SECTION 4: DUAL-MODE COMPARISON (Upwork 2-Card Comparison Structure -> Mode Freelance vs Mode Karier) */}
                <section id="mode-kerja" className="border-t border-[#E4E4E7] bg-white py-20">
                    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                        <div className="mx-auto max-w-2xl text-center">
                            <span className="font-mono text-[11px] font-semibold tracking-widest text-[#6D28D9] uppercase">PLATFORM HYBRID</span>
                            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#0F1115] sm:text-4xl">
                                Pilih cara Anda <span className="text-[#7C3AED]">bekerja atau merekrut.</span>
                            </h2>
                            <p className="mt-3 text-sm text-[#52525B] sm:text-base">
                                Satu akun JobMate mendukung proyek lepas berbasis Escrow sekaligus lowongan magang dan kerja tetap.
                            </p>
                        </div>

                        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
                            {/* Card 1: Mode Karier */}
                            <div className="flex flex-col justify-between rounded-3xl border border-[#E4E4E7] bg-white p-7 sm:p-8">
                                <div>
                                    <span className="inline-flex rounded-full bg-[#F6F6F9] px-3 py-1 font-mono text-[11px] font-semibold text-[#52525B] uppercase">
                                        MODE KARIER
                                    </span>
                                    <h3 className="mt-4 text-2xl font-extrabold text-[#0F1115]">Magang &amp; Kerja Tetap</h3>
                                    <p className="mt-2 text-sm leading-relaxed text-[#52525B]">
                                        Cocok untuk mahasiswa tingkat akhir, program MBKM, dan fresh graduate yang mencari posisi jangka panjang.
                                    </p>

                                    <ul className="mt-6 space-y-3 border-t border-[#E4E4E7] pt-6 text-sm text-[#0F1115]">
                                        <li className="flex items-start gap-2.5">
                                            <span className="material-symbols-outlined mt-0.5 text-base text-[#6D28D9]" aria-hidden="true">
                                                check_circle
                                            </span>
                                            <span>Profil pendidikan, pengalaman kerja otomatis, dan portofolio publik</span>
                                        </li>
                                        <li className="flex items-start gap-2.5">
                                            <span className="material-symbols-outlined mt-0.5 text-base text-[#6D28D9]" aria-hidden="true">
                                                check_circle
                                            </span>
                                            <span>Pelacak status lamaran real-time (Dikirim, Under Review, Accepted)</span>
                                        </li>
                                        <li className="flex items-start gap-2.5">
                                            <span className="material-symbols-outlined mt-0.5 text-base text-[#6D28D9]" aria-hidden="true">
                                                check_circle
                                            </span>
                                            <span>Simpan lowongan favorit (bookmark) lengkap dengan catatan strategi</span>
                                        </li>
                                        <li className="flex items-start gap-2.5">
                                            <span className="material-symbols-outlined mt-0.5 text-base text-[#6D28D9]" aria-hidden="true">
                                                check_circle
                                            </span>
                                            <span>Gratis tanpa biaya komisi untuk proses rekrutmen karier</span>
                                        </li>
                                    </ul>
                                </div>

                                <Link
                                    href={isLoggedIn ? '/lowongan' : '/register'}
                                    className="mt-8 inline-flex min-h-[46px] w-full items-center justify-center rounded-full border border-[#0F1115] bg-white px-6 text-sm font-semibold text-[#0F1115] transition-colors hover:bg-[#0F1115] hover:text-white"
                                >
                                    Mulai di Mode Karier
                                </Link>
                            </div>

                            {/* Card 2: Mode Freelance (Highlighted Violet Border) */}
                            <div className="relative flex flex-col justify-between rounded-3xl border-2 border-[#7C3AED] bg-gradient-to-b from-[#FAF8FF] to-white p-7 shadow-sm sm:p-8">
                                <div>
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="inline-flex rounded-full bg-[#F3EEFF] px-3 py-1 font-mono text-[11px] font-semibold text-[#6D28D9] uppercase">
                                            MODE FREELANCE · ESCROW
                                        </span>
                                        <span className="rounded-full bg-[#7C3AED] px-3 py-0.5 text-[11px] font-bold text-white">
                                            Terproteksi
                                        </span>
                                    </div>
                                    <h3 className="mt-4 text-2xl font-extrabold text-[#0F1115]">Proyek Kontrak &amp; Milestone</h3>
                                    <p className="mt-2 text-sm leading-relaxed text-[#52525B]">
                                        Untuk pengerjaan proyek lepas berbasis target deliverables, papan Kanban, dan jaminan pembayaran Escrow.
                                    </p>

                                    <ul className="mt-6 space-y-3 border-t border-[#DDD6FE] pt-6 text-sm text-[#0F1115]">
                                        <li className="flex items-start gap-2.5">
                                            <span className="material-symbols-outlined mt-0.5 text-base text-[#6D28D9]" aria-hidden="true">
                                                check_circle
                                            </span>
                                            <span>Workspace proyek dengan papan Kanban 3 kolom (drag-and-drop)</span>
                                        </li>
                                        <li className="flex items-start gap-2.5">
                                            <span className="material-symbols-outlined mt-0.5 text-base text-[#6D28D9]" aria-hidden="true">
                                                check_circle
                                            </span>
                                            <span>Diskusi proyek berulir langsung di dalam ruang kerja kontrak</span>
                                        </li>
                                        <li className="flex items-start gap-2.5">
                                            <span className="material-symbols-outlined mt-0.5 text-base text-[#6D28D9]" aria-hidden="true">
                                                check_circle
                                            </span>
                                            <span>Proteksi Rekening Bersama (Escrow) dan dompet virtual teraudit</span>
                                        </li>
                                        <li className="flex items-start gap-2.5">
                                            <span className="material-symbols-outlined mt-0.5 text-base text-[#6D28D9]" aria-hidden="true">
                                                check_circle
                                            </span>
                                            <span>Ulasan &amp; rating pasca-proyek yang membangun reputasi profil</span>
                                        </li>
                                    </ul>
                                </div>

                                <Link
                                    href={isLoggedIn ? '/proyek' : '/register'}
                                    className="mt-8 inline-flex min-h-[46px] w-full items-center justify-center rounded-full bg-[#7C3AED] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#6D28D9]"
                                >
                                    Mulai di Mode Freelance
                                </Link>
                            </div>
                        </div>
                    </div>
                </section>

                {/* SECTION 5: TESTIMONIALS */}
                <section id="testimoni" className="border-t border-[#E4E4E7] bg-[#F6F6F9] py-20">
                    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
                            <div className="lg:col-span-4">
                                <span className="font-mono text-[11px] font-semibold tracking-widest text-[#6D28D9] uppercase">CERITA PENGGUNA</span>
                                <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#0F1115]">
                                    Hasil nyata bersama <span className="text-[#7C3AED]">JobMate.</span>
                                </h2>
                                <p className="mt-3 text-sm leading-relaxed text-[#52525B]">
                                    Pengalaman mahasiswa dan pemilik UMKM yang berkolaborasi dalam satu ruang kerja terverifikasi.
                                </p>
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-8">
                                {TESTIMONIALS.map((item) => (
                                    <article key={item.name} className="flex flex-col justify-between rounded-2xl border border-[#E4E4E7] bg-white p-5">
                                        <p className="text-sm leading-relaxed text-[#0F1115]">&ldquo;{item.quote}&rdquo;</p>
                                        <div className="mt-5 flex items-center gap-3 border-t border-[#E4E4E7] pt-4">
                                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0F1115] text-xs font-bold text-white">
                                                {item.initials}
                                            </span>
                                            <div className="min-w-0">
                                                <p className="truncate text-xs font-bold text-[#0F1115]">{item.name}</p>
                                                <p className="truncate text-[11px] text-[#52525B]">{item.role}</p>
                                            </div>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>

                {/* SECTION 6: FAQ + BOTTOM CTA BANNER */}
                <section id="faq" className="border-t border-[#E4E4E7] bg-white py-20">
                    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
                            <div className="lg:col-span-4">
                                <span className="font-mono text-[11px] font-semibold tracking-widest text-[#6D28D9] uppercase">FAQ</span>
                                <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#0F1115]">
                                    Pertanyaan yang <span className="text-[#7C3AED]">sering diajukan.</span>
                                </h2>
                                <p className="mt-3 text-sm text-[#52525B]">
                                    Jawaban singkat seputar verifikasi akun, kuota lamaran, dan sistem Escrow JobMate.
                                </p>
                            </div>

                            <div className="flex flex-col gap-3 lg:col-span-8">
                                {FAQ_ITEMS.map((item, idx) => {
                                    const isOpen = openFaq === idx;
                                    return (
                                        <div key={item.q} className="overflow-hidden rounded-2xl border border-[#E4E4E7] bg-[#FAFAFC]">
                                            <button
                                                type="button"
                                                aria-expanded={isOpen}
                                                onClick={() => setOpenFaq(isOpen ? null : idx)}
                                                className="flex min-h-[56px] w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left text-sm font-bold text-[#0F1115] hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#6D28D9]"
                                            >
                                                <span>{item.q}</span>
                                                <span className="material-symbols-outlined shrink-0 text-lg text-[#52525B]" aria-hidden="true">
                                                    {isOpen ? 'remove' : 'add'}
                                                </span>
                                            </button>
                                            {isOpen && (
                                                <div className="border-t border-[#E4E4E7] bg-white px-5 py-4 text-sm leading-relaxed text-[#52525B]">
                                                    {item.a}
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Bottom Violet CTA Banner */}
                        <div className="mt-20 rounded-3xl bg-gradient-to-br from-[#7C3AED] via-[#6D28D9] to-[#4C1D95] px-6 py-14 text-center text-white shadow-[0_24px_60px_-20px_rgba(109,40,217,0.45)] sm:px-12">
                            <span className="inline-flex rounded-full bg-white/15 px-3.5 py-1 font-mono text-[11px] font-semibold tracking-wider text-white uppercase">
                                GRATIS UNTUK MAHASISWA &amp; UMKM
                            </span>
                            <h2 className="mx-auto mt-4 max-w-2xl text-3xl font-extrabold tracking-tight sm:text-4xl">
                                Mulai proyek atau karier pertamamu bersama JobMate
                            </h2>
                            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#EDE9FE] sm:text-base">
                                Buat akun dalam hitungan menit, verifikasi profil Anda, dan nikmati kolaborasi kerja yang transparan dari awal hingga
                                selesai.
                            </p>
                            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                                <Link
                                    href={isLoggedIn ? '/dashboard' : '/register'}
                                    className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-[#0F1115] px-7 text-sm font-semibold text-white transition-colors hover:bg-[#27272A]"
                                >
                                    <span>{isLoggedIn ? 'Buka Dashboard' : 'Daftar Gratis Sekarang'}</span>
                                    <span className="material-symbols-outlined text-base" aria-hidden="true">
                                        arrow_forward
                                    </span>
                                </Link>
                                {!isLoggedIn && (
                                    <Link
                                        href="/login"
                                        className="inline-flex min-h-[46px] items-center justify-center rounded-full border border-white/30 bg-white/10 px-6 text-sm font-semibold text-white transition-colors hover:bg-white/20"
                                    >
                                        Masuk ke Akun
                                    </Link>
                                )}
                            </div>
                        </div>
                    </div>
                </section>
            </main>

            {/* Audience-Grouped Footer (Upwork IA + Closewise Crisp White) */}
            <footer className="border-t border-[#E4E4E7] bg-white">
                <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 py-12 sm:px-6 md:grid-cols-12 lg:px-8">
                    <div className="md:col-span-4">
                        <div className="flex items-center gap-2.5">
                            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#7C3AED] text-[11px] font-extrabold text-white">
                                JM
                            </span>
                            <span className="text-base font-extrabold text-[#0F1115]">JobMate</span>
                        </div>
                        <p className="mt-3 text-xs leading-relaxed text-[#52525B]">
                            Platform hybrid karier dan proyek freelance terverifikasi untuk mahasiswa, fresh graduate, dan UMKM Indonesia.
                        </p>
                        <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#DCFCE7] bg-[#F0FDF4] px-3 py-1 text-[11px] font-semibold text-[#166534]">
                            <span className="h-2 w-2 rounded-full bg-[#16A34A]" aria-hidden="true" />
                            Sistem Aktif dan Terpantau
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-8 text-xs sm:grid-cols-4 md:col-span-8">
                        <div className="flex flex-col gap-2.5">
                            <span className="font-mono text-[11px] font-semibold tracking-wider text-[#52525B] uppercase">Untuk Talenta</span>
                            <Link href="/lowongan" className="font-medium text-[#0F1115] hover:text-[#6D28D9]">
                                Cari Lowongan
                            </Link>
                            <Link href="/lamaran" className="font-medium text-[#0F1115] hover:text-[#6D28D9]">
                                Pelacak Lamaran
                            </Link>
                            <Link href="/verifikasi" className="font-medium text-[#0F1115] hover:text-[#6D28D9]">
                                Verifikasi Akun
                            </Link>
                        </div>

                        <div className="flex flex-col gap-2.5">
                            <span className="font-mono text-[11px] font-semibold tracking-wider text-[#52525B] uppercase">Untuk Klien</span>
                            <Link href="/lowongan/buat" className="font-medium text-[#0F1115] hover:text-[#6D28D9]">
                                Pasang Lowongan
                            </Link>
                            <Link href="/proyek" className="font-medium text-[#0F1115] hover:text-[#6D28D9]">
                                Workspace Proyek
                            </Link>
                            <Link href="/ulasan" className="font-medium text-[#0F1115] hover:text-[#6D28D9]">
                                Ulasan &amp; Rating
                            </Link>
                        </div>

                        <div className="flex flex-col gap-2.5">
                            <span className="font-mono text-[11px] font-semibold tracking-wider text-[#52525B] uppercase">Panduan</span>
                            <a href="#eksplorasi" className="font-medium text-[#0F1115] hover:text-[#6D28D9]">
                                Kategori Keahlian
                            </a>
                            <a href="#cara-kerja" className="font-medium text-[#0F1115] hover:text-[#6D28D9]">
                                Cara Kerja
                            </a>
                            <a href="#faq" className="font-medium text-[#0F1115] hover:text-[#6D28D9]">
                                FAQ Escrow
                            </a>
                        </div>

                        <div className="flex flex-col gap-2.5">
                            <span className="font-mono text-[11px] font-semibold tracking-wider text-[#52525B] uppercase">Akses Akun</span>
                            <Link href="/login" className="font-medium text-[#0F1115] hover:text-[#6D28D9]">
                                Masuk
                            </Link>
                            <Link href="/register" className="font-medium text-[#0F1115] hover:text-[#6D28D9]">
                                Daftar Gratis
                            </Link>
                            <Link href="/dashboard" className="font-medium text-[#0F1115] hover:text-[#6D28D9]">
                                Dashboard
                            </Link>
                        </div>
                    </div>
                </div>
                <div className="border-t border-[#E4E4E7]">
                    <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-[#52525B] sm:flex-row sm:px-6 lg:px-8">
                        <span>© 2026 JobMate Indonesia. Seluruh hak cipta dilindungi.</span>
                        <span>Mode Karier · Mode Freelance Escrow</span>
                    </div>
                </div>
            </footer>
        </div>
    );
}
