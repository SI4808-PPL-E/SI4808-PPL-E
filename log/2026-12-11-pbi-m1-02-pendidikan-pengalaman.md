# Log Perubahan PBI

- **Tanggal**: 2026-12-11
- **Penulis (PIC)**: M. Rafsanzani
- **Kode PBI / UC**: PBI-M1-02 / UC-06
- **Branch**: feat/rafsan

---

## 1. Prompt, Konteks, dan Interaksi

| Waktu | Pihak | Prompt / Permintaan | Konteks yang Diberikan | Respons / Keputusan | Tindakan / Bukti |
|---|---|---|---|---|---|
| 2026-10-31 | PIC | Implementasi awal `PBI-M1-02` | Transkrip prompt sesi awal: Tidak terdokumentasi karena sesi lama sudah tidak tersimpan | Implementasi CRUD `RiwayatPendidikan`, `PengalamanKerja`, dan algoritma interval merging | Commit `6b8f6c6` di `develop` |
| 2026-11-20 | PIC | Penambahan halaman khusus pendidikan & pengalaman | Pemisahan halaman dari edit profil utama sesuai desain UI | Pembuatan halaman `pendidikan-pengalaman.tsx` | Commit `aeaa01a` di `develop` |
| 2026-12-11 | Pengguna & AI | Audit & penuntasan log PBI Modul 1 hingga DoD Sprint 2 | Verifikasi seluruh fungsi, policy, dan uji otomatis Modul 1 pada `feat/rafsan` | Verifikasi test `PengalamanKerjaTest` & `RiwayatPendidikanTest` dan pembuatan log PBI | Catatan ini ditambahkan ke `log/` |
| 2026-12-11 | Pengguna | UI harus mengikuti signin/home dan pekerjaan dituntaskan; jangan push; reviewer/UAT Galih; PostgreSQL boleh dilewati sesuai arahan PM | Acuan tampilan `DESIGN.md`, scope PBI Rafsan, hasil verifikasi suite bersama | Halaman pendidikan/pengalaman diselaraskan ke shell profil; hasil verifikasi akhir dicatat | Branch tetap lokal; hasil perintah pada bagian 6 |

| 2026-12-16 | Pengguna & AI | Terapkan gaya Arctic Blue/Graphite dari screenshot pada seluruh PBI Rafsanzani | Empat alur PBI; token dan komponen Admin tersedia | Menyamakan halaman terkait melalui token lokal dan mendokumentasikan cakupan di DESIGN.md | Halaman PBI, `resources/css/freelancer-pbi.css`, `DESIGN.md` |
| 2026-12-16 | Pengguna & AI | Perbaiki teks dan ikon yang tampak samar pada mode Graphite | Screenshot edit profil menunjukkan label verifikasi dan aksen biru berkontras rendah | Tambahkan token link/fokus cyan terang khusus tema gelap; pertahankan tombol dan status semantik | `resources/css/freelancer-pbi.css`, halaman PBI, subnav |

Catatan: tidak ada kredensial atau data sensitif yang dicatat (`[REDACTED]`).

## 2. Konteks dan Kriteria Penerimaan

- **Masalah / tujuan bisnis**: Freelancer perlu mengelola riwayat pendidikan/bootcamp dan pengalaman kerja agar total durasi pengalaman dalam bulan terhitung otomatis secara adil tanpa penghitungan ganda periode tumpang tindih, untuk dibaca Modul 2 saat klasifikasi tingkat.
- **Dokumen acuan**: `docs/modul-1.md` (`PBI-M1-02`, `UC-06`), `docs/00-aturan-pengembangan.md` (`KE-13`), `docs/00-integrasi.md` (`K02`).
- **Kriteria penerimaan**: CRUD penuh pendidikan & pengalaman; validasi tanggal selesai tidak boleh lebih awal dari tanggal mulai; periode tumpang tindih (*overlapping periods*) digabung dan dihitung sekali; hapus data memerlukan dialog konfirmasi dan otorisasi pemilik; total durasi dihitung ulang setiap tambah/ubah/hapus.

## 3. Ringkasan

**Pembaruan UI 2026-12-16:** M1-02: halaman pendidikan/pengalaman dan dialog CRUD memakai token Arctic Blue/Graphite; validasi dan alur data tetap. Token visual dibatasi pada halaman dan dialog terkait; perilaku bisnis serta aturan akses tetap.

Menyediakan endpoint dan halaman Inertia untuk CRUD `RiwayatPendidikan` dan `PengalamanKerja`, Form Request validasi tanggal, Policy kepemilikan (`RiwayatPendidikanPolicy`, `PengalamanKerjaPolicy`), serta `PengalamanKerjaService::calculateTotalMonths()` yang melakukan *interval merging* dan memperbarui `freelancer_profiles.total_bulan_pengalaman` disertai pencatatan `log_aktivitas`.

**Pembaruan kontras 2026-12-16:** teks tautan dan ikon aksen mode gelap memakai cyan terang agar lebih terbaca pada permukaan Graphite.

