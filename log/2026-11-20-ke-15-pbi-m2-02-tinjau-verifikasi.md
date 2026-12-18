# Log Perubahan PBI

- **Tanggal**: 2026-11-20
- **Penulis (PIC)**: Noval Ariadi
- **Kode PBI / UC**: PBI-M2-02 / UC-09, UC-10
- **Branch**: feat/noval

---

## 1. Prompt, Konteks, dan Interaksi

| Waktu | Pihak | Prompt / Permintaan | Konteks yang Diberikan | Respons / Keputusan | Tindakan / Bukti |
|---|---|---|---|---|---|
| 2026-11-20 | Pengguna | "terapkan UI Stitch ini ke project, tapi scope modul saya saja" dengan lampiran mock "Pengajuan Verifikasi Akun & Kualifikasi" (teal) | Mock berbahasa Indonesia bergaya teal, referensi proyek JobMate, PIC modul 2 | Mock dipetakan ke PBI-M2-02 (KE-15) milik Noval; UI KE-6 dan UC-08 milik Rafsan tidak disentuh | Mock dijadikan rujukan visual untuk 4 halaman Admin |
| 2026-11-20 | Pengguna (via AskUserQuestion) | Pilih target pekerjaan | Pilihan: halaman tinjau Admin KE-15 vs halaman lain | Memilih "Halaman tinjau verifikasi Admin (KE-15)" dan membangun backend dari nol karena tabel belum ada | Lihat bagian 3 dan 4 |
| 2026-11-20 | Pengguna (via AskUserQuestion) | Mode antislop | Pilihan DURING / AUDIT | Memilih DURING: aturan diterapkan saat menulis kode dan ditutup Delivery Gate | Bagian 6 memuat bukti uji |
| 2026-11-20 | AI | Audit skema | `docs/modul-2.md` UC-09/UC-10, `docs/00-aturan-pengembangan.md` | Tiga tabel baru: `jenis_dokumen`, `pengajuan_verifikasi`, `dokumen_verifikasi`; parameter retensi dibaca dari `ConfigurationService` | Migrasi dan seeder di bagian 4 |
| 2026-11-20 | Reviewer | - | - | Belum ada tinjauan anggota lain pada saat log ini ditulis (PR belum dibuka) | Ditinjau saat PR ke `develop` |
| 2026-12-11 18:32 WIB | Pengguna | Meminta penyelesaian penuh Sprint 2 dan utang Modul 2 sesuai best practice | Update PM resmi mengubah acuan menjadi Proposal V02 dan menetapkan KE-29 untuk M2-05 | Menuntaskan penandaan kedaluwarsa/lewat retensi terjadwal tanpa penghapusan otomatis | Ditambahkan penandaan idempoten, audit, tes regresi, dan jadwal Artisan |

## 2. Konteks dan Kriteria Penerimaan

- **Masalah / tujuan bisnis**: Admin perlu meninjau pengajuan verifikasi freelancer, menetapkan tingkat pengalaman, mengelola status akun, dan membersihkan dokumen tidak valid tanpa meninggalkan berkas fisik.
- **Dokumen acuan**: `docs/modul-2.md` PBI-M2-02 (UC-09, UC-10), `docs/00-aturan-pengembangan.md` (KE-15), `docs/00-spesifikasi.md` (NFR-04, NFR-06, NFR-12), `AGENTS.md`.
- **Kriteria penerimaan**:
  - UC-09: antrean `Pending` lebih dulu; detail menampilkan dokumen dan total pengalaman; `Approved` wajib menetapkan tingkat yang sesuai rentang bulan; `Rejected` wajib alasan; peninjauan ulang dapat mengubah tingkat dan tercatat di `log_aktivitas` dengan nilai lama dan baru.
  - UC-10: daftar pengguna dengan pencarian/filter, nonaktifkan akun wajib alasan dan menghentikan sesi, larangan menonaktifkan akun sendiri atau Admin aktif terakhir; daftar dokumen kedaluwarsa/tidak valid/lewat retensi, unduh hanya lewat controller ber-Policy, hapus menghapus record dan berkas fisik serta tercatat di log.
  - Lintas: seluruh logika di service, validasi di Form Request, rute Admin dijaga middleware `role:Admin`, parameter bisnis dibaca dari `ConfigurationService`.
  - Penandaan kedaluwarsa/lewat retensi dijalankan scheduler, idempoten, dicatat ke `log_aktivitas`, mengikuti `retensi_dokumen_hari`, dan tidak menghapus dokumen otomatis.

## 3. Ringkasan

Menambahkan modul Verifikasi untuk peran Admin (KE-15) dengan UI teal yang konsisten dengan mock Stitch:

