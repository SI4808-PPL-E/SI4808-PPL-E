# KE-29 - Sinkronisasi implementasi hardening P2

- **Tanggal**: 2026-12-17
- **Rujukan**: KE-29 / PBI-M2-05 (CV privat); audit P2 lintas modul

## 1. Prompt, konteks, dan interaksi

PM meminta fokus pada QA lokal dan sinkronisasi repo sebelum rilis. Dokumentasi P2 sudah masuk repo, tetapi sebagian implementasi belum masuk kandidat Git.

## 2. Konteks dan kriteria penerimaan

Ambil perubahan dari snapshot lokal tanpa menimpa worktree harian atau menyertakan fitur lain. Pertahankan trigger, job, dan langkah CI yang sudah ada.

## 3. Ringkasan

Guard menolak seeder demo di luar `local` dan `testing`. Password fixture baru acak kecuali disetel melalui `JOBMATE_DEMO_PASSWORD` secara lokal. Seeder ulang tidak merotasi akun lama. Unduhan yang diizinkan memakai `private, no-store` dan `nosniff`.

## 4. Berkas dan tabel

Tiga seeder demo, konfigurasi fixture, aturan dotenv/Gitleaks, dua jalur unduhan privat dan tesnya, serta tiga workflow. Tidak ada perubahan migrasi, manifest, lockfile, atau data.

## 5. Cara uji

Gunakan SQLite in-memory untuk tes seeder dan unduhan. Verifikasi penolakan staging/produksi, password akun baru, tidak ada rotasi akun lama, serta header dan otorisasi unduhan. Jangan menjalankan `--seed` sebagai bagian dari deployment.

## 6. Hasil dan batas verifikasi

Regresi SQLite terarah: 9 lulus (48 asersi). Pint untuk berkas PHP yang diubah lulus.

Perbandingan YAML memastikan hanya delapan `uses`, tiga checkout, dan izin token yang berubah. Tiga SHA unik cocok dengan tag rilis upstream. Gitleaks tidak menemukan kecocokan pada `database/` di checkout kandidat. CI remote perlu dijalankan pada PR.

## 7. Ketergantungan

Review PIC dan pemeriksaan PR. Pulse, job PostgreSQL 16, dan perubahan desain tetap terpisah dari patch ini.

## 8. Batasan dan tindak lanjut

Pantau temuan P2 berdasarkan commit kandidat, bukan hanya isi dokumentasi. Guard tidak menonaktifkan akun demo yang mungkin sudah ada.
