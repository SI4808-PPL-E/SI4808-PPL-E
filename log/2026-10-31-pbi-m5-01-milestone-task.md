# Log Perubahan PBI

- **Tanggal**: 2026-10-31
- **Penulis (PIC)**: Galih Hirpana
- **Kode PBI / UC**: PBI-M5-01 / UC-20, UC-21 (FR-M5-01)
- **Branch**: feat/galih

---

## 1. Prompt, Konteks, dan Interaksi
<!--
Catat interaksi substantif secara berurutan. Untuk setiap entri, tulis:
tanggal/waktu, pihak (pengguna/AI/reviewer), prompt atau permintaan,
konteks yang diberikan, respons/keputusan, dan tindakan lanjut.
Jangan masukkan kredensial atau data sensitif; gunakan [REDACTED] bila perlu.
-->

**Tidak terdokumentasi.** Log interaksi AI/reviewer tidak tersedia di commit 3d9c6c9. Riwayat interaksi antara pengguna dan AI/terdahulu tidak tercatat di sumber yang dapat diakses pada saat penyusunan ulang log ini.

## 2. Konteks dan Kriteria Penerimaan
<!-- Hubungkan pekerjaan ini dengan PBI, spesifikasi, dan kriteria penerimaan. -->
- **Masalah / tujuan bisnis**: Implementasi fitur **Milestone & Task Workspace (PBI-M5-01)** untuk proyek berstatus `Berjalan`, memungkinkan Klien mengelola task dan Freelancer memperbarui progres, dengan proteksi status proyek terkunci untuk status selain `Berjalan`.
- **Dokumen acuan**: `docs/modul-5.md` (bagian PBI-M5-01, UC-20, UC-21, Definition of Done), `docs/00-aturan-pengembangan.md` (pemetaan KE-11), `docs/00-spesifikasi.md` (NFR-12, TR-05).
- **Kriteria penerimaan**:
  - Workspace proyek terbukti hanya aktif saat proyek berstatus `Berjalan`
  - Milestone hanya dapat ditambah/diubah oleh Klien, Freelancer hanya dapat menandai task menjadi `Done`
  - Total alokasi bobot nominal tidak melebihi `harga_disepakati` (NUMERIC(15,2))
  - Penghapusan task dicatat di `log_aktivitas` (NFR-12)
  - Hak akses workspace terisolasi ketat hanya untuk partisipan proyek (Klien dan Freelancer)

## 3. Ringkasan
<!-- Jelaskan tujuan bisnis dan fungsionalitas yang ditambahkan/diperbaiki -->
- **Pengelolaan Task oleh Klien (UC-20)**: Klien pemilik proyek dapat membuat, mengubah, dan menghapus task (judul, bobot_nominal uang bertipe NUMERIC, dan tenggat waktu/deadline). Penghapusan task diverifikasi lewat dialog konfirmasi dan dicatat ke jejak audit `log_aktivitas` (NFR-12). Total alokasi bobot nominal dijaga agar tidak melebihi nilai kontrak pengerjaan (`harga_disepakati`) dengan kalkulasi desimal presisi tinggi (BCMath) dan baris transaksi dikunci (`lockForUpdate`).
- **Pengerjaan & Progres oleh Freelancer (UC-21)**: Freelancer pemilik proyek dapat melihat daftar task dalam papan 3 kolom (`To-Do`, `Perlu Perbaikan`, `Done`) dan menandai task berstatus `To-Do` atau `Perlu Perbaikan` menjadi `Done`.
- **Status Proyek Terkunci (Locked Workspace)**: Jika proyek belum berstatus `Berjalan` (misalnya `Menunggu Pendanaan`), seluruh aksi penambahan/pengubahan task ditolak oleh service/policy, dan antarmuka menampilkan overlay informatif bahwa ruang kerja terkunci hingga dana escrow diamankan.

## 4. Berkas & Tabel yang Berubah

