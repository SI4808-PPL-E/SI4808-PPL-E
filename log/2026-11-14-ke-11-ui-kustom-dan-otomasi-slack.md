# Log Perubahan PBI

- **Tanggal**: 2026-11-14
- **Penulis (PIC)**: Galih Hirpana (PM)
- **Kode PBI / UC**: KE-11 / Desain Kustom JobMate & Otomasi Pelaporan
- **Branch**: feat/galih

---

## 1. Prompt, Konteks, dan Interaksi

| Waktu | Pihak | Prompt / Permintaan | Konteks yang Diberikan | Respons / Keputusan | Tindakan / Bukti |
|---|---|---|---|---|---|
| 2026-11-14 18:30 | Pengguna | Periksa kelayakan Modul 1 backend di Sprint 1 | Modul 1 Profil Freelancer, Pengalaman, Pendidikan, Portofolio | Memeriksa 28 test Modul 1 dan seluruh test suite backend | 151 feature tests lolos 100% |
| 2026-11-14 19:15 | Pengguna | Terapkan UI kustom JobMate sesuai Stitch mockups (Login & Dashboard) tanpa starter kit generic | Desain palet teal `#003739`, `#7bf7e8`, `#f7fafa`, antislop | Merancang Login 2-kolom dan Dashboard multi-peran (Freelancer, Klien, Admin) | `login.tsx` & `dashboard.tsx` lolos lint |
| 2026-11-14 19:40 | Pengguna | Terapkan 3 tampilan Modul 1 (Profil Talenta, Pendidikan/Pengalaman UC-06, Portofolio UC-07) | 3 berkas HTML & 3 gambar mockup desain | Merestrukturisasi `edit.tsx` dan `show.tsx` dengan Material Symbols & warna JobMate | Build Vite sukses (6.73s), 28 test lolos |
| 2026-11-14 20:00 | Pengguna | Siapkan bot daily report otomatis ke Slack | Arahan dosen terkait kuliah daring asinkron & disiplin standup Slack | Menyiapkan Workflow Slack dan Artisan Command `php artisan report:slack` | Uji kirim ke channel Slack berhasil |

## 2. Konteks dan Kriteria Penerimaan
- **Masalah / tujuan bisnis**: Menghilangkan tampilan standar Laravel starter kit dengan antarmuka kustom ramah mahasiswa/UMKM berpalet JobMate teal, memenuhi standar UC-06 dan UC-07, serta memfasilitasi pelaporan otomatis daily standup ke Slack tim.
- **Dokumen acuan**: Proposal JobMate V01, `docs/00-spesifikasi.md`, `docs/modul-1.md`, mockups Stitch.
- **Kriteria penerimaan**:
  1. Login page 2-kolom informatif dengan pilar nilai JobMate.
  2. Dashboard adaptif multi-peran (Freelancer, Klien, Admin).
  3. Halaman Sunting Profil lengkap dengan indikator kelengkapan 70%, avatar actions, keahlian tags, dan preferensi kerja.
  4. Halaman Riwayat Pendidikan & Pengalaman (UC-06) dengan gauge durasi kumulatif, sub-tab, dan modal CRUD.
  5. Halaman Portofolio (UC-07) dengan slot counter 12 slot, filter kategori, dan modal upload.
  6. Perintah `php artisan report:slack` untuk pelaporan commit harian ke Slack.

## 3. Ringkasan
Implementasi komprehensif UI kustom JobMate berbasis React 19 + Inertia.js dan Tailwind CSS dengan penerapan prinsip antislop, serta penambahan otomasi pelaporan harian Git ke Slack via Incoming Webhook.

## 4. Berkas & Tabel yang Berubah
### Tabel Database (Migrations / Seeders)
- Tidak ada perubahan skema database.

### Backend (Models, Services, Controllers, Form Requests, Policies)
- `app/Console/Commands/SendSlackDailyReport.php` (Command `report:slack`)
- `.env.example` (Menambahkan `SLACK_WEBHOOK_URL`)

### Frontend (Pages, Components, Types)
- `resources/js/pages/auth/login.tsx`
- `resources/js/pages/dashboard.tsx`
- `resources/js/pages/profil/freelancer/edit.tsx`
- `resources/js/pages/profil/freelancer/show.tsx`
- `resources/views/app.blade.php`

## 5. Cara Uji Manual
### Alur Normal (Happy Path)
1. Akses `/login` -> Tampilan 2-kolom JobMate tampil estetik.
2. Login sebagai Freelancer -> Masuk ke dashboard talenta lengkap dengan metrik kuota dan ringkasan lamaran.
3. Akses `/profil/freelancer/edit` -> Sub-navigasi memungkinkan beralih antara Sunting Profil, Pendidikan & Pengalaman (UC-06), dan Portofolio (UC-07).
4. Tambah/Ubah/Hapus data pada masing-masing modal -> Data tersimpan dan tersinkronisasi.
5. Jalankan `php artisan report:slack` di terminal -> Pesan laporan masuk ke channel Slack `#all-pplbbjobmatch`.

### Alur Gagal (Sad/Edge Path)
1. Jalankan `php artisan report:slack` tanpa webhook -> Muncul pesan error ramah dan instruksi `.env`.
2. Validasi input nama/institusi kosong -> Error validasi merah muncul di form modal.

## 6. Hasil Uji dan Bukti Validasi
- `php artisan test tests/Feature/Profil`: 28 passed (79 assertions)
- `php artisan test`: 151 passed (713 assertions)
- `npm run lint`: Clean (0 errors, 0 warnings)
- `npm run build`: Vite build berhasil (6.73s)
- `./vendor/bin/pint --test`: Passed

## 7. Catatan Sisa / Ketergantungan ke Modul Lain
- Menyiapkan integrasi dokumen verifikasi (Modul 2) pada antrian kurasi admin.

## 8. Batasan dan Tindak Lanjut
- **Batasan yang diketahui**: Perlu memastikan seluruh anggota tim menyalin `SLACK_WEBHOOK_URL` ke `.env` lokal masing-masing.
- **Tindak lanjut / PIC / target**: Galih Hirpana / Koordinasi tim untuk pull branch `develop` pasca merge PR.
