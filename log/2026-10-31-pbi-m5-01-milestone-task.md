# Log Perubahan PBI

- **Tanggal**: 2026-10-31
- **Penulis (PIC)**: Galih Hirpana
- **Kode PBI / UC**: PBI-M5-01 / UC-20, UC-21
- **Branch**: feat/galih

---

# SEBELUM PENGERJAAN

## 1. Tujuan Bisnis
Mengimplementasikan pengelolaan milestone dan task proyek (workspace) untuk proyek berstatus `Berjalan`. Klien (pemilik proyek) dapat membuat, mengubah, dan menghapus task (judul, bobot_nominal, deadline), serta memantau progres dalam papan 3 kolom (To-Do, Perlu Perbaikan, Done). Freelancer (pemilik proyek) dapat melihat task dan menandai task berstatus To-Do atau Perlu Perbaikan menjadi Done.

## 2. Rujukan Dokumen
- **Proposal / ERD**: Tabel `proyek` (id, lamaran_id, klien_profile_id, freelancer_profile_id, status, tgl_mulai, tgl_selesai, dibatalkan_at, alasan_batal, harga_disepakati) dan `milestone` (id, proyek_id, judul, bobot_nominal, deadline, status).
- **Use Case**: UC-20 (Kelola Milestone/Task oleh Klien), UC-21 (Tandai Done oleh Freelancer).
- **FR / NFR**: FR-M5-01, NFR-04 (RBAC/Policy), NFR-09 (NUMERIC uang), NFR-12 (LogAktivitasService untuk penghapusan data), NFR-14 (Aturan workspace hanya aktif saat Berjalan).

## 3. Batasan File & Cakupan
- **Boleh Dibuat/Diubah**:
  - `docs/modul-5.md`
  - `log/2026-10-31-pbi-m5-01-milestone-task.md`
  - `database/migrations/*_create_proyek_table.php`
  - `database/migrations/*_create_milestone_table.php`
  - `app/Modules/Shared/Enums/StatusProyek.php`
  - `app/Modules/Shared/Enums/StatusTask.php`
  - `app/Modules/Proyek/Models/Proyek.php`
  - `app/Modules/Proyek/Models/Milestone.php`
  - *(Pada PR-2)*: Services, Policies, FormRequests, Controllers, Pages/Components, Seeder, Tests.
- **TIDAK Boleh Disentuh**:
  - `resources/js/pages/auth/register.tsx`
  - `app/Http/Controllers/Auth/RegisteredUserController.php`
  - Modul 1 (Profil milik Rafsan), Modul 2, Modul 3, Modul 4, Modul 6.
  - M5-02 (bukti kerja), M5-03 (diskusi), M6-05 (laporan kendala).

## 4. Prompt Referensi
Implementasi PBI-M5-01 Sprint 1 (Milestone & Task Workspace) dipecah menjadi 2 PR:
- PR-1: Migration, Enum, dan Model `Proyek` & `Milestone`.
- PR-2: Service, Policy, Controller, Form Request, UI React, Seeder, dan Test Pest.

---

# SESUDAH PENGERJAAN (PR-1)

## 1. Berkas yang Dibuat / Diubah
- `docs/modul-5.md` (diselaraskan dengan ERD dan proposal)
- `app/Modules/Shared/Enums/StatusProyek.php`
- `app/Modules/Shared/Enums/StatusTask.php`
- `database/migrations/2026_10_31_000001_create_proyek_table.php`
- `database/migrations/2026_10_31_000002_create_milestone_table.php`
- `app/Modules/Proyek/Models/Proyek.php`
- `app/Modules/Proyek/Models/Milestone.php`

## 2. Catatan Dependensi Antar-Modul
- `proyek.lamaran_id` sementara dibuat `nullable` dan `unique` tanpa foreign key constraint karena tabel `lamaran` (Modul 4 - Dimas) belum digabung ke `develop`. Setelah tabel `lamaran` tersedia, migration pengubah constraint wajib ditambahkan (menjadi NOT NULL + FK).

