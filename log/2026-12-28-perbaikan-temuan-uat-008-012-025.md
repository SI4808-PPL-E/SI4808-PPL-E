# Log Perubahan PBI

- **Tanggal**: 2026-12-28
- **Penulis (PIC)**: Galih Hirpana (PM), dikerjakan dengan bantuan Claude Code
- **Kode PBI / UC**: PBI-M2-02 (KE-15), PBI-M3-01 (KE-8), PBI-M6-01 (KE-9)
- **Branch**: feat/galih

---

## 1. Prompt, Konteks, dan Interaksi

| Waktu | Pihak | Prompt / Permintaan | Konteks yang Diberikan | Respons / Keputusan | Tindakan / Bukti |
|---|---|---|---|---|---|
| 2026-12-28 | Pengguna (Galih) | Mengerjakan UAT modul lain seperti Modul 5 | Tracker UAT, 31 skenario | 28 lulus, 3 gagal pada commit `4ecc514` | JM-DEF-005, JM-DEF-006, JM-DEF-007 di tracker |
| 2026-12-28 | Pengguna (Galih) | "perbaiki ketiga bug itu di feat/galih" | Tiga temuan UAT beserta penyebabnya | Diperbaiki tanpa menambah fitur | Bagian 4 dan 6 |

## 2. Konteks dan Kriteria Penerimaan
- **Masalah / tujuan bisnis**: tiga perilaku tidak sesuai kriteria penerimaan saat UAT.
- **Dokumen acuan**: `docs/modul-2.md` (3a, sesi dihentikan), `docs/modul-3.md`, `docs/modul-6.md` (PBI-M6-01).
- **Kriteria penerimaan**:
  - JM-UAT-008: akun nonaktif tidak dapat mengakses fitur, termasuk lewat cookie "Ingat saya".
  - JM-UAT-012: "Terbitkan Sekarang" di halaman Ubah Lowongan menerbitkan draf.
  - JM-UAT-025: pengumuman bertarget Klien tampil di dashboard Klien.

## 3. Ringkasan
- Penonaktifan akun kini juga mengganti `remember_token`, sehingga cookie "Ingat saya" lama tidak berlaku.
- Halaman Ubah Lowongan mengirim aksi dari tombol yang ditekan, bukan nilai form sebelumnya.
- Dashboard Klien menampilkan pengumuman yang sudah dikirim server, dengan gaya yang sama seperti dashboard Freelancer.

## 4. Berkas & Tabel yang Berubah
### Tabel Database (Migrations / Seeders)
- Tidak ada.

### Backend (Models, Services, Controllers, Form Requests, Policies)
- `app/Modules/Verifikasi/Services/KelolaAkunService.php`
- `tests/Feature/Modul2/KelolaAkunTest.php` (tes regresi cookie "Ingat saya")

### Frontend (Pages, Components, Types)
- `resources/js/pages/lowongan/edit.tsx`
- `resources/js/pages/dashboard.tsx`
- `resources/js/components/dashboard/klien-dashboard.tsx`

## 5. Cara Uji Manual
### Alur Normal (Happy Path)
1. Klien membuat draf lowongan, membuka Ubah, lalu menekan "Terbitkan Sekarang". Lowongan menjadi aktif dan tampil ke Freelancer.
2. Admin membuat pengumuman bertarget Klien dengan periode hari ini. Pengumuman tampil di dashboard Klien, tidak di dashboard Freelancer.

### Alur Gagal (Sad/Edge Path)
1. Freelancer login dengan "Ingat saya", lalu Admin menonaktifkan akunnya. Halaman berikutnya mengarah ke login.
2. Admin menonaktifkan pengumuman. Pengumuman hilang dari dashboard.

## 6. Hasil Uji dan Bukti Validasi
- `php artisan test`: Lolos (650 passed, 7 skipped, 6281 assertions)
- Tes regresi `test_cookie_ingat_saya_tidak_berlaku_setelah_akun_dinonaktifkan` gagal tanpa perbaikan dan lolos dengan perbaikan.
- `npm run build`: Berhasil
- `npx tsc --noEmit`: Berhasil
- `./vendor/bin/pint --test`: Lolos
- `npx eslint resources`: Lolos. `npx eslint .` di mesin lokal melaporkan 26 galat, semuanya dari folder alat lokal `.vp-mcp/` yang tidak terlacak Git.
- `php artisan migrate:fresh --seed`: Berhasil di PostgreSQL lokal, memakai database sementara agar data lokal tidak terhapus.
- Uji browser otomatis (Chrome headless, SQLite): JM-UAT-002, 008, 012, 014, dan 025 lolos.

## 7. Catatan Sisa / Ketergantungan ke Modul Lain
- Perbaikan 012 dan 025 berada di frontend dan dijaga uji browser di luar repo, belum ada tes otomatis di dalam repo.
- PIC terkait: Noval (M2), Dawai (M3), Satriya (M6), dan Rafsan (dashboard) perlu meninjau perubahan ini.

## 8. Batasan dan Tindak Lanjut
- **Batasan yang diketahui**: akun yang sudah dinonaktifkan sebelum perbaikan ini masih memegang token lama. Aktifkan lalu nonaktifkan kembali untuk mencabutnya. Gambar banner pengumuman belum ditampilkan di dashboard Freelancer maupun Klien.
- **Tindak lanjut / PIC / target**: konfirmasi UAT oleh PIC masing-masing; tanggal belum ditentukan.
