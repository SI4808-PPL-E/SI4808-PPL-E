# KE-36 / K04 - Kandidat FK Nullable Proyek-Lamaran

## 1. Prompt, Konteks, dan Interaksi

Galih meminta mengerjakan K04 setelah preflight QA. Basis kandidat `origin/develop` `87afc36`. Perubahan ini terpisah dari indeks KE-35 dan calon indeks Kendala.

## 2. Konteks dan Kriteria Penerimaan

Hubungan Proyek-Lamaran tetap unik. FK tahap pertama mempertahankan `NULL`, menerima referensi valid, menolak referensi yatim, dan mencegah penghapusan lamaran yang masih dirujuk. Tidak ada backfill otomatis atau perubahan pada target akhir `NOT NULL`.

## 3. Ringkasan

Migrasi memeriksa referensi yatim sebelum memasang `ON DELETE RESTRICT`. PostgreSQL memvalidasi FK saat menambahkannya. Pada SQLite, rebuild tabel dan preflight terjadi dalam transaksi dengan penegakan FK sementara dinonaktifkan di luar transaksi agar row anak tidak ikut terhapus.

## 4. Berkas & Tabel yang Berubah

Migrasi FK Proyek-Lamaran, dokumentasi integrasi/Modul 5, dan fixture `ProyekServiceTest` yang sekarang membuat lamaran valid. Tidak ada perubahan data pengguna, aturan pembayaran, atau workflow.

## 5. Cara Uji Manual

Pada PostgreSQL QA baru dan SQLite in-memory, migrasikan baseline dan seed proyek dengan milestone. Coba pasang FK ketika ada referensi proyek yatim, lalu dengan referensi valid serta `NULL`. Uji penolakan referensi baru yang yatim, tautan ganda, dan penghapusan Lamaran terpakai. Rollback migrasi ini saja, cocokkan row proyek dan milestone, lalu terapkan ulang. Untuk SQLite cek juga `PRAGMA foreign_key_check`.

## 6. Hasil Uji dan Bukti Validasi

- Preflight PostgreSQL 18.6 pada fixture baru: 2 proyek, 2 `NULL`, 0 yatim. Probe upgrade/rollback: 12 pemeriksaan lulus di PostgreSQL dan 13 di SQLite, termasuk pemeriksaan integritas SQLite.
- Regresi awal SQLite menemukan satu fixture memakai ID lamaran `123` tanpa row. Setelah menggunakan lamaran valid, regresi mencatat `7 skipped, 526 passed (4284 assertions)`.
- Suite konkurensi dan pengaman PostgreSQL 18.6: `9 passed (79 assertions)`, tanpa skip. Pint, build Node 22, dan ESLint tanpa autofix lulus.

## 7. Catatan Sisa / Ketergantungan ke Modul Lain

Task teknis `KE-36`. Minta Dimas meninjau jalur konfirmasi dan penghapusan Lamaran. Minta Satriya memeriksa dampak pada jejak invoice/kendala dan jalur penghapusan akun. Review formal belum tercatat.

## 8. Batasan dan Tindak Lanjut

Probe PostgreSQL lokal bukan pengganti CI PostgreSQL 16. Jalankan preflight read-only dan ukur durasi lock pada target staging sebelum deployment. Database harian tidak diperiksa atau diubah. Jangan mengubah data lama atau menambah `NOT NULL` sebelum pemetaan proyek disepakati.