1. **Antrean Tinjau Verifikasi** (`/admin/verifikasi`): ringkasan jumlah per status, filter status/jalur/pencarian, pengajuan `Pending` diurutkan paling lama menunggu.
2. **Detail Tinjau** (`/admin/verifikasi/{id}`): data pelamar, total pengalaman, daftar dokumen dengan unduhan privat, setujui + tetapkan tingkat (divalidasi terhadap rentang bulan), tolak dengan alasan, ubah tingkat untuk pengajuan yang sudah `Approved`, serta riwayat keputusan.
3. **Dokumen Verifikasi** (`/admin/dokumen`): klasifikasi Aktif / Kedaluwarsa / Tidak valid / Lewat retensi (retensi dari pengaturan sistem), filter kategori, unduh aman, hapus record + berkas fisik dengan dialog konfirmasi.
4. **Kelola Pengguna** (`/admin/pengguna`): pencarian + filter peran/status, aktifkan/nonaktifkan akun dengan alasan, penghentian sesi di database, perlindungan akun sendiri dan Admin aktif terakhir.
5. **Penandaan terjadwal**: setiap lima menit menandai dokumen kedaluwarsa atau melewati retensi untuk ditinjau Admin, mencatat perubahan marker di `log_aktivitas`, dan membersihkan marker usang jika tanggal atau keputusan berubah.

## 4. Berkas & Tabel yang Berubah

### Tabel Database (Migrations / Seeders)

- `database/migrations/2026_11_20_000001_create_jenis_dokumen_table.php`: master jenis dokumen (`nama`, `jalur`, `wajib`, `kelompok_alternatif`, `aktif`), unik (`jalur`, `nama`).
- `database/migrations/2026_11_20_000002_create_pengajuan_verifikasi_table.php`: `freelancer_profile_id`, `jalur`, `status`, `alasan_penolakan`, `reviewed_by`, `waktu_tinjau`, indeks (`status`, `created_at`).
- `database/migrations/2026_11_20_000003_create_dokumen_verifikasi_table.php`: `pengajuan_verifikasi_id`, `jenis_dokumen_id`, `file_path`, `kedaluwarsa`, indeks `kedaluwarsa`.
- `database/migrations/2026_12_11_000005_add_document_status_markers_to_dokumen_verifikasi_table.php`: waktu penandaan kedaluwarsa/lewat retensi dan indeks pencarian marker.
- `database/seeders/JenisDokumenSeeder.php`, `TingkatPengalamanSeeder.php`, `PengajuanVerifikasiSeeder.php`: master dokumen, tiga tingkat (Pemula 0-12/10, Menengah 13-24/5, Lanjutan 25+/2), dan data demo pengajuan.
- `database/seeders/DatabaseSeeder.php` tidak diubah; seeder dipanggil manual/oleh pemilik hotspot bila disetujui PM.

### Backend (Models, Services, Controllers, Form Requests, Policies)

- `app/Modules/Verifikasi/Models/`: `PengajuanVerifikasi`, `DokumenVerifikasi`.
- `app/Modules/Verifikasi/Enums/`: `JalurVerifikasi`, `StatusPengajuan`.
- `app/Modules/Verifikasi/Services/`:
  - `TinjauVerifikasiService`: antrean, detail, setujui (validasi tingkat via `ConfigurationService::validasiTingkat`, update profil + log `SETUJUI_VERIFIKASI`/`TETAPKAN_TINGKAT`), tolak (log alasan), ubah tingkat (log nilai lama/baru).
  - `KelolaAkunService`: filter pengguna, nonaktifkan (hapus sesi, log `NONAKTIFKAN_AKUN`), aktifkan (log `AKTIFKAN_AKUN`), proteksi akun sendiri/Admin terakhir.
  - `DokumenVerifikasiService`: klasifikasi dokumen memakai `retensi_dokumen_hari`, unduh dari disk privat, hapus record + berkas + log `HAPUS_DOKUMEN_VERIFIKASI`.
  - `PenandaanDokumenVerifikasiService`: sinkronisasi marker dengan status pengajuan, tanggal kedaluwarsa, dan retensi dari `ConfigurationService`; operasi idempoten, transaksi row-lock, dan audit metadata.
- `app/Modules/Verifikasi/Controllers/`: `TinjauVerifikasiController`, `DokumenVerifikasiController`, `KelolaAkunController`.
- `app/Modules/Verifikasi/Requests/`: `IndexPengajuanRequest`, `SetujuiVerifikasiRequest`, `TolakVerifikasiRequest`, `UbahTingkatVerifikasiRequest`, `IndexDokumenRequest`, `IndexPenggunaRequest`, `UbahStatusAkunRequest`.
- `routes/modul2.php`: grup middleware `role:Admin` dengan nama rute `admin.verifikasi.*`, `admin.dokumen.*`, `admin.pengguna.*` (rute KE-6 tetap).
- `routes/console.php`: command `verifikasi:mark-document-statuses` dan jadwal setiap lima menit tanpa overlap.

