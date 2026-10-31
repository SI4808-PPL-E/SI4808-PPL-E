# Log Perubahan PBI

- **Tanggal**: 2026-10-31
- **Penulis (PIC)**: Galih Hirpana
- **Kode PBI / UC**: N/A (refaktor arsitektur pencegahan merge conflict)
- **Branch**: chore/anti-konflik

---

## 1. Ringkasan
Refaktor tiga "hotspot file" yang selalu disentuh semua developer, sehingga konflik
merge berulang (terakhir pada PR `feat/galih`) tidak terjadi lagi:

- **Rute per modul**: `routes/web.php` kini hanya aggregator. Setiap modul punya
  `routes/modul1.php` s.d. `routes/modul6.php`.
- **Policy auto-discovery**: seluruh pendaftaran `Gate::policy(...)` dihapus dari
  `AppServiceProvider`. Laravel menemukan Policy otomatis lewat konvensi nama.
- **Sidebar data-driven**: menu tidak lagi hardcode di `app-sidebar.tsx`, melainkan
  dibaca otomatis dari `resources/js/config/navigation/modul*.ts` via
  `import.meta.glob`, dengan filter peran (Admin/Klien/Freelancer).
- **Aturan tim**: `AGENTS.md` dan `CLAUDE.md` diperbarui dengan daftar file hotspot
  dan alur Git harian.

Tidak ada perubahan perilaku bisnis. Seluruh rute dan menu yang sudah ada tetap sama.

---

## 2. Berkas & Tabel yang Berubah

### Tabel Database (Migrations / Seeders)
- Tidak ada.

### Backend (Models, Services, Controllers, Form Requests, Policies)
- `routes/web.php` — aggregator: home, dashboard, `require` settings/auth/modul1..6.
- `routes/modul1.php` — rute profil & portofolio (M1-01..03) dipindah dari `web.php`.
- `routes/modul2.php`, `routes/modul3.php`, `routes/modul4.php`, `routes/modul6.php` — stub per modul.
- `routes/modul5.php` — rute proyek & milestone (M5-01) dipindah dari `web.php`.
- `app/Providers/AppServiceProvider.php` — hapus 6 `Gate::policy(...)` dan import-nya;
  mengandalkan auto-discovery.
- `config/inertia.php` — tambah `testing.page_extensions` (`ts`, `tsx`, dll) agar
  `assertInertia()->component('dashboard')` bisa menemukan halaman. Sebelumnya 3 tes
  Dashboard gagal di `main` karena ekstensi `.tsx` tidak terdaftar.

### Frontend (Pages, Components, Types)
- `resources/js/components/app-sidebar.tsx` — hanya menu inti (Dashboard) + menu modul
  hasil auto-discovery, difilter sesuai peran.
- `resources/js/config/nav-items.ts` — agregator `import.meta.glob`.
- `resources/js/config/navigation/modul1.ts` — menu Profil & Portofolio (khusus Freelancer).
- `resources/js/config/navigation/modul5.ts` — menu Proyek.
- `resources/js/config/navigation/modul2.ts`, `modul3.ts`, `modul4.ts`, `modul6.ts` — stub.
- `resources/js/types/index.ts` — tambah `UserRole`, `NavItem.roles`, `User.role`.
- `resources/js/pages/proyek/index.tsx`, `resources/js/pages/proyek/show.tsx`,
  `resources/js/hooks/use-flash-toast.ts` — rapikan format Prettier dan hapus import ikon
  yang tidak terpakai agar `npm run lint` lolos (sisa dari PR M5-01).

### Dokumentasi
- `AGENTS.md`, `CLAUDE.md` — bagian "File Bersama (Hotspot)" dan "Alur Git Harian".
- `log/2026-10-31-refaktor-anti-konflik.md` — catatan ini.

---

## 3. Cara Uji Manual

### Alur Normal (Happy Path)
1. `php artisan route:list` — semua rute lama (profil, portofolio, proyek, milestone,
   auth, settings, dashboard) tetap terdaftar.
2. Login sebagai Freelancer — sidebar menampilkan Dashboard, Proyek, Profil & Portofolio.
3. Login sebagai Klien/Admin — sidebar menampilkan Dashboard dan Proyek saja.
4. Buka `/proyek` dan `/profil/freelancer/edit` — halaman tetap berjalan.

### Alur Gagal (Sad/Edge Path)
1. Akses `/profil/freelancer/edit` sebagai Klien — ditolak middleware `role:Freelancer`.
2. Hapus sementara `resources/js/config/navigation/modul5.ts` lalu `npm run build` —
   menu Proyek hilang tanpa error (pembuktian menu benar-benar data-driven).

---

## 4. Hasil Uji Otomatis
- `php artisan route:list`: 45 rute terdaftar (profil, portofolio, proyek, milestone, auth, settings, dashboard).
- `php artisan test`: Lolos (78 tests passed, 278 assertions).
- `npm run build`: Berhasil tanpa error.
- `npm run lint`: Lolos.
- `npm run format:check`: Lolos.
- `./vendor/bin/pint`: Lolos.
- Verifikasi auto-discovery Policy via tinker:
  - `Proyek` → `App\Modules\Proyek\Policies\ProyekPolicy`
  - `Milestone` → `App\Modules\Proyek\Policies\MilestonePolicy`
  - `FreelancerProfile` → `App\Policies\FreelancerProfilePolicy`
  - `Portofolio` → `App\Policies\PortofolioPolicy`

---

## 5. Catatan Sisa / Ketergantungan ke Modul Lain
- `routes/modul2.php` dipakai Rafsan + Noval, `routes/modul6.php` dipakai Satriya + Galih.
  Bila pengerjaan berbarengan, koordinasikan pembagian blok rute.
- Setelah PR ini merge, seluruh anggota wajib `git merge origin/develop` ke branch
  tetapnya sebelum melanjutkan PBI berikutnya.
