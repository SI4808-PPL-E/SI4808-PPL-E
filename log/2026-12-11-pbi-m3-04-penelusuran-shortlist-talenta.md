# Log Perubahan PBI

- **Tanggal**: 2026-12-11 (pembaruan catatan UI dual-mode: 2026-12-14)
- **Penulis (PIC)**: Ardhyarino Dawai Farabi
- **Kode PBI / UC**: PBI-M3-04 (Penelusuran dan Penyimpanan Talenta / Shortlist oleh Klien)
- **Branch**: feat/dawai
- **Prefix Tiket Jira**: KE-30
---

## 1. Prompt, Konteks, dan Interaksi

## 1. Prompt, Konteks, dan Interaksi

| Waktu | Pihak | Prompt / Permintaan | Konteks yang Diberikan | Respons / Keputusan | Tindakan / Bukti |
|---|---|---|---|---|---|
| 2026-12-12 00:47 | Pengguna | Meminta implementasi lengkap **PBI-M3-04: Penelusuran dan Penyimpanan Talenta (Shortlist) oleh Klien** di `app/Modules/Lowongan/` dan `routes/modul3.php` (migrasi `talenta_tersimpan`, model, policy, controller, service bebas N+1, UI Closewise + `DynamicIslandNav`, automated tests, dan log PBI). | `docs/modul-3.md`, `docs/00-aturan-pengembangan.md`, `docs/00-integrasi.md`, `DESIGN.md`, hasil sinkronisasi `origin/develop` yang sudah memiliki `keahlian`/`freelancer_keahlian` (M2-05), `ulasan` (M6-02), dan `undangan_lowongan` (M4-02). | Menginspeksi kontrak lintas modul (`FreelancerProfile`, `Keahlian`, `Ulasan`, `UndanganLowonganController`, `StatusAkun`), lalu mengimplementasikan migrasi `talenta_tersimpan`, `TalentaTersimpan`, `TalentaTersimpanPolicy`, `TalentaService`, `TalentaController`, Form Requests, halaman React `/talenta` dan `/talenta/tersimpan`, menu radial Klien, serta 7 skenario automated tests. | Seluruh quality gate (`pint`, `prettier`, `eslint`, `npm run build`, dan `php artisan test --filter=PbiM3`) lulus 100%. |
| 2026-12-14 | Pengguna | Menerapkan revisi UI dual-mode (**Arctic Blue** & **Graphite**) pada lingkup Modul 3 (`lowongan/*`, `talenta/*`, dan `JobMateProyekShell`) tanpa mengubah backend PHP maupun logika bisnis. | Referensi palet Arctic Blue (light) & Graphite (dark), isolasi tema Modul 3 (`themeVariant="arctic"` / `jobmate-m3-theme`), serta commit `c86df0c`. | Menyelaraskan dokumentasi log PBI agar mencatat pembaruan dual-mode di bagian 8 dan 9 tanpa menghapus riwayat implementasi awal. | Siap di-commit pada branch `feat/dawai` setelah verifikasi `git status` dan `npm run build`. |

---


## 2. Konteks dan Kriteria Penerimaan

- **Masalah / tujuan bisnis**:
  Klien UMKM perlu menelusuri, memfilter, dan menyimpan daftar talenta Freelancer terverifikasi (*Shortlist*) beserta catatan evaluasi pribadi agar dapat membandingkan kandidat potensial sebelum mengundang mereka ke lowongan (`PBI-M4-02`).
- **Dokumen acuan**:
  - `docs/00-aturan-pengembangan.md` (Modular Monolith di `app/Modules/Lowongan/`, branch `feat/dawai`, tiket `TBD`)
  - `docs/modul-3.md` (Spesifikasi PBI-M3-04: `/talenta`, `/talenta/tersimpan`, aturan 2a idempoten, 4a akun nonaktif, bebas N+1)
  - `DESIGN.md` (Palet Closewise & `JobMateProyekShell`)
