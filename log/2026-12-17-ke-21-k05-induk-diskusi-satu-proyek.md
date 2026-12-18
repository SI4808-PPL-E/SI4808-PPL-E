# KE-21 / K05 - Induk Diskusi Harus Satu Proyek

## 1. Prompt, Konteks, dan Interaksi

Galih meminta melanjutkan K05 sesudah K04. Kandidat berbasis `origin/develop` `33ca90e`; KE-21 dipakai karena perubahan masih bagian Diskusi Proyek, PBI-M5-03 / UC-25.

## 2. Konteks dan Kriteria Penerimaan

FK lama memeriksa keberadaan pesan induk saja. Database harus menolak balasan dari proyek lain, tetapi tetap menerima pesan utama (`NULL`) dan balasan dalam proyek yang sama. Migrasi harus menolak data lama tidak valid tanpa mencoba memperbaikinya.

## 3. Ringkasan

Ganti FK tunggal `parent_id` dengan FK komposit dari `(proyek_id, parent_id)` ke `(proyek_id, id)`. FK lain dan `ON DELETE CASCADE` untuk penghapusan fisik induk tetap berlaku. Rebuild SQLite dijalankan atomik dengan cascade dinonaktifkan sementara sebelum transaksi.

## 4. Berkas & Tabel yang Berubah

Satu migrasi pada `diskusi_proyek`, dua dokumen kontrak K05, satu tes di `PbiM503DiskusiProyekTest`, dan log ini. Tidak ada perubahan endpoint, RBAC, UI, soft delete, dependensi, atau workflow.

## 5. Cara Uji Manual

Migrasikan baseline di PostgreSQL QA baru atau SQLite in-memory. Periksa katalog dan hitung hubungan lintas proyek, termasuk baris soft-deleted. Tambahkan fixture root, balasan valid, dan balasan lintas proyek; pastikan migrasi pertama berhenti tanpa mengubah baris. Singkirkan hanya baris invalid buatan tes, terapkan migrasi, lalu buktikan batas proyek, cascade penghapusan fisik, rollback, dan penerapan ulang. Di SQLite jalankan `PRAGMA foreign_key_check`. Jangan menjalankan operasi fixture ini di database harian.

## 6. Hasil Uji dan Bukti Validasi

- Preflight baseline QA: 0 pesan, 0 induk hilang, 0 lintas proyek; katalog menunjukkan FK tunggal lama. Pengujian upgrade memakai fixture diskusi terpisah, bukan mengandalkan tabel kosong.
- Probe upgrade, rollback dan penerapan ulang: 10 pemeriksaan lulus di PostgreSQL 18.6, 11 di SQLite. Pesan utama, balasan, dan `deleted_at` bertahan setelah upgrade dan rollback.
- Suite Diskusi Proyek di PostgreSQL 18.6: 16 lulus, 189 asersi.
- Regresi SQLite: `7 skipped, 527 passed (4287 assertions)`. Build Node 22: `built in 40.78s`; ESLint tanpa autofix selesai tanpa error; Pint: `{"tool":"pint","result":"passed"}`.

## 7. Catatan Sisa / Ketergantungan ke Modul Lain

Usulan reviewer: Satriya, karena detail Kendala membaca diskusi proyek. Approval formal dan CI PostgreSQL 16 untuk kandidat belum ada.

## 8. Batasan dan Tindak Lanjut

Preflight ini tidak memeriksa database harian atau staging. Sebelum deployment, cek referensi lintas proyek pada target secara read-only dan ukur lock tunggu. Jika ada baris tidak valid, minta PIC memutuskan remediasi. Migrasi ini tidak mengganti aturan domain tentang kedalaman balasan.

### Rekonsiliasi 18 Desember 2026

Balasan memeriksa ulang induk di bawah penguncian proyek. Hasil uji ada di [log rekonsiliasi](2026-12-18-rekonsiliasi-lokal-galih.md).
