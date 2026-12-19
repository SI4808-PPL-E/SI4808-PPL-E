# Log Perubahan PBI

- **Tanggal**: 2026-10-31
- **Penulis (PIC)**: Ardhyarino Dawai Farabi
- **Kode PBI / UC**: PBI-M3-01 / UC-11 (Buat Lowongan dan Draf)
- **Branch**: feat/dawai
- **Prefix Tiket Jira**: KE-8

---

## 1. Ringkasan
Implementasi fitur **Buat Lowongan dan Draf (PBI-M3-01 / UC-11)** untuk role Klien:
- **Pemilihan Mode & Kategori**: Klien dapat memilih mode lowongan (`Freelance` atau `Karier`) serta memilih kategori keahlian aktif dari master data `kategori_keahlian`.
- **Penerbitan Lowongan (Publish)**: Mengisi data judul, deskripsi, rentang anggaran (`anggaran_min` & `anggaran_maks` bertipe `NUMERIC`), serta tenggat waktu lamaran. Saat diterbitkan, status lowongan menjadi `aktif`, `waktu_terbit` tercatat `now()`, dan aksi dicatat ke dalam audit trail `log_aktivitas` (Aturan Keras #8 & NFR-12).
- **Simpan sebagai Draf**: Klien dapat menyimpan lowongan sebagai `draf` tanpa mempublikasikannya ke publik (`waktu_terbit = null`).
- **Validasi Ketat**: Sistem menolak input jika tenggat waktu sudah lampau (`after_or_equal:today`), jika `anggaran_maks` lebih kecil dari `anggaran_min`, atau jika kategori yang dipilih tidak aktif. Pesan galat disajikan per kolom input.
- **Isolasi Hak Akses**: Endpoint pembuatan lowongan dilindungi middleware `auth` dan `role:Klien` sehingga role Freelancer maupun tamu tidak dapat mengakses atau memposting data lowongan.

---

## 2. Berkas & Tabel yang Berubah

### Tabel Database (Migrations / Seeders)
- `database/migrations/2026_10_31_000003_create_kategori_keahlian_table.php` (Tabel master data `kategori_keahlian` dengan kolom `id`, `nama`, `aktif`, dan indeks)
- `database/migrations/2026_10_31_000004_create_lowongan_table.php` (Tabel `lowongan` dengan foreign key ke `klien_profiles` dan `kategori_keahlian`, `mode`, `anggaran_min` & `anggaran_maks` bertipe `NUMERIC(15,2)`, `tenggat`, `status`, `waktu_terbit`, `softDeletes`, dan indeks pencarian UC-13)
- `database/migrations/2026_10_31_000005_create_lowongan_tersimpan_table.php` (Tabel bookmark `lowongan_tersimpan` relasi M:N antara `freelancer_profiles` dan `lowongan` dengan constraint unik)
- `database/seeders/KategoriKeahlianSeeder.php` (Seeder 10 kategori keahlian aktif secara idempotent via `updateOrInsert`)

### Backend (app/Modules/Lowongan/)
- `app/Modules/Lowongan/Enums/ModeLowongan.php` (Enum string: `Freelance`, `Karier`)
- `app/Modules/Lowongan/Enums/StatusLowongan.php` (Enum string: `draf`, `aktif`, `ditutup`, `dibatalkan`)
- `app/Modules/Lowongan/Models/KategoriKeahlian.php` (Model master data kategori dengan scope `scopeAktif` dan relasi `lowongan()`)
- `app/Modules/Lowongan/Models/Lowongan.php` (Model domain dengan `SoftDeletes`, casting decimal & enum, relasi `klienProfile()` dan `kategori()`, serta scopes `scopeAktif`, `scopeDraf`, `scopeMilikKlien`)
- `app/Modules/Lowongan/Models/LowonganTersimpan.php` (Model bookmark relasi ke `freelancerProfile` dan `lowongan`)
- `app/Modules/Lowongan/Requests/StoreLowonganRequest.php` (Form Request otorisasi Klien dan validasi data mode, kategori aktif, judul, deskripsi, rentang anggaran, tenggat waktu, dan aksi simpan/terbit)
- `app/Modules/Lowongan/Services/LowonganService.php` (Service logika bisnis transaksi `DB::transaction`, penentuan status aktif/draf, dan pencatatan audit log ke `log_aktivitas`)
- `app/Modules/Lowongan/Controllers/JobController.php` (Controller render form `create` dan penanganan simpan/terbit `store` dengan flash message)
- `routes/modul3.php` (Pendaftaran rute `GET /lowongan/buat` dan `POST /lowongan` dalam proteksi middleware `auth` dan `role:Klien`)

### Frontend (resources/js/)
- `resources/js/pages/lowongan/create.tsx` (Halaman form pembuatan lowongan responsif menggunakan Inertia `useForm`, kartu mode switcher interaktif, pratinjau kalkulasi Rupiah real-time, validasi inline error, widget simulasi Escrow, dan tombol Simpan Draf vs Terbitkan Lowongan)
- `resources/js/config/navigation/modul3.ts` (Penambahan item navigasi "Buat Lowongan" khusus role Klien pada sidebar)

### Testing
- `tests/Feature/PbiM301BuatLowonganTest.php` (Pengujian otomatis 7 skenario fitur PBI-M3-01)

---

## 3. Cara Uji Manual

### Alur Normal (Happy Path)
1. **Simpan sebagai Draf**:
   - Login sebagai Klien (`klien@jobmate.test` / `password`).
   - Masuk ke menu **"Buat Lowongan"** (`/lowongan/buat`).
   - Pilih mode `Freelance`, pilih kategori dari dropdown, isi judul, deskripsi, anggaran (min & maks), serta tenggat waktu (misal 5 hari ke depan).
   - Klik **"Simpan sebagai Draf"**.
   - Sistem menampilkan pesan flash sukses: *"Draf lowongan berhasil disimpan. Anda dapat melengkapinya kembali nanti."*, dan data tercatat di database dengan `status = 'draf'`, `waktu_terbit = null`.
2. **Terbitkan Lowongan (Publish)**:
   - Isi form lowongan dengan mode `Karier`, kategori aktif, dan data lengkap.
   - Klik **"Terbitkan Lowongan"**.
   - Sistem menampilkan pesan flash sukses: *"Lowongan berhasil diterbitkan dan sekarang dapat dilamar oleh talenta terverifikasi."*, dengan `status = 'aktif'` dan `waktu_terbit` terisi timestamp terkini.

### Alur Gagal (Sad/Edge Path)
1. **Tenggat Waktu Lampau**:
   - Masukkan tanggal kemarin pada kolom tenggat waktu, lalu submit.
   - Sistem menolak dan menampilkan pesan galat: *"Tenggat waktu lamaran tidak boleh sudah lewat dari hari ini."*.
2. **Anggaran Tidak Valid**:
   - Masukkan anggaran maksimum lebih kecil dari anggaran minimum (misal: min Rp 2.000.000, maks Rp 1.000.000).
   - Sistem menolak dan menampilkan pesan galat: *"Anggaran maksimum harus lebih besar atau sama dengan anggaran minimum."*.
3. **Akses Non-Klien**:
   - Akses `/lowongan/buat` tanpa login -> dialihkan (*redirect*) ke `/login`.
   - Login sebagai akun Freelancer (`freelancer@jobmate.test`), menu sidebar tidak muncul dan jika membuka URL `/lowongan/buat` langsung, sistem merespons `403 Forbidden`.

---

## 4. Hasil Uji Otomatis
- **Feature Tests**: `php artisan test --env=local tests/Feature/PbiM301BuatLowonganTest.php` ➔ **7 passed (21 assertions)**.
- **Frontend Build**: `npm run build` ➔ **Berhasil (built in 6.35s)** tanpa galat TypeScript/JSX.
- **PHP Code Style**: `./vendor/bin/pint --test` ➔ **Passed (0 errors)**.

---

## 5. Catatan Sisa / Ketergantungan ke Modul Lain
- **Modul 2 (PBI-M2-03)**: Kategori keahlian dibaca dari tabel master data `kategori_keahlian`. Kategori aktif otomatis tampil di opsi dropdown form.
- **Modul 3 Berikutnya (PBI-M3-03 / UC-13 & UC-14)**: Data lowongan berstatus `aktif` sudah siap dikonsumsi untuk fitur pencarian, filter, dan bookmark lowongan tersimpan. Tabel `lowongan_tersimpan` telah disiapkan migrasinya.
- **Modul 4 (PBI-M4-01)** & **Modul 5 (PBI-M5-01)**: Record `lowongan` yang terbit siap direferensikan oleh modul lamaran pelamar dan pembentukan proyek escrow.

# Prompt Log — PBI-M3-01: Pembuatan Lowongan & Manajemen Draf

- **Tanggal:** 19 November 2026
- **Author:** Ardhyarino Dawai Farabi (`feat/dawai`)
- **Kode PBI / UC:** PBI-M3-01 (Pembuatan Lowongan Kerja/Proyek & Simpan Draf)
- **Tools AI:** Opencode

---

## 1. Tujuan Pengembangan
Mengimplementasikan fitur bagi pengguna dengan peran **Klien** untuk membuat publikasi lowongan pekerjaan/proyek baru maupun menyimpannya sebagai draf terlebih dahulu, lengkap dengan validasi data input, pembatasan hak akses peran (RBAC), serta integrasi antarmuka React + TypeScript.

---

## 2. Riwayat Prompt & Iterasi Utama

### Iterasi 1 — Perancangan Skema Database & Migrasi Modul 3
- **Prompt:**
  > *"Buatkan rancangan migrasi dan model Eloquent untuk tabel lowongan dan kategori keahlian pada Modul 3 sesuai spesifikasi ERD JobMate. Pastikan mendukung status draf dan publikasi aktif, rentang anggaran, tenggat waktu, serta relasi ke pengguna dengan peran Klien."*
- **Output & Tindakan:**
  - Menghasilkan file migrasi database untuk tabel `lowongan` dan tabel relasi kategori keahlian.
  - Menyesuaikan tipe kolom anggaran agar akurat dan menambahkan indeks pada kolom pencarian serta status lowongan.

### Iterasi 2 — Implementasi Backend Controller, Service & RBAC
- **Prompt:**
  > *"Implementasikan `JobController` dan `LowonganService` pada `app/Modules/Lowongan/` untuk menangani pembuatan lowongan baru (`store`) dengan opsi simpan sebagai draf atau langsung publikasi. Terapkan middleware dan policy RBAC agar hanya pengguna dengan peran Klien yang dapat mengakses endpoint pembuatan lowongan."*
- **Output & Tindakan:**
  - Membuat validasi Form Request / validasi server-side untuk judul, deskripsi, kategori keahlian, mode kerja, estimasi anggaran, dan tenggat waktu.
  - Memisahkan logika penyimpanan data ke dalam `LowonganService` agar controller tetap ramping.

### Iterasi 3 — Pembuatan Antarmuka Form Lowongan (Frontend)
- **Prompt:**
  > *"Buatkan halaman form pembuatan lowongan di `resources/js/pages/lowongan/create.tsx` menggunakan React, TypeScript, dan Tailwind CSS. Sediakan dua tombol aksi utama: 'Simpan sebagai Draf' dan 'Publikasikan Lowongan', serta tampilkan pesan validasi error per field secara jelas."*
- **Output & Tindakan:**
  - Mengimplementasikan komponen formulir interaktif dengan *state management* Inertia.js (`useForm`).
  - Menambahkan rute pada `routes/modul3.php` dan mendaftarkan tautan menu navigasi Klien di `resources/js/config/navigation/modul3.ts`.

### Iterasi 4 — Pengujian Otomatis & Penyesuaian Environment
- **Prompt:**
  > *"Buatkan feature test PHPUnit/Pest untuk menguji PBI-M3-01: skenario Klien berhasil mempublikasikan lowongan, Klien menyimpan lowongan sebagai draf, gagal saat field wajib kosong, dan penolakan akses (403 Forbidden) jika diakses oleh peran Freelancer."*
- **Output & Tindakan:**
  - Membuat berkas pengujian otomatis di `tests/Feature/` dan menjalankan `php artisan test` menggunakan database SQLite hingga seluruh skenario hijau (lolos).

---

## 3. Verifikasi & Hasil Akhir
- [x] Klien dapat membuat lowongan baru dengan status **Aktif/Terbit** maupun **Draf**.
- [x] Validasi backend dan frontend berjalan sesuai aturan bisnis.
- [x] Hak akses endpoint terlindungi RBAC (hanya peran **Klien** yang diizinkan).
- [x] Pengujian fitur otomatis (`php artisan test`) dan *build* aset frontend (`npm run build`) lolos tanpa error.