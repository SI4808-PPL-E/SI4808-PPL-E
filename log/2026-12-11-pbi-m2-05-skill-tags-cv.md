# Log Perubahan PBI

- **Tanggal**: 2026-12-11
- **Penulis (PIC)**: Noval Ariadi
- **Kode PBI / UC**: KE-29 / PBI-M2-05 / UC-37
- **Branch**: feat/noval

---

## 1. Prompt, Konteks, dan Interaksi

Riwayat percakapan sebelumnya tersedia sebagai ringkasan. Pada 2026-12-11, dokumen resmi di `origin/develop` menetapkan KE-29 untuk PBI-M2-05, Proposal JobMate V02 sebagai acuan, dan UC-37 sebagai referensi. Commit sumber: `7e4cdef` (`KE-29 docs(backlog): sync sprint two tickets and push policy`). Pengguna menyatakan PIC terkait telah menyetujui integrasi skill dan CV ke profil; sumber tertulis persetujuan tersebut tidak tersedia selain catatan yang ditambahkan pada dokumen proyek.

| Waktu | Pihak | Prompt / Permintaan | Konteks yang Diberikan | Respons / Keputusan | Tindakan / Bukti |
|---|---|---|---|---|---|
| Tidak terdokumentasikan | Pengguna | Meminta penyelesaian bagian Modul 2 Noval sampai DoD dan meminta alur bisnis mengikuti rekomendasi marketplace kerja seperti Upwork | PBI-M2-05 adalah perluasan Sprint 2 dan Jira masih TBD | Alur marketplace dipakai sebagai referensi bisnis, bukan sebagai desain/implementasi yang menyalin produk | Pengelolaan skill profil dan CV privat diimplementasikan sesuai kriteria PBI |
| Tidak terdokumentasikan | Pengguna | Menyatakan PIC sudah setuju dan meminta best practice dikerjakan lebih dulu | Persetujuan lintas PIC disampaikan oleh pengguna; tidak ada bukti rapat terpisah | Perubahan dibatasi pada PBI-M2-05 dan keterhubungan profil, tanpa mengubah alur Lamaran atau kontrak Modul 3 | Konfirmasi dicatat di `docs/modul-2.md`; relasi skill disediakan untuk integrasi pencarian |
| Tidak terdokumentasikan | AI | Memeriksa tautan unduh CV pada halaman Freelancer | Klik Inertia Link mengembalikan redirect ke halaman sebelumnya, bukan unduhan | Tautan berkas harus berupa anchor HTML biasa agar browser menangani respons attachment | Link diganti menjadi `<a href>`; endpoint yang sama kemudian mengembalikan HTTP 200, `application/pdf`, dan `Content-Disposition: attachment; filename=browser-check.pdf` |
| 2026-12-11 18:32 WIB | Pengguna | Meminta penyelesaian penuh Sprint 2 dan utang Modul 2 sesuai best practice | Update PM resmi tersedia di `origin/develop` | Proposal V02 dan KE-29 digunakan sebagai acuan; pekerjaan kedaluwarsa/retensi diselesaikan tanpa penghapusan otomatis | Update PM terintegrasi; penandaan terjadwal dan audit sedang dituntaskan |
| 2026-12-11 19:00 WIB | Pengguna | Meminta rekomendasi peningkatan Modul 2 dikerjakan | Scope dibatasi ke Modul 2; keputusan retensi CV dan identity proofing formal belum tersedia | Dokumentasi diselaraskan dengan bukti implementasi tanpa menambah kebijakan bisnis atau fitur lintas modul | Perubahan dokumentasi M2 dan komentar Jira pada `routes/modul2.php`; tidak mengubah perilaku runtime |
| 2026-12-18 22:27 WIB | Pengguna | Meminta peningkatan kualitas PR #96 di `feat/noval` dengan commit atomik dan validasi penuh | 10 commit lokal (`47c8bd2`..`579f055`) sudah terpasang pada `feat/noval`; tersisa penyempurnaan validasi CV/layout mobile, uji regresi KE-15, format halaman Modul 2, serta sinkronisasi log | Perubahan lanjutan dipisahkan ke commit atomik sesuai format `KE-XX` tanpa mengubah file hotspot dan tanpa `git push` otomatis | Commit `a942504`, `df16fd8`, `810933e`, pembaruan log, dan validasi penuh |

