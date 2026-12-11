import { Link } from '@inertiajs/react';
import { ArrowDown, ArrowRight, ArrowUpRight, Bell, ClipboardCheck, Gauge, Layers3, Settings, Users } from 'lucide-react';
import type { ReactNode } from 'react';
import '../../../css/spatial-admin.css';

export type QueueItem = {
    id: number;
    nama: string;
    tingkat: string;
    jalur: string;
    dokumen_count: number;
    waktu_masuk: string;
    status?: 'Menunggu' | 'Disetujui' | 'Ditolak';
};

export type AdminSummary = {
    total_users?: number;
    total_freelancer?: number;
    total_klien?: number;
    pendaftar_30_hari_count?: number;
    verifikasi_pending_count?: number;
    verifikasi_akademik_count?: number;
    verifikasi_profesional_count?: number;
    verifikasi_hari_ini_count?: number;
    antrean_verifikasi?: QueueItem[];
    proyek_berjalan_count?: number;
    retensi_dokumen_hari?: number | null;
    batas_setoran_escrow_jam?: number | null;
    audit_terakhir?: { aksi: string; aktor: string; waktu: string } | null;
};

type Announcement = { id: number; judul: string; target: string; tanggal_mulai: string; tanggal_selesai: string };

const nav = [
    { name: 'Dashboard', href: '/dashboard', icon: Gauge },
    { name: 'Verifikasi', href: '/admin/verifikasi', icon: ClipboardCheck },
    { name: 'Pengguna', href: '/admin/pengguna', icon: Users },
    { name: 'Analitik', href: '/admin/analitik', icon: Layers3 },
    { name: 'Pengumuman', href: '/admin/pengumuman', icon: Bell },
    { name: 'Konfigurasi', href: '/admin/konfigurasi', icon: Settings },
];

const fmt = new Intl.NumberFormat('id-ID');
const count = (n?: number) => (n == null ? 'Belum tersedia' : fmt.format(n));

export function SpatialShell({ name, children, sample = false }: { name: string; children: ReactNode; sample?: boolean }) {
    const initials = name.trim().split(/\s+/).slice(0, 2).map((s) => s[0]).join('').toUpperCase() || 'A';

    return (
        <div className="spatial-admin">
            <a className="sp-skip" href="#spatial-main">Lewati ke konten</a>
            <header className="sp-rail">
                <Link href="/dashboard" className="sp-brand" aria-label="JobMate, Dashboard Admin">
                    <span aria-hidden="true" className="sp-mark">JM</span>
                    <span>JobMate<small>Ruang Admin</small></span>
                </Link>
                <nav className="sp-nav" aria-label="Navigasi Admin">
                    {nav.map(({ icon: Icon, ...item }) => (
                        <Link key={item.href} href={item.href} aria-current={!sample && item.href === '/dashboard' ? 'page' : undefined}>
                            <Icon size={17} aria-hidden="true" />
                            {item.name}
                        </Link>
                    ))}
                </nav>
                <Link href="/settings/profile" className="sp-account" aria-label={`Pengaturan akun ${name}`}>
                    <span aria-hidden="true">{initials}</span><span>{name}<small>Akun Admin</small></span>
                </Link>
            </header>
            <main id="spatial-main" tabIndex={-1} className="sp-main">
                {children}
            </main>
        </div>
    );
}

export function SpatialStatus({ status }: { status: NonNullable<QueueItem['status']> }) {
    return <span className="sp-status" data-status={status}>{status}</span>;
}

export function SpatialQueue({ items, renderAction, empty }: { items: QueueItem[]; renderAction: (item: QueueItem) => ReactNode; empty?: string }) {
    if (!items.length) return <p className="sp-state">{empty ?? 'Tidak ada pengajuan yang menunggu tinjauan.'}</p>;

    return (
        <table className="sp-table">
            <caption className="sr-only">Antrean verifikasi</caption>
            <thead><tr><th scope="col">Pemohon</th><th scope="col" className="sp-queue-detail">Jalur</th><th scope="col" className="sp-queue-detail">Masuk</th><th scope="col">Tindakan</th></tr></thead>
            <tbody>
                {items.map((item) => (
                    <tr key={item.id}>
                        <th scope="row">
                            {item.nama}
                            <small>{item.tingkat}</small>
                            <small className="sp-mobile-detail"><span className="capitalize">{item.jalur}</span> · {item.dokumen_count} berkas<br />{item.waktu_masuk}</small>
                        </th>
                        <td className="sp-queue-detail"><span className="capitalize">{item.jalur}</span><small>{item.dokumen_count} berkas</small></td>
                        <td className="sp-queue-detail">{item.waktu_masuk}</td>
                        <td>{item.status && <SpatialStatus status={item.status} />}{renderAction(item)}</td>
                    </tr>
                ))}
            </tbody>
        </table>
    );
}

export function SpatialKpi({ label, value, detail }: { label: string; value?: number; detail: string }) {
    return <div><dt>{label}</dt><dd className="sp-kpi-value" data-missing={value == null || undefined}>{count(value)}</dd><dd className="sp-muted">{detail}</dd></div>;
}