### Frontend (Pages, Components, Types)

- `resources/js/pages/admin/verifikasi/index.tsx`: antrean + ringkasan + filter.
- `resources/js/pages/admin/verifikasi/show.tsx`: detail tinjau, aksi setujui/tolak/ubah tingkat, riwayat; galat validasi ditautkan lewat `aria-invalid`/`aria-describedby` dan `role="alert"`.
- `resources/js/pages/admin/dokumen/index.tsx`: kartu ringkasan, tab kategori, tabel, dialog hapus.
- `resources/js/pages/admin/pengguna/index.tsx`: filter, tabel, dialog aktif/nonaktif dengan textarea alasan ber-`aria-invalid`/`aria-describedby`.
- `resources/js/components/modul2/status-pill.tsx`, `format.ts`: pil status dan format ukuran/rentang bulan.
- `resources/js/config/navigation/modul2.ts`: menu Antrean Verifikasi, Dokumen Verifikasi, Kelola Pengguna (peran Admin).
- `resources/css/app.css`: token `--color-jm-*` (teal, light + dark) bersifat aditif.

## 5. Cara Uji Manual

### Alur Normal (Happy Path)

1. Login sebagai Admin, buka `/admin/verifikasi`; pastikan pengajuan `Pending` tampil paling atas dan ringkasan sesuai.
2. Buka detail pengajuan `Pending`, unduh dokumen, pilih tingkat yang sesuai pengalaman, klik "Setujui dan tetapkan tingkat"; status berubah `Approved`, tingkat tampil di profil, riwayat bertambah.
3. Pada pengajuan `Approved`, ubah tingkat ke rentang yang sesuai; simpan; riwayat mencatat nilai lama dan baru.
4. Buka `/admin/dokumen`, filter kategori, unduh dokumen (PDF), lalu hapus satu dokumen tidak valid lewat dialog; jumlah dan daftar berkurang, berkas fisik hilang.
5. Buka `/admin/pengguna`, cari "rani", nonaktifkan akun dengan alasan; status menjadi Nonaktif, lalu aktifkan kembali.
6. Jalankan `php artisan verifikasi:mark-document-statuses`; dokumen kedaluwarsa dan lewat retensi ditandai serta dicatat, sementara dokumen tidak valid tidak ikut ditandai. Koreksi tanggal/status dan jalankan ulang untuk memeriksa marker usang dibersihkan.

### Alur Gagal (Sad/Edge Path)

1. Setujui dengan tingkat di luar rentang pengalaman: muncul "Tingkat Menengah berlaku untuk pengalaman 13-24 bulan, sedangkan profil tercatat 8 bulan." dan data tidak berubah.
2. Tolak dengan alasan < 10 karakter: muncul "Alasan penolakan minimal 10 karakter agar freelancer tahu bagian yang harus diperbaiki."
3. Nonaktifkan akun dengan alasan < 5 karakter: muncul "Alasan penonaktifan minimal 5 karakter."
4. Baris akun sendiri menampilkan "Tidak dapat diubah sendiri" tanpa tombol aksi; menonaktifkan Admin aktif terakhir ditolak service.
5. Pengguna non-Admin mengakses rute Admin: 403; tamu diarahkan ke login.

## 6. Hasil Uji dan Bukti Validasi

- `php artisan test`: Lolos, `Tests: 205 passed (1063 assertions)`, `Duration: 19.23s` (PHP 8.4.27, PostgreSQL lokal).
- `npm run build` (dijalankan sebagai `node ./node_modules/vite/bin/vite.js build`): Berhasil, `✓ built in 9.80s`.
- `node ./node_modules/eslint/bin/eslint.js` pada 5 berkas yang diubah: tanpa keluaran masalah (hanya peringatan `UNDICI-EHPA` dari Node).
- `./vendor/bin/pint --test`: `PASS 209 files`.
- `node ./node_modules/typescript/bin/tsc --noEmit`: 10 galat lama pada berkas milik PIC lain (`konfigurasi`, `auth/login`, `auth/reset-password`, `dashboard`, `lamaran/create`, `lowongan/index`, `profil/freelancer/show`, `proyek/show`, `welcome`); tidak ada galat pada berkas KE-15.
- `php artisan migrate:fresh --seed` (PostgreSQL `jobmate_pg_test`): EXIT 0, tiga tabel baru terbentuk.
- Uji klik browser (server lokal, data demo): setujui #VER-00001, galat tingkat, tolak #VER-00002, filter+unduh+hapus dokumen, filter+nonaktif/aktifkan akun, tema gelap, semuanya berjalan sesuai alur di bagian 5.

### Validasi lanjutan (11 Desember 2026)

