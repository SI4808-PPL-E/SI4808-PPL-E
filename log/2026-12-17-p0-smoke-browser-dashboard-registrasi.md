# KE-40 / P0 - Smoke Browser Dashboard dan Registrasi

## 1. Prompt, Konteks, dan Interaksi

Galih meminta melanjutkan pekan 3 dengan smoke browser terpisah setelah runner k6 masuk `develop`. Baseline aplikasi: `4ae618b`.

## 2. Konteks dan Kriteria Penerimaan

Validasi Dashboard setelah login per peran dan pembukaan formulir Registrasi pada layar sempit. Catat sampel LCP dan CLS yang bisa diulang, tanpa menetapkan SLO atau gate performa baru.

## 3. Ringkasan

Mode `browser` memakai launcher, database PostgreSQL sintetis baru, dan penjagaan loopback dari runner QA. Chromium mengukur navigasi, memeriksa peran Dashboard, serta memilih Freelancer lewat keyboard dan mengisi email tanpa mengirim Registrasi.

## 4. Berkas & Tabel yang Berubah

Skrip `tests/Browser/dashboard-register.mjs`, perubahan launcher dan router QA di `tests/Load`, runbook browser, tautan dari runbook k6, pemetaan tiket, dan log ini. Tidak ada perubahan kode aplikasi, tampilan, dependensi, tabel, atau workflow.

## 5. Cara Uji Manual

Ikuti `docs/runbook-browser-smoke.md` dari checkout QA. Jalankan tiga sampel per rute/peran; periksa versi runtime, konfigurasi, dan angka tiap sampel di `summary.json`. Jangan gunakan database harian.

## 6. Hasil Uji dan Bukti Validasi

- Playwright 1.56.1, Chromium 141.0.7390.37 headless, Node 22.24.0, viewport 390 x 844, HTTP cache nonaktif, OPcache aktif, tanpa throttling tambahan. Fixture memakai PostgreSQL 18.6 QA.
- 12/12 sampel lulus: 9 navigasi Dashboard dengan peran yang benar dan 3 alur pembukaan/pengisian formulir Registrasi tanpa submit.
- LCP Admin: `1340, 1160, 1280 ms`; Klien: `852, 1264, 1100 ms`; Freelancer: `1004, 2280, 892 ms`. CLS Registrasi: `0.0568, 0.0568, 0.0568`.
- Regresi launcher k6: smoke `18/18` pemeriksaan, `15/15` pasangan rute/peran, 0 kegagalan baca.
- `node --check`, parser Python, ESLint tanpa autofix, dan Pint pada router QA lulus.

## 7. Catatan Sisa / Ketergantungan ke Modul Lain

Task teknis `KE-40`. Reviewer yang diminta: Rafsan sebagai PIC autentikasi dan Dashboard.

## 8. Batasan dan Tindak Lanjut

Hasil adalah baseline lokal, bukan staging atau pengukuran pengguna nyata. Jangan bandingkan angka ini langsung dengan Lighthouse ber-throttling. Tidak ada perubahan produk atau pengulangan regresi aplikasi penuh; cakupan pengujian fokus pada runner dan jalur browser yang berubah.
