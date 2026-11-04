# Log Perubahan PBI

- **Tanggal**: 2026-11-04
- **Penulis (PIC)**: Dimas Chairul Anam
- **Kode PBI / UC**: PBI-M4-03 / UC-18, UC-35
- **Branch**: feat/dimas

---

## 1. Prompt, Konteks, dan Interaksi

| Waktu | Pihak | Prompt / Permintaan | Konteks yang Diberikan | Respons / Keputusan | Tindakan / Bukti |
|---|---|---|---|---|---|
| 2026-11-04 | Pengguna | Implementasikan PBI-M4-03/KE-18 backend saja untuk UC-18 dan UC-35. | Scope hanya Modul 4; jangan push, jangan gunakan atau tulis kredensial database, jangan ubah frontend atau file modul lain. | Status hanya dapat diubah ke Under Review, Rejected, atau Accepted; catatan privat dibatasi pada Klien pemilik; frontend ditunda. | Kode, tes, dan bukti dicatat dalam bagian 4 dan 6. |
| 2026-11-04 | Pengguna | Menjawab pertanyaan keputusan implementasi. | Dokumentasi belum menentukan transisi status, waktu tinjau, batas/jumlah catatan, field profil, status lowongan, dan entry point halaman. | Disetujui: Dikirim dapat ke salah satu dari tiga status; Under Review dapat ke Accepted/Rejected; Accepted/Rejected final; waktu_tinjau diisi pada transisi pertama dari Dikirim; banyak catatan tanpa batas panjang aplikasi; profil menampilkan nama, bio, total pengalaman, tingkat; semua status lowongan non-soft-deleted dapat ditinjau; route bertingkat di bawah `/lamaran/lowongan/{id}/pelamar`; tamu diarahkan ke login. | Keputusan dipakai sebagai aturan KE-18; butir transisi merupakan keputusan PIC, bukan aturan yang tertulis di docs. |
| Tidak tercatat (waktu tidak dicatat) | Copilot | Implementasi backend, pengujian, dan pencatatan hasil PBI. | Instruksi pengguna dan aturan proyek yang dibaca sebelum perubahan. | Tidak membuat halaman atau navigasi; tidak mengubah logika Freelancer M4-01; tidak menjalankan PostgreSQL. | Hasil validasi aktual dicatat di bagian 6. |

## 2. Konteks dan Kriteria Penerimaan

- **Masalah / tujuan bisnis**: Klien pemilik lowongan dapat meninjau pelamar dan menyimpan catatan seleksi pribadi.
- **Dokumen acuan**: `docs/modul-4.md` (PBI-M4-03, UC-18, UC-35, skema data Modul 4); `docs/00-spesifikasi.md`; `docs/modul-3.md` (skema lowongan dan kepemilikan).
- **Kriteria penerimaan**:
  - Daftar pelamar terpaginasikan, dapat difilter memakai status enum, diurutkan terbaru, dan memuat data profil yang disetujui.
  - Hanya Klien pemilik lowongan dapat melihat detail, mengubah status, atau mengakses catatan.
  - Catatan kosong ditolak; catatan dapat dibuat, diubah, dihapus secara fisik, dan tidak mengubah status lamaran.
  - Transisi status memvalidasi status asal, mengunci hanya row lamaran, mengisi waktu tinjau pada transisi pertama, serta mencatat nilai lama dan baru.
  - Isi catatan tidak masuk audit log atau respons Freelancer.

## 3. Ringkasan

Menambahkan migrasi dan backend Modul 4 untuk daftar/detail pelamar, perubahan status, dan CRUD catatan privat Klien. Policy memeriksa pemilik lowongan dan pemilik catatan secara terpisah dari query service. Halaman frontend belum dikerjakan.

## 4. Berkas & Tabel yang Berubah

### Tabel Database (Migrations / Seeders)
- `database/migrations/2026_10_31_000007_create_catatan_pelamar_table.php`: tabel sesuai skema; FK `lamaran_id` dan `klien_profile_id` memakai `restrictOnDelete`; tipe FK `bigInteger` tanpa unsigned; indeks pada kedua FK; tanpa CHECK constraint.
- Seeder dan `DatabaseSeeder` tidak diubah.

### Backend (Models, Services, Controllers, Form Requests, Policies)
- `app/Modules/Lamaran/Models/CatatanPelamar.php`: relasi BelongsTo ke Lamaran dan KlienProfile; tidak menambah relasi catatan ke model Lamaran.
- `app/Modules/Lamaran/Services/SeleksiPelamarService.php`: daftar terpaginasikan, detail, transisi status terkunci, dan CRUD catatan dengan audit tanpa isi catatan.
- `app/Modules/Lamaran/Controllers/SeleksiPelamarController.php`: controller tipis untuk halaman Inertia dan mutasi.
- `app/Modules/Lamaran/Requests/IndexPelamarRequest.php`
- `app/Modules/Lamaran/Requests/UpdateStatusLamaranRequest.php`
- `app/Modules/Lamaran/Requests/StoreCatatanPelamarRequest.php`
- `app/Modules/Lamaran/Requests/UpdateCatatanPelamarRequest.php`
- `app/Modules/Lamaran/Requests/DeleteCatatanPelamarRequest.php`
- `app/Modules/Lamaran/Policies/LamaranPolicy.php`: otorisasi daftar/detail/perubahan status berdasarkan kepemilikan lowongan.
- `app/Modules/Lamaran/Policies/CatatanPelamarPolicy.php`: otorisasi catatan berdasarkan Klien pemilik lowongan dan `klien_profile_id` catatan.
- `routes/modul4.php`: menambah enam route Klien di bawah `auth` dan `role:Klien`; route Freelancer M4-01 tidak diubah.

