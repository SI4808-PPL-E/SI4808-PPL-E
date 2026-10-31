# Log Perubahan PBI

- **Tanggal**: 2026-10-31
- **Penulis (PIC)**: I Gede Satriya Pradnya Wiguna
- **Kode PBI / UC**: PBI-M6-02 / UC-27 — Jira KE-24
- **Branch**: feat/satriya

---

## 1. Prompt, Konteks, dan Interaksi

Pengerjaan dibantu AI (Claude Code) di VS Code. Ringkasan interaksi substantif secara berurutan:

| Waktu | Pihak | Prompt / Permintaan | Konteks yang Diberikan | Respons / Keputusan | Tindakan / Bukti |
|---|---|---|---|---|---|
| 2026-10-31 | Pengguna → AI | Cek kesiapan model Proyek dan susun rencana PBI-M6-02 sebelum coding | `CLAUDE.md`, `docs/00-aturan-pengembangan.md`, `docs/modul-6.md`, kode M6-01 sebagai pola | AI menemukan `StatusProyek::SELESAI` dan relasi `klienProfile`/`freelancerProfile` sudah ada, tetapi belum ada transisi ke `Selesai` (milik M5-02) dan service `pengaturan_sistem` (M2-03) belum ada | Rencana tertulis disetujui pengguna |
| 2026-10-31 | Pengguna, PM | Memilih opsi rencana | Diskusi tim di grup chat | (1) Batas sunting dibaca dari `config/modul6.php` + TODO ke service pengaturan; (2) integrasi rating di profil publik diserahkan ke Modul 1 (Rafsan) atas keputusan PM (Galih) untuk menghindari konflik berkas; (3) form ulasan di halaman sendiri `/ulasan`, tidak menyentuh `proyek/show.tsx` | — |
| 2026-10-31 | Pengguna → AI | Revisi sebelum lanjut | `phpunit.xml` (SQLite in-memory) | Nama migration/log memakai tanggal 2026-10-31; CHECK constraint rating hanya untuk `pgsql`; format/lint hanya berkas yang diubah | Migration `2026_10_31_000003_create_ulasan_table.php` |
| 2026-10-31 | AI | Menjalankan test, Pint, Prettier, ESLint, build | — | 16 test UlasanTest lolos; seluruh suite lolos | Lihat bagian 6 |
| 2026-10-31 | Pengguna | Merge `origin/develop` (setelah PR #9 M6-01 di-merge), migrasi PostgreSQL, dan uji manual browser | Data uji `PbiM501Seeder` | Tidak ada konflik; migration dan uji manual berhasil | Lihat bagian 6 |

Data sensitif tidak dicatat.

## 2. Konteks dan Kriteria Penerimaan
- **Masalah / tujuan bisnis**: Membangun reputasi pengguna setelah proyek selesai melalui ulasan dan rating timbal balik antara Klien dan Freelancer.
- **Dokumen acuan**: `docs/modul-6.md` (PBI-M6-02, UC-27), `docs/00-spesifikasi.md` (NFR-14), `docs/modul-1.md` (rata-rata rating di profil publik).
- **Kriteria penerimaan**:
  - Ulasan hanya untuk proyek berstatus `Selesai`, oleh Klien atau Freelancer yang menjadi pihak proyek.
  - Rating bintang 1–5 dan komentar wajib.
  - Maksimal 1 ulasan per pemberi per proyek (3a), termasuk setelah ulasan dimoderasi.
  - Ulasan dapat diubah maksimal 7 hari kalender sejak dikirim (4a), nilai dari konfigurasi.
  - Admin dapat menghapus ulasan lewat soft delete (5a); ulasan terhapus tidak dihitung dalam rata-rata.
  - Rata-rata rating penerima dihitung otomatis.

## 3. Ringkasan
- Halaman `/ulasan` (Klien & Freelancer): daftar proyek Selesai milik pengguna, tombol **Beri Ulasan** (dialog bintang + komentar), tombol **Sunting** selama masih dalam batas hari, ringkasan rating pengguna, dan daftar ulasan yang diterima.
- Halaman `/admin/ulasan` (Admin): daftar ulasan dengan paginasi dan tombol **Hapus** (dialog konfirmasi, soft delete).
- Penerima ulasan ditentukan otomatis: Klien → user Freelancer proyek, Freelancer → user Klien proyek.
- Pembuatan ulasan berada dalam `DB::transaction` dengan `lockForUpdate()` pada proyek agar ulasan ganda tidak lolos saat permintaan bersamaan; ditambah unique index `(proyek_id, pemberi_id)`.
- Tambah, ubah, dan hapus moderasi dicatat ke `log_aktivitas` (data lama dan baru).
- `UlasanService::rataRata(int $userId)` dihitung saat dibaca (tanpa kolom denormalisasi di tabel profil Modul 1).

## 4. Berkas & Tabel yang Berubah
### Tabel Database (Migrations / Seeders)
- `database/migrations/2026_10_31_000003_create_ulasan_table.php` — tabel `ulasan` (proyek_id, pemberi_id, penerima_id, rating, komentar, timestamps, deleted_at), unique `(proyek_id, pemberi_id)`, index `penerima_id`, CHECK `rating BETWEEN 1 AND 5` (hanya PostgreSQL).

### Backend (Models, Services, Controllers, Form Requests, Policies)
- `config/modul6.php` — `modul6.ulasan.batas_sunting_hari` (default 7, env `ULASAN_BATAS_SUNTING_HARI`).
- `app/Modules/Ulasan/Models/Ulasan.php` (SoftDeletes, relasi proyek/pemberi/penerima, `bisaDisunting()`)
- `app/Modules/Ulasan/Services/UlasanService.php` (buat, ubah, hapusModerasi, rataRata, proyekSelesaiUntuk, diterimaOleh, daftarAdmin, batasHariSunting)
- `app/Modules/Ulasan/Requests/StoreUlasanRequest.php`, `UpdateUlasanRequest.php`
- `app/Modules/Ulasan/Policies/UlasanPolicy.php` (ditemukan otomatis; create = pihak proyek, update = pemberi, delete/viewAny = Admin)
- `app/Modules/Ulasan/Controllers/UlasanController.php`, `AdminUlasanController.php`
- `routes/modul6.php` — `ulasan.index|store|update` (`role:Klien,Freelancer`), `admin.ulasan.index|destroy` (`role:Admin`)

### Frontend (Pages, Components, Types)
- `resources/js/pages/ulasan/index.tsx`
- `resources/js/pages/admin/ulasan/index.tsx`
- `resources/js/config/navigation/modul6.ts` — menu "Ulasan" (Klien, Freelancer) dan "Moderasi Ulasan" (Admin)

### Uji Otomatis
- `tests/Feature/Modul6/UlasanTest.php` (16 skenario)

## 5. Cara Uji Manual
Prasyarat: transisi proyek ke `Selesai` belum tersedia (M5-02, Sprint 2). Siapkan data uji lalu ubah satu proyek lewat tinker:
1. `php artisan db:seed --class=PbiM501Seeder` (akun `klien@jobmate.test` dan `freelancer@jobmate.test`, password `password`)
2. `php artisan tinker`, lalu `App\Modules\Proyek\Models\Proyek::where('status', 'Berjalan')->first()->update(['status' => 'Selesai']);`

### Alur Normal (Happy Path)
1. Login sebagai Klien pemilik proyek, buka menu **Ulasan**. Proyek Selesai tampil dengan tombol **Beri Ulasan**.
2. Pilih bintang, isi komentar, kirim. Ulasan tampil di kartu proyek dengan tombol **Sunting**.
3. Klik **Sunting**, ubah rating, simpan. Perubahan langsung terlihat.
4. Login sebagai Freelancer proyek yang sama: ulasan dari Klien tampil di "Ulasan yang Anda Terima" dan rating ringkasan terisi. Freelancer juga dapat mengulas Klien.
5. Login sebagai Admin, buka **Moderasi Ulasan**, hapus ulasan. Ulasan hilang dari daftar dan dari rating penerima; di halaman pemberi tampil label "Dihapus Admin".

### Alur Gagal (Sad/Edge Path)
1. Kirim tanpa memilih bintang atau tanpa komentar: ditolak validasi.
2. Kirim ulasan kedua untuk proyek yang sama (mis. lewat request ulang): ditolak "sudah pernah memberikan ulasan".
3. Ulasan berumur lebih dari 7 hari: tombol Sunting tidak tampil; request PUT ditolak.
4. Proyek berstatus `Berjalan`: tidak tampil di halaman Ulasan; request POST ditolak.
5. Pengguna bukan pihak proyek atau Admin mengirim ulasan: 403. Klien/Freelancer membuka `/admin/ulasan` atau `/admin/pengumuman`: 403.

## 6. Hasil Uji dan Bukti Validasi
- `php artisan test --filter=UlasanTest`: Lolos (16 tests, 81 assertions), ditandai `DEPR` karena peringatan PHP 8.5 lokal.
- `php artisan test` (seluruh suite, setelah merge `origin/develop`): Lolos (108 tests, 400 assertions), semua `DEPR`, tidak ada yang gagal.
- `./vendor/bin/pint` (hanya berkas PBI ini): passed.
- `npx prettier --write` + `npx eslint` (hanya berkas PBI ini): bersih.
- `npm run build`: Berhasil.
- `php artisan migrate` di PostgreSQL lokal: Berhasil (`2026_10_31_000003_create_ulasan_table`), CHECK constraint rating terpasang.
- Uji manual browser: Lolos. Klien dan Freelancer memberi dan menyunting ulasan, ulasan yang diterima tampil, Admin menghapus ulasan lewat Moderasi Ulasan, dan halaman Admin menolak akses non-Admin (403).

## 7. Catatan Sisa / Ketergantungan ke Modul Lain
- **Modul 1 (M. Rafsanzani)** — rata-rata rating di profil publik Freelancer: inject `App\Modules\Ulasan\Services\UlasanService` di `FreelancerProfileController::show`, lalu kirim prop `rating => $ulasanService->rataRata($user->id)` (bentuk `['rata_rata' => ?float, 'jumlah' => int]`) dan tampilkan di `profil/freelancer/show.tsx`. Tidak diubah di PBI ini sesuai keputusan PM.
- **Modul 3 (Ardhyarino Dawai)** — info Klien di detail lowongan dapat memakai `rataRata($klienUserId)` yang sama.
- **Modul 5 (Galih)** — PBI ini bergantung pada status `Selesai` yang akan di-set oleh konfirmasi penyelesaian (M5-02/KE-20). Tidak ada perubahan pada `ProyekService`.
- **Modul 2 (Noval)** — setelah service `pengaturan_sistem` (M2-03/KE-6) digabung, ganti isi `UlasanService::batasHariSunting()` agar membaca kunci pengaturan (usulan kunci: `ulasan_batas_sunting_hari`), lalu hapus `config/modul6.php` bila tidak dipakai lagi.

## 8. Batasan dan Tindak Lanjut
- **Batasan yang diketahui**:
  - Batas sunting sementara dibaca dari `config/modul6.php`, belum dari `pengaturan_sistem`.
  - Belum ada alur UI untuk menjadikan proyek `Selesai`; uji manual memerlukan tinker.
  - Ulasan yang dimoderasi tetap mengunci pemberi (tidak dapat mengulas ulang proyek yang sama); menunggu konfirmasi PM.
- **Tindak lanjut / PIC / target**:
  - Integrasi rating di profil publik — M. Rafsanzani — sebelum Sprint Review 1 (15 Nov 2026).
  - Migrasi ke service pengaturan — I Gede Satriya — setelah KE-6 merge.
  - Konfirmasi aturan ulasan ulang setelah moderasi — Galih Hirpana (PM).