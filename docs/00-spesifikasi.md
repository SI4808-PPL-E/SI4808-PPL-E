# Spesifikasi Lintas Modul

## Peran dan Hak Akses (ringkas)
| Peran | Inti hak akses |
|---|---|
| Admin | Verifikasi dan klasifikasi Freelancer, kelola akun, konfigurasi platform, master data, analitik, pengumuman, moderasi ulasan, tangani laporan kendala dan pengembalian dana |
| Klien | Kelola lowongan dan draf, gandakan lowongan, seleksi pelamar + catatan privat, danai dan pantau proyek, konfirmasi penyelesaian |
| Freelancer | Kelola profil, pendidikan/pengalaman, portofolio, ajukan verifikasi, melamar, kerjakan milestone, kirim bukti, dompet |

## Enam Modul
- **M1**: Profil dan Portofolio
- **M2**: Verifikasi dan Tata Kelola Admin
- **M3**: Manajemen Lowongan
- **M4**: Lamaran/Bidding
- **M5**: Proyek dan Milestone
- **M6**: Ulasan, Reputasi, Escrow, Dompet

## Kebutuhan Non-Fungsional yang Memengaruhi Kode
| ID | Aturan |
|---|---|
| NFR-03 | Sesi berakhir 30 menit tidak aktif; login dibatasi 5 percobaan gagal per menit; sesi akun yang dinonaktifkan dihentikan segera |
| NFR-04 | RBAC lewat middleware; pengguna hanya mengakses data miliknya |
| NFR-05 | Lindungi CSRF, XSS, SQL injection; kata sandi ter-hash |
| NFR-07 | Berkas portofolio: PDF/JPG/PNG maksimal 5 MB |
| NFR-09 | Uang NUMERIC; constraint kunci asing dan unik |
| NFR-12 | log_aktivitas mencatat nilai lama dan baru untuk verifikasi, konfigurasi, status lamaran, transaksi dana, keputusan laporan |
| NFR-14 | Aturan bisnis otomatis: kuota lamaran harian per tingkat (hari kalender WIB, lamaran ditarik tetap terhitung); 1 lamaran per lowongan; 1 pengajuan verifikasi aktif per Freelancer; hanya Freelancer terverifikasi yang melamar; lowongan hanya bisa diubah sebelum ada pelamar dan tidak bisa dihapus bila sudah jadi proyek; lamaran tak dikonfirmasi dalam batas waktu ditutup otomatis; dana dilepas hanya setelah Klien konfirmasi; ulasan 1 kali per proyek, edit maks 7 hari; Admin tidak bisa menonaktifkan dirinya atau Admin terakhir |
| NFR-15 | Setoran, pelepasan, pengembalian, penarikan: 1 transaksi atomik + row locking; saldo tak negatif; tagihan tak diproses ganda |
| NFR-16 | Parameter bisnis dan master data di tabel/konfigurasi, diubah Admin tanpa ubah kode; perubahan kuota berlaku mulai hari berikutnya; dicatat di log audit |

## Kebutuhan Teknis Tambahan
- **TR-07**: Berkas di disk privat (`storage/app/private`), akses via controller berhak akses.
- **TR-08**: Laravel Scheduler (cron) + queue database: batalkan tagihan/proyek tak didanai dalam batas waktu setoran, tutup lamaran tak dikonfirmasi, tandai dokumen kedaluwarsa.
- **TR-10**: Konfigurasi dibaca lewat satu service; analitik hanya query agregat baca-saja, ekspor CSV lewat streamed response.

## Arsitektur
```
Peramban -> Nginx + PHP-FPM -> Middleware (sesi, peran, CSRF) -> Form Request -> Controller -> Service -> Model Eloquent -> PostgreSQL; log_aktivitas untuk audit.
```

## Pedoman Antarmuka
- Responsif desktop dan seluler.
- Warna aksen tosca, desain konsisten dengan shadcn/ui.
- Konfirmasi modal sebelum hapus data.
- Pesan galat spesifik per kolom form (inline error feedback).
- Ikuti Bab 4.6 Mockup untuk warna dan tipografi.

## Jadwal Sprint
- **Sprint 1 (19 Okt - 15 Nov 2026)**: M1-01, M1-02, M2-01..03, M3-01, M3-03, M4-01, M4-03, M5-01, M5-03, M6-01..03 (14 PBI)
- **Sprint 2 (16 Nov - 13 Des 2026)**: M1-03, M2-04, M3-02, M4-04, M5-02, M6-04, M6-05 (7 PBI)
- **Total**: 21 PBI

## Pembagian Tim & Branch Tetap (6 Orang)
> **Aturan Dosen**: Setiap anggota tim memiliki **1 branch tetap** (bukan per PBI). Semua PBI anggota dikerjakan di branch tetap masing-masing, kemudian di-Pull Request ke `develop`.

| Anggota | Branch Tetap | Peran / PIC Modul | PBI Tanggung Jawab |
|---|---|---|---|
| **Galih** | `feat/galih` | PM / Scrum Master | M5-01..03, M6-05 |
| **Dawai** | `feat/dawai` | Developer | M3-01..03 |
| **I Gede Satriya** | `feat/satriya` | Developer | M6-01..04 |
| **M. Rafsanzani** | `feat/rafsan` | Developer | M1-01..03, M2-01 + Autentikasi dan Dashboard |
| **Noval** | `feat/noval` | Developer | M2-02..04 |
| **Dimas** | `feat/dimas` | Developer | M4-01, M4-03, M4-04 |
