# Log Perubahan PBI

- **Tanggal**: 2026-11-24
- **Penulis (PIC)**: Ardhyarino Dawai Farabi
- **Kode PBI / UC**: PBI-M3-02 / UC-12 (Kelola Lowongan), UC-36 (Gandakan Lowongan)
- **Branch**: feat/dawai
- **Prefix Tiket Jira**: KE-16

---

## 1. Prompt, Konteks, dan Interaksi

| Waktu | Pihak | Prompt / Permintaan | Konteks yang Diberikan | Respons / Keputusan | Tindakan / Bukti |
|---|---|---|---|---|---|
| 2026-11-24 10:48 | Pengguna | Meminta pembacaan aturan acuan di `docs/` dan `log/`, kepatuhan modular monolith, batasan Sprint 2, larangan coding awal, dan perangkuman kesiapan kode untuk PBI-M3-02 (`KE-16`). | `docs/00-aturan-pengembangan.md`, `docs/00-integrasi.md`, `docs/00-keputusan-pm.md`, `docs/modul-3.md`, `DESIGN.md`, `AGENTS.md`, `log/TEMPLATE.md`. | Menginspeksi skema database, model, service, controller, route, dan layout yang sudah ada dari Sprint 1. Menyusun gap analysis dan rencana implementasi PBI-M3-02 tanpa menulis kode bisnis. | Disajikan rangkuman kesiapan kode dan 5 langkah kerja PBI-M3-02 ke pengguna. |
| 2026-11-24 10:55 | Pengguna | Memulai implementasi PBI-M3-02 (UC-12 & UC-36) secara penuh di branch `feat/dawai`: kelola lowongan, ubah detail (kunci jika ada pelamar), tutup/batal, soft delete (tolak jika jadi proyek), gandakan ke draf baru (tenggat kosong, tanpa pelamar/proyek), UI `JobMateProyekShell` Closewise, feature test lengkap, log pengembangan, lint, dan larangan `git push`/`git merge`. | Aturan bisnis PBI-M3-02 di `docs/modul-3.md`, relasi lintas modul `lamaran` (M4) dan `proyek` (M5), audit trail `log_aktivitas`. | Menerima instruksi, merancang endpoint dan relasi model, membuat form request, service, policy, controller, route, komponen UI React, migrasi penyesuaian kolom tenggat nullable, dan automated tests. | Kode backend, frontend, migrasi, dan test selesai ditulis serta lolos 100%. |

---

## 2. Konteks dan Kriteria Penerimaan

- **Masalah / tujuan bisnis**:
  Klien UMKM membutuhkan antarmuka dan API terpadu untuk mengelola siklus hidup lowongan yang telah dibuat (melihat daftar lowongan aktif, draf, ditutup, dan dibatalkan), memperbarui informasi lowongan sebelum ada pelamar pertama, menutup atau membatalkan lowongan, menghapus lowongan dengan soft delete selama belum menjadi proyek berjalan, serta mempercepat pembuatan lowongan berulang melalui fitur penggandaan (duplikasi) ke draf baru yang bersih.
- **Dokumen acuan**:
  - `docs/00-aturan-pengembangan.md` (Tiket Jira `KE-16`, Modular Monolith di `app/Modules/Lowongan/`, branch `feat/dawai`)
  - `docs/00-integrasi.md` (Kontrak K03 Lowongan, K04 Proyek, K06 Audit)
  - `docs/modul-3.md` (Spesifikasi UC-12 Kelola Lowongan & UC-36 Gandakan Lowongan)
  - `DESIGN.md` (Desain JobMate Closewise & `JobMateProyekShell`)
