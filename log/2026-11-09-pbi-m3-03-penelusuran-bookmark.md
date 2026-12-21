# Log Perubahan PBI

- **Tanggal**: 2026-11-09
- **Penulis (PIC)**: Ardhyarino Dawai Farabi
- **Kode PBI / UC**: PBI-M3-03 / UC-13 & UC-14
- **Branch**: feat/dawai
- **Prefix Tiket Jira**: KE-17

---

## 1. Prompt, Konteks, dan Interaksi

| Waktu | Pihak | Prompt / Permintaan | Konteks yang Diberikan | Respons / Keputusan | Tindakan / Bukti |
|---|---|---|---|---|---|
| 2026-11-09 19:35 | Pengguna | Implementasi PBI-M3-03: Penelusuran dan Penyimpanan Lowongan (UC-13 & UC-14) dengan kepatuhan aturan arsitektur modul dan desain presisi. | Kode PBI `PBI-M3-03`, nomor tiket Jira `KE-17`, branch `feat/dawai`, aturan isolasi Modul 3, serta spesifikasi desain HTML Tailwind CSS untuk daftar lowongan tersimpan dan penelusuran. | Menyetujui pengerjaan terisolasi pada Modul 3: Service domain, Controller, Route group auth, Navigation config, dan 2 halaman React Inertia (`saved.tsx` & `index.tsx`). | Mengembangkan `BookmarkController`, melengkapi `LowonganService`, membuat `saved.tsx`, membuat `index.tsx`, mendaftarkan rute di `routes/modul3.php`, dan navigasi di `resources/js/config/navigation/modul3.ts`. |
| 2026-11-09 19:44 | AI | Menjalankan build frontend (`npm run build`), verifikasi styling (`pint`), dan pengujian otomatis fitur. | Standar DoD proyek: build sukses, linter bersih, dan seluruh unit/feature test lulus. | Memperbaiki format code via Pint, menyesuaikan route patch/put untuk catatan strategi, dan memperbaiki 2 catatan ESLint. | 12/12 Feature tests UC-13 & UC-14 lulus (total 19/19 tests Modul 3 lolos), Pint lolos, ESLint lolos, dan Vite production build sukses. |

## 2. Konteks dan Kriteria Penerimaan

- **Masalah / tujuan bisnis**:
  Memberikan kemudahan bagi pencari kerja (Freelancer & Fresh Graduate) dalam menemukan peluang proyek/karier yang relevan melalui penelusuran multi-filter (UC-13), serta menyimpan lowongan favorit ke daftar bookmark pribadi lengkap dengan catatan strategi penawaran/lamaran secara mandiri (UC-14).
- **Dokumen acuan**:
  - `docs/modul-3.md` (PBI-M3-03: Penelusuran & Bookmark Lowongan)
  - `docs/00-aturan-pengembangan.md` (Tiket Jira `KE-17`)
  - `AGENTS.md`
- **Kriteria penerimaan**:
  1. Penelusuran lowongan aktif mendukung pencarian kata kunci (`q`), filter kategori keahlian, mode lowongan (`Freelance` & `Karier`), rentang anggaran, dan pengurutan (terbaru, tenggat, anggaran).
  2. Shortcut `Ctrl+K` langsung mengarahkan fokus ke search bar.
  3. Lowongan berstatus draf tidak boleh tampil di halaman pencarian publik.
  4. Freelancer dapat menyimpan (bookmark) dan menghapus bookmark secara langsung (toggle).
  5. Freelancer dapat menambahkan, mengedit, dan menyimpan catatan strategi pribadi secara inline pada setiap kartu lowongan yang disimpan.
  6. Freelancer dapat menghapus single bookmark dan menghapus semua bookmark sekaligus ("Hapus Semua Tersimpan").
  7. Role non-Freelancer (Klien) dicegah mengakses halaman dan aksi bookmark lowongan (403 Forbidden).
  8. Seluruh tindakan penting tersimpan pada riwayat `log_aktivitas`.

## 3. Ringkasan