### Frontend (Pages, Components, Types)
- Tidak ada berkas frontend yang dibuat atau diubah pada tahap backend ini.
- Kontrak tahap frontend:
  - `lamaran/pelamar/index`: props `lowongan`, paginator `lamarans` (data lamaran dan subset profil aman), serta filter `status`.
  - `lamaran/pelamar/show`: props `lowongan`, ringkasan `lamaran`, subset profil aman, dan `catatanPelamar`.
- Tes Inertia memakai `withoutVite()` dan `component(..., false)` agar lolos tanpa membuat halaman placeholder.

## 5. Cara Uji Manual

### Alur Normal (Happy Path)
1. Login sebagai Klien pemilik lowongan dan buka `/lamaran/lowongan/{id}/pelamar`.
2. Buka detail pelamar; ubah status ke Under Review lalu Accepted atau Rejected.
3. Buat beberapa catatan, ubah catatan, lalu hapus satu catatan; pastikan status lamaran tidak berubah akibat operasi catatan.

### Alur Gagal (Sad/Edge Path)
1. Coba status tidak dikenal, perubahan dari Accepted/Rejected, atau perubahan pada lamaran Ditarik/Ditutup; pastikan ditolak.
2. Coba catatan kosong, lowongan milik Klien lain, pasangan lowongan/lamaran yang tidak cocok, dan catatan milik Klien lain; pastikan ditolak.
3. Akses route sebagai Freelancer/Admin atau tanpa login; role salah menerima 403, tamu diarahkan ke login.
4. Pastikan isi catatan unik tidak terlihat di halaman Freelancer dan tidak tersimpan pada `log_aktivitas`.

## 6. Hasil Uji dan Bukti Validasi

- PowerShell: `$env:DB_CONNECTION='sqlite'; $env:DB_DATABASE=':memory:'; php artisan migrate:fresh --seed`: berhasil; migrasi `2026_10_31_000007_create_catatan_pelamar_table` berjalan dan seeder selesai.
- `php artisan test tests\Feature\Lamaran\PbiM403SeleksiPelamarTest.php`: **14 passed (190 assertions)**.
- `php artisan test`: **166 passed (904 assertions)**.
- `./vendor/bin/pint --test`: passed.
- `npm run build`: berhasil; 2028 modul ditransformasi. Tidak ada halaman M4-03 yang dibuat.
- `npm run lint -- --no-fix`: berhasil tanpa auto-fix.
- `php artisan route:list --path=lamaran`: berhasil; 10 route terdaftar, termasuk enam route Klien M4-03.
- Tinker policy discovery:
  - `Lamaran` → `App\Modules\Lamaran\Policies\LamaranPolicy`
  - `CatatanPelamar` → `App\Modules\Lamaran\Policies\CatatanPelamarPolicy`
- PostgreSQL: **Belum dijalankan atas instruksi PIC**.
- Pengujian urutan tarik-vs-ubah-status menjalankan kedua urutan serialisasi pada SQLite; tes ini tidak mengklaim menjalankan dua koneksi concurrent atau menguji row lock PostgreSQL.

## 7. Catatan Sisa / Ketergantungan ke Modul Lain

- Kepemilikan lowongan dibaca secara minimal dari tabel `lowongan` melalui `klien_profile_id`; query otorisasi mengecualikan `deleted_at` tanpa mengimpor model/enum Modul 3.
- Data profil yang dikirim ke Klien dibatasi ke nama, bio, total bulan pengalaman, dan nama tingkat. Email, status/jalur verifikasi, foto/path privat, dan data sensitif tidak dikirim.
- Halaman lowongan milik Modul 3 belum ditautkan ke daftar pelamar; frontend tahap berikutnya dapat menggunakan route kontrak di bagian 4 tanpa mengubah file Modul 3.
- UC-19, pembentukan proyek, dan invoice tetap di luar scope PBI-M4-03/PBI-M4-04.

## 8. Batasan dan Tindak Lanjut

- **Batasan yang diketahui**:
  - Docs belum menetapkan transisi status. Implementasi memakai keputusan PIC: Dikirim → Under Review/Rejected/Accepted; Under Review → Accepted/Rejected; Accepted dan Rejected final; Ditarik dan Ditutup tidak dapat diubah.
  - Uji PostgreSQL belum dilakukan. Migrasi baru baru divalidasi pada SQLite.
  - Frontend daftar/detail dan entry point dari halaman lowongan belum dibuat.
- **Tindak lanjut / PIC / target**:
  - Dimas / tahap frontend M4-03: buat halaman sesuai kontrak props dan tautkan dari UI lowongan melalui koordinasi dengan PIC Modul 3; tidak termasuk commit backend ini.
