# Log Perubahan PBI

- **Tanggal**: 2026-11-04
- **Penulis (PIC)**: Noval Ariadi
- **Kode PBI / UC**: PBI-M2-03 / KE-6 / UC-33
- **Branch**: feat/noval

---

## 1. Prompt, Konteks, dan Interaksi

| Waktu | Pihak | Prompt / Permintaan | Konteks yang Diberikan | Respons / Keputusan | Tindakan / Bukti |
|---|---|---|---|---|---|
| 2026-11-04 (jam tidak terdokumentasi) | Pengguna / PM | Menyetujui S1 backend pengaturan non-tingkat dan meminta S2/S3 tetap belum dikerjakan. | D1–D4; nilai dan pemilik parameter; batas file yang boleh disentuh. | Nilai pada log dan dokumentasi ditandai “keputusan PM, bukan proposal”; key ditandai asumsi tim; S2/S3 tidak dikerjakan. | Implementasi S1 saja; tidak ada commit atau push. |
| 2026-11-04 (jam tidak terdokumentasi) | Pengguna / PM | Menetapkan keputusan lanjutan untuk log audit, urutan seeder, koordinasi S2, dan batas scope sesi. | Arahan PM terbaru pada percakapan KE-6. | Keputusan dicatat sebagai keputusan PM, bukan proposal; kontrak audit tidak diubah; S2 menunggu kesepakatan dengan Rafsan dan Dimas; session 30 menit di luar scope KE-6. | Dokumentasi Modul 2 dan log diperbarui saja; tidak ada perubahan kode atau migrasi audit. |
| 2026-11-04 (jam tidak terdokumentasi) | Pengguna / AI | Menjalankan verifikasi S1 setelah lingkungan disiapkan. | PHP 8.4.27, Node 22, dependency terpasang, GD diaktifkan pada PHP portable. | Awalnya tes tampilan gagal karena manifest Vite belum dibuat; setelah build, entry React `admin/konfigurasi/index` belum ada. Tes tampilan memakai `withoutVite()` sesuai izin terbatas. | Tes fokus 9 lulus; suite penuh 161 lulus. Tidak ada perubahan halaman React. |
| 2026-11-04 (jam tidak terdokumentasi) | AI | Menindaklanjuti Pint --test yang gagal. | Pint menandai delapan berkas S1 untuk line ending dan style. | Pint diterapkan hanya pada delapan berkas yang diizinkan; Pint --test berikutnya lulus. | ESLint dijalankan tanpa --fix; lint tidak mengubah status repository. |
| 2026-11-20 (jam tidak terdokumentasi) | Pengguna / AI | Meminta verifikasi PostgreSQL untuk KE-6 dan memasukkan kredensial hanya ke `.env` lokal. | Database tes terisolasi `jobmate_pg_test`; password tidak dicatat. | Memakai PHP 8.4.27 dan PostgreSQL 18.6; migrasi destruktif dibatasi ke database tes. | `migrate:fresh --seed` dan suite PostgreSQL dijalankan; setelah build Vite, 172 tes lulus dan 1 dilewati. |

Tidak ada interaksi reviewer yang terdokumentasi.

## 2. Konteks dan Kriteria Penerimaan

- **Masalah / tujuan bisnis**: Admin dapat membaca dan mengubah parameter non-tingkat tanpa hardcode, dengan tipe nilai tervalidasi dan perubahan terlacak.
- **Dokumen acuan**: `AGENTS.md`, `docs/00-aturan-pengembangan.md`, `docs/00-spesifikasi.md` (NFR-12/14/16, TR-10), `docs/modul-2.md` (PBI-M2-03/UC-33), Proposal JobMate, serta keputusan PM tanggal 2026-11-04.
- **Kriteria penerimaan**: tabel `pengaturan_sistem`; pembacaan banyak key; persentase desimal tanpa float; nilai hari integer minimal 1 (asumsi tim); update memakai transaksi dan `lockForUpdate`; audit data lama/baru; hanya Admin; seeder idempoten dan tidak menimpa nilai Admin.

## 3. Ringkasan

S1 menambah tabel `pengaturan_sistem`, model, `ConfigurationService`, Form Request, controller Admin, rute Modul 2, seeder mandiri, dan feature test. Rumus biaya tetap milik Modul 6; penghitungan tenggat tetap milik Modul 4/6.

## 4. Berkas & Tabel yang Berubah