Pengerjaan fitur ini mencakup penyelesaian fungsionalitas penelusuran lowongan (UC-13) dan manajemen bookmark lowongan (UC-14):
1. **Service Layer (`LowonganService.php`)**:
   - Metode `getLowonganAktif()` untuk paginasi data lowongan dengan filter kata kunci, kategori, mode, anggaran, dan sorting.
   - Metode `getLowonganTersimpan()` untuk mengambil bookmark freelancer bersangkutan dengan kalkulasi sisa tenggat waktu dan relasi detail klien.
   - Metode `getFreelancerQuotaStats()` untuk menyajikan kuota lamaran harian berdasarkan tingkat pengalaman.
   - Metode `toggleBookmark()`, `updateCatatanBookmark()`, `hapusBookmark()`, dan `hapusSemuaBookmark()` dengan pencatatan `log_aktivitas`.
2. **Controller Layer**:
   - `BookmarkController.php` untuk menangani render halaman tersimpan, toggle bookmark, update catatan, dan penghapusan bookmark.
   - `JobController.php` untuk menampilkan katalog pencarian lowongan dan rincian pekerjaan.
3. **Frontend React Inertia**:
   - `resources/js/pages/lowongan/index.tsx` (UC-13): Katalog lowongan responsif 2 kolom dengan list lowongan di kiri dan sticky detail panel di kanan, filter bar lengkap, badge mode, rentang budget, dan tombol simpan/lamar.
   - `resources/js/pages/lowongan/saved.tsx` (UC-14): Halaman lowongan tersimpan presisi sesuai spesifikasi Material Design 3 / Tailwind CSS pengguna, lengkap dengan editor inline catatan strategi, segmented tabs (Semua, Mendekati Tenggat, Ada Catatan, Sudah Dilamar), shortcut `Ctrl+K`, konfirmasi hapus, serta widget kuota, tips sukses, dan ruang talenta.

## 4. Berkas & Tabel yang Berubah

### Tabel Database (Migrations / Seeders)
- *Tidak ada migrasi baru* (menggunakan tabel `lowongan`, `lowongan_tersimpan`, `kategori_keahlian`, dan `klien_profile` yang sudah dimigrasi sebelumnya).

### Backend (Models, Services, Controllers, Form Requests, Policies)
- `app/Modules/Lowongan/Services/LowonganService.php` (Penambahan metode query UC-13 & mutasi bookmark UC-14)
- `app/Modules/Lowongan/Controllers/BookmarkController.php` (Controller baru khusus UC-14)
- `app/Modules/Lowongan/Controllers/JobController.php` (Penambahan method `index` dan `show`)
- `routes/modul3.php` (Pendaftaran rute `lowongan.index`, `lowongan.show`, `lowongan.saved`, `lowongan.bookmark.toggle`, `lowongan.bookmark.catatan`, `lowongan.bookmark.destroy`, `lowongan.bookmark.destroyAll`)

### Frontend (Pages, Components, Types)
- `resources/js/pages/lowongan/index.tsx` (Halaman pencarian & rincian lowongan UC-13)
- `resources/js/pages/lowongan/saved.tsx` (Halaman lowongan tersimpan & catatan strategi UC-14)
- `resources/js/config/navigation/modul3.ts` (Pendaftaran navigasi "Cari Lowongan" dan "Lowongan Tersimpan")

### Tests
- `tests/Feature/PbiM303PenelusuranBookmarkTest.php` (12 skenario pengujian fitur UC-13 & UC-14)

## 5. Cara Uji Manual

### Alur Normal (Happy Path)
1. **Penelusuran Lowongan (UC-13)**:
   - Login sebagai Freelancer (`freelancer@jobmate.test` / `password`).
   - Buka menu "Cari Lowongan" (`/lowongan`).
   - Ketik kata kunci pada search bar atau tekan `Ctrl+K`, lalu tekan Enter.
   - Pilih mode lowongan ("Freelance" atau "Karier") dan pilih salah satu kategori keahlian.
   - Klik kartu lowongan di kolom kiri; kolom kanan akan menampilkan detail lengkap pekerjaan dan klien.
   - Klik tombol "Simpan" / bookmark pada kartu. Ikon berubah menjadi aktif dan data tersimpan.