## 2. Konteks dan Kriteria Penerimaan

- **Masalah / tujuan bisnis**: Skill tags terstruktur agar dapat dipakai pada profil Freelancer dan pencarian talenta; CV PDF disimpan privat.
- **Dokumen acuan**: `docs/modul-2.md` (PBI-M2-05 dan skema skill/CV), `docs/00-integrasi.md` (kontrak lintas PIC).
- **Kriteria penerimaan**: Admin CRUD master skill dan hanya menghapus skill yang belum dipakai; Freelancer mengelola maksimal 15 skill aktif pada profil; skill tampil pada profil/pencarian; unggah/ganti/hapus CV PDF privat maksimal 5 MB dengan hapus berkas fisik, Policy akses, dan audit metadata.

## 3. Ringkasan

Ditambahkan pengelolaan master skill, pemilihan hingga 15 skill pada profil Freelancer, relasi skill untuk profil publik, serta unggah/ganti/hapus CV PDF pada disk privat. Endpoint unduh menerapkan Policy dan CV tidak disertakan dalam payload profil publik. Klik unduh awal menemukan bug integrasi Inertia dengan attachment; link diubah menjadi anchor HTML biasa.

Design Read: layar master data untuk Admin yang memutuskan skill mana yang dipelihara atau dinonaktifkan; mengikuti identitas terang Closewise, ENERGY 2 / RHYTHM 2 / MOTION 1. Tabel dipakai agar nama, status, dan pemakaian mudah dibandingkan; dialog dipakai untuk create/update tanpa meninggalkan konteks konfigurasi. Kontrol memakai affordance pointer yang konsisten, ukuran target sentuh minimal 44px pada form Skill/CV, dan ikon file/hapus sesuai fungsinya.

Status: implementasi fitur dan penetapan tiket resmi KE-29 sudah terintegrasi. DoD formal tetap memerlukan UAT anggota kedua, review/merge PR, dan demo Sprint Review.

Pembaruan tindak lanjut: dokumentasi integrasi mencantumkan KE-29 dan membedakan implementasi M2 dari keputusan retensi CV yang belum ditetapkan. Tidak ada perubahan perilaku aplikasi.

## 4. Berkas & Tabel yang Berubah

### Tabel Database (Migrations / Seeders)
- `keahlian`: nama unik, status aktif, timestamps.
- `freelancer_keahlian`: FK ke profil Freelancer dan master skill, index kedua FK, unique pasangan profil-skill.

### Backend (Models, Services, Controllers, Form Requests, Policies)
- `app/Modules/Konfigurasi/Models/Keahlian.php`
- `app/Modules/Konfigurasi/Requests/SimpanKeahlianRequest.php`
- `app/Modules/Konfigurasi/Services/ConfigurationService.php`
- `app/Modules/Konfigurasi/Controllers/PengaturanSistemController.php`
- `app/Modules/Keahlian/Services/ProfilKeahlianCvService.php`
- Controller, Form Requests, dan Policy pada `app/Modules/Keahlian/`
- `app/Modules/Profil/Models/FreelancerProfile.php`
- `app/Modules/Profil/Controllers/FreelancerProfileController.php`
- `routes/modul2.php`
- `docs/modul-2.md`
- `docs/00-integrasi.md` (pembaruan terbatas entri Modul 2)
- Dua migrasi master skill/pivot dan metadata CV privat