### Tabel Database (Migrations / Seeders)
- `database/migrations/2026_10_31_000001_create_proyek_table.php` (Tabel `proyek` dengan kolom `harga_disepakati` NUMERIC(15,2), enum status, dan indeks)
- `database/migrations/2026_10_31_000002_create_milestone_table.php` (Tabel `milestone` dengan foreign key cascade ke `proyek`, `bobot_nominal` NUMERIC(15,2), deadline, default status `To-Do`)
- `database/seeders/PbiM501Seeder.php` (Seeder akun Klien UMKM, Freelancer, Proyek Berjalan dengan 3 task di 3 status, dan Proyek Menunggu Pendanaan)
- `database/seeders/DatabaseSeeder.php` (Registrasi panggilan `PbiM501Seeder`)

### Backend (Models, Services, Controllers, Form Requests, Policies, Enums)
- `app/Modules/Shared/Enums/StatusProyek.php` (Nilai enum: `Menunggu Pendanaan`, `Berjalan`, `Selesai`, `Dibatalkan`, `Dihentikan`)
- `app/Modules/Shared/Enums/StatusTask.php` (Nilai enum: `To-Do`, `Perlu Perbaikan`, `Done`)
- `app/Modules/Proyek/Models/Proyek.php` (Model dengan relasi `milestones`, casting decimal, helper `isBerjalan()`, `totalBobotNominal()`)
- `app/Modules/Proyek/Models/Milestone.php` (Model dengan relasi `proyek`, helper `canBeMarkedDone()`)
- `app/Modules/Proyek/Services/MilestoneService.php` (Logika bisnis CRUD, kalkulasi BCMath, audit log saat hapus, transisi status `tandaiDone`, proteksi `lockForUpdate`)
- `app/Modules/Proyek/Policies/ProyekPolicy.php` (Policy otorisasi akses workspace proyek)
- `app/Modules/Proyek/Policies/MilestonePolicy.php` (Policy otorisasi task: Klien untuk kelola, Freelancer untuk Done)
- `app/Modules/Proyek/Requests/StoreMilestoneRequest.php` (Form Request validasi tambah task)
- `app/Modules/Proyek/Requests/UpdateMilestoneRequest.php` (Form Request validasi sunting task)
- `app/Modules/Proyek/Controllers/ProyekController.php` (Controller list & detail workspace proyek dengan eager loading bebas N+1)
- `app/Modules/Proyek/Controllers/MilestoneController.php` (Controller aksi RESTful task)
- `app/Modules/Proyek/Services/ProyekService.php` (Kontrak transisi status proyek: bentukDariLamaran, aktifkan, batalkan, hentikan)
- `tests/Feature/ProyekServiceTest.php` (Test kontrak transisi status proyek)

### Frontend (Pages, Components, Types)
- `package.json` (Penambahan pustaka toast umpan balik UI `sonner`, commitlint, husky)
- `resources/js/types/index.ts` (Penambahan deklarasi tipe flash message)
- `resources/js/components/ui/sonner.tsx` (Komponen UI Toast wrapper Sonner)
- `resources/js/hooks/use-flash-toast.ts` (Hook reaktif pendengar pesan sukses/error dari backend)
- `resources/js/layouts/app-layout.tsx` (Pemasangan komponen `<Toaster />` global)
- `resources/js/config/navigation/modul5.ts` (Menu navigasi "Proyek" untuk modul 5)
- `resources/js/pages/proyek/index.tsx` (Halaman daftar proyek aktif)
- `resources/js/pages/proyek/show.tsx` (Papan progres 3 kolom, modal tambah/edit task, dialog konfirmasi hapus, tombol tandai done, dan overlay locked workspace)

