# Audit P2 - Semgrep dan hardening JobMate

## Temuan dan prioritas

1. **Tinggi jika seeding dijalankan saat deploy - akun fixture ikut seeder bawaan.** `DatabaseSeeder` memanggil `PbiM501Seeder` tanpa pembatasan lingkungan; seeder tersebut menyediakan kredensial tetap untuk akun fixture. Tidak diperiksa apakah seeder pernah dijalankan pada database produksi. Pisahkan seeding data referensi dari fixture, batasi fixture ke lingkungan pengembangan/QA yang eksplisit, dan verifikasi konfigurasi deploy sebelum rilis. Jangan menyalin kredensial ke log audit.
2. **Sedang - 11 langkah GitHub Actions memakai tag yang dapat berubah.** Tiga workflow lokal memakai tag versi untuk checkout, setup PHP, atau setup Node. `tests.yml` juga tidak menetapkan `permissions` secara eksplisit; hak token efektif bergantung pada konfigurasi GitHub. Gunakan commit SHA yang ditinjau dan hak minimum sambil mempertahankan required checks. Ini temuan hardening, bukan bukti kompromi CI.
3. **Sedang - kebijakan cache unduhan privat belum konsisten.** CV dan dokumen verifikasi tidak menetapkan `Cache-Control: private, no-store` secara eksplisit, berbeda dari bukti kerja dan unduhan bukti Kendala. Otorisasi tetap ada: unduh CV memanggil Gate; route dokumen verifikasi dibatasi pada Admin. Samakan kebijakan header dan uji respons melalui staging/proxy. Audit ini tidak membuktikan cache publik atau akses tanpa izin.
4. **Verifikasi deploy - konfigurasi sesi dan debug.** `.env.example` adalah konfigurasi pengembangan dan mengaktifkan debug. `config/session.php` membaca `SESSION_SECURE_COOKIE` tanpa mewajibkan nilai. Periksa `APP_DEBUG=false`, atribut cookie `Secure` dan `HttpOnly`, HTTPS, dan konfigurasi proxy pada staging; nilainya tidak diperiksa pada produksi.

## Cakupan dan hasil scanner

- Semgrep 1.189.0, CLI Linux (WSL). Panduan `semgrep` dan `code-security` dibaca dari upstream resmi pada commit `68177b8830f96cd9d10dacbb14dde2566360503d`. Windows Application Control menolak executable CLI native; scan dijalankan dengan distribusi Linux dalam lingkungan terisolasi.
- Sapuan statis pada snapshot source lokal dari keenam modul, autentikasi, Dashboard, konfigurasi dan CI. Snapshot mengambil source terlacak serta source baru yang tidak diabaikan Git, tidak menyertakan `.env` aktif, dependensi, storage, atau build. Semgrep tidak memindai seluruh berkas tes secara default; tidak mencakup histori Git, advisory dependensi, runtime atau infrastruktur produksi. Metrik dan pemeriksaan versi otomatis dimatikan. Tidak ada source yang dikirim ke Semgrep Cloud.
- Ruleset `security-audit` saja: **23 aturan berjalan, 516 target, 0 kecocokan**. Cakupan PHP spesifik tidak ada pada run awal ini.
- Gabungan `security-audit`, `php`, `github-actions`, dan tiga aturan tinjauan lokal: **264 aturan dimuat, 60 berjalan pada 516 target** (termasuk 322 PHP, 156 TS/TSX, 5 YAML). **29 kecocokan mentah pada 18 lokasi**: 11 langkah CI terdeteksi dua aturan, 6 lokasi raw HTML, 1 query raw. Label `blocking` adalah metadata scanner, bukan 29 kerentanan. Satu parsing parsial di `spatial-showcase.tsx:128`; file tidak dianggap tercakup penuh.
- **Triase:** enam lokasi `dangerouslySetInnerHTML` menerima label pagination Laravel pada jalur yang diperiksa, bukan teks pengguna. Query tren Analitik memakai nama kolom dari literal internal pada setiap pemanggil; tidak ada bukti input pengguna mengubah SQL. Keduanya layak dipantau, bukan XSS atau SQL injection terkonfirmasi.

## Artefak dan batas tindak lanjut

JSON, log dan salinan aturan tersedia lokal di `.git/jobmate-design-upstreams/semgrep-p2/`. SHA-256 `security-audit.yml`: `ad8026f1e25f3150466cd2c1c0097dac8e0c099c5118d7dcd0eed28cbc0e4bcf`.

Audit statis dan inspeksi manual saja. Tidak ada uji exploit, database yang dibuka atau dimigrasikan, ataupun perubahan kode aplikasi, dependensi dan workflow. Tidak ada klaim siap rilis. Perbaiki pemisahan seeder terlebih dahulu; koordinasikan `DatabaseSeeder.php` dan workflow dengan PM karena keduanya termasuk berkas bersama.

## Tindak lanjut implementasi

- Tiga seeder akun demo (Lowongan, Workspace, Escrow) kini memeriksa lingkungan sebelum membaca atau menulis data. Hanya `local` dan `testing` yang diizinkan. `DatabaseSeeder.php` tetap tidak berubah; staging dan produksi harus migrasi tanpa `--seed`. Guard tidak menghapus akun demo yang mungkin sudah ada.
- Unduhan CV dan dokumen verifikasi sekarang mengirim `Cache-Control: private, no-store` serta `X-Content-Type-Options: nosniff`. Policy, pembatasan peran, dan unduhan sebagai lampiran tidak berubah.
- [Panduan deployment](../docs/postgresql-deployment.md) mencatat pemisahan fixture dari rollout, pengaturan debug/cookie, serta pemeriksaan respons di balik proxy. Perilaku proxy dan nilai konfigurasi staging belum diverifikasi.
- Enam skenario regresi gagal sebelum implementasi. Setelah perubahan: **SQLite 547 lulus, 7 dilewati (4.581 asersi)**; migrasi dan seeding berhasil pada PostgreSQL QA kosong, lalu **24 tes terarah lulus (249 asersi)**. Pint, ESLint tanpa autofix, dan build Vite lulus; peringatan chunk di atas 500 kB tetap ada. Database harian tidak disentuh.
- Pada tahap implementasi awal, perubahan workflow ditunda sampai disetujui PM.

## Hardening workflow setelah persetujuan PM

- Sebelas referensi action pada `lint.yml`, `test.yml` dan `tests.yml` dipin ke commit yang cocok dengan tag rilis upstream: `actions/checkout` v4.4.0, `actions/setup-node` v4.4.0, dan `shivammathur/setup-php` 2.40.0. Commit untuk tag beranotasi `setup-php` diverifikasi melalui dereferensi tag.
- Semua workflow memakai `contents: read`; empat langkah checkout memakai `persist-credentials: false`. Job, trigger, dan langkah pengujian yang lain tetap sama.
- `actionlint` 1.7.12 lulus untuk ketiga workflow. Perbandingan YAML terhadap salinan worktree sebelum perubahan memastikan tidak ada perubahan konfigurasi lain. GitHub Actions belum dijalankan pada commit kandidat; tidak ada commit, push, atau perubahan branch protection.
- [Prosedur bukti staging](../docs/postgresql-deployment.md#bukti-staging-di-balik-proxy) siap dipakai. Hostname HTTPS staging belum dikonfirmasi, sehingga pengujian aktual belum dijalankan.
