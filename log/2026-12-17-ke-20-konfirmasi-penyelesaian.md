# KE-20 - Konfirmasi Penyelesaian Proyek

- **Tanggal**: 2026-12-17
- **PIC**: Galih Hirpana
- **PBI / UC**: PBI-M5-02 / UC-23
- **Branch pengiriman**: `feat/galih`

## 1. Prompt, Konteks, dan Interaksi

| Waktu | Pihak | Permintaan | Konteks | Keputusan | Bukti |
|---|---|---|---|---|---|
| 2026-12-17 | Galih | Lanjutkan persiapan pekerjaan Modul 5 | Rencana Kerja masih lokal | Pisahkan konfirmasi penyelesaian KE-20 dari Rencana Kerja | Baseline `develop` `0423b47`; pemetaan tiket Modul 5 |

## 2. Konteks dan Kriteria Penerimaan

UC-23 mengizinkan Klien pemilik mengonfirmasi proyek dengan minimal satu milestone, seluruh milestone `Done` dan berbukti, tanpa revisi terbuka atau laporan aktif, serta escrow `Dana Ditahan`. Dana virtual dilepas sekali atau seluruh transaksi dibatalkan.

## 3. Ringkasan

Workspace menampilkan status escrow dan prasyarat yang belum terpenuhi. Server memeriksa kembali prasyarat di bawah lock proyek dan menjalankan penyelesaian, pelepasan dana melalui layanan Modul 6, dan audit dalam satu transaksi.

## 4. Berkas & Tabel yang Berubah

- Backend: controller, Form Request, service, relasi bukti terbaru, dan rute konfirmasi Modul 5.
- Frontend: dialog konfirmasi dan integrasi workspace.
- Tidak ada migrasi, perubahan seeder, atau perubahan implementasi Modul 6.

## 5. Cara Uji Manual

1. Sebagai Klien pemilik proyek dengan escrow ditahan dan seluruh milestone selesai serta berbukti, tinjau dan konfirmasi. Periksa status proyek, invoice, dan satu kredit dompet.
2. Ulangi konfirmasi atau coba dengan akun bukan pemilik, bukti belum lengkap, atau laporan aktif. Pastikan tidak ada kredit baru.

## 6. Hasil Uji dan Bukti Validasi

- SQLite penuh: 518 lulus, 5 dilewati (4196 asersi).
- PostgreSQL lokal 18.6 terisolasi: 8 lulus (86 asersi), termasuk rollback ketika audit gagal.
- `migrate --seed` pada database QA PostgreSQL baru lulus.
- Pint, ESLint tanpa perubahan file, Prettier terarah, dan build Vite Node 22 lulus.

## 7. Catatan Sisa / Ketergantungan ke Modul Lain

Memakai kontrak pelepasan dana Modul 6 yang sudah ada. Minta PIC M6 meninjau urutan lock dan uji perlombaan konfirmasi akhir dengan keputusan Admin sebelum merge.

## 8. Batasan dan Tindak Lanjut

Rencana Kerja dan persetujuan per-milestone tidak ikut. Rencana Kerja belum punya nomor Jira resmi. UAT browser dan review anggota lain belum dicatat.
