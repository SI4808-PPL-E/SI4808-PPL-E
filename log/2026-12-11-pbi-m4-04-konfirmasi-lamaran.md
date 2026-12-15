# Log Perubahan PBI

- **Tanggal**: 2026-12-11
- **Penulis (PIC)**: Dimas Chairul Anam
- **Kode PBI / UC**: PBI-M4-04 / UC-19 / KE-19
- **Branch**: feat/dimas

---

## 1. Prompt, Konteks, dan Interaksi

| Waktu | Pihak | Prompt / Permintaan | Konteks yang Diberikan | Respons / Keputusan | Tindakan / Bukti |
|---|---|---|---|---|---|
| Waktu spesifik tidak terdokumentasi karena riwayat sesi diringkas | Pengguna | Selesaikan DoD Sprint 2 Modul 4 secara iteratif dengan alur bisnis Upwork dan catatan untuk PM. | M4-04 memakai konfigurasi batas 48 jam dan integrasi proyek/tagihan lintas Modul 5/6. | Kerjakan bagian M4-04 yang bisa berdiri tanpa provider M6; jangan membuat proyek/tagihan setengah jadi. | Timestamp Accepted, Mode Karier, penolakan, dan penutupan kedaluwarsa diimplementasikan; Freelance berhenti dengan 503 eksplisit. |
| 2026-12-11, sesi ini | AI | Validasi perubahan dan catat ketergantungan yang belum dapat ditutup. | Provider invoice M6 tidak ditemukan; `.agents/skills/antislop/SKILL.md` juga tidak tersedia. | UI, UAT manual, integrasi Freelance penuh, dan uji transaksi/locking PostgreSQL tetap belum selesai; tidak mengklaim DoD. | Tes Modul 4, full suite dengan GD aktif, serta migrasi/seed PostgreSQL disposable dijalankan; hasil dan blocker dicatat di log ini. |
| 2026-12-11 19:01 WIB | Pengguna / AI | Lanjutkan pekerjaan Modul 4 tanpa menunggu seluruh PIC dan buat usulan kontrak M4 dengan catatan risiko. | M5 menyediakan `ProyekService::bentukDariLamaran()`, tetapi FK/data lama belum selesai; provider invoice M6 belum tersedia. | Usulkan signature consumer M6 dan transaksi outer M4; harga disepakati sementara diasumsikan berasal dari `lamaran.penawaran_harga` yang di-accept, menunggu review. | Usulan, rollback/idempotensi, dan pertimbangan proyek lama dicatat di `docs/00-integrasi.md` dan log ini; runtime tetap 503 sampai provider siap. |
| 2026-12-11, sesi ini | Pengguna / AI | Minta menuntaskan sisi M4 dengan dummy dan menyatakan penyelesaian integrasi menjadi urusan PM. | Dummy dapat menyamarkan transaksi uang nyata bila dipakai di runtime. | Pengguna memilih mock **hanya untuk tes**; runtime tetap fail-closed sampai provider M6 tersedia. | Tambah gateway M4 default-503 dan tes yang menggantinya dengan Mockery; tes memverifikasi proyek aktual dibentuk, provider dipanggil, serta kegagalan provider me-rollback proyek/konfirmasi. Tidak ada invoice dummy atau binding mock produksi. |
| 2026-12-11, sesi ini | Pengguna / AI | Push perubahan Modul 4 dan buat PR; sertakan catatan integrasi untuk PM. | Branch tetap `feat/dimas`; template PR repo dibaca; browser GitHub yang tersedia masih menunjukkan Sign in. | Commit `e054dc6` berhasil di-push; PR belum terbentuk karena sesi GitHub pada browser belum terautentikasi. | Catatan integrasi M2/M3/M5/M6 ada di `docs/00-integrasi.md`; pembuatan PR menunggu login pada tab compare. |

## 2. Konteks dan Kriteria Penerimaan

- **Masalah / tujuan bisnis**: Freelancer perlu merespons lamaran yang Accepted; Career mencatat konfirmasi, sedangkan Freelance harus membuat proyek dan invoice secara atomik.
- **Dokumen acuan**: `docs/modul-4.md` UC-19; `docs/modul-2.md` parameter konfirmasi; `docs/00-integrasi.md` kontrak K04/K07.
- **Kriteria penerimaan**: tenggat dibaca dari `ConfigurationService` dan dimulai saat status menjadi Accepted; hanya Freelancer pemilik dapat merespons; penolakan/kedaluwarsa menutup lamaran; permintaan berulang ditolak; Career tidak membentuk proyek/invoice; Freelance membentuk proyek dan invoice dalam satu transaksi.

