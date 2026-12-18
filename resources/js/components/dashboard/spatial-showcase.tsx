import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { SpatialShell } from '@/layouts/spatial-admin-shell';
import { usePage } from '@inertiajs/react';
import { useState } from 'react';
import SpatialAdminDashboard, { SpatialKpi, SpatialQueue, SpatialStatus, type AdminSummary, type QueueItem } from './spatial-admin';

const reason =
    'Dokumen belum menunjukkan tanggal kelulusan atau nama lembaga penerbit. ' +
    'Unggah ulang dokumen yang memuat kedua informasi tersebut. Pastikan seluruh halaman terbaca, termasuk kop, cap, ' +
    'dan tanda tangan. Jika dokumen terdiri dari beberapa halaman, gabungkan semuanya dalam satu PDF agar urutan dapat diperiksa.';
const examples: QueueItem[] = [
    {
        id: 1,
        nama: 'Contoh A · Nama panjang untuk menguji baris tanpa memotong nama pemohon',
        tingkat: 'Pemula',
        jalur: 'akademik',
        dokumen_count: 3,
        waktu_masuk: '11 Des 2026, 09:15 WIB',
        status: 'Menunggu',
    },
    {
        id: 2,
        nama: 'Contoh B',
        tingkat: 'Menengah',
        jalur: 'profesional',
        dokumen_count: 5,
        waktu_masuk: '11 Des 2026, 09:30 WIB',
        status: 'Disetujui',
    },
    { id: 3, nama: 'Contoh C', tingkat: 'Pemula', jalur: 'akademik', dokumen_count: 2, waktu_masuk: '11 Des 2026, 10:42 WIB', status: 'Ditolak' },
];

const auditCases = ['demo', 'worst', 'empty', 'one', 'unavailable'] as const;
type AuditCase = (typeof auditCases)[number];

function DashboardAudit({ fixture }: { fixture: AuditCase }) {
    const worst = fixture === 'worst';
    const empty = fixture === 'empty';
    const one = fixture === 'one';
    const unavailable = fixture === 'unavailable';
    const sampleTitle = worst ? 'PengumumanPendaftaranProgramKarierTanpaPemisahAntarkata'.repeat(3) : 'Pendaftaran program karier';
    const rows = worst
        ? [
              { ...examples[0], nama: 'AleksandraWiśniewskaKowalczyk'.repeat(5), waktu_masuk: '31 Desember 2026, 23:59 WIB', dokumen_count: 999 },
              { ...examples[1], nama: '李', tingkat: 'Profesional berpengalaman' },
              { ...examples[2], nama: 'José Nguyễn ชนาธิป' },
              { ...examples[1], id: 4, nama: 'Contoh D' },
              { ...examples[2], id: 5, nama: 'Contoh E' },
          ]
        : one
          ? examples.slice(0, 1)
          : empty
            ? []
            : examples;
    const pending = worst ? 12480 : empty ? 0 : one ? 1 : rows.length;
    const academic = worst ? 7180 : pending;
    const summary: AdminSummary = unavailable
        ? {}
        : {
              total_users: worst ? 12841234 : empty ? 0 : one ? 1 : 1284,
              total_freelancer: worst ? 12345000 : empty ? 0 : one ? 1 : 900,
              total_klien: worst ? 496234 : empty || one ? 0 : 383,
              pendaftar_30_hari_count: worst ? 121455 : empty ? 0 : one ? 1 : 42,
              proyek_berjalan_count: worst ? 289450 : empty || one ? 0 : 67,
              verifikasi_pending_count: pending,
              verifikasi_akademik_count: academic,
              verifikasi_profesional_count: pending - academic,
              antrean_verifikasi: rows,
              verifikasi_hari_ini_count: pending,
              retensi_dokumen_hari: 180,
              audit_terakhir: empty
                  ? null
                  : {
                        aksi: 'TINJAU_PENGAJUAN',
                        aktor: worst ? 'administrator.very-long-name@northwind-industries-holdings.example.test' : 'Admin contoh',
                        waktu: '11 Desember 2026, 09:15 WIB',
                    },
          };

    return (
        <SpatialAdminDashboard
            name={worst ? 'Admin Internasional NamaPanjangTanpaPemisah'.repeat(4) : 'Admin contoh'}
            summary={summary}
            announcements={
                empty || unavailable
                    ? []
                    : [{ id: 1, judul: sampleTitle, target: 'Semua', tanggal_mulai: '11 Des 2026', tanggal_selesai: '20 Des 2026' }]
            }
            auditControls={
                <aside className="jm-pilot-audit" aria-label="Audit tampilan dashboard">
                    <p className="sp-muted">Data sintetis · tidak ada perubahan pada data aplikasi.</p>
                    <nav aria-label="Skenario audit">
                        {auditCases.map((mode, index) => (
                            <a
                                key={mode}
                                className="sp-btn"
                                href={`?showcase=spatial&data=${mode}`}
                                aria-current={mode === fixture ? 'true' : undefined}
                            >
                                {['Contoh', 'Kasus ekstrem', 'Kosong', 'Satu baris', 'Tidak tersedia'][index]}
                            </a>
                        ))}
                    </nav>
                </aside>
            }
        />
    );
}

