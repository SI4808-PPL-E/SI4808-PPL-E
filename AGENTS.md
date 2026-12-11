# JobMate - Aturan Proyek (baca dulu sebelum mengerjakan apa pun)

## Gambaran
Platform web hybrid untuk mahasiswa/fresh graduate: Mode Freelance (proyek, escrow,
dompet virtual) dan Mode Karier (lowongan, lamaran). Tim 6 orang, Scrum, 2 sprint x 4 minggu.
Spesifikasi lengkap ada di docs/. Jika kode dan docs berbeda, perbarui docs lebih dulu.

Acuan utama pembagian modul, PIC, scope PBI, dan sprint adalah
`Proposal_Jobmate/Kelompok B_B Proposal PPL_V02.md` sesuai arahan PM (Galih).
Nomor tiket Jira mengikuti `docs/00-aturan-pengembangan.md` yang diperbarui PM.
Hanya ada **2 sprint pengembangan**; Sprint 0 adalah persiapan dan tidak dihitung.
Autentikasi dan dashboard merupakan fitur wajib, di luar 24 PBI (14 + 10).

Standar lingkungan dan keputusan lintas PIC: `docs/00-keputusan-pm.md`. Gunakan Node.js 22.x, `composer install`, dan `npm ci`; jangan menjadikan batas luas PHP ^8.2 pada composer.json sebagai bukti kompatibilitas lockfile dengan PHP 8.2/8.3.

## Stack (TR-02 s.d. TR-06)
- PHP 8.4.x (minimal 8.4.1), Laravel 12 (MVC), Eloquent, Form Request, Policy + middleware peran
- React 19 + Inertia.js, Tailwind CSS 4, shadcn/ui (grafik: Recharts), Vite
- PostgreSQL 16+, migration + seeder; uang memakai tipe NUMERIC
- Autentikasi bawaan Laravel (starter kit React), session driver = database
- Berkas di disk privat Laravel, diakses lewat controller yang memeriksa hak akses
- Uji: Pest/PHPUnit + UAT manual per sprint

## Aturan Keras
1. Satu PBI = satu tujuan bisnis. Jangan menambah fitur di luar PBI yang dikerjakan.
2. Registrasi, login, logout, dan dashboard adalah fitur wajib, bukan PBI.
3. Sistem TIDAK memiliki notifikasi apa pun. Perubahan status cukup terlihat di halaman terkait.
4. Tiga peran: Admin, Klien, Freelancer. Hak akses dijaga middleware + Policy; pengguna hanya
   mengakses datanya sendiri.
5. Logika bisnis di service, bukan di controller. Validasi lewat Form Request.
6. Parameter bisnis (kuota, rentang bulan tingkat, biaya layanan, batas waktu, retensi dokumen)
   dan master data dibaca lewat satu service pengaturan. Dilarang hardcode.
7. Tabel hanya menyimpan jalur berkas (file_path, foto_path). Hapus data = hapus berkas fisik.
8. Perubahan penting dicatat di log_aktivitas (data lama dan baru).
9. Dilarang membuat PBI/fitur yang mirip atau bentrok dengan PBI anggota lain.
10. Seluruh logika domain modul berada di `app/Modules/{Domain}/` (Controllers, Requests,
    Services, Models, Enums). Pesan commit wajib mengikuti format
    `KE-<NOMOR_TIKET> <type>(<scope>): <deskripsi singkat>` dan judul PR wajib mengikuti
    format `[KE-<NOMOR_TIKET>] <Kode PBI>: <Nama Fitur>`, sesuai pemetaan sprint di
    `docs/00-aturan-pengembangan.md`.

## File Bersama (Hotspot) — Jangan Diubah Sembarangan
File berikut adalah titik temu semua developer. Hanya PM yang boleh mengubahnya:

| File | Aturan |
|---|---|
| `routes/web.php` | Aggregator saja. Tambahkan rute di `routes/modul<N>.php` milik modul Anda. |
| `app/Providers/AppServiceProvider.php` | Jangan daftarkan Policy manual. Laravel menemukan Policy otomatis selama mengikuti konvensi `App\Policies\{Model}Policy` atau `App\Modules\{Modul}\Policies\{Model}Policy`. |
| `resources/js/components/app-sidebar.tsx` | Jangan tambah menu di sini. Tambahkan di `resources/js/config/navigation/modul<N>.ts`. |
| `database/seeders/DatabaseSeeder.php` | Koordinasi dengan PM sebelum menambah seeder. |
| `resources/js/types/index.ts` | Tipe global; koordinasi dengan PM sebelum mengubah. |

Jika terpaksa menyentuh file hotspot, hubungi PM (Galih) lebih dulu untuk koordinasi.

## Git dan Alur Kerja
- Cabang: `main`, `develop`, dan cabang tetap per orang: `feat/<nama>` (contoh: `feat/rafsan`, `feat/dawai`, `feat/galih`, `feat/noval`, `feat/dimas`, `feat/satriya`). Setiap anggota tim HANYA memiliki 1 branch tetap (bukan per PBI).
- Commit: `KE-<NOMOR_TIKET> <type>(<scope>): <deskripsi singkat>`.
  Contoh: `KE-11 feat(workspace): implement task and milestone CRUD`.
- Judul PR: `[KE-<NOMOR_TIKET>] <Kode PBI>: <Nama Fitur>`.
  Contoh: `[KE-11] PBI-M5-01: Pengelolaan Milestone dan Task Proyek`.
  Pemetaan sprint dan PBI ada di `docs/00-aturan-pengembangan.md`.
- Ambil PBI sesuai PIC, kerjakan di cabang tetap masing-masing, uji alur normal dan alur gagal
- Pull request ke `develop`, ditinjau minimal 1 anggota lain, memakai template PR (`.github/pull_request_template.md`)
- Catat perubahan di `log/` sebelum merge

### Alur Git Harian
- Sebelum mulai coding: `git pull origin develop` (atau `git merge origin/develop` bila branch sudah ada).
- Sebelum push / buka PR: `git merge origin/develop`, lalu selesaikan konflik di lokal.
- Setelah PR anggota lain di-merge, PM mengumumkan "develop diperbarui"; semua anggota wajib pull.
- Selesaikan konflik di lokal, bukan di editor web GitHub.

## Aturan Khusus Agen AI (Cursor, Claude Code, Devin, dll.)

Aturan ini berlaku untuk setiap agen yang bekerja di repo ini, siapa pun anggotanya.

### Sebelum mulai
1. Baca AGENTS.md, docs/00-aturan-pengembangan.md, dan docs/modul-N.md yang
   relevan. Jika dua sumber bertentangan, BERHENTI, kutip kedua sisi, dan
   tanya pemilik tugas. Jangan memilih sendiri.
2. Jalankan `git fetch origin` dan `git merge origin/develop` di branch tetap
   anggota. Jika konflik, BERHENTI dan laporkan. Jangan menyelesaikan sendiri.
3. Pastikan hook commit aktif (`npm ci` sudah dijalankan). Jika hook tidak
   terpasang, minta anggota menjalankan `npm ci` dan periksa core.hooksPath. Jangan menebak.

### Commit dan Git
4. Format commit: `KE-<nomor> <type>(<scope>): <deskripsi>`. Nomor tiket
   mengikuti docs/00-aturan-pengembangan.md.
5. DILARANG memakai `--no-verify` atau cara lain melewati hook. Jika commit
   ditolak, perbaiki pesannya.
6. Agen hanya boleh menjalankan `git push` dengan izin eksplisit dari anggota tim, ke branch tetap anggota yang bersangkutan. Jangan push langsung ke `develop` atau `main`; ajukan perubahan lewat PR.
7. DILARANG rebase, amend, reset, atau force push pada commit yang sudah ada
   di origin. Koreksi dilakukan lewat commit baru.
8. Hanya `git add` berkas yang termasuk tugas. Jangan memakai `git add .` atau
   `git add -A`. Folder atau berkas tak terlacak di luar tugas dibiarkan.