### Tabel Database (Migrations / Seeders)
- `database/migrations/2026_11_04_000001_create_pengaturan_sistem_table.php`
- `database/seeders/PengaturanSistemSeeder.php` (tidak didaftarkan ke `DatabaseSeeder`)

### Backend (Models, Services, Controllers, Form Requests, Policies)
- `app/Modules/Konfigurasi/Models/PengaturanSistem.php`
- `app/Modules/Konfigurasi/Services/ConfigurationService.php`
- `app/Modules/Konfigurasi/Requests/UpdatePengaturanSistemRequest.php`
- `app/Modules/Konfigurasi/Controllers/PengaturanSistemController.php`
- `routes/modul2.php`
- Policy khusus tidak ditambahkan; rute memakai middleware `auth` dan `role:Admin`.

### Frontend (Pages, Components, Types)
- Tidak ada perubahan. Halaman React belum dibuat; pengecekan keberadaan halaman Inertia dimatikan hanya di tes.

### Dokumentasi dan Log
- `docs/modul-2.md`
- `docs/00-aturan-pengembangan.md`
- `log/2026-11-04-pbi-m2-03-konfigurasi.md`

## 5. Cara Uji Manual

### Alur Normal (Happy Path)
1. Login sebagai Admin dan buka `GET /admin/konfigurasi`; periksa daftar key dan tipe.
2. Ubah satu nilai melalui `PUT /admin/konfigurasi/{kunci}`; pastikan nilai tersimpan dan log lama/baru dibuat.

### Alur Gagal (Sad/Edge Path)
1. Kirim nilai kosong, negatif, hari pecahan, persentase di luar 0–100, atau key tidak dikenal; pastikan validasi menolak.
2. Akses endpoint sebagai Klien/Freelancer (403) dan sebagai tamu (redirect login).

## 6. Hasil Uji dan Bukti Validasi

- **Awal verifikasi**: tes Inertia gagal karena `public/build/manifest.json` belum ada. Setelah `npm run build` berhasil, tes halaman Admin gagal karena entry `resources/js/pages/admin/konfigurasi/index.tsx` tidak ada. Atas izin pengguna, tes halaman memakai `$this->withoutVite()`; pengecekan keberadaan halaman Inertia tetap dinonaktifkan hanya di tes.
- `npm.cmd run build`: berhasil; Vite 6.1.1 mentransformasi 2028 modules dan selesai dalam 6.72s. `public/build/manifest.json` diabaikan Git.
- `php.exe artisan test --filter=PengaturanSistemTest` dengan PHP 8.4.27: `9 passed (50 assertions)`.
- Setelah GD diaktifkan pada `C:\Users\afria\AppData\Local\Programs\php-8.4.27\php.ini`, `php.exe artisan test --filter=PengumumanTest`: `7 passed (23 assertions)`. Sebelumnya 3 tes gagal karena `LogicException: GD extension is not installed.`
- `php.exe artisan test` penuh: `161 passed (764 assertions)`.
- Pint awalnya gagal pada 8 berkas S1 dengan fixer `line_ending`, `single_blank_line_at_eof`, `braces_position`, `single_line_empty_body`, `class_definition`, `unary_operator_spaces`, `not_operator_with_successor_space`, dan `indentation_type`. Pint dijalankan tanpa `--test` hanya pada 8 berkas yang diizinkan; Pint `--test` seluruh repo kemudian menghasilkan `passed`.
- `npx eslint .`: wrapper PowerShell `npx` diblokir execution policy; padanannya `npx.cmd eslint .` dijalankan tanpa `--fix` dan selesai tanpa output/error. `git status --short` sesudahnya tidak menunjukkan perubahan baru di luar perubahan yang telah ada.
- `php.exe artisan route:list --path=admin`: menampilkan 9 routes, termasuk `GET|HEAD admin/konfigurasi` dan `PUT admin/konfigurasi/{kunci}`.
- `Select-String ... -Pattern withoutVite`: menemukan `$this->withoutVite();` hanya pada tes yang merender halaman Inertia.
- Pint, lint, tes aplikasi, dan route:list menggunakan PHP 8.4.27 portable secara eksplisit. PATH Windows default tetap mengarah ke XAMPP PHP 8.2.12 terlebih dahulu.
- Catatan verifikasi 2026-11-04: PostgreSQL belum diuji; `migrate:fresh --seed` dan `lockForUpdate` PostgreSQL belum dijalankan pada saat itu.
- Verifikasi PostgreSQL 2026-11-20 menggunakan PHP 8.4.27, Node 22.23.4, PostgreSQL 18.6, host `127.0.0.1:5432`, dan database tes `jobmate_pg_test`. `php.exe artisan db:show --database=pgsql` menampilkan koneksi `pgsql`, database tersebut, serta `Tables: 0` sebelum migrasi. `php.exe artisan config:clear` berhasil.
- `php.exe artisan migrate:fresh --seed`: seluruh migrasi, termasuk `2026_11_04_000001_create_pengaturan_sistem_table`, selesai `DONE`; `Database\Seeders\PbiM501Seeder` selesai `DONE`. Karena `PengaturanSistemSeeder` tidak terdaftar di `DatabaseSeeder`, `php.exe artisan db:seed --class="Database\Seeders\PengaturanSistemSeeder"` dijalankan terpisah dan exit code 0.
- Percobaan suite PostgreSQL pertama: `7 failed, 1 skipped, 165 passed (778 assertions)`; tujuh kegagalan PBI-M3-03 disebabkan manifest Vite belum memuat entry `resources/js/pages/lowongan/index.tsx` / `resources/js/pages/lowongan/saved.tsx`, bukan kegagalan koneksi atau migrasi PostgreSQL.
- `node --version`: `v22.23.4`. `npm.cmd run build`: Vite 6.1.1 mentransformasi 2027 modules; `✓ built in 29.25s`.
- Suite PostgreSQL setelah build, dengan `$env:DB_CONNECTION='pgsql'` dan `$env:DB_DATABASE='jobmate_pg_test'` sebelum `php.exe artisan test`: `Tests: 1 skipped, 172 passed (789 assertions)`; `Duration: 44.82s`.
- Pengujian ini tidak menambahkan skenario konkurensi khusus untuk membuktikan benturan dua `lockForUpdate` secara paralel.

