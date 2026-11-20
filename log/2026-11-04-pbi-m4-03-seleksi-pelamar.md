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
| 2026-11-16 | Pengguna | Membuat UI M4-03 mengikuti mockup terlampir. | Mockup memuat elemen yang belum tersedia atau di luar scope; aturan proyek melarang notifikasi dan fitur yang tidak termasuk PBI. | Meniru komposisi dan warna, tetapi hanya menampilkan data profil yang diizinkan serta daftar, detail proposal, status seleksi, dan catatan privat yang tersedia di backend. | UI responsif, kontrak Inertia, dan tes terarah diperbarui; hasil dicatat di bagian 4 dan 6. |
| 2026-11-16 | Pengguna | Menegaskan posisi, komposisi, navbar, dan susunan UI harus mengikuti referensi; jangan masukkan elemen tanpa dukungan backend. | Workspace seleksi hanya memiliki daftar pelamar, profil aman, status, dan catatan privat; data notifikasi/chat/escrow tidak tersedia atau dilarang. | Selaraskan lebar konten, navbar, dan proporsi panel daftar/detail; tetap batasi konten pada data dan rute yang tersedia. | `php artisan test --filter=PbiM403SeleksiPelamarTest`, build, lint, dan Pint dijalankan; hasil terkini dicatat pada bagian 6. |
| 2026-11-20 | Pengguna | Melaporkan menu Pelamar menghasilkan halaman 403 dan mengirim tangkapan layar. | Navigasi Klien pada dashboard mengarah ke `/lamaran`, sedangkan route tersebut khusus Freelancer; seleksi Klien memerlukan ID lowongan pemilik. | Tambahkan halaman pemilihan lowongan milik Klien di `/pelamar`, dengan policy Klien dan tautan ke daftar pelamar per lowongan; alihkan tautan Klien dari dashboard. | Tes akses kepemilikan dan browser lokal dijalankan; browser membuka `/pelamar` tanpa 403, tetapi akun lokal saat diuji belum memiliki lowongan tersimpan. |
| 2026-11-20 | Pengguna | Minta seluruh route Modul 4 mengikuti pola visual referensi. | Berlaku bagi halaman pemilihan lowongan, daftar/detail pelamar, dan route Freelancer M4-01; data dan aksi tetap terbatas pada backend. | Gunakan chrome bersama yang responsif dengan navbar berbasis peran serta footer konsisten; jangan menambah UI UC-19/M4-04 atau notifikasi. | Penyelarasan UI divalidasi dengan tes M4-01/M4-03, build, lint, formatter, Pint, serta route:list. Pemeriksaan browser terbaru belum dapat dilakukan karena sesi diarahkan ke login. |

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

Menambahkan migrasi, backend, dan UI Modul 4 untuk daftar/pemilihan lowongan, detail pelamar, perubahan status, dan CRUD catatan privat Klien. Policy memeriksa peran/pemilik lowongan dan pemilik catatan secara terpisah dari query service. Seluruh halaman M4-01/M4-03 menggunakan header, navigasi, dan footer bersama tanpa menampilkan fitur di luar backend.

## 4. Berkas & Tabel yang Berubah

### Tabel Database (Migrations / Seeders)
- `database/migrations/2026_10_31_000007_create_catatan_pelamar_table.php`: tabel sesuai skema; FK `lamaran_id` dan `klien_profile_id` memakai `restrictOnDelete`; tipe FK `bigInteger` tanpa unsigned; indeks pada kedua FK; tanpa CHECK constraint.
- Seeder dan `DatabaseSeeder` tidak diubah.

