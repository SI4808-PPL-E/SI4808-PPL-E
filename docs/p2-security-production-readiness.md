# P2 - Security & Production Readiness JobMate

**Status: baseline P2 terdokumentasi dan terverifikasi pada cakupan QA lokal. Belum siap rilis.** Bukti di sini berasal dari beberapa snapshot worktree, bukan dari satu commit kandidat atau deployment staging. Dokumen ini merupakan handoff verifikasi, bukan pernyataan bahwa perubahan aplikasi sudah masuk branch rilis.

## Hardening yang sudah diverifikasi di QA

- **Akses dan fixture.** Unduhan CV dan dokumen verifikasi mengirim `Cache-Control: private, no-store` dan `X-Content-Type-Options: nosniff` tanpa melonggarkan otorisasi. Seeder demo menolak lingkungan selain `local` dan `testing`; akun demo baru memakai password acak kecuali fixture QA dikonfigurasi secara eksplisit. Jalankan migrasi deployment tanpa `--seed`. Guard tidak mencabut akses akun demo yang sudah ada. [Semgrep](../log/2026-12-16-audit-semgrep.md) dan [Gitleaks](../log/2026-12-16-audit-gitleaks.md).
- **Secret dan CI.** Varian dotenv diabaikan kecuali `.env.example`. Scan ulang Gitleaks pada snapshot 752 file menemukan **0 kecocokan**; histori tidak ditulis ulang. Worktree memuat 11 pin SHA Actions, `contents: read` pada ketiga workflow, dan `persist-credentials: false` di empat checkout. `actionlint` meluluskan ketiga file; verifikasi required checks di GitHub belum terbukti pada commit kandidat. [Audit CI](../log/2026-12-16-audit-semgrep.md).
- **Telemetri.** Pulse nonaktif secara default, tidak aktif di `production`, dan dibatasi untuk Admin aktif saat pilot diaktifkan. Recorder URL outbound, SQL mentah, kunci cache, dan metrik per pengguna tidak diaktifkan. PostgreSQL QA mencatat **4 tes lulus (18 asersi)**; `composer audit --locked` pada tahap ini melaporkan tidak ada advisori. [Audit Pulse](../log/2026-12-16-audit-laravel-pulse.md) dan [runbook](runbook-pulse.md).
- **Pemeliharaan dependensi.** Renovate sudah dikonfigurasi untuk pilot `develop`, tetapi `enabled: false`. Dry run default berhenti dengan `disabled-by-config`; lookup lokal membaca **86 entri di 6 berkas** dan menawarkan pin digest PostgreSQL 16, bukan upgrade mayor. Tidak ada versi paket yang berubah akibat pilot. [Audit Renovate](../log/2026-12-16-audit-renovate.md) dan [runbook](runbook-renovate.md).

## Baseline stabilitas

- **k6:** profil 6 request baca/detik selama 25 detik di PostgreSQL QA lokal. Tanpa OPcache, **85 halaman valid, 66 iterasi terlewat, p95 12.038 ms**; dengan OPcache, **151 halaman valid, 0 iterasi terlewat, p95 398 ms**. Bukan kapasitas produksi atau bukti konkurensi escrow. [Audit k6](../log/2026-12-16-audit-k6.md) dan [runbook](runbook-k6.md).
- **Lighthouse CI:** sweep 17 kombinasi rute/peran mencapai target HTTP 200. Audit ulang tidak lagi menandai ketidaksesuaian nama aksesibel navigasi atau header Tagihan; pengulangan terarah juga tidak lagi menandai kontras Lowongan. Transfer font ikon publik turun dari sekitar **1,15 MB** ke **8,7-9,0 kB**. LCP Dashboard dan CLS Registrasi belum memenuhi ambang diagnostik, dan peringatan chunk Vite di atas 500 kB tetap ada. [Audit Lighthouse CI](../log/2026-12-16-audit-lighthouse-ci.md).
- **Regresi aplikasi:** regresi SQLite terakhir yang dicatat pada tindak lanjut Lighthouse adalah `7 skipped, 553 passed (4608 assertions)`. TypeScript, Prettier terarah, ESLint, Pint, dan build Vite lulus di tahap itu. Angka ini bukan hasil pengujian atas commit penutupan P2. [Bukti regresi](../log/2026-12-16-audit-lighthouse-ci.md).