### Konfigurasi & Tooling (Sudah di develop)
- `routes/modul5.php` (Rute modul 5 terpisah dari aggregator `routes/web.php`)
- `AGENTS.md`, `CLAUDE.md` (Update format commit dan PR dengan prefix KE-XX)
- `.github/pull_request_template.md` (Template PR dengan checklist format KE-XX)
- `.github/workflows/test.yml` (CI/CD workflow untuk PR ke develop: PHP 8.4, SQLite, npm ci, build, lint, pint, test)
- `.husky/commit-msg` (Hook git untuk validasi format commit dengan commitlint)
- `commitlint.config.cjs` (Konfigurasi commitlint dengan custom rule untuk format KE-XX)
- `docs/00-aturan-pengembangan.md` (Update pemetaan KE-11 dan aturan commit/PR)
- `docs/modul-5.md` (Tambah deskripsi kontrak transisi status ProyekService)

### Perubahan PR Ini (Belum di develop)
- `docs/00-aturan-pengembangan.md` (Ubah Laravel 13 menjadi Laravel 12 di deskripsi)

## 5. Cara Uji Manual

### Persiapan Data Uji
Jalankan perintah berikut:
```bash
php artisan migrate:fresh --seed
php artisan serve
npm run dev
```

### Alur Normal (Happy Path)
1. **Login Klien**:
   - Buka `http://127.0.0.1:8000/login`
   - Masuk dengan Email: `[REDACTED]` (lihat PbiM501Seeder), Password: `[REDACTED]` (lihat PbiM501Seeder)
   - Buka menu **Proyek** di sidebar (`/proyek`), lalu pilih proyek *Redesain UI/UX Aplikasi Kasir Toko Kelontong UMKM*.
   - Verifikasi papan menampilkan 3 kolom progres (`To-Do`, `Perlu Perbaikan`, `Done`).
2. **Ubah & Hapus Task (Klien)**:
   - Klik ikon edit pada salah satu task, ubah judul/tenggat waktu, lalu simpan -> Toast umpan balik UI sukses muncul dan data langsung terbarui.
   - Klik ikon hapus pada task -> Dialog konfirmasi muncul. Tekan konfirmasi -> Task terhapus fisik dari daftar, toast umpan balik UI sukses muncul, dan rekaman audit tercatat di tabel `log_aktivitas`.
3. **Tambah Task Baru (Klien)**:
   - Setelah ada task yang dihapus (tersisa kuota nominal kontrak), klik tombol **+ Tambah Milestone Baru**.
   - Masukkan judul, nominal yang sesuai dengan sisa anggaran, dan tanggal tenggat -> Task berhasil ditambahkan ke kolom `To-Do`.
4. **Tandai Selesai oleh Freelancer**:
   - Logout dan login sebagai Freelancer (Email: `[REDACTED]` (lihat PbiM501Seeder), Password: `[REDACTED]` (lihat PbiM501Seeder)).
   - Buka menu **Proyek** dan masuk ke proyek yang sama.
   - Perhatikan tombol tambah, edit, dan hapus tidak tampil.
   - Pada task di kolom `To-Do` atau `Perlu Perbaikan`, klik tombol hijau **"Tandai Selesai (Done)"**.
   - Task berhasil berpindah status ke kolom `Done` dan toast umpan balik UI sukses muncul.

### Alur Gagal (Sad/Edge Path)
1. **Penolakan Nominal Melebihi Nilai Kontrak**:
   - Sebagai Klien, coba tambah atau ubah task dengan nominal yang menyebabkan total alokasi melebihi `Rp 1.500.000` (nilai kontrak).
   - Sistem menolak penyimpanan dan menampilkan toast galat validasi alokasi nominal.
2. **Penolakan Aksi pada Proyek Bukan Berjalan (Locked Workspace)**:
   - Buka proyek berstatus **Menunggu Pendanaan** (`/proyek/2`).
   - Area kerja menampilkan pesan penjelas bahwa workspace terkunci sampai dana diamankan di escrow. Tombol kelola task tidak tersedia.
   - Jika endpoint POST/PUT/DELETE diakses paksa via API request, service melemparkan `ValidationException` dan mengembalikan galat.
