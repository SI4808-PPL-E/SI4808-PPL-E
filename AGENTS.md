# JobMate - Aturan Proyek (baca dulu sebelum mengerjakan apa pun)

## Gambaran
Platform web hybrid untuk mahasiswa/fresh graduate: Mode Freelance (proyek, escrow,
dompet virtual) dan Mode Karier (lowongan, lamaran). Tim 6 orang, Scrum, 2 sprint x 4 minggu.
Spesifikasi lengkap ada di docs/. Jika kode dan docs berbeda, perbarui docs lebih dulu.

## Stack (TR-02 s.d. TR-06)
- PHP 8.3+, Laravel 12/13 (MVC), Eloquent, Form Request, Policy + middleware peran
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

## Penunjuk
- `docs/00-spesifikasi.md` (lintas modul)
- `docs/00-aturan-pengembangan.md` (pemetaan tiket Jira KE-XX & struktur modular monolith)
- `docs/modul-1.md` s.d. `docs/modul-6.md`
- `log/` (catatan perubahan per PR)
- `.github/pull_request_template.md` (template PR)