- `& 'C:\Users\afria\AppData\Local\Programs\php-8.4.27\php.exe' artisan test`: exit code 0; **287 passed (1854 assertions)**, durasi 30.36s.
- `& 'C:\Users\afria\AppData\Local\Programs\php-8.4.27\php.exe' artisan migrate:fresh --seed --force`: exit code 0 pada PostgreSQL `jobmate_pg_test`; migrasi penanda status dokumen dan seeder selesai.
- `npm.cmd run build`: exit code 0; Vite mentransformasi 2047 modul, selesai 13.25s.
- `npm.cmd run lint -- --no-fix`: exit code 0; `eslint . --fix --no-fix` tanpa temuan dan tanpa mengubah berkas.
- `& 'C:\Users\afria\AppData\Local\Programs\php-8.4.27\php.exe' vendor\bin\pint --test`: exit code 0; lulus.
- `npx.cmd tsc --noEmit`: exit code 2 dengan 13 diagnostic lama di auth, dashboard, lowongan, pendidikan/pengalaman, profil klien, proyek, dan verifikasi; tidak ada diagnostic pada berkas Modul 2 yang berubah.
- `& 'C:\Users\afria\AppData\Local\Programs\php-8.4.27\php.exe' artisan schedule:list`: cleanup berkas privat dan penandaan status dokumen terdaftar setiap lima menit.
- `git diff --check`: exit code 0; tidak ada whitespace error.

### Validasi akhir lintas Modul 2 (11 Desember 2026)

- `& 'C:\Users\afria\AppData\Local\Programs\php-8.4.27\php.exe' artisan test`: exit code 0; **293 passed (1901 assertions)**.
- `npm.cmd run build`: exit code 0; Vite mentransformasi 2047 modul.
- `npm.cmd run lint`: exit code 0; ESLint bersih.
- `& 'C:\Users\afria\AppData\Local\Programs\php-8.4.27\php.exe' vendor\bin\pint --test`: exit code 0; passed.
- `& 'C:\Users\afria\AppData\Local\Programs\php-8.4.27\php.exe' artisan migrate:fresh --seed`: exit code 0 pada PostgreSQL test DB `jobmate_pg_test`.
- `node_modules\.bin\tsc.cmd --noEmit`: exit code 2 dengan 13 diagnostic; seluruh diagnostik berada di file di luar halaman tinjau, dokumen, pengguna, dan konfigurasi M2 yang diubah.
- Uji UI konfigurasi: perubahan kuota dijadwalkan pada 00.00 WIB, rentang bertumpang tindih ditolak, dan viewport 360px tidak overflow.
- `git diff --check`: exit code 0; bersih.

## 7. Catatan Sisa / Ketergantungan ke Modul Lain

- Halaman pengajuan/pembatalan milik freelancer (UC-08) adalah KE-12 milik Rafsanzani; modul ini hanya membaca datanya. Seeder demo memakai field yang sudah ada di `freelancer_profiles`.
- Kuota lamaran harian (Modul 4) membaca tingkat yang ditetapkan di sini; nilai kuota berasal dari `tingkat_pengalaman` melalui `ConfigurationService`.
- Status `Approved`/`Rejected` pada detail pengajuan perlu ditampilkan juga di halaman freelancer (KE-12) agar alasan penolakan terlihat; di luar scope KE-15.
- `database/seeders/DatabaseSeeder.php`, `routes/web.php`, `app-sidebar.tsx`, dan `resources/js/types/index.ts` (hotspot) tidak diubah; pendaftaran menu memakai `resources/js/config/navigation/modul2.ts`.
- Database QA `jobmate_pg_test` telah direset dengan `migrate:fresh --seed --force` pada 11 Desember 2026; data demo berada pada kondisi hasil seeder, bukan hasil uji klik sebelumnya.

## 8. Batasan dan Tindak Lanjut

- **Batasan yang diketahui**: Pengajuan belum dapat dibuat dari UI Admin (dibuat oleh alur KE-12); klasifikasi "lewat retensi" hanya berlaku untuk pengajuan `Approved`; tidak ada notifikasi (Aturan Keras #3); UAT anggota kedua, review/merge PR, dan demo Sprint Review belum terdokumentasi.
- **Tindak lanjut / PIC / target**: Minta anggota kedua menjalankan UAT, lanjutkan tinjauan PR sebelum merge ke `develop`, dan demonstrasikan hasil pada Sprint Review. Integrasi tampilan alasan penolakan di halaman freelancer KE-12 tetap dikoordinasikan dengan Rafsanzani.

### Rekonsiliasi 18 Desember 2026

Pemeriksaan Admin terakhir memakai penguncian dalam urutan ID. Hasil uji ada di [log rekonsiliasi](2026-12-18-rekonsiliasi-lokal-galih.md).