export default function SpatialShowcase() {
    const data = new URLSearchParams(usePage().url.split('?')[1]).get('data');
    const [filter, setFilter] = useState('');
    const [view, setView] = useState('ready');
    const [message, setMessage] = useState('');
    const [draft, setDraft] = useState(reason);
    const [noBlur, setNoBlur] = useState(false);
    const rows = examples.filter((row) => !filter || row.status === filter);

    if (data && auditCases.includes(data as AuditCase)) return <DashboardAudit fixture={data as AuditCase} />;

    return (
        <SpatialShell name="Admin contoh" sample>
            <header className="sp-hero">
                <div className="sp-hero-copy">
                    <p className="sp-kicker">Lingkungan pengembangan · data contoh</p>
                    <h1>Showcase Admin</h1>
                    <p>Tinjau komponen dengan antrean sintetis. Keputusan di sini tidak disimpan.</p>
                    <a className="sp-btn" href="?showcase=spatial&data=demo">
                        Audit Dashboard Admin
                    </a>
                </div>
                <div className="spatial-preview" data-no-blur={noBlur || undefined}>
                    <div className="sp-hero-focus">
                        <SpatialStatus status="Menunggu" />
                        <span>Permukaan mengambang</span>
                        <label>
                            <input type="checkbox" checked={noBlur} onChange={(event) => setNoBlur(event.target.checked)} /> Tanpa blur
                        </label>
                    </div>
                </div>
            </header>
            <dl className="sp-kpis sp-panel">
                <SpatialKpi label="Pengajuan contoh" value={3} detail="Data sintetis" />
                <SpatialKpi label="Belum ditinjau" value={1} detail="Data sintetis" />
                <SpatialKpi label="Metrik tidak ada" detail="Tidak disamakan dengan nol" />
            </dl>
            <section className="sp-panel" aria-labelledby="sample-queue">
                <header className="sp-section-head">
                    <div>
                        <h2 id="sample-queue">Antrean verifikasi contoh</h2>
                        <p className="sp-muted">Filter status, uji panjang konten, dan buka dialog keputusan.</p>
                    </div>
                    <div className="flex flex-wrap gap-3">
                        <label>
                            Status{' '}
                            <select className="sp-filter" value={filter} onChange={(event) => setFilter(event.target.value)}>
                                <option value="">Semua</option>
                                {['Menunggu', 'Disetujui', 'Ditolak'].map((status) => (
                                    <option key={status}>{status}</option>
                                ))}
                            </select>
                        </label>
                        <label>
                            Tampilan{' '}
                            <select className="sp-filter" value={view} onChange={(event) => setView(event.target.value)}>
                                <option value="ready">Terisi</option>
                                <option value="empty">Kosong</option>
                                <option value="loading">Memuat</option>
                                <option value="error">Gagal</option>
                            </select>
                        </label>
                    </div>
                </header>
                {view === 'loading' && (
                    <p className="sp-state" role="status">
                        Memuat contoh antrean...
                    </p>
                )}
                {view === 'error' && (
                    <div className="sp-state sp-alert">
                        <p role="alert">Contoh: antrean gagal dimuat.</p>
                        <button type="button" className="sp-btn mt-2" onClick={() => setView('ready')}>
                            Coba lagi
                        </button>
                    </div>
                )}
                {(view === 'ready' || view === 'empty') && (
                    <SpatialQueue
                        items={view === 'empty' ? [] : rows}
                        empty="Tidak ada pengajuan pada tampilan contoh ini."
                        renderAction={(item) => (
                            <Dialog
                                onOpenChange={(open) => {
                                    if (open) setDraft(reason);
                                }}
                            >
                                <DialogTrigger asChild>
                                    <button type="button" className="sp-row-action" aria-label={`Simulasi tinjauan ${item.nama}`}>
                                        Tinjau
                                    </button>
                                </DialogTrigger>
                                <DialogContent className="spatial-dialog sp-dialog">
                                    <DialogTitle>Simulasi keputusan</DialogTitle>
                                    <DialogDescription className="sp-muted">{item.nama}. Tidak ada perubahan data aplikasi.</DialogDescription>
                                    <label htmlFor={`sp-reason-${item.id}`}>
                                        {item.status === 'Ditolak' ? 'Alasan penolakan tercatat' : 'Alasan penolakan'}
                                    </label>
                                    <textarea
                                        id={`sp-reason-${item.id}`}
                                        value={draft}
                                        readOnly={item.status !== 'Menunggu'}
                                        onChange={(event) => setDraft(event.target.value)}
                                    />
                                    <div data-sp-decision>
                                        <DialogClose asChild>
                                            <button type="button" className="sp-btn">
                                                Kembali
                                            </button>
                                        </DialogClose>
                                        {item.status === 'Menunggu' && (
                                            <DialogClose asChild>
                                                <button
                                                    className="sp-btn sp-primary"
                                                    type="button"
                                                    disabled={!draft.trim()}
                                                    onClick={() => setMessage('Simulasi penolakan selesai. Tidak ada keputusan disimpan.')}
                                                >
                                                    Simulasikan penolakan
                                                </button>
                                            </DialogClose>
                                        )}
                                    </div>
                                </DialogContent>
                            </Dialog>
                        )}
                    />
                )}
            </section>
            <p role="status">{message}</p>
        </SpatialShell>
    );
}