2. **Pengelolaan Lowongan Tersimpan & Catatan (UC-14)**:
   - Buka menu "Lowongan Tersimpan" (`/lowongan/tersimpan`).
   - Lowongan yang baru disimpan akan tampil di dalam daftar.
   - Klik tombol "Tambah Catatan" / "Edit Catatan" pada kartu lowongan.
   - Tulis catatan strategi penawaran, lalu klik "Simpan Catatan". Catatan tersimpan secara persisten.
   - Uji filter tab: klik tab "Ada Catatan" untuk menyaring hanya lowongan yang memiliki catatan.
   - Klik tombol hapus (ikon tempat sampah) pada salah satu kartu untuk menghapus bookmark.
   - Klik tombol "Hapus Semua Tersimpan" di header untuk membersihkan seluruh bookmark sekaligus.

### Alur Gagal (Sad/Edge Path)
1. Login sebagai Klien (`klien@jobmate.test` / `password`).
2. Coba akses langsung URL `/lowongan/tersimpan`. Sistem akan menolak dengan status HTTP 403 Forbidden karena hak akses dibatasi khusus peran Freelancer.
3. Buka `/lowongan` dan cari kata kunci dari lowongan yang masih berstatus `draf`. Hasil pencarian menampilkan empty state dan tidak membocorkan data draf lowongan.

## 6. Hasil Uji dan Bukti Validasi

- `php artisan test`: Lolos (`19 passed (51 assertions)` untuk seluruh Modul 3: PBI-M3-01 & PBI-M3-03).
  ```text
  PASS  Tests\Feature\PbiM303PenelusuranBookmarkTest
  ✓ pengguna dapat melihat halaman cari lowongan
  ✓ lowongan draf tidak muncul di pencarian
  ✓ filter lowongan berdasarkan mode
  ✓ filter lowongan berdasarkan kategori
  ✓ filter lowongan berdasarkan anggaran
  ✓ pencarian kata kunci
  ✓ freelancer dapat toggle simpan dan hapus bookmark
  ✓ freelancer dapat mengakses halaman lowongan tersimpan
  ✓ klien tidak dapat mengakses halaman lowongan tersimpan
  ✓ freelancer dapat memperbarui catatan strategi bookmark
  ✓ freelancer dapat menghapus satu bookmark
  ✓ freelancer dapat menghapus semua bookmark
  Tests: 12 passed (30 assertions)
  ```
- `npm run build`: Berhasil (`✓ built in 5.47s`, seluruh bundle assets terkompilasi tanpa error).
- `npm run lint`: Berhasil (`eslint . --fix` passed, 0 errors, 0 warnings).
- `./vendor/bin/pint --test`: Berhasil (`{"tool":"pint","result":"passed"}`).

## 7. Catatan Sisa / Ketergantungan ke Modul Lain

- Tombol "Kirim Lamaran Sekarang" pada panel rincian lowongan mengarah ke `/lamaran/buat?lowongan_id={id}` yang merupakan ruang lingkup PBI Modul 4 (Lamaran & Seleksi).
- Kuota lamaran harian pada widget sidebar membaca profil freelancer dan master data tingkat pengalaman.

## 8. Batasan dan Tindak Lanjut

- **Batasan yang diketahui**:
  - Penanda badge verifikasi klien saat ini ditandai aktif untuk profil klien bertipe UMKM.
- **Tindak lanjut / PIC / target**:
  - Membuka Pull Request ke branch `develop` dengan format tiket `[KE-17] PBI-M3-03: Penelusuran dan Penyimpanan Lowongan (Bookmark)`.
  - PIC: Ardhyarino Dawai Farabi.

### Rekonsiliasi 18 Desember 2026

Kuota tanpa tingkat tidak lagi memakai angka pengganti. Catatan divalidasi melalui Form Request. Hasil uji ada di [log rekonsiliasi](2026-12-18-rekonsiliasi-lokal-galih.md).
