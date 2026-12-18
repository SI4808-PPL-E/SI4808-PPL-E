# Log Perubahan PBI

- **Tanggal**: 2026-12-11
- **Penulis (PIC)**: M. Rafsanzani
- **Kode PBI / UC**: PBI-M1-01 / UC-05 (beserta fitur wajib Auth/Dashboard UC-01 s.d. UC-04)
- **Branch**: feat/rafsan

---

## 1. Prompt, Konteks, dan Interaksi

| Waktu | Pihak | Prompt / Permintaan | Konteks yang Diberikan | Respons / Keputusan | Tindakan / Bukti |
|---|---|---|---|---|---|
| 2026-10-31 | PIC | Implementasi awal `PBI-M1-01` dan fitur wajib Auth/Dashboard | Transkrip prompt sesi awal: Tidak terdokumentasi karena sesi lama sudah tidak tersimpan | Menyelesaikan profil freelancer, registrasi/login/dashboard awal | Commit `68f1236`, `caef83a` di `develop` |
| 2026-12-11 | Pengguna & AI | Menyelesaikan kewajiban Modul 1 hingga DoD Sprint 2 + audit cross-check standar Upwork & `DESIGN.md` | Branch disinkronkan ke `feat/rafsan`; masih ada gap rating `K08`, ulasan/proyek selesai di profil publik, data statis Admin dashboard, hook `dompet` `K07`, dialog konfirmasi native, dan kartu dummy di sub-halaman Modul 1 | Integrasi `UlasanService::rataRata()` & `diterimaOleh()`, `ConfigurationService`, `JobMateProyekShell` + `ProfilSubnav`, penggantian dialog `<Dialog>`, penghapusan data dummy, dan uji otomatis | Perubahan di `FreelancerProfileController`, `show.tsx`, `edit.tsx`, `DashboardService`, `dashboard.tsx`, `RegisteredUserController`, `config/session.php` |
| 2026-12-11 | Pengguna (arahan PM disampaikan PIC) | Tuntaskan pekerjaan sekarang; cocokkan UI dengan signin/home dan gunakan Upwork sebagai acuan; izin melewati PostgreSQL, gabungkan NFR-03 ke Auth/Dashboard tanpa KE baru, jangan push, reviewer/UAT Galih, dan kirim laporan Slack setelah verifikasi | Perubahan PM harus dicatat dahulu di `docs/00-keputusan-pm.md`; aturan repo mengharuskan log, tes, build, lint, Pint, serta laporan mentah | NFR-03 dicatat dan digabung ke Auth/Dashboard tanpa tiket baru; verifikasi lokal dijalankan; PostgreSQL tidak dijalankan berdasarkan izin yang disampaikan; push/PR dan UAT Galih tetap tindak lanjut | `docs/00-keputusan-pm.md`, tes sesi 30 menit, hasil perintah pada bagian 6 |
| 2026-12-11 | Galih / Devin | Selesaikan konflik PR #41. | `develop` menambahkan aksi undangan pada halaman profil publik yang juga diubah di `feat/rafsan`. | Pertahankan aksi undangan Klien dan fitur profil Rafsan tanpa mengubah syarat akses masing-masing. | Resolusi di `resources/js/pages/profil/freelancer/show.tsx`; verifikasi pada bagian 6. |

| 2026-12-16 | Pengguna & AI | Terapkan gaya Arctic Blue/Graphite dari screenshot pada seluruh PBI Rafsanzani | Empat alur PBI; token dan komponen Admin tersedia | Menyamakan halaman terkait melalui token lokal dan mendokumentasikan cakupan di DESIGN.md | Halaman PBI, `resources/css/freelancer-pbi.css`, `DESIGN.md` |
| 2026-12-16 | Pengguna & AI | Perbaiki teks dan ikon yang tampak samar pada mode Graphite | Screenshot edit profil menunjukkan label verifikasi dan aksen biru berkontras rendah | Tambahkan token link/fokus cyan terang khusus tema gelap; pertahankan tombol dan status semantik | `resources/css/freelancer-pbi.css`, halaman PBI, subnav |
| 2026-12-16 | Pengguna & AI | Perbaiki error ketika membuka Pratinjau Publik | SQLite lokal belum menjalankan migrasi KE-29, sehingga tabel `keahlian` tidak tersedia | Muat relasi skill hanya saat tabel integrasi tersedia; jalankan migrasi tabel keahlian lokal | Controller profil, `docs/modul-1.md`, migrasi SQLite |
| 2026-12-16 | Pengguna & AI | Audit ulang seluruh PBI Rafsanzani | Spesifikasi PBI M1-01 membatasi foto ke JPG/PNG, sedangkan request/UI menerima WebP | Selaraskan validasi server dan pemilih file, lalu tambahkan regresi penolakan WebP | `UpdateFreelancerProfileRequest.php`, `edit.tsx`, `FreelancerProfileTest.php` |