## Syarat sebelum rilis

1. **CI kandidat:** jalankan gate SQLite, PostgreSQL 16 dan konkurensi escrow, lint/build, audit lockfile, dan smoke browser di commit yang benar-benar akan dirilis. Pastikan required checks dan review PIC sesuai perubahan yang dibawa.
2. **Staging HTTPS:** buktikan `APP_DEBUG=false`, cookie `Secure` dan `HttpOnly`, konfigurasi proxy tepercaya, dan header unduhan privat tetap berlaku melalui reverse proxy atau CDN. Uji akun yang diizinkan dan ditolak; jangan menyimpan nilai cookie atau isi dokumen sebagai bukti. Perluas pemeriksaan akses lintas peran dan kepemilikan objek untuk mutasi yang belum tercakup.
3. **PostgreSQL dan Scheduler:** preflight read-only atas data target, cek role/grant, TLS, lock dan waktu migrasi, lalu lakukan rehearsal migrasi serta pemulihan backup di staging. Buktikan keempat tugas terdaftar benar-benar dieksekusi oleh runner staging. [Deployment PostgreSQL](postgresql-deployment.md) dan [Scheduler](runbook-scheduler.md).
4. **Operasional dan kapasitas:** periksa runtime web, OPcache, worker, antrean, koneksi database, dan beban representatif. Jika mengaktifkan pilot Pulse di staging, uji dashboard dan refresh Livewire lewat proxy internal, ukur overhead dan pertumbuhan penyimpanan, serta dokumentasikan retensi dan rollback.

Aktivasi Renovate menunggu keputusan PM tentang Jira dan branch bot, tetapi bukan syarat fungsional aplikasi untuk rilis. Sampai bukti staging dan commit kandidat tersedia, P2 dapat dipakai untuk melanjutkan review, bukan untuk memberi keputusan go-live.

## Verifikasi ulang lokal

- SQLite in-memory: `7 skipped, 553 passed (4608 assertions)`. PostgreSQL **18.6**: migrasi dan seed fixture sintetis lulus; tes keamanan terarah `4 skipped, 35 passed (286 assertions)`, disusul run terpisah `--fail-on-skipped` untuk konkurensi escrow: `4 passed (71 assertions)`. PostgreSQL 18.6 lokal bukan pengganti gate PostgreSQL 16 di CI.
- PHP **8.4.19** memenuhi `composer check-platform-reqs --lock`. Pint, TypeScript, ESLint tanpa autofix dan build Vite pada Node **22.24.0** lulus. Build masih melaporkan chunk di atas 500 kB. Audit Composer dan npm tidak melaporkan advisori pada saat diperiksa.
- Handoff ini tidak mencakup semua perubahan aplikasi di worktree. Susun kandidat aplikasi dengan scope yang ditinjau PIC sebelum memakai hasil CI sebagai bukti rilis. Push ke `feat/galih` saja tidak memicu pemeriksaan yang dikonfigurasi untuk PR ke `develop`.
- GitHub menampilkan environment `copilot`, bukan staging aplikasi, dan daftar deployment yang diperiksa kosong. Validasi proxy HTTPS, eksekusi Scheduler otomatis, kompatibilitas runtime target, dan review anggota lain belum terbukti.
- Rehearsal lokal `pg_dump` dan `pg_restore` ke database QA kosong berhasil; jumlah dan fingerprint isi baris per tabel cocok. Pembandingan definisi katalog masih berbeda pada enam `CHECK` yang dicetak ulang PostgreSQL dengan cast atau pengelompokan berbeda. Ini tidak menunjukkan kehilangan baris, tetapi bukti kesetaraan constraint dan pemulihan di staging masih terbuka.