## 3. Ringkasan

Bagian backend yang independen dari provider M6 telah dibuat: waktu penerimaan dicatat, konfirmasi Career menyimpan `waktu_konfirmasi`, penolakan menutup lamaran, dan command terjadwal menutup konfirmasi kedaluwarsa secara idempoten. Jalur Freelance di service memakai `ProyekService` lalu gateway invoice M4; gateway default tetap mengembalikan HTTP 503. Tes mengganti gateway dengan mock untuk memverifikasi pembentukan proyek dan rollback, tanpa membuat invoice palsu. **PBI-M4-04 dan DoD Modul 4 belum selesai**: provider M6 belum ada, FK/data lama proyek perlu koordinasi M5, dan UAT anggota kedua serta uji transaksi/locking PostgreSQL belum dilakukan.

## 4. Berkas & Tabel yang Berubah

### Tabel Database (Migrations / Seeders)
- `database/migrations/2026_12_11_000003_add_waktu_diterima_to_lamaran.php`: menambah `waktu_diterima`, indeks status/tenggat untuk scheduler, dan mengisi nilai untuk lamaran Accepted lama dari `updated_at`.
- `lamaran`: kolom `waktu_diterima` menjadi sumber waktu mulai batas konfirmasi.

### Backend (Models, Services, Controllers, Form Requests, Policies)
- `app/Modules/Lamaran/Models/Lamaran.php`: cast dan fillable `waktu_diterima`.
- `app/Modules/Lamaran/Services/SeleksiPelamarService.php`: merekam serta mengaudit waktu saat Klien memilih Accepted.
- `app/Modules/Lamaran/Services/KonfirmasiLamaranService.php`: konfirmasi Career, penolakan, expiry, locking, audit, dan kegagalan eksplisit untuk Freelance tanpa provider.
- `app/Modules/Lamaran/Services/PenerbitanTagihanGateway.php`: batas provider invoice; default runtime fail-closed dengan HTTP 503 sampai adapter M6 tersedia.
- `app/Modules/Lamaran/Controllers/KonfirmasiLamaranController.php`
- `app/Modules/Lamaran/Requests/KonfirmasiLamaranRequest.php`
- `app/Modules/Lamaran/Policies/LamaranPolicy.php`: otorisasi respons oleh Freelancer pemilik.
- `routes/modul4.php`: route konfirmasi dan penolakan.
- `routes/console.php`: command dan scheduler penutupan lamaran kedaluwarsa.

### Frontend (Pages, Components, Types)
- `resources/js/pages/lamaran/index.tsx`: tombol konfirmasi dan penolakan pada penerimaan Career, dialog konfirmasi sebelum menutup lamaran, status konfirmasi, dan penjelasan eksplisit untuk konfirmasi Freelance yang belum tersedia.
- `app/Modules/Lamaran/Controllers/LamaranController.php` dan `app/Modules/Lamaran/Models/Lamaran.php`: muat relasi lowongan agar UI dapat membedakan mode tanpa query tambahan per lamaran.
- Skill antislop yang diwajibkan tidak tersedia pada `.agents/skills/antislop/SKILL.md`; mode DURING yang dipilih eksplisit pada sesi ini digunakan sebagai dasar perubahan visual terbatas.

## 5. Cara Uji Manual

### Alur Normal (Happy Path)
1. Klien mengubah lamaran ke Accepted; sistem mengisi `waktu_diterima`.
2. Freelancer pemilik lowongan Career mengonfirmasi; status tetap Accepted dan `waktu_konfirmasi` tercatat.
3. **UAT manual belum dilakukan**; uji dua peran dengan akun uji masih diperlukan.

### Alur Gagal (Sad/Edge Path)
1. Freelancer lain tidak boleh merespons; request setelah batas waktu menutup lamaran.
2. Command `lamaran:tutup-konfirmasi-kedaluwarsa` menutup hanya Accepted yang belum dikonfirmasi dan sudah lewat batas konfigurasi.
3. Tanpa provider M6, konfirmasi Freelance mengembalikan 503 dan tidak menyimpan proyek; tes memakai mock saja untuk memverifikasi jalur sukses M4 dan rollback provider gagal.

## 6. Hasil Uji dan Bukti Validasi