---

# SESUDAH PENGERJAAN (PR-2)

## 1. Berkas yang Dibuat / Diubah
- **Toast & Flash Message (Commit Terpisah)**:
  - `package.json` (pemasangan package `sonner`)
  - `resources/js/components/ui/sonner.tsx`
  - `resources/js/hooks/use-flash-toast.ts`
  - `resources/js/types/index.ts` (penambahan tipe `flash: { success?: string; error?: string }`)
  - `app/Http/Middleware/HandleInertiaRequests.php` (berbagi flash message ke Inertia)
  - `resources/js/layouts/app-layout.tsx` (mounting `<Toaster />` dan hook `useFlashToast`)
- **Backend (Service, Policy, Request, Controller, Provider, Routes)**:
  - `app/Modules/Proyek/Services/MilestoneService.php`: Logika bisnis CRUD task, pencegahan perubahan jika proyek bukan `Berjalan`, perhitungan desimal presisi tinggi (BCMath `bcadd`, `bccomp`) terhadap `harga_disepakati`, `lockForUpdate` dalam `DB::transaction`, pencatatan audit log `HAPUS_TASK_MILESTONE` via `LogAktivitasService` sebelum data fisik dihapus, dan validasi transisi status `tandaiDone`.
  - `app/Modules/Proyek/Policies/ProyekPolicy.php`: Mengatur hak akses lihat workspace proyek (hanya klien pemilik dan freelancer pemilik proyek).
  - `app/Modules/Proyek/Policies/MilestonePolicy.php`: Hanya Klien pemilik yang dapat menambah, mengubah, dan menghapus task; hanya Freelancer pemilik yang dapat memanggil aksi `tandaiDone`.
  - `app/Modules/Proyek/Requests/StoreMilestoneRequest.php` & `UpdateMilestoneRequest.php`: FormRequest validasi judul task, bobot nominal, dan tenggat waktu.
  - `app/Http/Controllers/Proyek/ProyekController.php`: Controller daftar proyek (`index`) dan workspace proyek (`show`) dengan eager loading relasi mencegah masalah query N+1.
  - `app/Http/Controllers/Proyek/MilestoneController.php`: Controller tipis yang mengarahkan operasi task ke `MilestoneService`.
  - `app/Providers/AppServiceProvider.php`: Pendaftaran relasi Policy `Proyek` dan `Milestone`.
  - `routes/web.php`: Rute modular `/proyek` dan `/proyek/{proyek}/milestone/*`.
- **Frontend UI React (Inertia.js + Tailwind CSS 4 + Shadcn/ui)**:
  - `resources/js/components/app-sidebar.tsx`: Penambahan navigasi menu "Proyek Saya".
  - `resources/js/pages/proyek/index.tsx`: Halaman daftar proyek aktif/berjalan untuk Klien dan Freelancer.
  - `resources/js/pages/proyek/show.tsx`: Halaman workspace proyek dengan papan progres 3 kolom (`To-Do`, `Perlu Perbaikan`, `Done`).
    - *Tampilan Klien*: Ringkasan kontrak escrow, progress bar kalkulasi bobot, modal Tambah Task/Milestone, modal Sunting Task, dan Dialog konfirmasi sebelum hapus task.
    - *Tampilan Freelancer*: Tombol aksi "Tandai Selesai (Done)" khusus untuk kartu task yang berstatus `To-Do` atau `Perlu Perbaikan`.
    - *Overlay Locked Workspace*: Ditampilkan secara kondisional bila status proyek bukan `Berjalan` (misal `Menunggu Pendanaan`), berupa pesan teks informatif tanpa tombol pembayaran escrow.