### Backend (Models, Services, Controllers, Form Requests, Policies)
- `app/Modules/Lamaran/Models/CatatanPelamar.php`: relasi BelongsTo ke Lamaran dan KlienProfile; tidak menambah relasi catatan ke model Lamaran.
- `app/Modules/Lamaran/Services/SeleksiPelamarService.php`: daftar lowongan Klien beserta jumlah pelamar, daftar terpaginasikan, detail, ringkasan jumlah status, transisi status terkunci, dan CRUD catatan dengan audit tanpa isi catatan.
- `app/Modules/Lamaran/Controllers/SeleksiPelamarController.php`: controller tipis untuk halaman pemilihan lowongan, halaman Inertia, dan mutasi.
- `app/Modules/Lamaran/Requests/IndexPelamarRequest.php`
- `app/Modules/Lamaran/Requests/UpdateStatusLamaranRequest.php`
- `app/Modules/Lamaran/Requests/StoreCatatanPelamarRequest.php`
- `app/Modules/Lamaran/Requests/UpdateCatatanPelamarRequest.php`
- `app/Modules/Lamaran/Requests/DeleteCatatanPelamarRequest.php`
- `app/Modules/Lamaran/Policies/LamaranPolicy.php`: otorisasi halaman pemilihan untuk Klien berprofil serta daftar/detail/perubahan status berdasarkan kepemilikan lowongan.
- `app/Modules/Lamaran/Policies/CatatanPelamarPolicy.php`: otorisasi catatan berdasarkan Klien pemilik lowongan dan `klien_profile_id` catatan.
- `routes/modul4.php`: menambah route pemilihan lowongan Klien (`/pelamar`) dan enam route seleksi di bawah `auth` dan `role:Klien`; route Freelancer M4-01 tidak diubah.
- `app/Modules/Lamaran/Controllers/SeleksiPelamarController.php`: kedua halaman daftar dan detail kini mengirim paginator serta detail pelamar terpilih agar workspace menampilkan daftar dan panel detail bersamaan.

### Frontend (Pages, Components, Types)
- `resources/js/components/lamaran/applicant-workspace.tsx`: layout responsif daftar/detail, ringkasan status, filter, tautan lowongan, perubahan status, dan CRUD catatan privat.
- `resources/js/components/lamaran/module-chrome.tsx`: chrome bersama seluruh halaman Modul 4, termasuk navigasi berdasarkan peran, tautan aktif, menu mobile, dan footer.
- `resources/js/components/ui/textarea.tsx`: kontrol textarea mengikuti pola komponen UI proyek.
- `resources/js/pages/lamaran/pelamar/index.tsx` dan `resources/js/pages/lamaran/pelamar/show.tsx`: entry point Inertia untuk workspace.
- `resources/js/pages/lamaran/pelamar/lowongan-index.tsx`: menampilkan hanya lowongan milik Klien, status, jumlah pelamar aktual, dan tautan ke workspace seleksi.
- `resources/js/pages/dashboard.tsx`: tautan Pelamar Klien dan Lihat Semua Pelamar mengarah ke halaman pemilihan; tautan Freelancer tetap ke `/lamaran`.
- Kedua halaman menerima `lowongan`, paginator `lamarans`, `status`, serta `selectedPelamar` (ringkasan lamaran, profil aman, dan catatan milik Klien).
- Elemen mockup yang memerlukan data/fitur lain—rating, portofolio, lokasi, chat, escrow, notifikasi, dan rekomendasi AI—tidak ditampilkan atau dibuat-buat.
- Tes Inertia memakai `withoutVite()` dan `component(..., false)` agar lolos tanpa membuat halaman placeholder.

## 5. Cara Uji Manual

### Alur Normal (Happy Path)
1. Login sebagai Klien pemilik lowongan dan buka `/pelamar`; pilih lowongan milik sendiri, lalu buka daftar pelamarnya.
2. Buka detail pelamar; ubah status ke Under Review lalu Accepted atau Rejected.
3. Buat beberapa catatan, ubah catatan, lalu hapus satu catatan; pastikan status lamaran tidak berubah akibat operasi catatan.

### Alur Gagal (Sad/Edge Path)
1. Coba status tidak dikenal, perubahan dari Accepted/Rejected, atau perubahan pada lamaran Ditarik/Ditutup; pastikan ditolak.
2. Coba catatan kosong, lowongan milik Klien lain, pasangan lowongan/lamaran yang tidak cocok, dan catatan milik Klien lain; pastikan ditolak.
3. Akses route sebagai Freelancer/Admin atau tanpa login; role salah menerima 403, tamu diarahkan ke login.
4. Pastikan isi catatan unik tidak terlihat di halaman Freelancer dan tidak tersimpan pada `log_aktivitas`.