- **Kriteria penerimaan**:
  1. Halaman kelola lowongan (`/lowongan/kelola`) menampilkan seluruh lowongan milik Klien yang sedang login dengan status `aktif`, `draf`, `ditutup`, `dibatalkan`, dilengkapi metrik jumlah pelamar dan status keterkaitan proyek.
  2. Klien pemilik dapat mengubah detail lowongan hanya sebelum ada pelamar yang masuk (Aturan 3a). Sistem menolak pengubahan detail jika pelamar $\ge 1$.
  3. Klien pemilik dapat menutup lowongan aktif (`status = 'ditutup'`) sehingga tidak lagi menerima lamaran baru.
  4. Klien pemilik dapat membatalkan lowongan (`status = 'dibatalkan'`).
  5. Klien pemilik dapat menghapus lowongan secara *Soft Delete*, dan sistem menolak penghapusan jika lowongan telah berelasi dengan proyek berjalan (Aturan 5b).
  6. Klien pemilik dapat menggandakan lowongan yang pernah terbit (`aktif`/`ditutup`/`dibatalkan`) menjadi draf baru dengan `tenggat = null`, tanpa menyalin pelamar/lamaran/proyek asal (Aturan 4a), dan diarahkan langsung ke halaman edit draf baru.
  7. Lowongan yang berstatus terhapus (*soft deleted*) atau masih berstatus `draf` tidak dapat digandakan.
  8. Otorisasi ketat (`LowonganPolicy`): Klien lain atau pengguna non-klien ditolak (`403 Forbidden`).
  9. Setiap aksi mutasi dicatat dalam `log_aktivitas` via `LogAktivitasService::catat()`.

---

## 3. Ringkasan

Implementasi **PBI-M3-02 (KE-16)** mencakup:
1. **Model `Lowongan.php`**: Penambahan relasi `lamaran()`, helper method `hasPelamar(): bool`, `isMenjadiProyek(): bool`, `isDitutup(): bool`, dan `isDibatalkan(): bool`.
2. **Policy `LowonganPolicy.php`**: Penegakan otorisasi pemilik Klien untuk aksi `viewAny`, `view`, `create`, `update`, `delete`, `close`, `cancel`, dan `duplicate`.
3. **Form Request `UpdateLowonganRequest.php`**: Validasi form pembaruan lowongan (mode enum, kategori aktif, judul, deskripsi min 10 karakter, anggaran min/maks numeric gte, tenggat valid).
4. **Service `LowonganService.php`**:
   - `getLowonganKlien()`: Mengambil daftar lowongan klien dengan filter status, mode, kata kunci, pengurutan, ringkasan statistik tab, serta batch query pelamar dan status proyek bebas N+1.
   - `updateLowongan()`: Validasi larangan edit bila ada pelamar, pembaruan atribut, dan audit log.
   - `tutupLowongan()`: Transisi status ke `ditutup` dan audit log.
   - `batalkanLowongan()`: Transisi status ke `dibatalkan` dan audit log.
   - `hapusLowongan()`: Validasi penolakan jika sudah jadi proyek, eksekusi soft delete, dan audit log.
   - `gandakanLowongan()`: Pengecekan status asal, pembuatan record baru berstatus `draf` dengan tenggat kosong `null` dan data pelamar/proyek bersih, serta audit log.
5. **Controller `JobController.php` & Routing `routes/modul3.php`**: Penambahan method `manage`, `edit`, `update`, `tutup`, `batalkan`, `destroy`, `duplicate`.
6. **Frontend React/Inertia**:
   - `resources/js/pages/lowongan/kelola.tsx`: Dasbor manajemen lowongan Klien dengan kartu KPI metrik, tab status filter, search toolbar, daftar kartu lowongan dengan indikator pelamar/proyek, toolbar tombol aksi (Ubah, Gandakan, Tutup, Batal, Hapus), paginasi, dan dialog konfirmasi interaktif.
   - `resources/js/pages/lowongan/edit.tsx`: Form pembaruan rincian lowongan dengan indikator status/terkunci, peringatan Aturan 3a, input mode switcher, pratinjau live langsung, dan tombol simpan/terbitkan.
7. **Database Migration**: `database/migrations/2026_11_24_000001_make_tenggat_nullable_in_lowongan_table.php` agar kolom `tenggat` dapat bernilai `null` saat penggandaan draf (UC-36).

---

## 4. Berkas & Tabel yang Berubah

### Tabel Database (Migrations / Seeders)
- `database/migrations/2026_11_24_000001_make_tenggat_nullable_in_lowongan_table.php` (Membuat kolom `tenggat` pada tabel `lowongan` menjadi `nullable()` untuk mendukung draf hasil penggandaan lowongan UC-36)

