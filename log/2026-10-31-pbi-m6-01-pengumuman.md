# Log Perubahan PBI

- **Tanggal**: 2026-10-31
- **Penulis (PIC)**: I Gede Satriya Pradnya Wiguna
- **Kode PBI / UC**: PBI-M6-01 / UC-26 (FR-M6-01) — Jira KE-9
- **Branch**: feat/satriya

---

## 1. Prompt, Konteks, dan Interaksi

Pengerjaan dibantu AI (Claude) melalui chat. Ringkasan interaksi substantif secara berurutan:

| Waktu | Pihak | Prompt / Permintaan | Konteks yang Diberikan | Respons / Keputusan | Tindakan / Bukti |
|---|---|---|---|---|---|
| 2026-10-31 18:05 | Pengguna → AI | Meminta daftar pekerjaan dan kode awal PBI-M6-01 | Proposal PPL (FR-M6-01, UC-26) | AI memberi kode dengan struktur standar Laravel (`app/Models`, `app/Http`, `routes/web.php`) | Berkas di-generate dengan `php artisan make:*` |
| 2026-10-31 18:12 | Pengguna → AI | Memberikan `CLAUDE.md` dan `AGENTS.md` | Aturan proyek (modular monolith, hotspot, branch tetap, format commit) | Kode awal dibatalkan karena melanggar aturan struktur modul, `routes/web.php`, dan branch per PBI | Berkas hasil generate dihapus; branch diganti ke `feat/satriya` |
| 2026-10-31 20:01 | Pengguna → AI | Memberikan konteks repo | `routes/web.php`, `routes/modul1.php`, `routes/modul6.php`, migration `pengumuman`, model `Shared/Models/Pengumuman`, enum `Role`, `AuditLogService`, `DashboardService`, contoh modul Portofolio, `docs/00-aturan-pengembangan.md`, `docs/modul-6.md` | Keputusan: memakai tabel dan model `Pengumuman` yang sudah ada (tanpa migration baru); domain baru `app/Modules/Pengumuman`; Policy di `app/Modules/Shared/Policies` agar ditemukan otomatis; banner di disk privat lewat route terproteksi; aksi dicatat ke `log_aktivitas` | AI menghasilkan berkas backend, frontend, route, dan feature test |
| 2026-10-31 20:51 | Pengguna | Menjalankan feature test | — | 7 test lolos (23 assertions), ditandai DEPR karena konstanta MySQL di `config/database.php` deprecated pada PHP 8.5 | Output `php artisan test --filter=PengumumanTest` |
| 2026-10-31 21:02 | Pengguna | Uji manual di browser sebagai Admin | — | Tambah (dengan banner), edit, nonaktifkan/aktifkan, dan hapus berjalan | Halaman `/admin/pengumuman` |
| 2026-10-31 21:10 | Pengguna → AI | Menambah menu sidebar | `resources/js/config/navigation/modul1.ts`, `modul6.ts` | Menu "Kelola Pengumuman" khusus role Admin di `modul6.ts` (tanpa mengubah `app-sidebar.tsx`) | Menu tampil di sidebar Admin |

Data sensitif (kredensial database dan email akun uji) tidak dicatat.

## 2. Konteks dan Kriteria Penerimaan
- **Masalah / tujuan bisnis**: Admin perlu menyampaikan informasi penting kepada Klien dan Freelancer melalui dashboard.
- **Dokumen acuan**: `docs/modul-6.md` (PBI-M6-01, UC-26), proposal PPL (FR-M6-01), `docs/00-aturan-pengembangan.md`.
- **Kriteria penerimaan**:
  - Admin dapat membuat, melihat, mengubah, menonaktifkan, dan menghapus pengumuman (judul, isi, banner, target `Semua`/`Klien`/`Freelancer`, periode tayang).
  - Banner JPG/PNG maksimal 2 MB, disimpan di disk privat; isian atau banner tidak valid ditolak (3a).
  - Pengumuman di luar periode tayang atau berstatus nonaktif tidak tampil di dashboard (5a).

## 3. Ringkasan
Implementasi **Pengelolaan Pengumuman (PBI-M6-01)** untuk Admin:
- Halaman `/admin/pengumuman` berisi daftar pengumuman (banner, status, target, periode, label "Sedang tayang") dengan paginasi.
- Tambah dan edit lewat dialog; banner dapat diganti atau dihapus saat edit.
- Tombol Nonaktifkan/Aktifkan dan Hapus (berkas banner ikut terhapus dari disk).
- Banner disajikan melalui route `pengumuman.banner` yang diperiksa Policy: Admin selalu boleh; pengguna lain hanya jika pengumuman aktif, dalam periode tayang, dan sesuai target perannya.
- Setiap tambah, ubah, ubah status, dan hapus dicatat ke `log_aktivitas` (data lama dan baru).
- Penayangan di dashboard tetap memakai `DashboardService::getActiveAnnouncementsForRole()` yang sudah ada.

## 4. Berkas & Tabel yang Berubah
### Tabel Database (Migrations / Seeders)
- Tidak ada perubahan. Memakai tabel `pengumuman` dari migration `2026_10_30_170004_create_pengumuman_table.php` yang sudah ada.