## 6. Hasil Uji dan Bukti Validasi

- PowerShell: `$env:DB_CONNECTION='sqlite'; $env:DB_DATABASE=':memory:'; php artisan migrate:fresh --seed`: berhasil; migrasi `2026_10_31_000007_create_catatan_pelamar_table` berjalan dan seeder selesai.
- Sebelum penambahan UI, `php artisan test tests\Feature\Lamaran\PbiM403SeleksiPelamarTest.php`: **14 passed (190 assertions)**.
- Sebelum penambahan UI, `php artisan test`: **166 passed (904 assertions)**.
- `./vendor/bin/pint --test`: passed.
- Sebelum penambahan UI, `npm run build`: berhasil; 2028 modul ditransformasi.
- `npm run lint -- --no-fix`: berhasil tanpa auto-fix.
- `php artisan route:list --path=lamaran`: berhasil; 10 route terdaftar, termasuk enam route Klien M4-03.
- Tinker policy discovery:
  - `Lamaran` → `App\Modules\Lamaran\Policies\LamaranPolicy`
  - `CatatanPelamar` → `App\Modules\Lamaran\Policies\CatatanPelamarPolicy`
- PostgreSQL: **Belum dijalankan atas instruksi PIC**.
- Pengujian urutan tarik-vs-ubah-status menjalankan kedua urutan serialisasi pada SQLite; tes ini tidak mengklaim menjalankan dua koneksi concurrent atau menguji row lock PostgreSQL.
- Setelah UI workspace:
  - `php artisan test tests\Feature\Lamaran\PbiM403SeleksiPelamarTest.php`: **14 passed (203 assertions)**; output PHP menyertakan peringatan lingkungan `openssl` sudah dimuat.
  - `npm run build`: berhasil; Vite mentransformasi **2031 modul**.
  - `npm exec eslint -- resources/js/components/lamaran/applicant-workspace.tsx resources/js/components/ui/textarea.tsx resources/js/pages/lamaran/pelamar/index.tsx resources/js/pages/lamaran/pelamar/show.tsx`: exit code 0, tanpa output.
  - `npm exec prettier -- --write resources/js/components/lamaran/applicant-workspace.tsx resources/js/components/ui/textarea.tsx resources/js/pages/lamaran/pelamar/index.tsx resources/js/pages/lamaran/pelamar/show.tsx`: berhasil.
  - `npm exec prettier -- --check resources/js/components/lamaran/applicant-workspace.tsx resources/js/components/ui/textarea.tsx resources/js/pages/lamaran/pelamar/index.tsx resources/js/pages/lamaran/pelamar/show.tsx`: **passed**.
  - `npx tsc --noEmit`: gagal dengan 8 diagnostik pada `auth/login.tsx`, `auth/reset-password.tsx`, `dashboard.tsx`, `lamaran/create.tsx` (2), `lowongan/index.tsx`, `profil/freelancer/show.tsx`, `proyek/show.tsx`, dan `welcome.tsx`; tidak ada diagnostik yang menunjuk berkas UI baru.
- Validasi setelah penyesuaian komposisi/navbar (2026-11-16):
  - `php artisan test --filter=PbiM403SeleksiPelamarTest`: **14 passed (203 assertions)**; output menyertakan peringatan lingkungan bahwa modul `openssl` sudah dimuat.
  - `npm run build`: berhasil; Vite mentransformasi **2031 modul**.
  - `npm run lint`: exit code 0; skrip menjalankan `eslint . --fix`.
  - `vendor\bin\pint --test`: exit code 0 tanpa output.
  - `php artisan route:list --path=lamaran`: berhasil; **10 route** terdaftar.
  - `git diff --check`: exit code 0; tidak ada error whitespace.