## 4. Berkas & Tabel yang Berubah

### Tabel Database (Migrations / Seeders)
- `riwayat_pendidikan` (`2026_10_30_170001_create_riwayat_pendidikan_table.php`)
- `pengalaman_kerja` (`2026_10_30_170002_create_pengalaman_kerja_table.php`)
- `freelancer_profiles` kolom `total_bulan_pengalaman`

### Backend (Models, Services, Controllers, Form Requests, Policies)
- `app/Modules/Profil/Controllers/RiwayatPendidikanController.php` & `PengalamanKerjaController.php`
- `app/Modules/Profil/Services/RiwayatPendidikanService.php` & `PengalamanKerjaService.php`
- `app/Modules/Profil/Models/RiwayatPendidikan.php` & `PengalamanKerja.php`
- `app/Modules/Profil/Requests/StoreRiwayatPendidikanRequest.php`, `UpdateRiwayatPendidikanRequest.php`, `StorePengalamanKerjaRequest.php`, `UpdatePengalamanKerjaRequest.php`: validasi `jenis` pendidikan dengan `Rule::in(...)` serta batas tanggal pengalaman `before_or_equal:today`.
- `app/Modules/Profil/Policies/RiwayatPendidikanPolicy.php` & `PengalamanKerjaPolicy.php`
- `routes/modul1.php`

### Frontend (Pages, Components, Types)
- `resources/js/pages/profil/freelancer/pendidikan-pengalaman.tsx`: diselaraskan ke `JobMateProyekShell`, `ProfilSubnav`, dan `DESIGN.md`; kartu showcase dummy dihapus dan bug `isCurrentlyWorking` diperbaiki.

### Lainnya
- `tests/Feature/Profil/PengalamanKerjaTest.php`
- `tests/Feature/Profil/RiwayatPendidikanTest.php`

## 5. Cara Uji Manual

### Alur Normal (Happy Path)
1. Login sebagai Freelancer → buka `/profil/freelancer/pendidikan-pengalaman`.
2. Tambah riwayat pendidikan dan dua pengalaman kerja dengan periode beririsan (mis. Jan–Jun 2024 dan Mar–Sep 2024) → pastikan total bulan terhitung 9 bulan (bukan 13 bulan).
3. Ubah atau hapus pengalaman kerja melalui dialog konfirmasi → pastikan `total_bulan_pengalaman` terhitung ulang otomatis.

### Alur Gagal (Sad/Edge Path)
1. Masukkan `tanggal_selesai` lebih awal dari `tanggal_mulai` → ditolak dengan pesan error validasi.
2. Coba ubah/hapus riwayat milik Freelancer lain → ditolak (`403 Forbidden`).

## 6. Hasil Uji dan Bukti Validasi

- `PengalamanKerjaTest`: **8 passed** (termasuk uji interval merging, null end date, recalculate saat update/delete, penolakan tanggal masa depan, dan otorisasi lintas user) pada run `php artisan test`.
- `RiwayatPendidikanTest`: **5 passed** (CRUD, validasi field wajib, dan otorisasi lintas user) pada run `php artisan test`.
- `./vendor/bin/pint --test`: **Lolos**, `{"tool":"pint","result":"passed"}`, exit `0`.
- `php artisan test` seluruh suite dengan GD dari `PHP_INI_SCAN_DIR` sementara: **270 passed (1674 assertions), 26.64s, exit `0`**. PHP `8.4.27` mencetak peringatan OpenSSL dimuat dua kali.
- `npm run lint`: **Lolos**, exit `0`, Node `v22.24.0`.
- `npm run build`: **Berhasil**, `✓ 2046 modules transformed`, `✓ built in 12.85s`, exit `0`.
- `git diff --check`: **Lolos**.
- `php artisan migrate:fresh --seed` pada PostgreSQL: **Dilewati sesuai izin PM yang disampaikan PIC**; kompatibilitas PostgreSQL belum diverifikasi.

- `npm run build` setelah pembaruan Arctic Blue: berhasil, `✓ 2074 modules transformed`, `✓ built in 7.29s`, exit `0` (Node memberi peringatan deprecasi `DEP0205`).
- `git diff --check`: lolos. Tes backend tidak dijalankan karena perubahan hanya menyentuh presentasi UI.

## 7. Catatan Sisa / Ketergantungan ke Modul Lain

- Kolom `freelancer_profiles.total_bulan_pengalaman` dibaca oleh Modul 2 (`TinjauVerifikasiService` milik Noval, `KE-15`) untuk menampilkan informasi durasi pengalaman saat peninjauan dan penetapan tingkat.

## 8. Batasan dan Tindak Lanjut

- **Batasan yang diketahui**: migrasi PostgreSQL 16+ dilewati sesuai izin PM; UAT/review anggota lain belum dilakukan.
- **Tindak lanjut / PIC / target**: Galih melakukan UAT dan review sebelum PR; PIC terkait dapat menjalankan validasi PostgreSQL kemudian.

