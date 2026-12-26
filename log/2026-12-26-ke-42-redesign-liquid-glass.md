# Log Perubahan: Redesign UI Liquid Glass

- **Tanggal**: 2026-12-26
- **Penulis (PIC)**: Galih Hirpana, dibantu AI (Claude Code)
- **Kode PBI / UC**: Tiket teknis KE-42 (lintas modul, di luar PBI)
- **Branch**: feat/galih

---

## 1. Prompt, Konteks, dan Interaksi

Jam tiap interaksi tidak dicatat. Isi pesan diringkas dari percakapan.

| Waktu | Pihak | Prompt / Permintaan | Konteks yang Diberikan | Respons / Keputusan | Tindakan / Bukti |
|---|---|---|---|---|---|
| Tidak terdokumentasi | Pengguna | Kerjakan redesign UI/UX Liquid Glass memakai skill desain lokal | Artikel glassmorphism dan contoh visual | Kaca di navigasi, permukaan solid untuk data | `DESIGN.md`, `resources/css/liquid-glass.css` |
| Tidak terdokumentasi | Pengguna | Efek liquid harus berupa gerakan, bukan bentuk | Contoh tombol dan sidebar | Efek muncul saat interaksi, lalu mereda | `glass-nav.tsx`, `auth-glass.tsx` |
| Tidak terdokumentasi | Pengguna | Lanjutkan ke Rekrutmen, Talenta, dan sisa rute Klien; perbaiki jarak yang terlalu mepet | Rute Klien | Jarak dan token `ws-*` disatukan | `recruitment.css`, `talent.css`, `workspace.css` |
| Tidak terdokumentasi | Pengguna | Kerjakan Freelancer, lalu Admin | Semua rute dan popup kedua peran | Admin memakai kerangka yang sama dengan efek kaca lebih tenang | `app-layout.tsx`, `pages/admin/**` |
| 2026-12-26 | Pengguna | Commit, push, dan PR ke `develop` | Belum ada tiket untuk redesign | Tiket baru KE-42; landing page bagian bawah dan halaman error menyusul | KE-42 |

## 2. Konteks dan Kriteria Penerimaan
- **Masalah / tujuan bisnis**: tampilan antarperan dan antarmodul berbeda-beda, sehingga perlu satu tema.
- **Dokumen acuan**: `DESIGN.md`.
- **Kriteria penerimaan**: halaman dan popup Klien, Freelancer, dan Admin memakai satu tema terang dan gelap, tidak meluber pada lebar 320 px, dan kontras teks minimal 4,5:1.

## 3. Ringkasan
- Sidebar kaca, mode gelap, dan gaya popup dipakai bersama oleh tiga peran.
- Menu Admin dikelompokkan menjadi Tinjauan, Keuangan, Platform, dan Pengaturan.
- Konfirmasi bawaan browser diganti popup JobMate.
- Halaman masuk, daftar, dan pemulihan kata sandi memakai satu gaya dan berbahasa Indonesia.
- Grafik tren Analitik mengisi hari tanpa data dengan nol.
- Halaman Pelamar tidak lagi gagal dimuat pada hasil build produksi.
- Tanggal relatif dari server tampil dalam bahasa Indonesia.

## 4. Berkas & Tabel yang Berubah
### Tabel Database (Migrations / Seeders)
- Tidak ada.

### Backend (Models, Services, Controllers, Form Requests, Policies)
- `DashboardService`, `LowonganService`, `TalentaService`, `KlienProfileService`: lokal tanggal `id`.

### Frontend (Pages, Components, Types)
- `resources/css/**`, `resources/js/layouts/**`, `resources/js/components/**`, `resources/js/pages/**`.
- Baru: `glass-nav.tsx`, `theme-lens.tsx`, `auth-glass.tsx`, `konfirmasi-dialog.tsx`, `workspace-theme.ts`, `types/dusk.d.ts`.
- Berkas hotspot tidak diubah.

## 5. Cara Uji Manual
### Alur Normal (Happy Path)
1. Masuk sebagai Klien, Freelancer, lalu Admin. Buka semua menu dan pastikan menu aktif sesuai halaman.
2. Aktifkan mode gelap, muat ulang, dan pastikan pilihan tetap tersimpan.
3. Sebagai Admin, proses laporan kendala dan simpan keputusan.

### Alur Gagal (Sad/Edge Path)
1. Tolak verifikasi tanpa alasan. Formulir tidak terkirim.
2. Buka popup hapus, lalu tekan Escape atau Batal. Data tetap ada.
3. Buka halaman pada lebar 320 px. Halaman tidak bergeser ke samping; tabel lebar digeser di dalam kartunya.

## 6. Hasil Uji dan Bukti Validasi
- `php artisan test` (SQLite, empat kelompok): 649 passed, 7 skipped, 0 failed.
- `php artisan migrate:fresh --seed` di PostgreSQL, database sementara: berhasil (exit 0).
- `npm run build`, `npx tsc --noEmit`, ESLint, Prettier, dan `pint --test`: lolos.
- Pemeriksaan browser pada 1440 px terang dan 320 px gelap untuk rute dan popup tiga peran: tidak ada overflow atau kontras di bawah 4,5:1 setelah perbaikan.
- Belum dijalankan: Laravel Dusk. Halaman verifikasi email dan warna baru cincin Kuota Harian belum dilihat di browser.

## 7. Catatan Sisa / Ketergantungan ke Modul Lain
- Halaman baru memakai `JobMateProyekShell` atau `AppLayout` (Admin) dan token `ws-*`.
- Perubahan menyentuh halaman semua modul, jadi PIC tiap modul perlu melihat halamannya.

## 8. Batasan dan Tindak Lanjut
- **Batasan yang diketahui**: landing page dari bagian kategori ke bawah dan halaman error belum mengikuti tema. Layout dan `dynamic-island-nav.tsx` lama tidak dipakai lagi, tetapi belum dihapus.
- **Tindak lanjut / PIC / target**: PR lanjutan untuk landing page dan halaman error, Galih, target belum ditetapkan.