- **Database Seeder**:
  - `database/seeders/PbiM501Seeder.php`: Seeder untuk 1 akun Klien UMKM (Toko Roti Lestari), 1 akun Freelancer (Fajar Pratama), 1 Proyek status `Berjalan` dengan 3 task di 3 status berbeda (`Done`, `Perlu Perbaikan`, `To-Do`), dan 1 Proyek status `Menunggu Pendanaan`.
  - `database/seeders/DatabaseSeeder.php`: Memanggil `PbiM501Seeder`.
- **Pengujian Otomatis (Pest / PHPUnit)**:
  - `tests/Feature/PbiM501MilestoneTaskTest.php`: 9 skenario uji komprehensif mencakup Policy 403, penolakan proyek non-Berjalan, penolakan total bobot melebihi harga disepakati, transisi status Done, pencatatan jejak audit log aktivitas saat hapus, dan pencegahan N+1 query.

## 2. Hasil Verifikasi & Uji Otomatis
- **Pest / PHPUnit**:
  - `php artisan test --filter=PbiM501MilestoneTaskTest`: **9 PASSED (27 assertions)**
  - `php artisan test`: **41 PASSED (127 assertions)** seluruh test suite aplikasi lulus 100%.
- **Formatting & Style (Laravel Pint)**:
  - `./vendor/bin/pint --test`: **PASSED** (0 pelanggaran).
- **Frontend Asset Build**:
  - `npm run build`: **PASSED** (berhasil meng-compile semua chunk React & Tailwind CSS).

## 3. Langkah Pengujian Manual (UAT)
1. Jalankan migrasi dan seeder:
   ```bash
   php artisan migrate:fresh --seed
   ```
2. Jalankan server lokal:
   ```bash
   php artisan serve
   npm run dev
   ```
3. **Uji Skenario Klien**:
   - Buka browser ke `http://127.0.0.1:8000/login`
   - Login dengan kredensial: Email `klien@jobmate.test`, Password `password`
   - Buka menu **Proyek Saya** di sidebar (`/proyek`), lalu klik proyek **Redesain UI/UX Aplikasi Kasir Toko Kelontong UMKM**.
   - Verifikasi papan 3 kolom tampil dengan rincian:
     - Kolom Done (1 task, Rp 450.000)
     - Kolom Perlu Perbaikan (1 task, Rp 600.000)
     - Kolom To-Do (1 task, Rp 450.000)
   - Klik tombol **+ Tambah Milestone Baru**.
     - Coba masukkan nominal Rp 100.000 (akan muncul toast error karena total melebihi nilai kontrak Rp 1.500.000).
   - Klik tombol edit (pensil) pada salah satu task, ubah judul/tenggat, simpan -> muncul toast sukses.
   - Klik tombol hapus (tempat sampah) -> muncul dialog konfirmasi pembatalan/penghapusan. Konfirmasi hapus -> task terhapus, muncul toast sukses, dan tercatat di tabel `log_aktivitas`.
   - Logout.
4. **Uji Skenario Freelancer**:
   - Login dengan kredensial: Email `freelancer@jobmate.test`, Password `password`
   - Buka menu **Proyek Saya** di sidebar, lalu buka proyek yang sama.
   - Perhatikan bahwa tombol "+ Tambah Milestone Baru", tombol edit, dan tombol hapus **tidak tersedia** bagi Freelancer.
   - Pada task di kolom `To-Do` atau `Perlu Perbaikan`, terdapat tombol hijau **"Tandai Selesai (Done)"**.
   - Klik tombol tersebut -> status task berpindah ke kolom `Done` dan muncul toast sukses.
   - Logout.
5. **Uji Skenario Locked Workspace (Proyek Menunggu Pendanaan)**:
   - Login kembali sebagai Klien atau Freelancer.
   - Di daftar proyek (`/proyek`), buka proyek dengan label status **Menunggu Pendanaan**.
   - Verifikasi bahwa halaman menampilkan pesan Locked Workspace: *"Workspace Aktif Setelah Dana Diamankan di Rekening Bersama. Seluruh fitur pengerjaan terkunci otomatis hingga proyek berstatus Berjalan."* tanpa tombol bayar escrow.