### Frontend (Pages, Components, Types)
- `resources/js/pages/admin/konfigurasi/index.tsx`
- `resources/js/pages/freelancer/keahlian-cv/index.tsx`
- `resources/js/pages/profil/freelancer/show.tsx`
- `resources/js/pages/profil/freelancer/edit.tsx`
- `resources/js/config/navigation/modul2.ts`
- `resources/js/components/ui/button.tsx`
- `resources/css/app.css`

## 5. Cara Uji Manual

### Alur Normal (Happy Path)
1. Masuk sebagai Admin, tambah atau ubah master skill dan pastikan skill terpakai tidak dapat dihapus.
2. Masuk sebagai Freelancer, pilih skill, simpan, unggah CV PDF, ganti/hapus CV, lalu unduh CV.
3. Buka profil publik dan pastikan daftar skill tampil tanpa metadata atau tautan CV.

### Alur Gagal (Sad/Edge Path)
1. Coba menambah nama skill duplikat, memilih lebih dari 15 skill, atau mengunggah berkas bukan PDF/lebih dari batas ukuran; sistem menolak input.
2. Coba menghapus skill terpakai; sistem menolak dan menyarankan penonaktifan.
3. Verifikasi akses CV dibatasi Policy untuk pemilik, Admin, dan Klien yang memenuhi relasi lamaran.
4. Klien yang hanya memiliki lamaran berstatus `Rejected`, `Ditarik`, atau `Ditutup` tidak dapat mengunduh CV Freelancer.

## 6. Hasil Uji dan Bukti Validasi

- `& 'C:\Users\afria\AppData\Local\Programs\php-8.4.27\php.exe' artisan test`: exit code 0; **283 passed (1830 assertions)**.
- `npm.cmd run build`: exit code 0; Vite mentransformasi **2047 modul**.
- `npm.cmd run lint`: exit code 0; output `> lint` dan `> eslint . --fix`, tanpa temuan.
- `& 'C:\Users\afria\AppData\Local\Programs\php-8.4.27\php.exe' vendor\bin\pint --test`: exit code 0; hasil **passed**.
- `& 'C:\Users\afria\AppData\Local\Programs\php-8.4.27\php.exe' artisan migrate:fresh --seed --force`: exit code 0 pada PostgreSQL lokal `jobmate_pg_test`; seluruh migrasi termasuk migrasi Modul 2 berstatus DONE dan `PbiM501Seeder` selesai.
- `npx.cmd tsc --noEmit`: exit code 2 dengan **13 diagnostic** pada file auth, dashboard, lowongan, pendidikan/pengalaman, profil klien, proyek, dan verifikasi; tidak ada diagnostic di halaman skill/CV atau profil Freelancer yang diubah.
- Regresi paginasi dokumen: `DokumenVerifikasiTest.php` **9 passed (117 assertions)**. Browser membuka URL halaman kedua setelah item terakhir dihapus; respons akhir HTTP 200 menuju `page=1`, dan pesan daftar kosong tidak tampil.
- UAT browser: alur pemilihan skill, penyimpanan, unggah/ganti/hapus CV, validasi berkas non-PDF, profil publik, dan breakpoint mobile diperiksa. GET unduh CV diverifikasi **200 `application/pdf`** dengan header attachment dan nama berkas yang benar. Event download tidak tertangkap oleh automation dan request klik dilaporkan `ERR_ABORTED`; keberhasilan unduhan melalui event browser belum dapat dipastikan dari automation.
- Data QA database dibersihkan dengan `migrate:fresh --seed --force`; database `jobmate_pg_test` sekarang hanya berisi data hasil seeder tersebut.
- `git diff --check`: exit code 0; tidak ada whitespace error.

### Validasi lanjutan (11 Desember 2026)

