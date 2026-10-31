# Log Perubahan PBI

- **Tanggal**: 2026-10-31
- **Penulis (PIC)**: Galih Hirpana
- **Kode PBI / UC**: PBI-M5-01 / UC-20, UC-21 (FR-M5-01)
- **Branch**: feat/galih

---

## 1. Ringkasan
Implementasi fitur **Milestone & Task Workspace (PBI-M5-01)** untuk proyek berstatus `Berjalan`:
- **Pengelolaan Task oleh Klien (UC-20)**: Klien pemilik proyek dapat membuat, mengubah, dan menghapus task (judul, bobot_nominal uang bertipe NUMERIC, dan tenggat waktu/deadline). Penghapusan task diverifikasi lewat dialog konfirmasi dan dicatat ke jejak audit `log_aktivitas` (NFR-12). Total alokasi bobot nominal dijaga agar tidak melebihi nilai kontrak pengerjaan (`harga_disepakati`) dengan kalkulasi desimal presisi tinggi (BCMath) dan baris transaksi dikunci (`lockForUpdate`).
- **Pengerjaan & Progres oleh Freelancer (UC-21)**: Freelancer pemilik proyek dapat melihat daftar task dalam papan 3 kolom (`To-Do`, `Perlu Perbaikan`, `Done`) dan menandai task berstatus `To-Do` atau `Perlu Perbaikan` menjadi `Done`.
- **Status Proyek Terkunci (Locked Workspace)**: Jika proyek belum berstatus `Berjalan` (misalnya `Menunggu Pendanaan`), seluruh aksi penambahan/pengubahan task ditolak oleh service/policy, dan antarmuka menampilkan overlay informatif bahwa ruang kerja terkunci hingga dana escrow diamankan.

---

## 2. Berkas & Tabel yang Berubah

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
- `app/Http/Controllers/Proyek/ProyekController.php` (Controller list & detail workspace proyek dengan eager loading bebas N+1)
- `app/Http/Controllers/Proyek/MilestoneController.php` (Controller aksi RESTful task)
- `app/Providers/AppServiceProvider.php` (Pendaftaran relasi Policy `Proyek` dan `Milestone`)
- `app/Http/Middleware/HandleInertiaRequests.php` (Berbagi session flash message `success` dan `error`)
- `routes/web.php` (Rute rute proyek dan milestone modul 5)

### Frontend (Pages, Components, Types)
- `package.json` (Penambahan pustaka toast notification `sonner`)
- `resources/js/types/index.ts` (Penambahan deklarasi tipe flash message)
- `resources/js/components/ui/sonner.tsx` (Komponen UI Toast wrapper Sonner)
- `resources/js/hooks/use-flash-toast.ts` (Hook reaktif pendengar pesan sukses/error dari backend)
- `resources/js/layouts/app-layout.tsx` (Pemasangan komponen `<Toaster />` global)
- `resources/js/components/app-sidebar.tsx` (Penambahan menu navigasi "Proyek Saya")
- `resources/js/pages/proyek/index.tsx` (Halaman daftar proyek aktif)
- `resources/js/pages/proyek/show.tsx` (Papan progres 3 kolom, modal tambah/edit task, dialog konfirmasi hapus, tombol tandai done, dan overlay locked workspace)

---

## 3. Cara Uji Manual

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
   - Masuk dengan Email: `klien@jobmate.test`, Password: `password`
   - Buka menu **Proyek Saya** di sidebar (`/proyek`), lalu pilih proyek *Redesain UI/UX Aplikasi Kasir Toko Kelontong UMKM*.
   - Verifikasi papan menampilkan 3 kolom progres (`To-Do`, `Perlu Perbaikan`, `Done`).
2. **Ubah & Hapus Task (Klien)**:
   - Klik ikon edit pada salah satu task, ubah judul/tenggat waktu, lalu simpan -> Notifikasi toast sukses muncul dan data langsung terbarui.
   - Klik ikon hapus pada task -> Dialog konfirmasi muncul. Tekan konfirmasi -> Task terhapus fisik dari daftar, notifikasi toast sukses muncul, dan rekaman audit tercatat di tabel `log_aktivitas`.
3. **Tambah Task Baru (Klien)**:
   - Setelah ada task yang dihapus (tersisa kuota nominal kontrak), klik tombol **+ Tambah Milestone Baru**.
   - Masukkan judul, nominal yang sesuai dengan sisa anggaran, dan tanggal tenggat -> Task berhasil ditambahkan ke kolom `To-Do`.
4. **Tandai Selesai oleh Freelancer**:
   - Logout dan login sebagai Freelancer (Email: `freelancer@jobmate.test`, Password: `password`).
   - Buka menu **Proyek Saya** dan masuk ke proyek yang sama.
   - Perhatikan tombol tambah, edit, dan hapus tidak tampil.
   - Pada task di kolom `To-Do` atau `Perlu Perbaikan`, klik tombol hijau **"Tandai Selesai (Done)"**.
   - Task berhasil berpindah status ke kolom `Done` dan notifikasi toast sukses muncul.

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

---

## 4. Hasil Uji Otomatis
- `php artisan test --filter=PbiM501MilestoneTaskTest`: **Lolos (9 passed, 27 assertions)**
- `php artisan test`: **Lolos (41 passed, 127 assertions)**
- `./vendor/bin/pint --test`: **Lolos (Passed - 0 violations)**
- `npm run build`: **Berhasil tanpa error (Built in 5.22s)**

---

## 5. Catatan Sisa / Ketergantungan ke Modul Lain
- `proyek.lamaran_id` saat ini disiapkan bersifat `nullable` dan `unique` tanpa foreign key constraint karena tabel `lamaran` (Modul 4 - Dimas) belum digabung ke `develop`. Setelah modul lamaran digabung ke branch `develop`, perlu ditambahkan migration lanjutan untuk mengubah `lamaran_id` menjadi `NOT NULL` dengan constraint `foreignId('lamaran_id')->constrained('lamaran')`.