### Backend (app/Modules/Lowongan/)
- `app/Modules/Lowongan/Models/Lowongan.php` (Relasi `lamaran()`, helper `hasPelamar()`, `isMenjadiProyek()`, `isDitutup()`, `isDibatalkan()`)
- `app/Modules/Lowongan/Policies/LowonganPolicy.php` (Policy kepemilikan dan hak akses lowongan)
- `app/Modules/Lowongan/Requests/UpdateLowonganRequest.php` (Form request pembaruan lowongan)
- `app/Modules/Lowongan/Services/LowonganService.php` (Metode kelola, ubah, tutup, batalkan, soft delete, dan penggandaan draf)
- `app/Modules/Lowongan/Controllers/JobController.php` (Endpoint `manage`, `edit`, `update`, `tutup`, `batalkan`, `destroy`, `duplicate`)
- `routes/modul3.php` (Rute grup `role:Klien` untuk manajemen lowongan)

### Frontend (resources/js/)
- `resources/js/pages/lowongan/kelola.tsx` (Halaman dasbor manajemen lowongan Klien)
- `resources/js/pages/lowongan/edit.tsx` (Halaman edit lowongan sebelum ada pelamar)
- `resources/js/config/navigation/modul3.ts` (Penambahan menu navigasi "Kelola Lowongan" khusus role Klien)
- `resources/js/components/proyek/jobmate-proyek-shell.tsx` (Penyelarasan rute tab Lowongan untuk role Klien ke `/lowongan/kelola`)
- `resources/js/layouts/JobMateDashboardLayout.tsx` (Penyelarasan link navbar Klien ke `/lowongan/kelola`)

### Testing
- `tests/Feature/Lowongan/PbiM302PengelolaanLowonganTest.php` (13 skenario uji lengkap PBI-M3-02)
- `tests/Feature/PbiM302PengelolaanLowonganTest.php` (Re-export kompatibilitas runner PHPUnit)

---

## 5. Cara Uji Manual

### Alur Normal (Happy Path)
1. **Melihat Manajemen Lowongan**:
   - Login sebagai Klien (`klien@jobmate.test` / `password`).
   - Buka menu **Kelola Lowongan** (`/lowongan/kelola`).
   - Sistem menampilkan kartu statistik (Total, Aktif, Draf, Ditutup/Batal) dan daftar lowongan milik klien yang bersangkutan.
2. **Mengubah Detail Lowongan (Belum Ada Pelamar)**:
   - Pada lowongan yang belum memiliki pelamar, klik tombol **"Ubah"**.
   - Perbarui judul, deskripsi, atau rentang anggaran, lalu klik **"Simpan Perubahan"**.
   - Sistem menyimpan perubahan dan menampilkan flash success di `/lowongan/kelola`.
3. **Menutup & Membatalkan Lowongan**:
   - Pada lowongan berstatus `aktif`, klik tombol **"Tutup"** -> konfirmasi modal.
   - Status berubah menjadi `ditutup`, badge berwarna amber, dan sistem tidak lagi menerima lamaran baru.
   - Pada lowongan yang ingin dibatalkan, klik **"Batal"** -> status menjadi `dibatalkan`.
4. **Menggandakan Lowongan (Duplicate)**:
   - Pada lowongan berstatus `aktif`, `ditutup`, atau `dibatalkan`, klik tombol **"Gandakan"** -> konfirmasi modal.
   - Sistem menyalin informasi mode, kategori, judul, deskripsi, dan rentang anggaran ke record **Draf Baru** dengan kolom `tenggat = null`.
   - Data pelamar dan proyek lama tidak ikut disalin.
   - Pengguna langsung diarahkan ke form edit draf baru (`/lowongan/{salinan_id}/edit`).
5. **Menghapus Lowongan**:
   - Pada lowongan yang belum menjadi proyek, klik tombol **"Hapus"** -> konfirmasi modal.
   - Record terhapus secara *Soft Delete* (`deleted_at` terisi).

