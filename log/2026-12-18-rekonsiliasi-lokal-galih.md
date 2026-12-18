# Rekonsiliasi lokal feat/galih dengan develop

## 1. Prompt, Konteks, dan Interaksi

Pada 18 Desember 2026 Galih meminta penggabungan selektif perubahan lokal dengan hasil kerja tim. Basis integrasi adalah commit `3c7cb80` yang sudah mencakup PR #90 dan #91. Stash `72efee7` dan salinan ZIP dipertahankan.

## 2. Konteks dan Kriteria Penerimaan

Klien pemilik proyek berjalan dapat meninjau kiriman terbaru satu kali. Keputusan per kiriman tidak melepas escrow. Permintaan revisi menghalangi Done sampai ada bukti pengganti. Akses draf rencana kerja dan syarat penyelesaian proyek mengikuti versi tim. M5-05 masih berstatus usulan tanpa tiket Jira.

## 3. Ringkasan

Integrasi mencakup tinjauan bukti, validasi bobot dan histori milestone, pengurangan kueri analitik dan lowongan, kuota bookmark, penguncian Admin aktif, serta transaksi profil dan penghapusan berkas privat setelah commit. Dashboard Admin memakai aset latar statis dan navigasi dari konfigurasi modul.

## 4. Berkas & Tabel yang Berubah

- M1 dan M2 mencakup layanan profil, portofolio, CV, kelola akun dan analitik. Penghapusan berkas menggunakan PrivateFileCleanupService yang juga dipakai pengumuman M6.
- M3 mencakup BookmarkController, UpdateCatatanBookmarkRequest, LowonganService dan halaman lowongan tersimpan.
- M5 mencakup rute, request, policy, model, controller, service, halaman proyek dan dialog bukti. Migrasi menambah kolom nullable `submission.diterima_klien_pada`.
- Dashboard Admin, tipe form React dan aturan ESLint diperbarui. ESLint mengecualikan artefak uji di `storage/framework/testing` yang sebelumnya menghasilkan 4.925 temuan dari salinan aplikasi.

## 5. Cara Uji Manual

1. Kirim bukti sebagai Freelancer lalu minta revisi sebagai Klien. Coba tandai Done sebelum mengirim pengganti dan pastikan ditolak.
2. Kirim pengganti, periksa kriteria dan terima hasil. Muat ulang, periksa histori dan pastikan tidak ada pembayaran atau keputusan kedua.
3. Pastikan pengguna lain tidak dapat mengambil keputusan. Uji penggantian berkas saat audit gagal dan saat disk tidak dapat menghapus berkas lama.

## 6. Hasil Uji dan Bukti Validasi

- `php artisan test` SQLite menghasilkan `7 skipped, 550 passed (4489 assertions)`. Setelah integrasi akhir profil akun, uji ulang ProfileUpdateTest dan TinjauanMilestoneTest menghasilkan `8 passed (91 assertions)`.
- PostgreSQL 18 lokal menggunakan database baru untuk tiap rangkaian. Migrasi dan seed keluar dengan kode 0. Uji konkurensi dan validasi target mula-mula menghasilkan `1 failed, 8 passed` pada pemeriksaan waktu tunggu dua Admin. Uji ulang terpisah menghasilkan `9 passed (79 assertions)`. Uji PostgreSQL lainnya termasuk tinjauan bukti menghasilkan `5 passed (82 assertions)`. Seluruh tujuh skenario yang dilewati SQLite tercakup.
- Pint menghasilkan `{"tool":"pint","result":"passed"}`. TypeScript dan lint tanpa perbaikan otomatis keluar dengan kode 0.
- Windows memblokir modul native Rollup. Build Node 22.24.0 dengan implementasi WebAssembly Rollup 4.71.1 di luar repositori menghasilkan `built in 25.48s`. Lockfile proyek tidak diubah.
- Chromium 390 × 844 memeriksa Dashboard tiga peran dan Registrasi masing-masing tiga kali. Uji tambahan pada proyek memperoleh HTTP 200, selisih lebar konten dialog 0 piksel, dan 0 tombol penerimaan tersisa setelah penerimaan di ponsel dan pemuatan ulang di desktop 1366 × 820.

## 7. Catatan Sisa / Ketergantungan ke Modul Lain

Implementasi tim untuk TalentaService, escrow, keputusan kendala dan runner QA dipertahankan. Eksperimen WebGL, dependensi Pulse, Boost dan Debugbar, serta perubahan workflow tetap dalam cadangan. Tidak ada perubahan pada database harian. Pemeriksaan status menunjukkan migrasi indeks lowongan pada lamaran, FK proyek ke lamaran, dan FK induk diskusi masih tertunda di sana.

## 8. Batasan dan Tindak Lanjut

Hasil ini masih lokal. UAT anggota kedua dan persetujuan untuk rilis belum terdokumentasi karena sesi ini hanya mencakup integrasi dan pengujian mandiri. Periksa kembali kestabilan tes konkurensi di CI dan pisahkan perubahan sesuai PBI sebelum pengajuan PR.
