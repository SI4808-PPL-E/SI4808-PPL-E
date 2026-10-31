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

## Git dan Alur Kerja
- Cabang: `main`, `develop`, dan cabang tetap per orang: `feat/<nama>` (contoh: `feat/rafsan`, `feat/dawai`, `feat/galih`, `feat/noval`, `feat/dimas`, `feat/satriya`). Setiap anggota tim HANYA memiliki 1 branch tetap (bukan per PBI).
- Commit: `<kode-pbi>: <ringkasan>` (contoh: `PBI-M1-01: tambah upload foto dan deskripsi profil`)
- Ambil PBI sesuai PIC, kerjakan di cabang tetap masing-masing, uji alur normal dan alur gagal
- Pull request ke `develop`, ditinjau minimal 1 anggota lain, memakai template PR (`.github/pull_request_template.md`)
- Catat perubahan di `log/` sebelum merge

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
- `docs/modul-1.md` s.d. `docs/modul-6.md`
- `log/` (catatan perubahan per PR)
- `.github/pull_request_template.md` (template PR)