- `php artisan test tests\Feature\Lamaran\PbiM404KonfirmasiLamaranTest.php`: **8 passed (40 assertions)**.
- `php artisan test tests\Feature\Lamaran\PbiM404KonfirmasiLamaranTest.php tests\Feature\Lamaran\PbiM403SeleksiPelamarTest.php`: **24 passed (268 assertions)**.
- `php artisan test tests\Feature\Lamaran\PbiM404KonfirmasiLamaranTest.php tests\Feature\Lamaran\PbiM403SeleksiPelamarTest.php tests\Feature\Lamaran\PbiM401LamaranTest.php tests\Feature\Lamaran\PbiM402UndanganLowonganTest.php tests\Feature\Lamaran\PbiM402UndanganLowonganServiceTest.php`: **61 passed (523 assertions)**.
- `php artisan test tests\Feature\Lamaran\PbiM404KonfirmasiLamaranTest.php` (setelah menambahkan seam mock test-only): **11 passed (69 assertions)**; mencakup jalur proyek dengan mock gateway, rollback ketika gateway gagal, dan default runtime 503 tanpa proyek.
- `php artisan test tests\Feature\Lamaran\PbiM401LamaranTest.php tests\Feature\Lamaran\PbiM403SeleksiPelamarTest.php tests\Feature\Lamaran\PbiM404KonfirmasiLamaranTest.php tests\Feature\Lamaran\PbiM402UndanganLowonganTest.php tests\Feature\Lamaran\PbiM402UndanganLowonganServiceTest.php`: **63 passed (537 assertions)**.
- Percobaan focused pertama: **1 failed, 10 passed** karena SQLite mengembalikan kolom decimal sebagai integer pada query mentah; tes diperbaiki agar memeriksa cast model Eloquent, lalu perintah focused di atas berhasil.
- `php artisan test`: **10 failed, 274 passed (1706 assertions)**; semua 10 kegagalan adalah `GD extension is not installed` pada tes upload Profil/Pengumuman, bukan Modul 4.
- `php -d extension=C:\xampp\php\ext\php_gd.dll vendor\bin\phpunit`: **OK (284 tests, 1742 assertions)**.
- `npm run build`: berhasil; Vite mentransformasi **2049 modul**.
- `npm run lint -- --no-fix`: berhasil, exit code 0.
- `npm exec prettier -- --write resources/js/pages/lamaran/index.tsx`: berhasil; hanya halaman M4 yang berubah format.
- `vendor\bin\pint --test`: berhasil, exit code 0.
- `git diff --check`: berhasil, exit code 0.
- `vendor\bin\pint --test app\Modules\Lamaran\Services\KonfirmasiLamaranService.php app\Modules\Lamaran\Services\PenerbitanTagihanGateway.php tests\Feature\Lamaran\PbiM404KonfirmasiLamaranTest.php`: berhasil (exit code 0).
- `git diff --check`: berhasil (exit code 0).
- `php -d extension=C:\xampp\php\ext\php_gd.dll vendor\bin\phpunit`: **OK (282 tests, 1728 assertions)**.
- `php artisan test`: **10 failed, 272 passed (1692 assertions)**; seluruh kegagalan berasal dari `GD extension is not installed` pada tes upload gambar di modul Profil/Pengumuman.
- `npm run build`: berhasil; Vite mentransformasi **2049 modul**.
- `npm run lint -- --no-fix`: berhasil, exit code 0.
- `npx tsc --noEmit`: gagal dengan **14 diagnostik TypeScript pada file lain** (admin konfigurasi, auth, dashboard, lowongan, profil, proyek, dan verifikasi); tidak ada diagnostik pada file UI M4-04.
- `.\vendor\bin\pint --test app\Modules\Lamaran\Models\Lamaran.php app\Modules\Lamaran\Controllers\LamaranController.php tests\Feature\Lamaran\PbiM404KonfirmasiLamaranTest.php`: berhasil.
- `git diff --check`: berhasil; Git memberi peringatan konversi CRLF pada log M4-01 yang sudah ada.
- `php artisan route:list --path=lamaran --except-vendor`: berhasil; **12 routes** terdaftar.
- `php artisan schedule:list`: command kedaluwarsa terdaftar berjalan setiap menit.
- `php artisan migrate:fresh --seed` pada cluster PostgreSQL 18.6 disposable (PDO pgsql dimuat sementara): berhasil; seluruh **30 migrations** berstatus `Ran`, termasuk tiga migration M4 baru. Database dibuat terpisah dari DB aplikasi lokal.
- Query `pg_indexes` pada PostgreSQL mengembalikan **11 indeks** untuk `lamaran` dan `undangan_lowongan`, termasuk dua partial unique indexes untuk lamaran aktif dan undangan `Menunggu`.
- UAT manual dengan anggota kedua dan validasi alur transaksi M4-04 di PostgreSQL belum dilakukan.