Catatan: tidak ada kredensial atau token yang dicatat (`[REDACTED]`).

## 2. Konteks dan Kriteria Penerimaan

- **Masalah / tujuan bisnis**: Freelancer dapat mengisi/mengubah bio serta foto profil (JPG/PNG maks. 2 MB, hapus foto kembali ke avatar bawaan), sementara Klien/Admin melihat profil publik beserta tingkat pengalaman dan rata-rata rating (`K08`). Fitur wajib autentikasi dan dashboard 3 peran juga tersambung dengan kontrak `K07` (hook pembuatan `dompet` saat registrasi Freelancer).
- **Dokumen acuan**: `docs/modul-1.md`, `docs/00-integrasi.md` (`K01`, `K07`, `K08`), `docs/00-aturan-pengembangan.md` (`KE-10`).
- **Kriteria penerimaan**: Bio & foto tersimpan di disk `local` privat; foto > 2 MB atau format selain JPG/PNG ditolak; hapus foto menghapus berkas fisik; profil publik menampilkan tingkat dari `ConfigurationService` dan rata-rata rating dari `UlasanService::rataRata()` (mengecualikan ulasan yang dimoderasi); akses non-Freelancer ke route edit ditolak (`403`).

## 3. Ringkasan

**Pembaruan UI 2026-12-16:** M1-01: profil edit dan publik memakai token Arctic Blue/Graphite pada kanvas, panel, teks, aksen, fokus, dan dialog. Token visual dibatasi pada halaman dan dialog terkait; perilaku bisnis serta aturan akses tetap.

Memperbarui `FreelancerProfileController` dan `show.tsx` agar profil publik membaca rating dari `UlasanService`, tingkat dari `ConfigurationService`, jumlah proyek selesai, portofolio, serta ulasan yang diterima. Email freelancer tidak diekspos di profil publik dan slot skill/CV milik KE-29 tidak ditambahkan. Dashboard Admin membaca metrik backend (antrean verifikasi, pengguna, proyek berjalan, kendala/escrow secara kondisional lewat `Schema::hasTable`) dengan tampilan selaras signin/home; angka tren, status server, dan tautan palsu dibuang. Registrasi Freelancer menginisialisasi `dompet` saldo `0` secara transaksional bila tabel tersedia. Fallback sesi `config/session.php` menjadi 30 menit dan tes memeriksa sesi tetap aktif pada menit ke-29 serta kedaluwarsa setelah 31 menit. Perubahan NFR-03 dibundel ke Auth/Dashboard tanpa tiket KE baru sesuai arahan PM yang dicatat di `docs/00-keputusan-pm.md`.

**Pembaruan kontras 2026-12-16:** teks tautan dan ikon aksen mode gelap memakai cyan terang agar lebih terbaca pada permukaan Graphite.

**Perbaikan preview 2026-12-16:** halaman publik tidak lagi mengakses relasi skill ketika tabel integrasi KE-29 belum tersedia. SQLite lokal dimigrasikan khusus untuk tabel `keahlian` dan `freelancer_keahlian`.

## 4. Berkas & Tabel yang Berubah

### Tabel Database (Migrations / Seeders)
- Memakai tabel eksisting `freelancer_profiles`, `klien_profiles`, `tingkat_pengalaman`, `ulasan`, `pengajuan_verifikasi`, `proyek`, dan `log_aktivitas`.
- Hook kondisional untuk tabel `dompet` (`K07`, menunggu migrasi `KE-27` dari Modul 6).