- **Kriteria penerimaan**:
  1. Penelusuran `/talenta` hanya dapat diakses oleh role **Klien** dan hanya menampilkan Freelancer dengan `users.status = 'Aktif'` serta `freelancer_profiles.status_verifikasi` terverifikasi (`Approved`, `Verified`, `Terverifikasi`).
  2. Tersedia pencarian kata kunci (nama/bio), filter tingkat pengalaman, filter skill tags (dengan fallback aman via `Schema::hasTable`), pengurutan (`terbaru`, `rating_tertinggi`, `pengalaman_terbanyak`), dan paginasi.
  3. Rata-rata rating dan jumlah ulasan dihitung lewat batch query / `leftJoinSub` tanpa N+1 query.
  4. Simpan talenta ke shortlist (`talenta_tersimpan`) bersifat idempoten dengan constraint `UNIQUE(klien_profile_id, freelancer_profile_id)`.
  5. Halaman `/talenta/tersimpan` mendukung tambah/ubah catatan pribadi (maks. 1000 karakter) dan hapus shortlist dengan dialog konfirmasi, serta tetap menampilkan penanda **Akun Tidak Aktif** bila akun Freelancer dinonaktifkan Admin.
  6. `TalentaTersimpanPolicy` menjamin catatan dan mutasi shortlist bersifat privat milik Klien pemilik (`403 Forbidden` untuk Klien lain atau Freelancer).
  7. Tautan ke profil publik (`/profil/freelancer/{user}`) dan undangan lowongan (`PBI-M4-02` `/undangan-lowongan/buat/{freelancer}`) terhubung tanpa menduplikasi logika Modul 4.
  8. Aktivitas simpan, ubah catatan, dan hapus shortlist tercatat ke `log_aktivitas` melalui `LogAktivitasService::catat()`.

---

## 3. Ringkasan

Implementasi **PBI-M3-04** mencakup:
1. **Database & Model**:
  - Migrasi `2026_12_12_000001_create_talenta_tersimpan_table.php` dengan index pada kedua FK dan `UNIQUE(klien_profile_id, freelancer_profile_id)`.
  - Model `TalentaTersimpan.php` dan relasi `talentaTersimpan()` pada `KlienProfile` serta `FreelancerProfile`.
2. **Backend (`app/Modules/Lowongan/`)**:
  - `TalentaTersimpanPolicy.php`: proteksi RBAC & kepemilikan privat Klien.
  - `ToggleTalentaTersimpanRequest.php` & `UpdateCatatanTalentaRequest.php`: validasi `catatan` maks. 1000 karakter.
  - `TalentaService.php`: query penelusuran dengan `leftJoinSub` agregat rating `ulasan`, eager loading `keahlian` & `tingkatPengalaman`, batch lookup shortlist, fallback aman `Schema::hasTable`, toggle/simpan idempoten, serta audit log.
  - `TalentaController.php` & rute di `routes/modul3.php` di bawah middleware `['auth', 'role:Klien']`.
3. **Frontend (`resources/js/`)**:
  - Pembaruan `DynamicIslandNav` untuk menambahkan menu **Cari Talenta** (`/talenta`) dan **Shortlist** (`/talenta/tersimpan`) pada grup menu Klien.
  - Halaman `resources/js/pages/talenta/index.tsx` (`/talenta`) dan `resources/js/pages/talenta/tersimpan.tsx` (`/talenta/tersimpan`) menggunakan `JobMateProyekShell` dan palet Closewise (`DESIGN.md`), bebas fitur notifikasi.
---

## 4. Berkas & Tabel yang Berubah

### Tabel Database (Migrations / Seeders)
- `database/migrations/2026_12_12_000001_create_talenta_tersimpan_table.php` (Tabel `talenta_tersimpan` dengan index pada `klien_profile_id` & `freelancer_profile_id`, serta `UNIQUE(klien_profile_id, freelancer_profile_id)`)

### Backend (`app/Modules/Lowongan/` & `app/Modules/Profil/`)
- `app/Modules/Lowongan/Models/TalentaTersimpan.php`
- `app/Modules/Lowongan/Policies/TalentaTersimpanPolicy.php`
- `app/Modules/Lowongan/Requests/ToggleTalentaTersimpanRequest.php`
- `app/Modules/Lowongan/Requests/UpdateCatatanTalentaRequest.php`
- `app/Modules/Lowongan/Services/TalentaService.php`
- `app/Modules/Lowongan/Controllers/TalentaController.php`
- `app/Modules/Profil/Models/KlienProfile.php` (relasi `talentaTersimpan()`)
- `app/Modules/Profil/Models/FreelancerProfile.php` (relasi `talentaTersimpan()`)
- `routes/modul3.php` (route `/talenta`, `/talenta/tersimpan`, toggle, store, patch, delete)

### Frontend (`resources/js/`)
- `resources/js/components/dynamic-island-nav.tsx` (menu radial Klien: Cari Talenta & Shortlist)
- `resources/js/pages/talenta/index.tsx` (halaman penelusuran talenta terverifikasi)
- `resources/js/pages/talenta/tersimpan.tsx` (halaman daftar shortlist, catatan pribadi, penanda akun tidak aktif, modal hapus)