3. **Penolakan Akses Otorisasi (403 Forbidden)**:
   - Freelancer mencoba memanggil endpoint penambahan, penyuntingan, atau penghapusan task -> Response `403 Forbidden`.
   - Klien atau user lain yang bukan freelancer proyek mencoba memanggil endpoint `tandaiDone` -> Response `403 Forbidden`.

## 6. Hasil Uji dan Bukti Validasi
- `php artisan migrate:fresh --seed` (PostgreSQL): **Berhasil (migrasi dan seeder 935 ms)**
- `php artisan test`: **Lolos (85 passed, 296 assertions, 12.52s)**
- `php artisan route:list --path=proyek`: **10 rute modul 5 terdaftar**
- `npm run build`: **Berhasil tanpa error**
- `npm run lint`: **Berhasil tanpa error**
- `./vendor/bin/pint --test`: **Lolos (Passed - 0 violations)**

## 7. Catatan Sisa / Ketergantungan ke Modul Lain
<!-- Catatan untuk modul lain atau PBI berikutnya jika ada data yang dibutuhkan -->
- `proyek.lamaran_id` saat ini disiapkan bersifat `nullable` dan `unique` tanpa foreign key constraint karena tabel `lamaran` (Modul 4 - Dimas) belum digabung ke `develop`. Setelah modul lamaran digabung ke branch `develop`, perlu ditambahkan migration lanjutan untuk mengubah `lamaran_id` menjadi `NOT NULL` dengan constraint `foreignId('lamaran_id')->constrained('lamaran')`.

### Dampak Tooling ke Tim (Sudah di develop)
- **Commitlint & Husky**: Anggota tim perlu menjalankan `npm install` agar hook `.husky/commit-msg` aktif. Commit tanpa prefix KE-XX akan ditolak lokal sebelum dikirim.
- **CI/CD Workflow**: GitHub Actions berjalan otomatis pada PR ke branch `develop`, menjalankan test (SQLite), lint, build, dan pint check. CI memakai SQLite + PHP 8.4, tidak menggantikan uji PostgreSQL lokal.
- **Template PR**: Judul PR wajib diawali format `[KE-<NOMOR_TIKET>] <Kode PBI>: <Nama Fitur>` sesuai template yang diperbarui.

## 8. Batasan dan Tindak Lanjut
- **Batasan yang diketahui**:
  - Perubahan file bersama (`resources/js/types/index.ts`, `resources/js/layouts/app-layout.tsx`, `app/Http/Middleware/HandleInertiaRequests.php`, `package.json`, `database/seeders/DatabaseSeeder.php`) tercampur di commit lama (e970831, c56c0be) dan tidak dipisah karena sudah merge ke develop melalui PR #4.
  - Commit awal tanpa prefix KE- (e5fb50f, 109c35b, b73fb31, c56c0be, e970831) tersimpan sebagai sejarah dan tidak diamend untuk menghindari rebase.
  - Tooling (commitlint, husky, CI workflow, template PR) di commit 4a4387e masuk bersama commit kontrak transisi status ProyekService. Persetujuan tim untuk tooling ini tidak terdokumentasi di sumber yang tersedia.
  - CI workflow memakai SQLite (bukan PostgreSQL) dan PHP 8.4, yang merupakan konfigurasi lingkungan CI berbeda dari lokal. Uji PostgreSQL lokal tetap wajib dilakukan.
  - Skrip `prepare: husky` di package.json mungkin tidak berjalan pada `npm ci --omit=dev` karena husky di devDependencies.
- **Tindak lanjut / PIC / target**:
  - Tidak ada tindak lanjut langsung untuk M5-01. PBI-M5-01 sudah selesai dan merge ke develop melalui PR #4 dan PR #5.
  - PBI-M5-03 (Diskusi Proyek) akan dikerjakan berikutnya pada branch `feat/galih`.
