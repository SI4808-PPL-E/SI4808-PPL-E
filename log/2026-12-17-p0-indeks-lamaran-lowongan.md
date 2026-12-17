# KE-35 - Indeks Lamaran per Lowongan (Pekan 2)

## 1. Prompt, Konteks, dan Interaksi

Galih meminta memulai pekan 2. Paket pertama adalah indeks Lamaran per Lowongan dari baseline `origin/develop` `f96a7d2`.

## 2. Konteks dan Kriteria Penerimaan

Daftar dan statistik pelamar memfilter `lowongan_id` tanpa selalu memfilter `status`. Katalog PostgreSQL QA baseline hanya memiliki indeks berawalan `lowongan_id` yang parsial (`status <> 'Ditarik'`), sehingga tidak mencakup kueri lintas status. Indeks baru harus valid, dapat digunakan planner, dan tidak mengubah hasil atau aturan pengajuan ulang.

## 3. Ringkasan

Tambahkan satu B-tree nonunik dan nonparsial. PostgreSQL membuat dan melepasnya secara `CONCURRENTLY` di luar transaksi migrasi; SQLite memakai schema builder. Indeks unik parsial lama tetap utuh.

## 4. Berkas & Tabel yang Berubah

Migrasi `2026_12_16_100001_index_lowongan_id_on_lamaran.php`, pemetaan tiket teknis, dan log ini. Tidak ada perubahan data, kueri aplikasi, constraint, atau workflow.

## 5. Cara Uji Manual

Pada PostgreSQL QA baru, migrasikan baseline, seed fixture sintetis, dan periksa `pg_indexes` untuk `lamaran`. Bandingkan `EXPLAIN (ANALYZE, BUFFERS)` atas statistik per status dan daftar pelamar berurutan sebelum/sesudah migrasi. Sertakan lamaran `Ditarik`. Jalankan rollback terarah hanya di QA lalu periksa hasil kueri, indeks lama, dan penerapan ulang.

## 6. Hasil Uji dan Bukti Validasi

- PostgreSQL 18.6 lokal, 200.001 lamaran sintetis: statistik `160,093 -> 0,213 ms`; daftar `144,180 -> 0,152 ms`. Kedua plan beralih dari `Seq Scan` ke `Bitmap Index Scan` pada indeks baru; hasil statistik tetap satu `Dikirim` dan 100 `Ditarik`; 15 baris daftar juga sama.
- Migrasi awal tampil `1s DONE` (2.644 ms wall termasuk startup Artisan). Rollback `55,18 ms`; penerapan ulang `378,89 ms`. Katalog membuktikan indeks baru valid, ready, dan penuh. Rollback mempertahankan hasil dan mengembalikan daftar indeks baseline.
- SQLite: `7 skipped, 526 passed (4283 assertions)`; build Node `22.24.0`, ESLint tanpa autofix, dan Pint lulus. `migrate --seed` berhasil di PostgreSQL QA baru.

## 7. Catatan Sisa / Ketergantungan ke Modul Lain

Task teknis `KE-35` terpisah dari KE-7 dan KE-18. Review: Dimas (Lamaran) dan Dawai (Lowongan).

## 8. Batasan dan Tindak Lanjut

Angka adalah satu pengukuran sintetis, bukan latensi produksi. Job PostgreSQL 16 belum berjalan untuk kandidat. Sebelum deployment, cek indeks ekuivalen dan transaksi panjang; jika pembuatan concurrent terputus, verifikasi apakah indeks tertinggal tidak valid dan koordinasikan pembersihan sebelum retry. Tidak ada perubahan pada database harian.