### Testing
- `tests/Feature/PbiM304TalentaShortlistTest.php` (7 skenario uji lengkap PBI-M3-04)

---

## 5. Cara Uji Manual

### Alur Normal (Happy Path)
1. Login sebagai Klien (`klien@jobmate.test`), buka menu radial **JM** $\rightarrow$ **Pelamar** $\rightarrow$ **Cari Talenta** (`/talenta`).
2. Gunakan pencarian kata kunci, filter **Tingkat Pengalaman**, filter **Keahlian**, dan dropdown **Urutkan** (*Rating Tertinggi* / *Pengalaman Terbanyak*).
3. Klik ikon bookmark pada kartu talenta untuk menyimpan ke shortlist, lalu buka **Talenta Tersimpan** (`/talenta/tersimpan`).
4. Klik **Tambah Catatan** / **Ubah Catatan**, isi catatan (maks. 1000 karakter), lalu simpan.
5. Klik **Profil Publik** untuk membuka `/profil/freelancer/{user}` atau **Undang ke Lowongan** untuk menuju `/undangan-lowongan/buat/{freelancer}` (`PBI-M4-02`).
6. Klik **Hapus dari Shortlist** dan konfirmasi di modal dialog.

### Alur Gagal (Sad/Edge Path)
1. Akses `/talenta` atau `/talenta/tersimpan` sebagai Freelancer $\rightarrow$ sistem merespons `403 Forbidden`.
2. Simpan talenta yang sama dua kali lewat `POST /talenta/tersimpan` $\rightarrow$ sistem menanganinya secara idempoten tanpa error duplikat.
3. Masukkan catatan > 1000 karakter $\rightarrow$ validasi menolak dengan pesan error pada kolom `catatan`.
4. Jika Admin menonaktifkan akun Freelancer yang ada di shortlist, item tetap tampil di `/talenta/tersimpan` dengan badge **Akun Tidak Aktif** dan tombol **Undang ke Lowongan** dinonaktifkan.

---

## 6. Hasil Uji dan Bukti Validasi

- `php vendor/bin/pint`: `{"tool":"pint","result":"passed"}`
- `npx prettier --write` & `npx eslint` pada berkas berubah: `0 errors, 0 warnings`
- `npm run build`: `✓ built in 7.31s` (`public/build/manifest.json` terbarui)
- `php artisan test --filter=PbiM3`: **52 passed (312 assertions)** dalam `26.47s` (termasuk 7 test pada `PbiM304TalentaShortlistTest`).

---

## 7. Catatan Sisa / Ketergantungan ke Modul Lain

- **Modul 2 (`PBI-M2-05`)**: Filter skill membaca tabel `keahlian` dan `freelancer_keahlian` dengan fallback aman bila tabel belum tersedia.
- **Modul 4 (`PBI-M4-02`)**: Tombol **Undang** / **Undang ke Lowongan** menautkan ke route `lamaran.undangan.buat` (`/undangan-lowongan/buat/{freelancer}`).
- **Modul 6 (`PBI-M6-02`)**: Agregat rating & jumlah ulasan dibaca secara batch dari tabel `ulasan` dengan fallback aman.

---

## 8. Batasan dan Tindak Lanjut

## 9. Revisi UI Dual-Mode (Arctic Blue & Graphite)
- **Lingkup**: Halaman Modul 3 (`resources/js/pages/lowongan/*` dan `resources/js/pages/talenta/*`) serta shell `JobMateProyekShell` (`themeVariant="arctic"`).
- **Token Light Mode (Arctic Blue)**: Canvas `bg-[#EBF4FA]` / `bg-[#F2F7FB]`, Card `bg-white border border-[#D6E6F2] rounded-2xl`, Text utama `text-[#0F172A]`, sekunder `text-[#475569]`, CTA `bg-[#0284C7] hover:bg-[#0369A1] text-white`.
- **Token Dark Mode (Graphite)**: Canvas `dark:bg-[#060B19]`, Card `dark:bg-[#0C1427]/85 dark:border-slate-800/80`, Text utama `dark:text-slate-100`, sekunder `dark:text-slate-400`, CTA `dark:bg-[#0EA5E9] dark:hover:bg-[#38BDF8] dark:text-slate-950`.
- **Integrasi**: State tema Modul 3 disimpan pada `localStorage` key `jobmate-m3-theme` dan sinkron dengan class `dark` pada `document.documentElement` tanpa mengubah modul di luar Modul 3.
- **Validasi**: `npm run build` sukses tanpa mengubah backend PHP, route, maupun logika fitur.