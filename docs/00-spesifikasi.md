# Spesifikasi Lintas Modul

## Peran dan Hak Akses (ringkas)
| Peran | Inti hak akses |
|---|---|
| Admin | Verifikasi dan klasifikasi Freelancer, kelola akun, konfigurasi platform, master data dan skill tags, analitik, pengumuman, moderasi ulasan, tangani laporan kendala dan pengembalian dana |
| Klien | Kelola lowongan dan draf, gandakan lowongan, telusuri dan simpan shortlist talenta, kirim undangan lowongan, seleksi pelamar + catatan privat, danai dan pantau proyek, konfirmasi penyelesaian |
| Freelancer | Kelola profil, skill tags, CV PDF privat, pendidikan/pengalaman, portofolio, ajukan verifikasi, respons undangan, melamar, kerjakan milestone, kirim bukti, dompet |

## Enam Modul

> **Acuan PBI**: [Proposal JobMate V02](../Proposal_Jobmate/Kelompok%20B_B%20Proposal%20PPL_V02.md), bagian Jadwal Pengembangan dan Pembagian Tugas. Nomor Jira mengikuti arahan PM pada `00-aturan-pengembangan.md`. Pengembangan terdiri dari **2 sprint**; Sprint 0 hanya persiapan dan tidak dihitung sebagai sprint pengembangan.

- **M1**: Profil Freelancer
- **M2**: Verifikasi dan Tata Kelola Admin
- **M3**: Manajemen Lowongan
- **M4**: Lamaran dan Perekrutan
- **M5**: Proyek dan Milestone
- **M6**: Pengumuman, Reputasi, dan Transaksi Virtual

## Kebutuhan Non-Fungsional yang Memengaruhi Kode
| ID | Aturan |
|---|---|
| NFR-03 | Sesi berakhir 30 menit tidak aktif; login dibatasi 5 percobaan gagal per menit; sesi akun yang dinonaktifkan dihentikan segera |
| NFR-04 | RBAC lewat middleware; pengguna hanya mengakses data miliknya |
| NFR-05 | Lindungi CSRF, XSS, SQL injection; kata sandi ter-hash |
| NFR-07 | Berkas portofolio: PDF/JPG/PNG maksimal 5 MB |
| NFR-09 | Uang NUMERIC; constraint kunci asing dan unik |
| NFR-12 | log_aktivitas mencatat nilai lama dan baru untuk verifikasi, konfigurasi, status lamaran, transaksi dana, keputusan laporan |
| NFR-14 | Aturan bisnis otomatis: kuota lamaran harian per tingkat pada Mode Freelance dan Mode Karier (hari kalender WIB, lamaran ditarik tetap terhitung); 1 lamaran per lowongan; 1 pengajuan verifikasi aktif per Freelancer; hanya Freelancer terverifikasi yang melamar; lowongan hanya bisa diubah sebelum ada pelamar dan tidak bisa dihapus bila sudah jadi proyek; lamaran tak dikonfirmasi dalam batas waktu ditutup otomatis; dana dilepas hanya setelah Klien konfirmasi; ulasan 1 kali per proyek, edit maks 7 hari; Admin tidak bisa menonaktifkan dirinya atau Admin terakhir |
| NFR-15 | Setoran, pelepasan, pengembalian, penarikan: 1 transaksi atomik + row locking; saldo tak negatif; tagihan tak diproses ganda |
| NFR-16 | Parameter bisnis dan master data di tabel/konfigurasi, diubah Admin tanpa ubah kode; perubahan kuota berlaku mulai hari berikutnya; dicatat di log audit |

## Kebutuhan Teknis Tambahan
- **TR-07**: Berkas di disk privat (`storage/app/private`), akses via controller berhak akses.
- **TR-08**: Laravel Scheduler (cron) + queue database: batalkan tagihan/proyek tak didanai dalam batas waktu setoran, tutup lamaran tak dikonfirmasi, tandai dokumen kedaluwarsa.
- **TR-10**: Konfigurasi dibaca lewat satu service; analitik hanya query agregat baca-saja, ekspor CSV lewat streamed response.

## Versi Backend Resmi

Standar tunggal tim: **Laravel 12, PHP 8.4.x minimal 8.4.1, Node.js 22.x, PostgreSQL 16+**. Gunakan `composer install` dan `npm ci` dari lockfile. Standar ini menggantikan rekomendasi lama PHP 8.3; alasan dependensi dan catatan manifest/workflow ada pada [keputusan PM](00-keputusan-pm.md).

## Kontrak Bersama Terbaru

