# KE-28 - Gate PostgreSQL untuk konkurensi keputusan escrow

- **Tanggal**: 2026-12-17
- **PBI**: PBI-M6-05 / UC-31, UC-32
- **Branch pengiriman**: `feat/galih`

## 1. Prompt, konteks, dan interaksi

PM meminta melanjutkan rekonsiliasi perubahan lokal dan membawa pemeriksaan PostgreSQL ke GitHub tanpa mencampur perubahan fitur anggota.

## 2. Konteks dan kriteria penerimaan

PR ke `develop` harus menguji migrasi dan dua keputusan Admin yang berlomba pada transaksi escrow dengan PostgreSQL, bukan menyimpulkan perilaku locking dari SQLite.

## 3. Ringkasan

Tambahkan job PostgreSQL 16 terisolasi. Uji memerlukan opt-in, target yang ditetapkan eksplisit, host loopback, schema `public`, dan database kosong. Gunakan `migrate`, bukan `migrate:fresh`; fixture tiap skenario terpisah dan dibaca oleh proses PHP yang terpisah.

## 4. Berkas dan tabel

`test.yml`, skenario konkurensi yang sudah ada, serta guard dan tes target baru. Tidak ada perubahan pada schema, kode aplikasi, atau dependensi. Job SQLite tetap sama.

## 5. Cara uji

Jalankan `php artisan test --filter='KonkurensiKeputusanKendalaTest|PostgresConcurrencyTargetTest' --fail-on-skipped` dengan `RUN_PG_KONKURENSI=1` dan `PG_KONKURENSI_DATABASE` yang cocok dengan nama database QA loopback kosong. Gunakan database baru setiap run. Tes guard memeriksa identitas koneksi yang sudah di-resolve tanpa membuka koneksi ke target yang ditolak.

## 6. Hasil dan bukti

PostgreSQL lokal 18.6: **7 lulus (51 asersi)**, termasuk dua skenario escrow dan lima pemeriksaan guard. Pint terarah lulus. Perbandingan YAML memastikan workflow lama tetap sama selain penambahan satu job. Validasi PostgreSQL 16 menunggu GitHub Actions.

## 7. Ketergantungan

Review PIC Modul 6 dan cek hasil job `postgres-concurrency` sebelum merge. Penetapan required checks tetap terpisah.

## 8. Batasan dan tindak lanjut

Skenario benturan penyelesaian Proyek dengan keputusan Admin belum dibawa karena bergantung pada fitur Modul 5 yang belum masuk `develop`. Tidak ada perubahan staging atau database harian.