- `& 'C:\Users\afria\AppData\Local\Programs\php-8.4.27\php.exe' artisan test tests\Feature\Commands\SendSlackDailyReportTest.php tests\Feature\Modul2\ProfilKeahlianCvTest.php`: **9 passed (76 assertions)**; CV Klien dengan status `Ditutup` ditolak.
- `& 'C:\Users\afria\AppData\Local\Programs\php-8.4.27\php.exe' artisan test`: **287 passed (1854 assertions)**, durasi 30.36s.
- `& 'C:\Users\afria\AppData\Local\Programs\php-8.4.27\php.exe' artisan migrate:fresh --seed --force`: exit code 0 pada PostgreSQL `jobmate_pg_test`; seluruh migrasi dan seeder selesai.
- `npm.cmd run build`: exit code 0; 2047 modul ditransformasi.
- `npm.cmd run lint -- --no-fix`: exit code 0; ESLint bersih.
- `& 'C:\Users\afria\AppData\Local\Programs\php-8.4.27\php.exe' vendor\bin\pint --test`: exit code 0; lulus.
- `npx.cmd tsc --noEmit`: exit code 2 dengan 13 diagnostic pada file di luar halaman skill/CV dan profil Freelancer yang dikerjakan.
- `git diff --check`: exit code 0.

### Validasi dokumentasi lanjutan (11 Desember 2026)

- `& 'C:\Users\afria\AppData\Local\Programs\php-8.4.27\php.exe' -l routes\modul2.php`: exit code 0; `No syntax errors detected in routes\modul2.php`.
- `git diff --check`: exit code 0; tidak ada output.
- `php artisan test`, `npm run build`, dan `npm run lint`: tidak dijalankan karena pembaruan ini tidak mengubah perilaku aplikasi.

### Validasi akhir lintas Modul 2 (11 Desember 2026)

- `& 'C:\Users\afria\AppData\Local\Programs\php-8.4.27\php.exe' artisan test`: exit code 0; **293 passed (1901 assertions)**.
- `npm.cmd run build`: exit code 0; Vite mentransformasi 2047 modul.
- `npm.cmd run lint`: exit code 0; ESLint bersih.
- `& 'C:\Users\afria\AppData\Local\Programs\php-8.4.27\php.exe' vendor\bin\pint --test`: exit code 0; passed.
- `& 'C:\Users\afria\AppData\Local\Programs\php-8.4.27\php.exe' artisan migrate:fresh --seed`: exit code 0 pada PostgreSQL test DB `jobmate_pg_test`.
- `node_modules\.bin\tsc.cmd --noEmit`: exit code 2 dengan 13 diagnostic; tidak ada diagnostic pada halaman skill/CV atau profil Freelancer.
- Uji browser halaman konfigurasi tambahan: UI menampilkan kuota aktif dan waktu efektif terjadwal; viewport 360px tidak overflow dan console tanpa error.
- `git diff --check`: exit code 0; bersih.

## 7. Catatan Sisa / Ketergantungan ke Modul Lain

- Pengguna menyatakan PIC terkait menyetujui integrasi profil/skill/CV; implementasi pencarian/shortlist Modul 3 tetap di luar scope ini.
- PBI-M2-05 tercatat sebagai KE-29 dan UC-37 pada Proposal V02, `docs/00-aturan-pengembangan.md`, serta `docs/modul-2.md`. Implementasi pencarian/shortlist Modul 3 tetap di luar scope ini.
- UAT oleh anggota kedua, review/merge PR, dan demo Sprint Review belum terdokumentasi.
- Retensi CV dan identity proofing formal memerlukan keputusan PM; tidak ditambahkan pada implementasi ini.

## 8. Batasan dan Tindak Lanjut

- **Batasan yang diketahui**: event unduhan CV tidak tertangkap automation, sehingga respons endpoint diverifikasi langsung. Halaman Skill/CV dan profil publik memakai shell/warna fixed-light; pilihan tema gelap global belum diuji atau disesuaikan pada scope ini. Retensi CV dan identity proofing formal belum ditetapkan.
- **Tindak lanjut / PIC / target**: anggota kedua melakukan UAT; lanjutkan ke review PR, merge ke `develop`, dan demo Sprint Review. Tidak ada commit atau push yang dilakukan.