## 7. Catatan Sisa / Ketergantungan ke Modul Lain

- M5 menyediakan `ProyekService::bentukDariLamaran()`, tetapi `proyek.lamaran_id` masih perlu keputusan FK/data lama bersama Galih.
- Provider invoice/escrow M6 tidak ditemukan di checkout; Satriya perlu menyediakan kontrak layanan sebelum konfirmasi Freelance diaktifkan.
- **Usulan kontrak konsumen M4 (belum disetujui M6)**: `TagihanEscrowService::terbitkanUntukProyek(int $proyekId, int $aktorUserId): int`, mengembalikan ID invoice. Provider menghitung fee dari konfigurasi server-side; pemanggilan harus memakai transaksi DB yang sama dengan pembentukan Proyek agar kegagalan invoice me-rollback keduanya. Asumsi M4 untuk ditinjau: harga disepakati memakai `lamaran.penawaran_harga` yang diterima Klien karena belum ada negosiasi harga terpisah di scope ini. Status, nama DTO, serta aturan request berulang perlu review Galih/Satriya.
- **Pertimbangan M5**: migration `proyek.lamaran_id` masih nullable tanpa FK dan dua proyek lama belum memiliki lamaran; jangan menegakkan NOT NULL/FK atau mengubah migration historis sebelum strategi data lama disetujui Galih. Sementara itu endpoint Freelance tetap gagal eksplisit dengan 503 dan tidak membuat proyek parsial.
- Pemeriksaan GitHub tidak menemukan provider invoice: pencarian kode `InvoiceService` menghasilkan 0 hasil; daftar PR terbuka hanya memuat [#36](https://github.com/SI4808-PPL-E/SI4808-PPL-E/pull/36) untuk penyesuaian UI lowongan, bukan invoice/escrow.
- Parameter `batas_konfirmasi_lamaran_hari` sudah tersedia melalui `ConfigurationService`; tidak ada angka tenggat yang di-hardcode pada service.
- `ProyekService::bentukDariLamaran()` tersedia dari M5, tetapi FK/data lama `proyek.lamaran_id` masih perlu keputusan Galih dan provider M6 belum ada. `feat/dawai` yang diperiksa juga belum memiliki route M3-04 untuk integrasi shortlist.
- Integrasi proyek/tagihan Freelance, UAT dengan anggota kedua, dan pengujian transaksi/locking PostgreSQL masih terbuka. Migrasi PostgreSQL sudah diuji pada cluster disposable; jangan jalankan `migrate:fresh` pada `.env` SQLite atau database yang belum dikonfirmasi disposable.

## 8. Batasan dan Tindak Lanjut

- **Batasan yang diketahui**: M4-04 belum lengkap; konfirmasi Freelance mengembalikan 503 sampai provider M6 tersedia. Tes rollback gateway dijalankan pada SQLite; uji transaksi/locking PostgreSQL dan UAT anggota kedua belum dilakukan. Commit `e054dc6` sudah di-push ke `feat/dimas`; PR belum dibuka karena browser GitHub belum terautentikasi dan perubahan belum di-merge.
- **Tindak lanjut / PIC / target**: Dimas—integrasikan provider invoice setelah kontrak M6 tersedia dan selesaikan UI/UAT; Galih—setujui FK serta strategi data proyek lama; Satriya—sediakan provider invoice escrow; PM—review kontrak dan bukti DoD sebelum merge.

### Pembaruan integrasi lokal (15 Desember 2026)

Galih menyiapkan kandidat KE-19 di atas `develop` setelah PR #55. Adapter meneruskan ke provider escrow M6 yang sudah tersedia, menggantikan HTTP 503 pada catatan historis di atas. Setoran mengaktifkan workspace melalui kontrak M5 yang sudah ada. Kandidat tidak menyertakan penyelesaian KE-20, M5-04/M5-05, perubahan UI, atau migrasi FK proyek-lamaran. Review lintas PIC dan UAT masih terbuka.

Verifikasi snapshot kandidat dari index Git: migrasi dan seed PostgreSQL disposable selesai; regresi konfirmasi dan escrow `37 passed (317 assertions)`. Suite SQLite `4 skipped, 497 passed (3918 assertions)`. Build dan lint Node `22.24.0`, Pint, dan `git diff --cached --check` lulus.