- Validasi perbaikan akses menu (2026-11-20):
  - `php artisan test --filter=PbiM403SeleksiPelamarTest`: **16 passed (228 assertions)**; output menyertakan peringatan PHP `openssl` sudah dimuat.
  - `npm run build`: berhasil; Vite mentransformasi **2032 modul**.
  - `npm run lint`: exit code 0 (`eslint . --fix`).
  - `vendor\bin\pint --test`: exit code 0 tanpa output.
  - `php artisan route:list --path=pelamar`: route `GET pelamar` terdaftar sebagai `lamaran.pelamar.lowongan`.
  - Browser lokal: klik tautan Pelamar dari Dashboard Klien membuka `/pelamar` dengan judul `Pelamar - Lowongan Saya - Laravel`, bukan 403; halaman menunjukkan empty state karena tidak ada lowongan milik akun uji.
  - `npx tsc --noEmit`: gagal pada 7 diagnostik di berkas lain; tidak ada diagnostik di halaman baru `lamaran/pelamar/lowongan-index.tsx`.
- Penyelarasan desain seluruh route Modul 4 (2026-11-20):
  - `php artisan test --filter="PbiM401|PbiM403"`: **39 passed (375 assertions)**; output menyertakan peringatan PHP `openssl` sudah dimuat.
  - `npm run build`: berhasil; Vite 6.1.1 mentransformasi **2033 modul**.
  - `npm run lint`: exit code 0 (`eslint . --fix`); `npm exec eslint --` pada lima file UI M4: exit code 0.
  - Prettier `--write` lalu `--check` pada lima file UI M4: berhasil.
  - `php artisan route:list --name=lowongan`, `--name=lamaran`, dan `--name=proyek.index`: berhasil; tujuan navigasi terdaftar.
  - `vendor\bin\pint --test`: exit code 0; `git diff --check`: exit code 0.
  - `npx tsc --noEmit`: 7 diagnostik pada berkas lain (`auth/login.tsx`, `auth/reset-password.tsx`, `dashboard.tsx`, `lowongan/index.tsx`, `profil/freelancer/show.tsx`, `proyek/show.tsx`, `welcome.tsx`); tidak ada diagnostik pada file UI M4 yang diselaraskan.
  - `php artisan test` penuh: **10 failed, 171 passed (954 assertions)**; seluruh kegagalan yang ditampilkan disebabkan `GD extension is not installed` pada tes unggah gambar Modul 6/Profil.
  - Browser terbaru diarahkan ke `/login`, sehingga click-through dan pemeriksaan layout visual dalam sesi Klien/Freelancer belum dapat dilakukan; validasi visual sebelumnya hanya mencakup halaman `/pelamar` dan empty state akun uji.

## 7. Catatan Sisa / Ketergantungan ke Modul Lain

- Kepemilikan lowongan dibaca secara minimal dari tabel `lowongan` melalui `klien_profile_id`; query otorisasi mengecualikan `deleted_at` tanpa mengimpor model/enum Modul 3.
- Data profil yang dikirim ke Klien dibatasi ke nama, bio, total bulan pengalaman, dan nama tingkat. Email, status/jalur verifikasi, foto/path privat, dan data sensitif tidak dikirim.
- Halaman lowongan Modul 3 belum menyediakan tautan langsung ke seleksi; entry point tersedia melalui menu Pelamar Klien (`/pelamar`).
- UC-19, pembentukan proyek, dan invoice tetap di luar scope PBI-M4-03/PBI-M4-04.

## 8. Batasan dan Tindak Lanjut

- **Batasan yang diketahui**:
  - Docs belum menetapkan transisi status. Implementasi memakai keputusan PIC: Dikirim → Under Review/Rejected/Accepted; Under Review → Accepted/Rejected; Accepted dan Rejected final; Ditarik dan Ditutup tidak dapat diubah.
  - Uji PostgreSQL belum dilakukan. Migrasi baru baru divalidasi pada SQLite.
  - Dashboard masih berisi contoh jumlah dan baris pelamar statis; daftar `/pelamar` memakai data lowongan dan lamaran nyata dari backend, sehingga dapat menampilkan empty state jika belum ada lowongan milik Klien.
  - UAT manual oleh anggota lain belum dilakukan/didokumentasikan.
- **Tindak lanjut / PIC / target**:
  - Dimas / M4-03: koordinasikan tautan langsung dari daftar lowongan Modul 3 dengan PIC Dawai bila diperlukan.
