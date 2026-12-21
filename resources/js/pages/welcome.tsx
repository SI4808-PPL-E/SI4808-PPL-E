import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowRight, BriefcaseBusiness, Check, ClipboardList, Handshake } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import '../../css/welcome.css';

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

const LANDING_NAV = [
    { href: '#eksplorasi', label: 'Eksplorasi' },
    { href: '#cara-kerja', label: 'Cara Kerja' },
    { href: '#mode-kerja', label: 'Mode Kerja' },
    { href: '#faq', label: 'FAQ' },
];

const HERO_PREVIEW = {
    talenta: {
        label: 'Ruang proyek',
        title: 'Desain katalog produk',
        status: 'Proyek berjalan',
        steps: ['Sepakati ruang lingkup', 'Kirim draf katalog', 'Serahkan hasil akhir'],
        note: 'Dana virtual dilepas setelah hasil dikonfirmasi.',
    },
    klien: {
        label: 'Ruang rekrutmen',
        title: 'Desainer katalog produk',
        status: 'Seleksi berjalan',
        steps: ['Terbitkan lowongan', 'Tinjau lamaran masuk', 'Pilih kandidat'],
        note: 'Tinjau profil dan penawaran sebelum memilih kandidat.',
    },
};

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

const HOW_IT_WORKS: Record<AudienceMode, Array<{ step: string; title: string; desc: string; tag: string }>> = {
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
        a: 'JobMate mensimulasikan Escrow. Klien mengisi tagihan virtual sebelum proyek dimulai. Dana virtual ditahan dan masuk ke dompet Freelancer setelah milestone selesai dan Klien mengonfirmasi hasil. Tidak ada transfer uang sungguhan.',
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

function LandingBrandMark({ compact = false }: { compact?: boolean }) {
    return (
        <span className={`landing-brand-mark ${compact ? 'size-6 rounded-md' : 'size-9 rounded-xl'}`} aria-hidden="true">
            <Handshake size={compact ? 15 : 22} strokeWidth={1.9} />
        </span>
    );
}

function LandingAudience({ audience, onChange }: { audience: AudienceMode; onChange: (mode: AudienceMode) => void }) {
    return (
        <fieldset className="landing-audience">
            <legend className="sr-only">Pilih peran pengunjung</legend>
            {(['talenta', 'klien'] as const).map((mode) => (
                <label key={mode}>
                    <input
                        className="sr-only"
                        type="radio"
                        name="landing-audience"
                        value={mode}
                        checked={audience === mode}
                        onChange={() => onChange(mode)}
                    />
                    <span>{mode === 'talenta' ? 'Untuk Talenta' : 'Untuk Klien'}</span>
                </label>
            ))}
        </fieldset>
    );
}

export default function Welcome() {
    const { auth } = usePage<PageProps>().props;
    const isLoggedIn = Boolean(auth?.user);

    const [audience, setAudience] = useState<AudienceMode>('talenta');
    const [activeCategory, setActiveCategory] = useState<CategoryKey>('dev');
    const [openFaq, setOpenFaq] = useState<number | null>(0);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [previewInView, setPreviewInView] = useState(false);
    const mobileMenuButton = useRef<HTMLButtonElement>(null);
    const previewStage = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const stage = previewStage.current;
        if (!stage || !('IntersectionObserver' in window)) return;

        stage.dataset.observing = '';
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setPreviewInView(true);
                    observer.disconnect();
                }
            },
            { threshold: 0.2 },
        );
        observer.observe(stage);
        return () => {
            observer.disconnect();
            delete stage.dataset.observing;
        };
    }, []);

    const selectedCategory = CATEGORIES.find((c) => c.key === activeCategory) ?? CATEGORIES[0];
    const currentSteps = HOW_IT_WORKS[audience];
    const preview = HERO_PREVIEW[audience];

    return (
        <div className="jm-landing jm-public-icons min-h-screen bg-white font-sans text-(color:--landing-ink) antialiased selection:bg-(color:--landing-tint) selection:text-(color:--landing-accent-hover)">
            <Head title="JobMate - Platform Karier dan Proyek Freelance Terpercaya" />
            <svg className="pointer-events-none absolute size-0" aria-hidden="true" focusable="false">
                <defs>
                    <filter id="landing-glass-refraction" x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
                        <feTurbulence type="fractalNoise" baseFrequency="0.013 0.028" numOctaves={2} seed={9} result="glassTexture" />
                        <feDisplacementMap in="SourceGraphic" in2="glassTexture" scale={22} xChannelSelector="R" yChannelSelector="G" />
                    </filter>
                </defs>
            </svg>

            <a
                href="#konten-landing"
                className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-lg focus:bg-white focus:p-3"
            >
                Lewati ke konten utama
            </a>
            <header
                className="landing-header sticky top-0 z-50"
                onKeyDown={(event) => {
                    if (event.key === 'Escape' && mobileMenuOpen) {
                        setMobileMenuOpen(false);
                        mobileMenuButton.current?.focus();
                    }
                }}
            >
                <div className="landing-rail mx-auto max-w-6xl">
                    <div className="flex min-h-14 items-center justify-between gap-3 px-3 sm:px-5">
                        <Link
                            href="/"
                            className="inline-flex min-h-[44px] items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(color:--landing-accent)"
                        >
                            <LandingBrandMark />
                            <span className="text-lg font-extrabold tracking-tight text-(color:--landing-ink)">JobMate</span>
                        </Link>

                        <nav
                            aria-label="Navigasi utama"
                            className="hidden items-center gap-6 text-sm font-medium text-(color:--landing-muted) md:flex"
                        >
                            {LANDING_NAV.map(({ href, label }) => (
                                <a
                                    key={href}
                                    href={href}
                                    className="inline-flex min-h-11 items-center transition-colors hover:text-(color:--landing-ink)"
                                >
                                    {label}
                                </a>
                            ))}
                        </nav>

                        <div className="hidden items-center gap-2.5 md:flex">
                            {isLoggedIn ? (
                                <Link
                                    href="/dashboard"
                                    className="inline-flex min-h-[40px] items-center rounded-full bg-(color:--landing-ink) px-5 text-xs font-semibold text-white transition-colors hover:bg-(color:--landing-deep)"
                                >
                                    Buka Dashboard
                                </Link>
                            ) : (
                                <>
                                    <Link
                                        href="/login"
                                        className="inline-flex min-h-[40px] items-center rounded-full px-4 text-xs font-semibold text-(color:--landing-muted) transition-colors hover:text-(color:--landing-ink)"
                                    >
                                        Masuk
                                    </Link>
                                    <Link
                                        href="/register"
                                        className="inline-flex min-h-[40px] items-center rounded-full bg-(color:--landing-ink) px-5 text-xs font-semibold text-white transition-colors hover:bg-(color:--landing-deep)"
                                    >
                                        Daftar Gratis
                                    </Link>
                                </>
                            )}
                        </div>

                        <button
                            type="button"
                            ref={mobileMenuButton}
                            onClick={() => setMobileMenuOpen((prev) => !prev)}
                            aria-controls="landing-mobile-navigation"
                            aria-expanded={mobileMenuOpen}
                            aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
                            className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-xl text-(color:--landing-ink) hover:bg-(color:--landing-base) md:hidden"
                        >
                            <span className="material-symbols-outlined text-2xl" aria-hidden="true">
                                {mobileMenuOpen ? 'close' : 'menu'}
                            </span>
                        </button>
                    </div>

                    <nav
                        id="landing-mobile-navigation"
                        aria-label="Navigasi utama"
                        hidden={!mobileMenuOpen}
                        className="landing-mobile-nav border-t border-(color:--landing-line) px-3 py-3 md:hidden"
                    >
                        <div className="flex flex-col gap-1">
                            {LANDING_NAV.map((item) => (
                                <a
                                    key={item.href}
                                    href={item.href}
                                    onClick={() => setMobileMenuOpen(false)}
                                    className="flex min-h-[44px] items-center rounded-xl px-3 text-sm font-medium text-(color:--landing-ink) hover:bg-(color:--landing-base)"
                                >
                                    {item.label}
                                </a>
                            ))}
                            <div className="mt-2 flex flex-col gap-2 border-t border-(color:--landing-line) pt-3">
                                {isLoggedIn ? (
                                    <Link
                                        href="/dashboard"
                                        className="flex min-h-[44px] items-center justify-center rounded-full bg-(color:--landing-ink) text-sm font-semibold text-white"
                                    >
                                        Buka Dashboard
                                    </Link>
                                ) : (
                                    <>
                                        <Link
                                            href="/login"
                                            className="flex min-h-[44px] items-center justify-center rounded-full border border-(color:--landing-line) text-sm font-semibold text-(color:--landing-ink)"
                                        >
                                            Masuk
                                        </Link>
                                        <Link
                                            href="/register"
                                            className="flex min-h-[44px] items-center justify-center rounded-full bg-(color:--landing-accent) text-sm font-semibold text-white"
                                        >
                                            Daftar Gratis
                                        </Link>
                                    </>
                                )}
                            </div>
                        </div>
                    </nav>
                </div>
            </header>

            <main id="konten-landing" tabIndex={-1}>
                <section className="landing-hero pb-16 sm:pb-20">
                    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                        <div className="grid grid-cols-1 items-center gap-9 lg:grid-cols-12 lg:gap-14">
                            <div className="flex flex-col items-start text-left lg:col-span-7">
                                <LandingAudience audience={audience} onChange={setAudience} />

                                <h1 className="landing-title mt-6 font-extrabold text-(color:--landing-ink)">
                                    {audience === 'talenta' ? 'Mulai karier. Kerjakan proyek nyata.' : 'Temukan talenta untuk pekerjaan Anda.'}
                                </h1>

                                <p className="mt-5 max-w-xl text-base leading-relaxed text-(color:--landing-muted)">
                                    {audience === 'talenta'
                                        ? 'Cari magang, pekerjaan tetap, atau proyek freelance dari UMKM. Ajukan lamaran dan pantau progres proyek di JobMate.'
                                        : 'Terbitkan lowongan, tinjau lamaran dan portofolio, lalu pantau hasil kerja berdasarkan milestone.'}
                                </p>

                                <div className="mt-7 flex flex-wrap items-center gap-3">
                                    <Link
                                        href={isLoggedIn ? '/dashboard' : '/register'}
                                        className="inline-flex min-h-[46px] items-center justify-center rounded-full bg-(color:--landing-accent) px-7 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-(color:--landing-accent) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(color:--landing-accent)"
                                    >
                                        {isLoggedIn ? 'Buka Dashboard' : audience === 'talenta' ? 'Daftar sebagai Talenta' : 'Daftar sebagai Klien'}
                                    </Link>
                                    <Link
                                        href={isLoggedIn ? '/proyek' : '/login'}
                                        className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-full border border-(color:--landing-line) bg-white px-6 text-sm font-semibold text-(color:--landing-ink) transition-colors hover:bg-(color:--landing-base)"
                                    >
                                        <span>{isLoggedIn ? 'Buka Workspace Proyek' : 'Masuk ke Akun'}</span>
                                        <span className="material-symbols-outlined text-base" aria-hidden="true">
                                            arrow_forward
                                        </span>
                                    </Link>
                                </div>
                            </div>

                            <div ref={previewStage} data-in-view={previewInView} className="landing-preview-stage min-w-0 lg:col-span-5">
                                <figure key={audience} className="landing-preview">
                                    <figcaption className="flex items-center justify-between gap-3 text-xs font-semibold">
                                        <span className="landing-preview-orb" aria-hidden="true">
                                            {audience === 'talenta' ? <BriefcaseBusiness size={21} /> : <ClipboardList size={21} />}
                                        </span>
                                        <span className="landing-preview-name mr-auto">{preview.label}</span>
                                        <span className="landing-preview-label">Contoh alur</span>
                                    </figcaption>
                                    <div className="landing-preview-body">
                                        <p className="landing-preview-status">{preview.status}</p>
                                        <h2 className="mt-2 text-2xl leading-tight font-bold tracking-tight">{preview.title}</h2>
                                        <ol className="landing-preview-steps">
                                            {preview.steps.map((step, index) => (
                                                <li key={step} className={index === 1 ? 'landing-preview-current' : undefined}>
                                                    <span className="landing-preview-index" aria-hidden="true">
                                                        {index === 0 ? <Check size={14} /> : `0${index + 1}`}
                                                    </span>
                                                    <span>{step}</span>
                                                    {index === 1 && <span className="sr-only">, tahap saat ini</span>}
                                                </li>
                                            ))}
                                        </ol>
                                        <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-(color:--landing-muted)">
                                            <ArrowRight size={16} className="shrink-0" aria-hidden="true" />
                                            {preview.note}
                                        </p>
                                    </div>
                                </figure>
                            </div>
                        </div>

                        {/* Closewise Crisp Dashboard Preview (Adapts to Talenta vs Klien) */}
                        <div className="mt-10 rounded-3xl border border-(color:--landing-line) bg-(color:--landing-base) p-3 shadow-[0_24px_60px_-20px_rgba(15,17,21,0.12)] sm:p-5">
                            <div className="overflow-hidden rounded-2xl border border-(color:--landing-line) bg-white">
                                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-(color:--landing-line) px-5 py-3.5">
                                    <div className="flex items-center gap-2.5">
                                        <LandingBrandMark compact />
                                        <span className="text-sm font-bold text-(color:--landing-ink)">
                                            {audience === 'talenta'
                                                ? 'Ruang Kerja Talenta · Proyek #PRJ-0001'
                                                : 'Panel Perekrutan Klien · Toko Roti Lestari'}
                                        </span>
                                        <span className="rounded-full bg-(color:--landing-tint) px-2.5 py-0.5 text-[11px] font-semibold text-(color:--landing-accent)">
                                            {audience === 'talenta' ? 'Escrow Aktif' : '3 Kandidat Ditinjau'}
                                        </span>
                                    </div>
                                    <span className="font-mono text-xs text-(color:--landing-muted)">Data ilustrasi</span>
                                </div>

                                <div className="p-5 sm:p-6">
                                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                                        <div className="rounded-2xl bg-(color:--landing-ink) p-4 text-white">
                                            <span className="text-xs font-medium text-(color:--landing-tint)">
                                                {audience === 'talenta' ? 'Nilai Kontrak Escrow' : 'Total Anggaran Aktif'}
                                            </span>
                                            <p className="mt-1.5 text-2xl font-extrabold tracking-tight">
                                                {audience === 'talenta' ? 'Rp 1.500.000' : 'Rp 4.500.000'}
                                            </p>
                                            <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-(color:--landing-tint)">
                                                <span className="material-symbols-outlined text-sm" aria-hidden="true">
                                                    verified_user
                                                </span>
                                                Dana ditahan Rekening Bersama
                                            </span>
                                        </div>

                                        <div className="rounded-2xl border border-(color:--landing-line) bg-white p-4">
                                            <span className="text-xs font-medium text-(color:--landing-muted)">
                                                {audience === 'talenta' ? 'Progres Milestone' : 'Pelamar Terverifikasi'}
                                            </span>
                                            <p className="mt-1.5 text-2xl font-extrabold tracking-tight text-(color:--landing-ink)">
                                                {audience === 'talenta' ? '2 / 3 Done' : '14 Pelamar'}
                                            </p>
                                            <span className="mt-2 inline-block text-[11px] font-semibold text-[#166534]">
                                                {audience === 'talenta' ? '67% selesai tepat waktu' : '8 lolos verifikasi admin'}
                                            </span>
                                        </div>

                                        <div className="rounded-2xl border border-(color:--landing-line) bg-white p-4">
                                            <span className="text-xs font-medium text-(color:--landing-muted)">
                                                {audience === 'talenta' ? 'Kuota Lamaran Harian' : 'Proyek Berjalan'}
                                            </span>
                                            <p className="mt-1.5 text-2xl font-extrabold tracking-tight text-(color:--landing-ink)">
                                                {audience === 'talenta' ? '3 / 5 Tersisa' : '2 Kontrak'}
                                            </p>
                                            <span className="mt-2 inline-block text-[11px] text-(color:--landing-muted)">
                                                {audience === 'talenta' ? 'Tier Menengah · reset 00:00 WIB' : 'Terpantau lewat papan Kanban'}
                                            </span>
                                        </div>

                                        <div className="rounded-2xl border border-(color:--landing-line) bg-white p-4">
                                            <span className="text-xs font-medium text-(color:--landing-muted)">
                                                {audience === 'talenta' ? 'Rating Reputasi' : 'Biaya Layanan'}
                                            </span>
                                            <p className="mt-1.5 text-2xl font-extrabold tracking-tight text-(color:--landing-ink)">
                                                {audience === 'talenta' ? '4.9 / 5.0' : '5% Transparan'}
                                            </p>
                                            <span className="mt-2 inline-block text-[11px] font-semibold text-(color:--landing-accent)">
                                                {audience === 'talenta' ? 'Dari 14 proyek selesai' : 'Tanpa biaya langganan bulanan'}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* SECTION 2: EKSPLORASI KATEGORI & TALENTA TERVERIFIKASI (Upwork Combined Section — Reduced Cognitive Load) */}
                <section id="eksplorasi" className="border-t border-(color:--landing-line) bg-white py-14 sm:py-20">
                    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
                            <div>
                                <span className="font-mono text-[11px] font-semibold tracking-widest text-(color:--landing-accent) uppercase">
                                    KATEGORI KEAHLIAN &amp; TALENTA
                                </span>
                                <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-(color:--landing-ink) sm:text-4xl">
                                    Temukan talenta untuk <span className="text-(color:--landing-accent)">setiap jenis pekerjaan.</span>
                                </h2>
                                <p className="mt-3 text-sm text-(color:--landing-muted)">
                                    Jumlah dan profil di bagian ini adalah contoh, bukan data pengguna aktif.
                                </p>
                            </div>
                            <Link
                                href="/lowongan"
                                className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-(color:--landing-accent) hover:underline"
                            >
                                <span>Jelajahi semua lowongan</span>
                                <span className="material-symbols-outlined text-base" aria-hidden="true">
                                    arrow_forward
                                </span>
                            </Link>
                        </div>

                        {/* Category Tabs (Upwork Style, Active category) */}
                        <div
                            role="group"
                            aria-label="Kategori keahlian JobMate"
                            className="mt-8 flex items-center gap-2 overflow-x-auto border-b border-(color:--landing-line) pb-3"
                        >
                            {CATEGORIES.map((category) => {
                                const active = activeCategory === category.key;
                                return (
                                    <button
                                        key={category.key}
                                        type="button"
                                        aria-pressed={active}
                                        onClick={() => setActiveCategory(category.key)}
                                        className={`inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-2 rounded-full px-4 text-xs font-semibold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(color:--landing-accent) ${
                                            active
                                                ? 'bg-(color:--landing-ink) text-white'
                                                : 'bg-(color:--landing-base) text-(color:--landing-muted) hover:bg-(color:--landing-tint) hover:text-(color:--landing-accent-hover)'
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
                                    className="group flex flex-col justify-between rounded-2xl border border-(color:--landing-line) bg-(color:--landing-solid) p-4 transition-all hover:border-(color:--landing-accent) hover:bg-white"
                                >
                                    <span className="text-sm font-bold text-(color:--landing-ink) group-hover:text-(color:--landing-accent)">
                                        {spec.title}
                                    </span>
                                    <span className="mt-2 text-xs font-medium text-(color:--landing-muted)">{spec.count}</span>
                                </Link>
                            ))}
                        </div>

                        {/* Verified Talent Cards Grid (Upwork Talent Card Pattern in Closewise Visual) */}
                        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
                            {selectedCategory.talents.map((talent) => (
                                <article
                                    key={talent.name}
                                    className="flex flex-col justify-between rounded-2xl border border-(color:--landing-line) bg-white p-5 transition-colors hover:border-(color:--landing-accent)/60"
                                >
                                    <div>
                                        <div className="flex items-start gap-3">
                                            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-(color:--landing-ink) text-xs font-bold text-white">
                                                {talent.initials}
                                            </span>
                                            <div className="min-w-0 flex-1">
                                                <div className="flex items-center gap-1.5">
                                                    <h3 className="truncate text-sm font-bold text-(color:--landing-ink)">{talent.name}</h3>
                                                    <span
                                                        className="material-symbols-outlined text-sm text-(color:--landing-accent)"
                                                        aria-hidden="true"
                                                        title="Terverifikasi Admin"
                                                    >
                                                        verified
                                                    </span>
                                                </div>
                                                <p className="text-xs text-(color:--landing-muted)">
                                                    {talent.location} · {talent.tier}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="mt-3 flex flex-wrap items-center gap-3 text-xs font-semibold text-(color:--landing-ink)">
                                            <span className="inline-flex items-center gap-1">
                                                <span className="material-symbols-outlined text-sm text-[#D97706]" aria-hidden="true">
                                                    star
                                                </span>
                                                {talent.rating}
                                            </span>
                                            <span className="text-(color:--landing-muted)">{talent.projects} proyek selesai</span>
                                        </div>

                                        <p className="mt-3 text-xs leading-relaxed text-(color:--landing-muted)">{talent.bio}</p>

                                        <div className="mt-4 flex flex-wrap gap-1.5">
                                            {talent.skills.map((skill) => (
                                                <span
                                                    key={skill}
                                                    className="rounded-full bg-(color:--landing-base) px-2.5 py-1 text-[11px] font-semibold text-(color:--landing-muted)"
                                                >
                                                    {skill}
                                                </span>
                                            ))}
                                        </div>
                                    </div>

                                    <Link
                                        href={isLoggedIn ? '/lowongan' : '/register'}
                                        className="mt-5 inline-flex min-h-[42px] w-full items-center justify-center rounded-full border border-(color:--landing-control-line) bg-white px-4 text-xs font-semibold text-(color:--landing-ink) transition-colors hover:border-(color:--landing-accent) hover:bg-(color:--landing-tint) hover:text-(color:--landing-accent)"
                                    >
                                        Lihat Profil
                                    </Link>
                                </article>
                            ))}
                        </div>
                    </div>
                </section>

                {/* SECTION 3: CARA KERJA DUAL-SISI (Synced with Hero Audience Toggle) */}
                <section id="cara-kerja" className="border-t border-(color:--landing-line) bg-(color:--landing-base) py-14 sm:py-20">
                    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                            <div>
                                <span className="font-mono text-[11px] font-semibold tracking-widest text-(color:--landing-accent) uppercase">
                                    CARA KERJA
                                </span>
                                <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-(color:--landing-ink) sm:text-4xl">
                                    Alur kerja jelas dari awal hingga <span className="text-(color:--landing-accent)">selesai.</span>
                                </h2>
                            </div>

                            <div className="inline-flex self-start rounded-full border border-(color:--landing-line) bg-white p-1 md:self-auto">
                                <button
                                    type="button"
                                    onClick={() => setAudience('talenta')}
                                    className={`min-h-[38px] cursor-pointer rounded-full px-4 text-xs font-semibold transition-colors ${
                                        audience === 'talenta'
                                            ? 'bg-(color:--landing-accent) text-white'
                                            : 'text-(color:--landing-muted) hover:text-(color:--landing-ink)'
                                    }`}
                                >
                                    Untuk Talenta
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setAudience('klien')}
                                    className={`min-h-[38px] cursor-pointer rounded-full px-4 text-xs font-semibold transition-colors ${
                                        audience === 'klien'
                                            ? 'bg-(color:--landing-accent) text-white'
                                            : 'text-(color:--landing-muted) hover:text-(color:--landing-ink)'
                                    }`}
                                >
                                    Untuk Klien UMKM
                                </button>
                            </div>
                        </div>

                        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
                            {currentSteps.map((item) => (
                                <div
                                    key={item.step}
                                    className="flex flex-col justify-between rounded-3xl border border-(color:--landing-line) bg-white p-6"
                                >
                                    <div>
                                        <div className="flex items-center justify-between">
                                            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-(color:--landing-tint) font-mono text-xs font-extrabold text-(color:--landing-accent)">
                                                {item.step}
                                            </span>
                                            <span className="rounded-full bg-(color:--landing-base) px-3 py-1 text-[11px] font-semibold text-(color:--landing-muted)">
                                                {item.tag}
                                            </span>
                                        </div>
                                        <h3 className="mt-5 text-lg font-bold text-(color:--landing-ink)">{item.title}</h3>
                                        <p className="mt-2 text-sm leading-relaxed text-(color:--landing-muted)">{item.desc}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* SECTION 4: DUAL-MODE COMPARISON (Upwork 2-Card Comparison Structure -> Mode Freelance vs Mode Karier) */}
                <section id="mode-kerja" className="border-t border-(color:--landing-line) bg-white py-14 sm:py-20">
                    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                        <div className="mx-auto max-w-2xl text-center">
                            <span className="font-mono text-[11px] font-semibold tracking-widest text-(color:--landing-accent) uppercase">
                                PLATFORM HYBRID
                            </span>
                            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-(color:--landing-ink) sm:text-4xl">
                                Pilih cara Anda <span className="text-(color:--landing-accent)">bekerja atau merekrut.</span>
                            </h2>
                            <p className="mt-3 text-sm text-(color:--landing-muted) sm:text-base">
                                Satu akun JobMate mendukung proyek lepas berbasis Escrow sekaligus lowongan magang dan kerja tetap.
                            </p>
                        </div>

                        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
                            {/* Card 1: Mode Karier */}
                            <div className="flex flex-col justify-between rounded-3xl border border-(color:--landing-line) bg-white p-7 sm:p-8">
                                <div>
                                    <span className="inline-flex rounded-full bg-(color:--landing-base) px-3 py-1 font-mono text-[11px] font-semibold text-(color:--landing-muted) uppercase">
                                        MODE KARIER
                                    </span>
                                    <h3 className="mt-4 text-2xl font-extrabold text-(color:--landing-ink)">Magang &amp; Kerja Tetap</h3>
                                    <p className="mt-2 text-sm leading-relaxed text-(color:--landing-muted)">
                                        Cocok untuk mahasiswa tingkat akhir, program MBKM, dan fresh graduate yang mencari posisi jangka panjang.
                                    </p>

                                    <ul className="mt-6 space-y-3 border-t border-(color:--landing-line) pt-6 text-sm text-(color:--landing-ink)">
                                        <li className="flex items-start gap-2.5">
                                            <span
                                                className="material-symbols-outlined mt-0.5 text-base text-(color:--landing-accent)"
                                                aria-hidden="true"
                                            >
                                                check_circle
                                            </span>
                                            <span>Profil pendidikan, pengalaman kerja otomatis, dan portofolio publik</span>
                                        </li>
                                        <li className="flex items-start gap-2.5">
                                            <span
                                                className="material-symbols-outlined mt-0.5 text-base text-(color:--landing-accent)"
                                                aria-hidden="true"
                                            >
                                                check_circle
                                            </span>
                                            <span>Pelacak status lamaran real-time (Dikirim, Under Review, Accepted)</span>
                                        </li>
                                        <li className="flex items-start gap-2.5">
                                            <span
                                                className="material-symbols-outlined mt-0.5 text-base text-(color:--landing-accent)"
                                                aria-hidden="true"
                                            >
                                                check_circle
                                            </span>
                                            <span>Simpan lowongan favorit (bookmark) lengkap dengan catatan strategi</span>
                                        </li>
                                        <li className="flex items-start gap-2.5">
                                            <span
                                                className="material-symbols-outlined mt-0.5 text-base text-(color:--landing-accent)"
                                                aria-hidden="true"
                                            >
                                                check_circle
                                            </span>
                                            <span>Gratis tanpa biaya komisi untuk proses rekrutmen karier</span>
                                        </li>
                                    </ul>
                                </div>

                                <Link
                                    href={isLoggedIn ? '/lowongan' : '/register'}
                                    className="mt-8 inline-flex min-h-[46px] w-full items-center justify-center rounded-full border border-(color:--landing-ink) bg-white px-6 text-sm font-semibold text-(color:--landing-ink) transition-colors hover:bg-(color:--landing-ink) hover:text-white"
                                >
                                    Mulai di Mode Karier
                                </Link>
                            </div>

                            {/* Card 2: Mode Freelance */}
                            <div className="relative flex flex-col justify-between rounded-3xl border-2 border-(color:--landing-accent) bg-gradient-to-b from-(--landing-solid) to-white p-7 shadow-sm sm:p-8">
                                <div>
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="inline-flex rounded-full bg-(color:--landing-tint) px-3 py-1 font-mono text-[11px] font-semibold text-(color:--landing-accent) uppercase">
                                            MODE FREELANCE · ESCROW
                                        </span>
                                        <span className="rounded-full bg-(color:--landing-accent) px-3 py-0.5 text-[11px] font-bold text-white">
                                            Terproteksi
                                        </span>
                                    </div>
                                    <h3 className="mt-4 text-2xl font-extrabold text-(color:--landing-ink)">Proyek Kontrak &amp; Milestone</h3>
                                    <p className="mt-2 text-sm leading-relaxed text-(color:--landing-muted)">
                                        Untuk pengerjaan proyek lepas berbasis target deliverables, papan Kanban, dan jaminan pembayaran Escrow.
                                    </p>

                                    <ul className="mt-6 space-y-3 border-t border-(color:--landing-line) pt-6 text-sm text-(color:--landing-ink)">
                                        <li className="flex items-start gap-2.5">
                                            <span
                                                className="material-symbols-outlined mt-0.5 text-base text-(color:--landing-accent)"
                                                aria-hidden="true"
                                            >
                                                check_circle
                                            </span>
                                            <span>Workspace proyek dengan papan Kanban 3 kolom (drag-and-drop)</span>
                                        </li>
                                        <li className="flex items-start gap-2.5">
                                            <span
                                                className="material-symbols-outlined mt-0.5 text-base text-(color:--landing-accent)"
                                                aria-hidden="true"
                                            >
                                                check_circle
                                            </span>
                                            <span>Diskusi proyek berulir langsung di dalam ruang kerja kontrak</span>
                                        </li>
                                        <li className="flex items-start gap-2.5">
                                            <span
                                                className="material-symbols-outlined mt-0.5 text-base text-(color:--landing-accent)"
                                                aria-hidden="true"
                                            >
                                                check_circle
                                            </span>
                                            <span>Proteksi Rekening Bersama (Escrow) dan dompet virtual teraudit</span>
                                        </li>
                                        <li className="flex items-start gap-2.5">
                                            <span
                                                className="material-symbols-outlined mt-0.5 text-base text-(color:--landing-accent)"
                                                aria-hidden="true"
                                            >
                                                check_circle
                                            </span>
                                            <span>Ulasan &amp; rating pasca-proyek yang membangun reputasi profil</span>
                                        </li>
                                    </ul>
                                </div>

                                <Link
                                    href={isLoggedIn ? '/proyek' : '/register'}
                                    className="mt-8 inline-flex min-h-[46px] w-full items-center justify-center rounded-full bg-(color:--landing-accent) px-6 text-sm font-semibold text-white transition-colors hover:bg-(color:--landing-accent)"
                                >
                                    Mulai di Mode Freelance
                                </Link>
                            </div>
                        </div>
                    </div>
                </section>

                {/* SECTION 5: TESTIMONIALS */}
                <section id="testimoni" className="border-t border-(color:--landing-line) bg-(color:--landing-base) py-20">
                    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
                            <div className="lg:col-span-4">
                                <span className="font-mono text-[11px] font-semibold tracking-widest text-(color:--landing-accent) uppercase">
                                    SKENARIO DEMO
                                </span>
                                <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-(color:--landing-ink)">
                                    Contoh penggunaan <span className="text-(color:--landing-accent)">JobMate.</span>
                                </h2>
                                <p className="mt-3 text-sm leading-relaxed text-(color:--landing-muted)">
                                    Skenario ilustratif kolaborasi mahasiswa dan pemilik UMKM, bukan testimoni pengguna.
                                </p>
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-8">
                                {TESTIMONIALS.map((item) => (
                                    <article
                                        key={item.name}
                                        className="flex flex-col justify-between rounded-2xl border border-(color:--landing-line) bg-white p-5"
                                    >
                                        <p className="text-sm leading-relaxed text-(color:--landing-ink)">&ldquo;{item.quote}&rdquo;</p>
                                        <div className="mt-5 flex items-center gap-3 border-t border-(color:--landing-line) pt-4">
                                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-(color:--landing-ink) text-xs font-bold text-white">
                                                {item.initials}
                                            </span>
                                            <div className="min-w-0">
                                                <p className="truncate text-xs font-bold text-(color:--landing-ink)">{item.name}</p>
                                                <p className="truncate text-[11px] text-(color:--landing-muted)">{item.role}</p>
                                            </div>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>

                {/* SECTION 6: FAQ + BOTTOM CTA BANNER */}
                <section id="faq" className="border-t border-(color:--landing-line) bg-white py-20">
                    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
                            <div className="lg:col-span-4">
                                <span className="font-mono text-[11px] font-semibold tracking-widest text-(color:--landing-accent) uppercase">
                                    FAQ
                                </span>
                                <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-(color:--landing-ink)">
                                    Pertanyaan yang <span className="text-(color:--landing-accent)">sering diajukan.</span>
                                </h2>
                                <p className="mt-3 text-sm text-(color:--landing-muted)">
                                    Jawaban singkat seputar verifikasi akun, kuota lamaran, dan sistem Escrow JobMate.
                                </p>
                            </div>

                            <div className="flex flex-col gap-3 lg:col-span-8">
                                {FAQ_ITEMS.map((item, idx) => {
                                    const isOpen = openFaq === idx;
                                    return (
                                        <div
                                            key={item.q}
                                            className="overflow-hidden rounded-2xl border border-(color:--landing-line) bg-(color:--landing-solid)"
                                        >
                                            <button
                                                type="button"
                                                aria-expanded={isOpen}
                                                onClick={() => setOpenFaq(isOpen ? null : idx)}
                                                className="flex min-h-[56px] w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left text-sm font-bold text-(color:--landing-ink) hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-(color:--landing-accent)"
                                            >
                                                <span>{item.q}</span>
                                                <span
                                                    className="material-symbols-outlined shrink-0 text-lg text-(color:--landing-muted)"
                                                    aria-hidden="true"
                                                >
                                                    {isOpen ? 'remove' : 'add'}
                                                </span>
                                            </button>
                                            {isOpen && (
                                                <div className="border-t border-(color:--landing-line) bg-white px-5 py-4 text-sm leading-relaxed text-(color:--landing-muted)">
                                                    {item.a}
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Registration CTA */}
                        <div className="mt-20 rounded-3xl bg-gradient-to-br from-(--landing-accent) via-(--landing-accent) to-(--landing-deep) px-6 py-14 text-center text-white shadow-[0_24px_60px_-20px_rgba(21,85,121,0.3)] sm:px-12">
                            <span className="inline-flex rounded-full bg-white/15 px-3.5 py-1 font-mono text-[11px] font-semibold tracking-wider text-white uppercase">
                                GRATIS UNTUK MAHASISWA &amp; UMKM
                            </span>
                            <h2 className="mx-auto mt-4 max-w-2xl text-3xl font-extrabold tracking-tight sm:text-4xl">
                                Mulai proyek atau karier pertamamu bersama JobMate
                            </h2>
                            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-(color:--landing-tint) sm:text-base">
                                Buat akun dalam hitungan menit, verifikasi profil Anda, dan nikmati kolaborasi kerja yang transparan dari awal hingga
                                selesai.
                            </p>
                            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                                <Link
                                    href={isLoggedIn ? '/dashboard' : '/register'}
                                    className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-(color:--landing-ink) px-7 text-sm font-semibold text-white transition-colors hover:bg-(color:--landing-deep)"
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
            <footer className="border-t border-(color:--landing-line) bg-white">
                <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 py-12 sm:px-6 md:grid-cols-12 lg:px-8">
                    <div className="md:col-span-4">
                        <div className="flex items-center gap-2.5">
                            <LandingBrandMark />
                            <span className="text-base font-extrabold text-(color:--landing-ink)">JobMate</span>
                        </div>
                        <p className="mt-3 text-xs leading-relaxed text-(color:--landing-muted)">
                            Platform hybrid karier dan proyek freelance terverifikasi untuk mahasiswa, fresh graduate, dan UMKM Indonesia.
                        </p>
                        <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#DCFCE7] bg-[#F0FDF4] px-3 py-1 text-[11px] font-semibold text-[#166534]">
                            <span className="h-2 w-2 rounded-full bg-[#16A34A]" aria-hidden="true" />
                            Sistem Aktif dan Terpantau
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-8 text-xs sm:grid-cols-4 md:col-span-8">
                        <div className="flex flex-col gap-2.5">
                            <span className="font-mono text-[11px] font-semibold tracking-wider text-(color:--landing-muted) uppercase">
                                Untuk Talenta
                            </span>
                            <Link href="/lowongan" className="font-medium text-(color:--landing-ink) hover:text-(color:--landing-accent)">
                                Cari Lowongan
                            </Link>
                            <Link href="/lamaran" className="font-medium text-(color:--landing-ink) hover:text-(color:--landing-accent)">
                                Pelacak Lamaran
                            </Link>
                            <Link href="/verifikasi" className="font-medium text-(color:--landing-ink) hover:text-(color:--landing-accent)">
                                Verifikasi Akun
                            </Link>
                        </div>

                        <div className="flex flex-col gap-2.5">
                            <span className="font-mono text-[11px] font-semibold tracking-wider text-(color:--landing-muted) uppercase">
                                Untuk Klien
                            </span>
                            <Link href="/lowongan/buat" className="font-medium text-(color:--landing-ink) hover:text-(color:--landing-accent)">
                                Pasang Lowongan
                            </Link>
                            <Link href="/proyek" className="font-medium text-(color:--landing-ink) hover:text-(color:--landing-accent)">
                                Workspace Proyek
                            </Link>
                            <Link href="/ulasan" className="font-medium text-(color:--landing-ink) hover:text-(color:--landing-accent)">
                                Ulasan &amp; Rating
                            </Link>
                        </div>

                        <div className="flex flex-col gap-2.5">
                            <span className="font-mono text-[11px] font-semibold tracking-wider text-(color:--landing-muted) uppercase">Panduan</span>
                            <a href="#eksplorasi" className="font-medium text-(color:--landing-ink) hover:text-(color:--landing-accent)">
                                Kategori Keahlian
                            </a>
                            <a href="#cara-kerja" className="font-medium text-(color:--landing-ink) hover:text-(color:--landing-accent)">
                                Cara Kerja
                            </a>
                            <a href="#faq" className="font-medium text-(color:--landing-ink) hover:text-(color:--landing-accent)">
                                FAQ Escrow
                            </a>
                        </div>

                        <div className="flex flex-col gap-2.5">
                            <span className="font-mono text-[11px] font-semibold tracking-wider text-(color:--landing-muted) uppercase">
                                Akses Akun
                            </span>
                            <Link href="/login" className="font-medium text-(color:--landing-ink) hover:text-(color:--landing-accent)">
                                Masuk
                            </Link>
                            <Link href="/register" className="font-medium text-(color:--landing-ink) hover:text-(color:--landing-accent)">
                                Daftar Gratis
                            </Link>
                            <Link href="/dashboard" className="font-medium text-(color:--landing-ink) hover:text-(color:--landing-accent)">
                                Dashboard
                            </Link>
                        </div>
                    </div>
                </div>
                <div className="border-t border-(color:--landing-line)">
                    <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-(color:--landing-muted) sm:flex-row sm:px-6 lg:px-8">
                        <span>© 2026 JobMate Indonesia. Seluruh hak cipta dilindungi.</span>
                        <span>Mode Karier · Mode Freelance Escrow</span>
                    </div>
                </div>
            </footer>
        </div>
    );
}