### Berkas yang tidak boleh diubah tanpa instruksi PM
9. package.json, package-lock.json, .husky/, commitlint.config.cjs,
   .github/workflows/, .github/pull_request_template.md, serta berkas hotspot
   (routes/web.php, AppServiceProvider.php, app-sidebar.tsx, DatabaseSeeder.php,
   resources/js/types/index.ts). Jika tugas memaksa menyentuhnya, BERHENTI dan
   tanyakan.

### Pengujian dan bukti
10. CI memakai SQLite dan PHP 8.4, dan tidak menjalankan PostgreSQL. CI hijau
    bukan bukti migrasi aman. Wajib jalankan `php artisan migrate:fresh --seed`
    di PostgreSQL lokal, lalu `php artisan test`, `npm run build`,
    `npm run lint`, dan `./vendor/bin/pint --test`.
11. Laporkan hasil mentah perintah (output, jumlah tes), bukan hanya kesimpulan
    "lolos" atau "valid". Jangan menyatakan sesuatu "sudah disetujui tim" tanpa
    sumber tertulis.

### Log dan Pelaporan Harian
12. Setiap PBI wajib punya log di log/ sesuai log/TEMPLATE.md (8 bagian), ikut
    di commit/PR yang sama. Jangan mengarang interaksi; tulis "Tidak
    terdokumentasi" beserta alasannya bila memang tidak ada. Jangan mencatat
    password, token, atau kredensial seeder; pakai [REDACTED].
13. Pelaporan Harian Slack: Jalankan `php artisan report:slack` di akhir sesi pengembangan untuk melaporkan rangkuman commit dan status pengujian secara otomatis ke channel Slack tim. Pastikan `SLACK_WEBHOOK_URL` telah disetel di `.env`.

## Definition of Done
Fitur sesuai kriteria penerimaan; lolos uji fungsional oleh pembuat dan 1 anggota lain
(kuota lamaran dan transaksi dana: tambah uji otomatis); digabung ke `develop` lewat PR
yang ditinjau; didemonstrasikan di Sprint Review.

## Perintah Pengembangan Cepat
- Jalankan server: `composer run dev` atau `php artisan serve` & `npm run dev`
- Build frontend: `npm run build`
- Format frontend: `npm run format` | Lint frontend: `npm run lint`
- Uji backend: `php artisan test`
- Format PHP: `./vendor/bin/pint`
- Laporan Daily Slack: `php artisan report:slack` (otomatis kirim rangkuman commit harian & status pengujian ke Slack tim)

## Penunjuk
- `docs/00-spesifikasi.md` (lintas modul)
- `docs/00-aturan-pengembangan.md` (pemetaan tiket Jira KE-XX & struktur modular monolith)
- `docs/modul-1.md` s.d. `docs/modul-6.md`
- `log/` (catatan perubahan per PR)
- `.github/pull_request_template.md` (template PR)

<!-- antislop:start -->
## antislop
For UI, copy, people, mobile layout, or code comments work, read these installed skill files directly (use these paths even if a same-named global skill exists):
- Core filter, always on: `antislop`: `.agents/skills/antislop/SKILL.md`
Before starting, follow the core's "Two Usage Modes" section in strict order: explicit session instruction first, then global preference, then ask. A session instruction always wins. For a resolved mode, say `antislop active: <mode> (session override).` or `antislop active: <mode> (global preference).` once before presenting findings or making edits, using the actual mode and source. Acknowledging the user's request without naming the source does not replace this notice.
Only an explicit choice of antislop during or after selects a session mode. A request to review, audit, or avoid file edits does not select a mode; read the global preference in that case. Another skill's mode does not select antislop's mode.
If the mode is unresolved, ask during/after and end the response; wait for the answer before any UI review, planning, or concept. For read-only tasks, put the active-mode notice only at the start of the final answer, never in progress messages. For editing tasks, announce before the first edit and omit it from the final answer.
To update antislop later: `npx antislop-ai --update`, or run `npx antislop-ai` and pick Overwrite them.
<!-- antislop:end -->