### Backend (Models, Services, Controllers, Form Requests, Policies)
- `app/Modules/Pengumuman/Enums/StatusPengumuman.php` (`Aktif`, `Nonaktif`)
- `app/Modules/Pengumuman/Enums/TargetPengumuman.php` (`Semua`, `Klien`, `Freelancer`)
- `app/Modules/Pengumuman/Requests/StorePengumumanRequest.php` (validasi isian, banner JPG/PNG maks. 2 MB, tanggal selesai ≥ tanggal mulai, otorisasi Admin)
- `app/Modules/Pengumuman/Requests/UpdatePengumumanRequest.php` (aturan Store + `hapus_banner`)
- `app/Modules/Pengumuman/Services/PengumumanService.php` (daftar, buat, ubah, ubah status, hapus, respons banner, hapus berkas fisik, audit log)
- `app/Modules/Pengumuman/Controllers/PengumumanController.php` (index, store, update, ubahStatus, destroy, banner)
- `app/Modules/Shared/Policies/PengumumanPolicy.php` (viewAny/create/update/delete khusus Admin; viewBanner sesuai status, target, dan periode)
- `routes/modul6.php` (rute `admin.pengumuman.*` dengan middleware `role:Admin`, rute `pengumuman.banner`)

### Frontend (Pages, Components, Types)
- `resources/js/pages/admin/pengumuman/index.tsx` (daftar, dialog tambah/edit, nonaktifkan/aktifkan, hapus, paginasi)
- `resources/js/config/navigation/modul6.ts` (menu "Kelola Pengumuman" untuk role Admin)

### Uji Otomatis
- `tests/Feature/Modul6/PengumumanTest.php` (7 skenario)

## 5. Cara Uji Manual
### Alur Normal (Happy Path)
1. Login sebagai Admin, buka menu **Kelola Pengumuman** (`/admin/pengumuman`).
2. Klik **Tambah Pengumuman**, isi judul, isi, target `Semua`, periode yang mencakup hari ini, dan banner JPG/PNG < 2 MB, lalu simpan. Pengumuman tampil dengan status `Aktif` dan label "Sedang tayang".
3. Login sebagai Freelancer/Klien, buka Dashboard. Pengumuman tampil di bagian "Pengumuman & Informasi Terbaru".
4. Kembali sebagai Admin, klik **Edit**, ubah judul atau ganti banner, simpan. Perubahan langsung terlihat.
5. Klik **Nonaktifkan**. Status menjadi `Nonaktif` dan pengumuman hilang dari dashboard. Klik **Aktifkan** untuk menampilkan kembali.
6. Klik **Hapus** dan konfirmasi. Pengumuman hilang dan berkas banner terhapus dari `storage/app/private/pengumuman`.

### Alur Gagal (Sad/Edge Path)
1. Unggah banner lebih dari 2 MB atau berformat selain JPG/PNG: ditolak dengan pesan validasi.
2. Isi tanggal selesai lebih awal dari tanggal mulai: ditolak dengan pesan validasi.
3. Kosongkan judul atau isi: ditolak dengan pesan validasi.
4. Pengumuman dengan target `Klien` tidak tampil di dashboard Freelancer.
5. Freelancer/Klien membuka `/admin/pengumuman`: ditolak (403).

## 6. Hasil Uji dan Bukti Validasi
- - `php artisan test` (seluruh suite): Lolos (92 tests, 319 assertions). Semua ditandai `DEPR` karena peringatan deprecated PHP 8.5 lokal; tidak ada test yang gagal.
- `php artisan test` (seluruh suite): Lolos (XX tests, XX assertions)
- `npm run build`: Berhasil tanpa error
- `./vendor/bin/pint --test`: Lolos (PASS, 130 files)
- Uji manual browser: Lolos (tambah dengan banner, edit, nonaktifkan/aktifkan, hapus, menu sidebar Admin tampil).

## 7. Catatan Sisa / Ketergantungan ke Modul Lain
- **Dashboard (M. Rafsanzani)**: `DashboardService::getActiveAnnouncementsForRole()` masih mengirim `banner_path` mentah. Karena banner disimpan di disk privat, dashboard perlu memakai URL `route('pengumuman.banner', $p)` (misalnya menambah key `banner_url`) agar gambar tampil. Berkas tersebut milik Modul 1 sehingga tidak diubah di PBI ini.
- Nilai status di tabel memakai `Aktif`/`Nonaktif`, konsisten dengan filter `status = 'Aktif'` di `DashboardService`.

## 8. Batasan dan Tindak Lanjut
- **Batasan yang diketahui**: Ukuran maksimal banner (2 MB) ditetapkan di Form Request sesuai FR-M6-01, bukan parameter bisnis di `pengaturan_sistem`.
- **Tindak lanjut / PIC / target**:
  - Penyesuaian `banner_url` di dashboard — M. Rafsanzani — sebelum Sprint Review 1.
  - Menjalankan seluruh suite test, `npm run build`, dan Pint sebelum merge — I Gede Satriya — sebelum PR di-approve.

### Rekonsiliasi 18 Desember 2026

Lampiran lama dipertahankan saat transaksi gagal. Hasil uji ada di [log rekonsiliasi](2026-12-18-rekonsiliasi-lokal-galih.md).