export default function SpatialAdminDashboard({ summary, announcements, name }: { summary: AdminSummary; announcements: Announcement[]; name: string }) {
    const pending = summary.verifikasi_pending_count;
    const queue = summary.antrean_verifikasi;
    const audit = summary.audit_terakhir;

    return (
        <SpatialShell name={name}>
            <section className="sp-hero" aria-labelledby="sp-title">
                <div className="sp-orbits" aria-hidden="true"><i /><i /><i /></div>
                <div className="sp-hero-copy">
                    <p className="sp-kicker"><span /> Operasional JobMate</p>
                    <h1 id="sp-title">Ringkasan platform</h1>
                    <p>Mulai dari pengajuan yang menunggu keputusan. Pantau pengguna dan proyek dari ruang kerja Admin.</p>
                    <a className="sp-btn sp-primary" href="#spatial-queue">Lihat antrean <ArrowDown size={16} aria-hidden="true" /></a>
                </div>
                <div className="sp-hero-focus">
                    <ClipboardCheck size={23} aria-hidden="true" />
                    <strong data-missing={pending == null || undefined}>{count(pending)}</strong>
                    <span>Pengajuan menunggu tinjauan</span>
                    {summary.verifikasi_akademik_count != null && summary.verifikasi_profesional_count != null && (
                        <small>{count(summary.verifikasi_akademik_count)} akademik · {count(summary.verifikasi_profesional_count)} profesional</small>
                    )}
                </div>
            </section>
            <dl className="sp-kpis sp-panel" aria-label="Ringkasan operasi">
                <SpatialKpi label="Pengguna terdaftar" value={summary.total_users} detail={`${count(summary.total_freelancer)} freelancer · ${count(summary.total_klien)} klien`} />
                <SpatialKpi label="Pendaftar baru" value={summary.pendaftar_30_hari_count} detail="Dalam 30 hari terakhir" />
                <SpatialKpi label="Proyek berjalan" value={summary.proyek_berjalan_count} detail="Workspace aktif" />
            </dl>
            <div className="sp-work">
                <section className="sp-panel" id="spatial-queue" tabIndex={-1} aria-labelledby="sp-queue-title">
                    <header className="sp-section-head">
                        <div><p className="sp-kicker">Prioritas tinjauan</p><h2 id="sp-queue-title">Antrean verifikasi</h2><p className="sp-muted">Hingga lima pengajuan terlama yang belum ditinjau.</p></div>
                        <Link href="/admin/verifikasi" className="sp-btn">Semua pengajuan <ArrowUpRight size={15} aria-hidden="true" /></Link>
                    </header>
                    {queue === undefined ? <p className="sp-state">Antrean belum tersedia. Buka halaman Verifikasi untuk memeriksa pengajuan.</p> : (
                        <SpatialQueue items={queue} renderAction={(item) => (
                            <Link href={`/admin/verifikasi/${item.id}`} className="sp-row-action" aria-label={`Tinjau pengajuan ${item.nama}`}>Tinjau <ArrowRight size={14} aria-hidden="true" /></Link>
                        )} />
                    )}
                </section>
                <aside className="sp-panel sp-context" aria-labelledby="sp-context-title">
                    <p className="sp-kicker">Operasional</p><h2 id="sp-context-title">Aktivitas platform</h2>
                    <dl>
                        <div><dt>Pengajuan masuk hari ini</dt><dd>{count(summary.verifikasi_hari_ini_count)}</dd></div>
                        <div><dt>Retensi dokumen</dt><dd>{summary.retensi_dokumen_hari == null ? 'Belum tersedia' : `${summary.retensi_dokumen_hari} hari`}</dd></div>
                        <div><dt>Aktivitas terakhir</dt><dd>{audit ? audit.aksi.replaceAll('_', ' ').toLowerCase() : 'Belum ada catatan'}</dd>{audit && <dd className="sp-muted">{audit.aktor} · {audit.waktu}</dd>}</div>
                        <div><dt>Perputaran escrow dan laporan kendala</dt><dd>Belum tersedia pada pilot</dd></div>
                    </dl>
                </aside>
            </div>
            <section className="sp-panel" aria-labelledby="sp-announcements">
                <header className="sp-section-head">
                    <div><p className="sp-kicker">Publikasi</p><h2 id="sp-announcements">Pengumuman aktif</h2></div>
                    <Link href="/admin/pengumuman" className="sp-btn">Kelola pengumuman <ArrowUpRight size={15} aria-hidden="true" /></Link>
                </header>
                {!announcements.length ? <p className="sp-state">Belum ada pengumuman aktif.</p> : (
                    <ul className="sp-announcements">{announcements.slice(0, 3).map((item) => (
                        <li key={item.id}><strong>{item.judul}</strong><span className="sp-muted">{item.target} · {item.tanggal_mulai} s.d. {item.tanggal_selesai}</span></li>
                    ))}</ul>
                )}
            </section>
        </SpatialShell>
    );
}