### Alur Gagal (Sad/Edge Path)
1. **Penolakan Pengubahan Detail (Aturan 3a)**:
   - Akses edit lowongan yang sudah memiliki pelamar mendaftar.
   - Tombol Ubah di daftar berlabel "Terkunci" (disabled), dan halaman edit menampilkan banner peringatan Aturan 3a serta mengunci seluruh input.
   - Jika request PUT dipaksakan via API/curl, server menolak dengan validasi error: *"Detail lowongan tidak dapat diubah karena sudah ada pelamar yang mendaftar."*.
2. **Penolakan Penghapusan Lowongan Terkait Proyek (Aturan 5b)**:
   - Lowongan yang lamarannya sudah disetujui menjadi record pada tabel `proyek` menampilkan tombol Hapus non-aktif.
   - Jika request DELETE dipaksakan, server menolak dengan validasi error: *"Lowongan tidak dapat dihapus karena sudah berlanjut menjadi proyek."*.
3. **Penolakan Penggandaan Lowongan Draf / Terhapus**:
   - Lowongan yang masih draf tidak memiliki opsi penggandaan (hanya lowongan yang pernah terbit yang boleh digandakan).
   - Lowongan yang sudah soft deleted merespons `404 Not Found`.
4. **Proteksi Hak Akses Antar-Klien**:
   - Klien B mencoba mengakses atau memanipulasi lowongan milik Klien A -> sistem merespons `403 Forbidden`.

---

## 6. Hasil Uji dan Bukti Validasi

- **Feature Tests PBI-M3-02**:
  `php vendor/bin/phpunit tests/Feature/Lowongan/PbiM302PengelolaanLowonganTest.php`
  ➔ **OK (13 tests, 65 assertions)**, durasi: 3.05 detik.
- **Seluruh Rangkaian Uji Modul 3**:
  `php vendor/bin/phpunit --filter=PbiM3`
  ➔ **OK (45 tests, 181 assertions)**, durasi: 4.43 detik.
- **Frontend Build**:
  `npm run build`
  ➔ **✓ built in 8.21s**, chunk `kelola-BkmO7hhj.js` (20.57 kB) & `edit-BDY3vuBf.js` (17.86 kB) berhasil dikompilasi ke `public/build/manifest.json`.

---

## 7. Catatan Sisa / Ketergantungan ke Modul Lain

- **Modul 4 (Lamaran - Dimas)**:
  Tabel `lamaran` (`lowongan_id`) menjadi acuan penegakan Aturan 3a (kunci edit detail jika ada pelamar).
- **Modul 5 (Proyek - Galih)**:
  Tabel `proyek` (`lamaran_id`) menjadi acuan penegakan Aturan 5b (larangan soft delete jika lowongan berlanjut menjadi proyek).
- **PBI-M3-04 (Shortlist Talenta - Dawai)**:
  Merupakan perluasan Sprint 2 yang akan dikerjakan berikutnya setelah nomor tiket resmi `KE-XX` diberikan oleh PM.

---

## 8. Batasan dan Tindak Lanjut

- **Batasan yang diketahui**:
  - Kolom `tenggat` pada tabel `lowongan` kini bernilai `nullable` di tingkat basis data untuk menampung draf hasil penggandaan (UC-36). Namun saat Klien menerbitkan lowongan (`action = publish`), validasi `StoreLowonganRequest` dan `UpdateLowonganRequest` tetap mewajibkan `tenggat` diisi (`required`, `after_or_equal:today`).
- **Tindak lanjut / PIC / target**:
  - PIC Dawai (`feat/dawai`) melakukan commit lokal berformat:
    `KE-16 feat(lowongan): implementasi kelola lowongan terbit dan penggandaan draf`
  - Menunggu instruksi/nomor tiket resmi untuk PBI-M3-04 sebelum membuka Pull Request ke branch `develop`.

### Rekonsiliasi 18 Desember 2026

Tipe galat formulir mencakup pesan dari server untuk lowongan. Hasil uji ada di [log rekonsiliasi](2026-12-18-rekonsiliasi-lokal-galih.md).