## 7. Catatan Sisa / Ketergantungan ke Modul Lain

- **Keputusan PM, bukan proposal (2026-11-04)**:
	- Skema `log_aktivitas` dipertahankan memakai `entitas_tipe` + `entitas_id`, JSONB untuk data lama/baru, tanpa `ip_address` untuk scope saat ini. Migrasi dan kontrak `AuditLogService` / `LogAktivitasService` tidak diubah.
	- Urutan seeder yang dicatat: `TingkatPengalamanSeeder`, `PengaturanSistemSeeder`, `JenisDokumenSeeder`; `KategoriKeahlianSeeder` sudah ada dan independen. PM yang akan mengubah `DatabaseSeeder` setelah seeder teruji idempoten.
	- Session 30 menit bukan scope KE-6; tiket teknis belum ada dan tidak disentuh.
- **Koordinasi S2: menunggu kesepakatan dengan Rafsan dan Dimas.** Accessor serta kontrak kuota efektif H+1 WIB belum disepakati; belum ada kode S2.
- Modul 4/6 tetap menghitung tenggat; S1 hanya menyimpan parameter.
- Modul 6 tetap memiliki rumus biaya layanan.
- Retensi 180 hari menjadi dasar penandaan untuk ditinjau/dihapus Admin di M2-02, bukan penghapusan otomatis.
- Seeder mandiri idempoten per key; tidak mengubah nilai yang telah diperbarui Admin.
- S2/S3 belum disetujui dan tidak termasuk perubahan ini.

## 8. Batasan dan Tindak Lanjut

- **Batasan yang diketahui**: Migrasi dan suite aplikasi sudah diverifikasi pada PostgreSQL lokal 18.6 di `jobmate_pg_test`; pengujian konkurensi khusus belum dilakukan. Halaman React `admin/konfigurasi/index` belum ada; implementasi halaman menunggu keputusan PM/tim. PATH default Windows masih menempatkan XAMPP PHP 8.2.12 sebelum PHP 8.4.27 portable; verifikasi dalam sesi ini memakai path penuh PHP 8.4.27.
- **Tindak lanjut / PIC / target**: `.env` lokal kini menunjuk ke database tes `jobmate_pg_test`; jangan arahkan `migrate:fresh` ke database berisi data. Koordinasikan PATH sistem bila ingin PHP 8.4 menjadi default terminal; koordinasikan halaman React dengan PM/tim. S2 masih menunggu kesepakatan dengan Rafsan dan Dimas.