Keputusan dokumen alternatif, ConfigurationService lintas tabel, kuota efektif H+1 WIB, nilai awal, retensi, dan audit mengikuti [00-keputusan-pm.md](00-keputusan-pm.md). Keputusan ini harus dibedakan dari scope asli proposal dan status implementasi.

## Arsitektur
```
Peramban -> Nginx + PHP-FPM -> Middleware (sesi, peran, CSRF) -> Form Request -> Controller -> Service -> Model Eloquent -> PostgreSQL; log_aktivitas untuk audit.
```

## Pedoman Antarmuka
- Responsif desktop dan seluler.
- Tema Liquid Glass: latar biru es, aksi biru laut, kaca hanya untuk navigasi, bidang data solid. Aturan warna dan komponen ada di [DESIGN.md](../DESIGN.md).
- Konfirmasi modal sebelum hapus data.
- Pesan galat spesifik per kolom form (inline error feedback).
- Bab 4.6 Mockup pada proposal masih memakai warna tosca. Untuk implementasi, ikuti DESIGN.md.

## Jadwal Sprint

Hanya **2 sprint pengembangan** (masing-masing 4 minggu). **Sprint 0 (5-18 Okt 2026)** adalah persiapan: proposal, analisis, rancangan sistem, repositori, migrasi, dan seeder data uji; tidak dihitung sebagai sprint pengembangan. Autentikasi dan dashboard dikerjakan pada pekan pertama Sprint 1. Integrasi, UAT, perbaikan bug, dan dokumentasi akhir dilakukan pada pekan terakhir Sprint 2.

- **Sprint 1 (19 Okt - 15 Nov 2026)**: M1-01, M1-02, M2-01..03, M3-01, M3-03, M4-01, M4-03, M5-01, M5-03, M6-01..03 (14 PBI)
- **Sprint 2 (16 Nov - 13 Des 2026)**: M1-03, M2-04, M2-05, M3-02, M3-04, M4-02, M4-04, M5-02, M6-04, M6-05 (10 PBI)
- **Total**: 24 PBI
- **Perluasan di luar 24 PBI**: M5-04 (KE-32) dan M5-05 (tiket belum terdaftar)

## Pembagian Tim & Branch Tetap (6 Orang)
> **Aturan Dosen**: Setiap anggota tim memiliki **1 branch tetap** (bukan per PBI). Semua PBI anggota dikerjakan di branch tetap masing-masing, kemudian di-Pull Request ke `develop`.

| Anggota | Branch Tetap | Peran / PIC Modul | PBI Tanggung Jawab |
|---|---|---|---|
| **Galih** | `feat/galih` | PM / Scrum Master | M5-01..03, perluasan M5-04 dan M5-05 |
| **Dawai** | `feat/dawai` | Developer | M3-01..04 |
| **I Gede Satriya** | `feat/satriya` | Developer | M6-01..05 |
| **M. Rafsanzani** | `feat/rafsan` | Developer | M1-01..03, M2-01 + Autentikasi dan Dashboard |
| **Noval** | `feat/noval` | Developer | M2-02..05 |
| **Dimas** | `feat/dimas` | Developer | M4-01..04 |

## Pembagian PBI per Anggota dan Sprint

| Anggota | Sprint 1 | Sprint 2 | Total PBI |
|---|---|---|---|
| Galih Hirpana | PBI-M5-01, PBI-M5-03 | PBI-M5-02 | 3 |
| Ardhyarino Dawai Farabi | PBI-M3-01, PBI-M3-03 | PBI-M3-02, PBI-M3-04 | 4 |
| I Gede Satriya Pradnya Wiguna | PBI-M6-01, PBI-M6-02, PBI-M6-03 | PBI-M6-04, PBI-M6-05 | 5 |
| M. Rafsanzani | PBI-M1-01, PBI-M1-02, PBI-M2-01 | PBI-M1-03 | 4 |
| Noval Ariadi | PBI-M2-02, PBI-M2-03 | PBI-M2-04, PBI-M2-05 | 4 |
| Dimas Chairul Anam | PBI-M4-01, PBI-M4-03 | PBI-M4-02, PBI-M4-04 | 4 |

M2-01 tetap bagian Modul 2 dan dikerjakan Rafsanzani; M6-05 (KE-28) bagian Modul 6 dan dikerjakan I Gede Satriya Pradnya Wiguna. Penanggung jawab lintas modul tidak mengubah kode atau kepemilikan domain PBI. Autentikasi dan dashboard adalah fitur wajib Rafsanzani, tidak termasuk 24 PBI.