### Backend (Models, Services, Controllers, Form Requests, Policies)
- Audit 2026-12-16: request dan pemilih foto profil diselaraskan ke JPG/PNG; WebP ditolak sesuai `docs/modul-1.md`.
- `app/Modules/Profil/Controllers/FreelancerProfileController.php`: inject `UlasanService` & `ConfigurationService`, kirim `rating_avg`, `rating_count`, dan `tingkat_pengalaman` tanpa hardcode.
- `app/Modules/Profil/Services/FreelancerProfileService.php`: simpan/hapus foto di disk `local` privat dan catat `log_aktivitas`.
- `app/Modules/Profil/Requests/UpdateFreelancerProfileRequest.php`: validasi bio dan foto (JPG/PNG maks. 2 MB).
- `app/Modules/Shared/Services/DashboardService.php`: `getAdminSummary()` dinamis dan `resolveTingkatFallback()` via `ConfigurationService`.
- `app/Http/Controllers/Auth/RegisteredUserController.php`: hook insert `dompet` saldo `0` dalam `DB::transaction` jika tabel `dompet` tersedia.
- `config/session.php`: fallback `lifetime` ke `30` menit (`NFR-03`).

### Frontend (Pages, Components, Types)
- `resources/js/components/profil/profil-subnav.tsx` (baru): navigasi tab terpadu Modul 1.
- `resources/js/pages/profil/freelancer/edit.tsx`: halaman sunting bio/foto, modal `<Dialog>` konfirmasi hapus, dan checklist kelengkapan profil interaktif.
- `resources/js/pages/profil/freelancer/show.tsx`: profil publik dengan rating rata-rata, jumlah proyek selesai, tombol salin tautan, pratinjau portofolio gambar, dan daftar ulasan Klien; email publik dan slot KE-29 tidak ditampilkan.
- `resources/js/pages/dashboard.tsx`: dashboard Admin menggunakan `summary` backend dan navigasi yang berfungsi; layout selaras signin/home.

### Lainnya
- `tests/Feature/Profil/FreelancerProfileTest.php`: tambah uji `test_public_freelancer_profile_displays_average_rating_and_ignores_moderated_reviews`.
- `tests/Feature/DashboardTest.php`: tambah uji `test_admin_dashboard_returns_live_database_metrics`.
- `tests/Feature/Auth/RegistrationTest.php`: tambah uji `test_freelancer_registration_initializes_zero_balance_dompet_when_table_exists`.
- `tests/Feature/Auth/AuthenticationTest.php`: uji sesi tetap aktif pada menit ke-29 dan kedaluwarsa setelah 31 menit.

## 5. Cara Uji Manual

### Alur Normal (Happy Path)
1. Login sebagai Freelancer → buka `/profil/freelancer/edit` → isi bio, unggah foto JPG/PNG ≤ 2 MB, lalu simpan.
2. Buka `/profil/freelancer/{user}` (atau login sebagai Klien/Admin) → pastikan bio, foto, tingkat pengalaman, dan rating rata-rata tampil akurat.
3. Hapus foto profil → pastikan avatar kembali ke bawaan dan berkas lama terhapus dari `storage/app/private/profile-photos`.
4. Login sebagai Admin → buka `/dashboard` → pastikan jumlah pengguna, antrean verifikasi pending, proyek berjalan, dan empty state pengumuman tampil sesuai database.

### Alur Gagal (Sad/Edge Path)
1. Unggah foto format PDF atau ukuran > 2 MB → ditolak oleh validasi `foto`.
2. Akses `/profil/freelancer/edit` sebagai Klien atau Admin → ditolak `403 Forbidden`.
3. Login gagal 5 kali berturut-turut dalam 1 menit → dibatasi rate limiting; akun `nonaktif` ditolak login.

## 6. Hasil Uji dan Bukti Validasi

