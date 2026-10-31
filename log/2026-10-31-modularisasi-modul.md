# Log Perubahan PBI

- **Tanggal**: 2026-10-31
- **Penulis (PIC)**: Galih Hirpana
- **Kode PBI / UC**: N/A (refaktor struktur modular monolith) — tiket KE-11
- **Branch**: chore/anti-konflik

---

## 1. Ringkasan
Menyesuaikan struktur kode dengan aturan **Modular Monolith** di
`docs/00-aturan-pengembangan.md`: seluruh logika domain Profil dan Proyek
dipindahkan ke `app/Modules/{Domain}/` (Controllers, Requests, Policies, Enums).

Tidak ada perubahan perilaku bisnis. Namespace dan import disesuaikan, rute tetap sama.

---

## 2. Berkas & Tabel yang Berubah

### Tabel Database (Migrations / Seeders)
- Tidak ada perubahan skema. `database/seeders/PbiM501Seeder.php` hanya menyesuaikan
  import enum.

### Backend (Models, Services, Controllers, Form Requests, Policies, Enums)
- `app/Modules/Profil/Controllers/` ← 4 controller dari `app/Http/Controllers/Profil/`.
- `app/Modules/Profil/Requests/` ← 7 form request dari `app/Http/Requests/Profil/`.
- `app/Modules/Profil/Policies/` ← 4 policy dari `app/Policies/`.
- `app/Modules/Proyek/Controllers/` ← 2 controller dari `app/Http/Controllers/Proyek/`.
- `app/Modules/Proyek/Enums/` ← `StatusProyek` dan `StatusTask` dari `Shared/Enums/`.
- `app/Modules/Proyek/Models/*`, `app/Modules/Proyek/Services/MilestoneService.php` —
  penyesuaian import enum.
- `routes/modul1.php`, `routes/modul5.php` — penyesuaian import controller.
- `routes/modul4.php` — penyesuaian catatan lokasi enum.
- `tests/Feature/PbiM501MilestoneTaskTest.php`,
  `tests/Feature/ProyekMilestoneModelTest.php` — penyesuaian import enum.
- `docs/00-aturan-pengembangan.md` — aturan Jira KE-XX dan struktur modular monolith.

### Frontend (Pages, Components, Types)
- Tidak ada.

---

## 3. Cara Uji Manual

### Alur Normal (Happy Path)
1. `php artisan route:list` — 45 rute tetap terdaftar.
2. Login Freelancer, buka `/profil/freelancer/edit` dan `/proyek` — halaman berjalan.
3. Simpan perubahan profil/pendidikan/portofolio — validasi Form Request tetap bekerja.
4. Tambah/ubah/hapus milestone — policy dan service tetap bekerja.

### Alur Gagal (Sad/Edge Path)
1. Klien membuka `/profil/freelancer/edit` — ditolak middleware `role:Freelancer`.
2. Freelancer mengubah milestone proyek orang lain — ditolak Policy.

---

## 4. Hasil Uji Otomatis
- `php artisan route:list`: 45 rute.
- `php artisan test`: Lolos (78 tests passed, 278 assertions).
- `npm run build`: Berhasil.
- `./vendor/bin/pint`: Lolos.
- Auto-discovery Policy diverifikasi: `ProyekPolicy`, `MilestonePolicy`,
  `FreelancerProfilePolicy`, `PengalamanKerjaPolicy`, `PortofolioPolicy`,
  `RiwayatPendidikanPolicy` semuanya ditemukan.

---

## 5. Catatan Sisa / Ketergantungan ke Modul Lain
- Controller Auth, Settings, dan Dashboard inti tetap di `app/Http/Controllers/`
  karena merupakan fitur framework, bukan domain modul.
- `Role` dan `StatusAkun` tetap di `app/Modules/Shared/Enums/`.
- Modul 3/4/6 belum memiliki controller/request sendiri; struktur `app/Modules/{Domain}/`
  disiapkan saat PBI masing-masing dikerjakan.
