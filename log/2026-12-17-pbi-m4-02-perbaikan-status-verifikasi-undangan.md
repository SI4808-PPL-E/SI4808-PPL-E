# Log Perubahan PBI

- **Tanggal**: 2026-12-17
- **Penulis (PIC)**: Dimas Chairul Anam
- **Kode PBI / UC**: PBI-M4-02 / UC-39
- **Branch**: feat/dimas

---

## 1. Prompt, Konteks, dan Interaksi

| Waktu | Pihak | Prompt / Permintaan | Konteks yang Diberikan | Respons / Keputusan | Tindakan / Bukti |
|---|---|---|---|---|---|
| 2026-12-17 23:26 | Pengguna | Menanyakan mengapa undangan dari Klien gagal untuk salah satu Freelancer, tetapi berhasil untuk akun lain. | Screenshot halaman Cari Talenta; akun target tersimpan dengan status verifikasi `Approved`. | Penelusuran menemukan halaman Cari Talenta menerima `Approved`, `Verified`, dan `Terverifikasi`, sedangkan alur undangan hanya menerima `Terverifikasi`. | Penyebab dikonfirmasi melalui pemeriksaan data lokal dan kode Modul 3/4. |
| 2026-12-17 23:28 | Pengguna | Meminta agar masalah diperbaiki. | Perbedaan validasi status verifikasi yang sama di beberapa layanan dan policy. | Gunakan satu daftar status verifikasi pada model profil dan samakan seluruh pemakai. | Perubahan kode, dokumentasi, dan regression test dilakukan pada sesi ini. |
| 2026-12-18 18:19 | Pengguna | Melaporkan form tetap di halaman kirim undangan untuk Freelancer yang dibuat sendiri; meminta tetap sesuai Modul 4/PBI. | Akun aktif dengan status `Approved`; data menunjukkan Freelancer sudah memiliki lamaran `Accepted` dan `Rejected` pada lowongan yang tersedia. | PBI memang menolak undangan ke lowongan yang pernah dilamar selain status `Ditarik`. Penyebab UI tidak memberi alasan: error service dikirim pada field tersembunyi `freelancer_profile_id`. | Error konflik dipindah ke `lowongan_id`, field yang sudah ditampilkan pada form; regression test HTTP memastikan alasan tampil di field pilihan lowongan. |
| 2026-12-18 19:37 | PM / Pengguna | Mengarahkan backup lokal, merge `origin/develop` (termasuk PR #90/#91/#93), penyelesaian konflik selektif di `TalentaService.php`, penyertaan `dynamic-island-nav.tsx`, serta uji ulang lengkap termasuk PostgreSQL terisolasi sebelum commit, push, dan PR ke `develop`. | `TalentaService.php` di `origin/develop` sudah di-refactor (konstanta filter dan `buildTelusuriQuery()`). | Backup dibuat di direktori scratch terpisah; `origin/develop` digabung; refactoring Dawai dipertahankan sambil memakai `FreelancerProfile::STATUS_VERIFIKASI_DITERIMA` dan `isTerverifikasi()`. | Perubahan `dynamic-island-nav.tsx` diverifikasi untuk rute `/undangan` KE-31 dan seluruh pengujian dijalankan ulang (hasil pada bagian 6). |
| 2026-12-18 20:56 | PM / Pengguna (Code Review PR #95) | Meminta perbaikan lanjutan hasil code review PR #95: sinkronisasi boolean `isTerverifikasi()` dari backend ke Dashboard, Profil, Lamaran, dan `JobMateProyekShell`, penambahan test unit/regresi lintas halaman, pembersihan deskripsi PR #95, serta uji ulang penuh termasuk PostgreSQL terisolasi. | Frontend masih memeriksa substring `terverifikasi` di `dashboard.tsx`, `profil/freelancer/*`, dan melakukan hardcode `isTerverifikasi={true}` di `lamaran/index.tsx` serta `jobmate-proyek-shell.tsx`; deskripsi PR #95 memuat path lokal PowerShell dan tautan Jira ganda. | Boolean `is_terverifikasi` dikirim dari `FreelancerProfile::isTerverifikasi()` lewat `DashboardService`, `FreelancerProfileController`, `PortofolioController`, `LamaranController`, serta `HandleInertiaRequests` (`nav_counts`); seluruh shell/halaman memakai prop backend tersebut tanpa hardcode atau `includes()`. | Implementasi bertahap, unit test `FreelancerProfileTest`, regression test otorisasi/respons undangan dan konsistensi navigasi lintas halaman, validasi penuh SQLite/PostgreSQL/build/lint/Pint, serta pembaruan PR #95 (hasil pada bagian 6). |

## 2. Konteks dan Kriteria Penerimaan

- **Masalah / tujuan bisnis**: Freelancer aktif dengan status verifikasi `Approved` muncul sebagai talenta terverifikasi, tetapi ditolak saat Klien membuka atau mengirim undangan.
- **Dokumen acuan**: `docs/modul-4.md`, PBI-M4-02 / UC-39; pencarian talenta PBI-M3-04.
- **Kriteria penerimaan**:
  - `Approved`, `Verified`, dan `Terverifikasi` dikenali konsisten sebagai status terverifikasi.
  - Klien dapat membuka form dan mengirim undangan kepada Freelancer aktif dengan salah satu status tersebut.
  - Policy daftar/respons undangan mengenali status yang sama.
  - Akun nonaktif dan status yang belum terverifikasi tetap ditolak.
  - Penolakan karena Freelancer pernah melamar atau sudah memiliki undangan menunggu ditampilkan pada pilihan lowongan tanpa melonggarkan aturan PBI.
  - Status `is_terverifikasi` di seluruh navigasi dan halaman Freelancer (`Dashboard`, `Profil`, `Lamaran`, dan `JobMateProyekShell`) bersumber dari `FreelancerProfile::isTerverifikasi()` tanpa pemeriksaan substring atau hardcode `true` di frontend.

## 3. Ringkasan

Daftar status yang diterima dipusatkan pada model `FreelancerProfile`. Pencarian talenta, undangan, lamaran, policy undangan, dan verifikasi menggunakan helper/status bersama, sehingga data lama berstatus `Approved` atau `Verified` dikenali konsisten tanpa migrasi data. Validasi undangan tetap menolak pasangan Freelancer-lowongan yang sudah memiliki lamaran selain `Ditarik`; alasan penolakan kini terikat ke pilihan lowongan agar terlihat pada form.

Pada tindak lanjut review PR #95, backend juga mengirimkan boolean kanonis `is_terverifikasi` melalui `DashboardService`, `FreelancerProfileController`, `PortofolioController`, `LamaranController`, dan shared Inertia props `nav_counts` (`HandleInertiaRequests`), sehingga `dashboard.tsx`, halaman profil Freelancer (`edit`, `pendidikan-pengalaman`, `portofolio`, `show`), `profil-subnav.tsx`, `lamaran/index.tsx`, `lamaran/create.tsx`, `jobmate-proyek-shell.tsx`, dan `dynamic-island-nav.tsx` menampilkan menu **Undangan** dan status verifikasi secara konsisten untuk seluruh peran.

## 4. Berkas & Tabel yang Berubah

### Tabel Database (Migrations / Seeders)
- Tidak ada perubahan skema atau migrasi.

### Backend (Models, Services, Controllers, Form Requests, Policies)
- `app/Modules/Profil/Models/FreelancerProfile.php`
- `app/Modules/Lowongan/Services/TalentaService.php`
- `app/Modules/Lamaran/Services/UndanganLowonganService.php`
- `app/Modules/Lamaran/Policies/UndanganLowonganPolicy.php`
- `app/Modules/Lamaran/Services/LamaranService.php`
- `app/Modules/Verifikasi/Services/VerifikasiService.php`
- `app/Modules/Dashboard/Services/DashboardService.php`: mengirim `summary.is_terverifikasi` menggunakan `FreelancerProfile::isTerverifikasi()`.
- `app/Modules/Profil/Controllers/FreelancerProfileController.php` & `app/Modules/Profil/Controllers/PortofolioController.php`: mengirim `is_terverifikasi` pada payload `profile` dan `freelancer`.
- `app/Modules/Lamaran/Controllers/LamaranController.php`: mengirim `freelancer.status_verifikasi`, `freelancer.is_terverifikasi`, dan `freelancer.has_foto` pada `index` serta `freelancer.is_terverifikasi` pada `create`.
- `app/Http/Middleware/HandleInertiaRequests.php`: menyertakan `is_terverifikasi`, `status_verifikasi`, dan `has_foto` pada `nav_counts` milik Freelancer untuk dikonsumsi shell/navigasi global.

### Frontend (Pages, Components, Types)
- `resources/js/components/dynamic-island-nav.tsx`: menampilkan item menu `Undangan` (`/undangan`) pada submenu `Peluang` bagi Freelancer terverifikasi berdasarkan `nav_counts.is_terverifikasi` atau prop `isTerverifikasi` (selalu nonaktif untuk Klien).
- `resources/js/components/proyek/jobmate-proyek-shell.tsx`: membaca `nav_counts.is_terverifikasi`, `status_verifikasi`, dan `has_foto` untuk Freelancer alih-alih hardcode `isTerverifikasi={true}`.
- `resources/js/pages/dashboard.tsx`: menggunakan `Boolean(summary?.is_terverifikasi)` alih-alih pemeriksaan substring `terverifikasi`.
- `resources/js/components/profil/profil-subnav.tsx`, `resources/js/pages/profil/freelancer/edit.tsx`, `pendidikan-pengalaman.tsx`, `portofolio.tsx`, `show.tsx`: menerima dan memakai `is_terverifikasi` dari backend.
- `resources/js/pages/lamaran/index.tsx` & `resources/js/pages/lamaran/create.tsx`: memakai `freelancer.is_terverifikasi` dan `freelancer.status_verifikasi` dari backend tanpa hardcode maupun daftar status duplikat.

### Dokumentasi dan Pengujian
- `docs/modul-4.md`
- `tests/Unit/Profil/FreelancerProfileTest.php`
- `tests/Feature/DashboardTest.php`
- `tests/Feature/Profil/FreelancerProfileTest.php`
- `tests/Feature/Lamaran/PbiM401LamaranTest.php`
- `tests/Feature/Lamaran/PbiM402UndanganLowonganServiceTest.php`
- `tests/Feature/Lamaran/PbiM402UndanganLowonganTest.php`
- `tests/Feature/Lamaran/NavigasiUndanganKonsistensiTest.php`

## 5. Cara Uji Manual

### Alur Normal (Happy Path)
1. Masuk sebagai Klien yang memiliki lowongan aktif, buka Cari Talenta, lalu pilih Freelancer aktif dengan status `Approved`.
2. Buka form Undang, pilih lowongan aktif, isi pesan, lalu kirim. Periksa undangan pada daftar terkirim dan akun Freelancer.

### Alur Gagal (Sad/Edge Path)
1. Coba mengundang Freelancer dengan status belum terverifikasi atau akun nonaktif; sistem harus menolak.
2. Coba mengundang Freelancer yang sudah melamar pada lowongan terpilih; pengiriman ditolak dan alasan tampil di bawah pilihan lowongan.
3. Pastikan lowongan nonaktif/bukan milik Klien dan undangan menunggu duplikat tetap ditolak.

## 6. Hasil Uji dan Bukti Validasi

- `php artisan test --compact tests/Feature/Lamaran/PbiM402UndanganLowonganServiceTest.php tests/Feature/Lamaran/PbiM402UndanganLowonganTest.php tests/Feature/Lamaran/PbiM401LamaranTest.php tests/Feature/PbiM304TalentaShortlistTest.php tests/Feature/Modul2/TinjauVerifikasiTest.php`
  - `Tests: 54 passed (476 assertions)`
  - `Duration: 29.86s`
  - Output juga memuat warning PHP: modul `openssl` sudah dimuat lebih dari sekali.
- `.\vendor\bin\pint --test app\Modules\Profil\Models\FreelancerProfile.php app\Modules\Lowongan\Services\TalentaService.php app\Modules\Lamaran\Services\UndanganLowonganService.php app\Modules\Lamaran\Policies\UndanganLowonganPolicy.php app\Modules\Lamaran\Services\LamaranService.php app\Modules\Verifikasi\Services\VerifikasiService.php tests\Feature\Lamaran\PbiM402UndanganLowonganServiceTest.php tests\Feature\Lamaran\PbiM402UndanganLowonganTest.php`
  - Exit code 0; tidak ada output.
- `git diff --check`
  - Exit code 0; tidak ada output.
- `npm run build`
  - Vite 6.1.1; `✓ built in 32.28s`.
- `php artisan test --compact tests\Feature\Lamaran\PbiM402UndanganLowonganServiceTest.php tests\Feature\Lamaran\PbiM402UndanganLowonganTest.php`
  - `Tests: 13 passed (94 assertions)`
  - `Duration: 2.62s`
  - Output memuat warning PHP: modul `openssl` sudah dimuat lebih dari sekali.
- `php artisan test`
  - `Tests: 10 failed, 7 skipped, 519 passed (4262 assertions)`
  - `Duration: 91.36s`
  - Seluruh 10 kegagalan terkait test upload gambar yang membutuhkan ekstensi PHP GD; lingkungan melaporkan `GD extension is not installed`.
- `npm run lint`
  - Exit code 0; menjalankan `eslint . --fix`.
- `.\vendor\bin\pint --test`
  - Passed; tidak ada output.
- `git diff --check`
  - Exit code 0; tidak ada output.
- `php artisan migrate:fresh --seed` (sebelum sinkronisasi): tidak dijalankan pada `.env` SQLite.
- Validasi pasca-merge `origin/develop` (`bd14e9b` / PR #90, #91, #93) & resolusi selektif `TalentaService.php` (2026-12-18):
  - Cluster PostgreSQL 18.6 terisolasi/disposable (port `55432`, tanpa menyentuh `.env` SQLite):
    - `php -d extension=C:\xampp\php\ext\php_pdo_pgsql.dll artisan migrate:fresh --seed`: berhasil; seluruh migrasi berstatus `DONE` dan `Database\Seeders\PbiM501Seeder` selesai (`790 ms`).
    - `php -d extension=C:\xampp\php\ext\php_pdo_pgsql.dll -d extension=C:\xampp\php\ext\php_gd.dll vendor\bin\phpunit`: `Tests: 560, Assertions: 4517, Skipped: 5.` (exit code 0, tidak ada kegagalan; 5 test khusus driver non-pgsql dilewati).
  - SQLite in-memory `php -d extension=C:\xampp\php\ext\php_gd.dll vendor\bin\phpunit`: `Tests: 560, Assertions: 4505, Skipped: 7.` (exit code 0, tidak ada kegagalan).
  - `vendor\bin\pint --test`: `{"tool":"pint","result":"passed"}` (exit code 0).
  - `npm run lint -- --no-fix`: exit code 0.
  - `npm run build`: berhasil; Vite 6.1.1 mentransformasi `2079` modul (`✓ built in 10.82s`).
  - `npx tsc --noEmit`: exit code 0 tanpa error diagnostik.
  - `git diff --check`: exit code 0.
  - Catatan runtime: PHP CLI lokal terdeteksi `8.5.12` dan `gd`/`pdo_pgsql` dimuat secara eksplisit saat menjalankan `phpunit`/`migrate` di PostgreSQL.
- Validasi tindak lanjut review PR #95 & merge `origin/develop` (`dbe78e1` / PR #96, #97) (2026-12-19):
  - `php artisan test tests\Unit\Profil\FreelancerProfileTest.php tests\Feature\DashboardTest.php tests\Feature\Lamaran tests\Feature\PbiM304TalentaShortlistTest.php tests\Feature\Modul2\TinjauVerifikasiTest.php`: `Tests: 138 passed (1973 assertions)`, `Duration: 24.20s` (exit code 0; warning PHP `openssl` sudah dimuat).
  - Cluster PostgreSQL 18.6 terisolasi/disposable (port `55433`, tanpa menyentuh `.env` SQLite):
    - `php -d extension=C:\xampp\php\ext\php_pdo_pgsql.dll artisan migrate:fresh --seed`: berhasil; seluruh migrasi berstatus `DONE` dan `Database\Seeders\PbiM501Seeder` selesai (`856 ms`).
    - `php -d extension=C:\xampp\php\ext\php_pdo_pgsql.dll -d extension=C:\xampp\php\ext\php_gd.dll vendor\bin\phpunit`: `OK, but some tests were skipped! Tests: 635, Assertions: 6010, Skipped: 5.` (`Duration: 02:04.819`, exit code 0).
  - SQLite in-memory `php -d extension=C:\xampp\php\ext\php_gd.dll vendor\bin\phpunit` (dijalankan berurutan agar tidak berebut `Storage::fake('local')`): `OK, but some tests were skipped! Tests: 635, Assertions: 5998, Skipped: 7.` (`Duration: 00:59.036`, exit code 0).
  - `vendor\bin\pint --test`: `{"tool":"pint","result":"passed"}` (exit code 0).
  - `npm run lint -- --no-fix`: exit code 0.
  - `npx tsc --noEmit`: exit code 0.
  - `npm run build`: berhasil; Vite 6.1.1 mentransformasi `2079` modul (`✓ built in 9.67s`).
  - `git diff --check`: exit code 0.

## 7. Catatan Sisa / Ketergantungan ke Modul Lain

- Pencarian talenta Modul 3 dan verifikasi Modul 2 menggunakan helper status bersama dari profil Freelancer; `TalentaService.php` mempertahankan refactoring Dawai (konstanta filter dan `buildTelusuriQuery()`).
- Perubahan lintas modul (`HandleInertiaRequests`, `DashboardService`, `FreelancerProfileController`, `PortofolioController`, `jobmate-proyek-shell.tsx`, `profil-subnav.tsx`, `TalentaService`, `VerifikasiService`, `FreelancerProfile`) tidak mengubah file hotspot dan perlu ditinjau PM/PIC terkait pada PR #95.
- Tidak ada dependency baru dan tidak diperlukan migrasi database.

## 8. Batasan dan Tindak Lanjut

- **Batasan yang diketahui**: Data lama tetap menyimpan nilai status aslinya (`Approved`/`Verified`); kode memperlakukannya konsisten sebagai terverifikasi. Sesuai PBI, Freelancer yang sudah melamar pada suatu lowongan dengan status selain `Ditarik` memang tidak dapat diundang ke lowongan itu.
- **Tindak lanjut / PIC / target**: Untuk mengundang Freelancer tersebut, Klien harus memilih lowongan lain yang belum pernah dilamar; tidak ada perubahan aturan bisnis atau data lamaran.