- `./vendor/bin/pint --test`: **Lolos**, output `{"tool":"pint","result":"passed"}`, exit `0`.
- `npm run lint`: **Lolos**, exit `0`, dijalankan dengan Node `v22.24.0`.
- `npm run build`: **Berhasil**, `✓ 2046 modules transformed`, `✓ built in 12.85s`, exit `0` (Vite 6.1.1; Node menampilkan peringatan deprecasi `DEP0205`).
- `php artisan test`: **270 passed (1674 assertions), 26.64s, exit `0`**, PHP `8.4.27`, GD dimuat melalui `PHP_INI_SCAN_DIR` sementara di `%TEMP%`; konfigurasi `php.ini` tidak diubah. PHP mencetak peringatan `Module "openssl" is already loaded`.
- `git diff --check`: **Lolos**, tidak ada whitespace error.
- `php artisan migrate:fresh --seed` pada PostgreSQL: **Dilewati sesuai izin PM yang disampaikan PIC**; kompatibilitas PostgreSQL belum diverifikasi.
- `php artisan report:slack`: berhasil mengirim laporan daily ke Slack channel, output `✅ Laporan daily report berhasil dikirim ke Slack!`, exit `0`. PHP tetap menampilkan peringatan OpenSSL dimuat dua kali.

Verifikasi ulang setelah resolusi konflik PR #41:
- `php artisan test --compact --no-ansi`: **294 passed (1836 assertions)**.
- `php artisan migrate:fresh --seed`: seluruh migrasi dan `PbiM501Seeder` melaporkan `DONE` pada database PostgreSQL 18 sementara khusus PR #41.
- `npm run build`: `built in 16.46s`; lint tanpa autofix dan Prettier pada halaman profil: exit `0` (Node lokal 24.14.0). Pint: `{"tool":"pint","result":"passed"}`.
- Chromium: Klien di 360 px bisa menyalin tautan dan membuka formulir undangan; pemilik di 1280 px melihat aksi sunting dan statistik tanpa tombol undangan. Tidak ada `pageerror`.

- `npm run build` setelah pembaruan Arctic Blue: berhasil, `✓ 2074 modules transformed`, `✓ built in 7.29s`, exit `0` (Node memberi peringatan deprecasi `DEP0205`).
- `git diff --check`: lolos. Tes backend tidak dijalankan karena perubahan hanya menyentuh presentasi UI.

- `php artisan migrate --path=database/migrations/2026_12_11_000002_create_keahlian_and_freelancer_keahlian_tables.php --no-ansi`: `DONE`, exit `0`; `migrate:status` menunjukkan `[3] Ran`.
- git diff --check: lolos. Tes aplikasi tidak dijalankan untuk perbaikan ini.

- Audit suite PBI terkait (`FreelancerProfileTest`, `RiwayatPendidikanTest`, `PengalamanKerjaTest`, `PortofolioTest`, `AjukanVerifikasiTest`): 39 passed, 7 failed (189 assertions), exit `1`; seluruh 7 kegagalan memerlukan ekstensi GD yang tidak tersedia di PHP lokal. Test baru penolakan WebP lulus.
- `npm run lint`: exit `0`; `npm run build`: `2074 modules transformed`, `built in 16.47s`, exit `0`; `./vendor/bin/pint --test`: `{"tool":"pint","result":"passed"}`.
- UAT browser dan PostgreSQL tidak dijalankan pada audit ini.

## 7. Catatan Sisa / Ketergantungan ke Modul Lain

- Pembentukan `dompet` saat registrasi bergantung pada migrasi tabel `dompet` (`KE-27 / PBI-M6-04`, Modul 6 Satriya) sesuai kontrak `K07` di `docs/00-integrasi.md`.
- Nilai escrow (`invoice`) dan laporan kendala (`laporan_kendala`) di Dashboard Admin otomatis aktif setelah `KE-23`, `KE-27`, dan `KE-28` masuk ke `develop`.

## 8. Batasan dan Tindak Lanjut

- **Batasan yang diketahui**: verifikasi migrasi PostgreSQL 16+ belum dilakukan; tes memerlukan GD yang dimuat dari konfigurasi sementara karena ekstensi tidak aktif secara default. Review/UAT Galih belum dilakukan.
- **Tindak lanjut / PIC / target**: Galih melakukan review dan UAT; anggota tim mendorong branch dan membuka PR ke `develop`; demonstrasi pada Sprint Review. PostgreSQL dapat diverifikasi oleh PIC terkait kemudian. Laporan Slack dikirim setelah pemeriksaan akhir.

### Rekonsiliasi 18 Desember 2026

Profil organisasi dan akun memakai satu transaksi. Foto lama masuk antrean penghapusan setelah perubahan berhasil. Hasil uji ada di [log rekonsiliasi](2026-12-18-rekonsiliasi-lokal-galih.md).