### Rekonsiliasi 18 Desember 2026

Penggantian dan penghapusan CV diuji dengan kegagalan disk. Pengujian header unduhan dipertahankan. Hasil uji ada di [log rekonsiliasi](2026-12-18-rekonsiliasi-lokal-galih.md).

### Penguatan 18 Desember 2026

1. **Service & Policy KE-29**: `ProfilKeahlianCvService::perbaruiKeahlian` memvalidasi ID integer positif, melakukan deduplikasi + pengurutan, membatasi maksimal 15 skill (`ValidationException`), dan mempertahankan skill nonaktif yang sudah dipilih; `cv_nama_asli` disanitasi dari path traversal, karakter kontrol (`\r`, `\n`), dan panjang > 255 karakter saat disimpan serta diunduh; `ProfilKeahlianCvTest` diperluas (`18 passed (137 assertions)`) mencakup typo `menormalisasi`, pengosongan skill `[]`, penolakan `hapusCv` saat belum ada CV, `404` unduhan CV hilang, tamu (unauthenticated), serta Klien dengan kombinasi lamaran `Rejected` + `Under Review`.
2. **Master Keahlian KE-6**: `SimpanKeahlianRequest` menormalisasi spasi ganda serta memeriksa keunikan nama case-insensitive; `PengaturanSistemTest` menguji siklus nonaktif/aktif ulang skill terpakai dan penolakan hapus fisik skill terpakai.
3. **Frontend KE-29 (`resources/js/pages/freelancer/keahlian-cv/index.tsx`)**: ditambah pencarian/filter skill sisi client, counter `X / 15 skill terpilih`, penonaktifan checkbox skill lain saat batas 15 tercapai, validasi client-side tipe PDF & ukuran maks 5 MB (termasuk helper tunggal dan penanganan MIME kosong), state loading/disabled terpisah antara unggah & hapus CV, serta guard `min-w-0` agar layout mobile 360px bebas overflow.
4. **Regresi Verifikasi KE-15 & Format**: `KelolaAkunTest` dan `DokumenVerifikasiTest` diperkuat dengan uji level service (`KelolaAkunService::ubahStatus` untuk penolakan nonaktif diri sendiri/Admin terakhir serta penghapusan seluruh sesi target dan `DokumenVerifikasiService::hapus` untuk paginasi baris terakhir dan antrean retry cleanup saat disk gagal); halaman Admin Modul 2 (`analitik`, `dokumen`, `konfigurasi`) dirapikan dengan Prettier.

### Validasi Penuh PR #96 (18 Desember 2026)

- `php artisan migrate:fresh --seed` (PHP 8.4.27, PostgreSQL lokal `jobmate_pg_test`): exit code 0; 50 migrasi berstatus `DONE` dan `Database\Seeders\PbiM501Seeder` selesai (`1,047 ms DONE`).
- `php artisan test` (PHP 8.4.27, SQLite sesuai `phpunit.xml`): exit code 0; **`7 skipped, 569 passed (4587 assertions)`**, durasi `162.88s` (`2m46s`). Ketujuh tes yang dilewati adalah uji konkurensi/trigger/constraint khusus PostgreSQL (`RUN_PG_KONKURENSI=1` / fitur khusus PostgreSQL).
- `npm.cmd run build`: exit code 0; `vite v6.1.1 building for production...`, `✓ 2079 modules transformed.`, `✓ built in 51.63s`.
- `npm.cmd run lint`: exit code 0; `> lint` / `> eslint . --fix` bersih tanpa temuan.
- `php vendor\bin\pint --test`: exit code 0; `{"tool":"pint","result":"passed"}`.
- `npx.cmd tsc --noEmit`: exit code 0; tanpa error TypeScript.
