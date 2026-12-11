# KE-20 - Bukti Kerja dan Permintaan Perbaikan

- **Tanggal**: 2026-12-11
- **PIC**: Galih Hirpana
- **Kode PBI / UC**: PBI-M5-02 / UC-22 dan bagian peninjauan UC-23
- **Branch**: `feat/galih`

## 1. Prompt, Konteks, dan Interaksi

| Waktu | Pihak | Prompt / Permintaan | Konteks yang Diberikan | Respons / Keputusan | Tindakan / Bukti |
|---|---|---|---|---|---|
| 2026-12-11 | Galih / Devin | Rencanakan lalu kerjakan KE-20 dengan teliti. | Implementasi pelepasan dana KE-27 belum ditemukan di `develop`. | Kerjakan pengiriman, peninjauan, dan revisi lebih dulu. Jangan aktifkan konfirmasi penyelesaian tanpa provider escrow. | Migrasi dan fitur tahap pertama dibuat; tes integrasi tahap kedua belum dijalankan. |
| 2026-12-11 | Galih | Pilih mode During. | Repo meminta pemilihan mode antislop. | Ikuti desain workspace yang sudah ada. | Dialog menggunakan komponen proyek dan palet desain yang ada. |

Interaksi dengan reviewer atau PIC Modul 6: tidak terdokumentasi pada sesi ini karena belum ada review bersama.

## 2. Konteks dan Kriteria Penerimaan

- Freelancer pemilik mengirim berkas PDF/JPG/PNG maksimal 5 MB, tautan HTTP(S), atau keduanya. Hanya kedua peserta proyek melihat atau mengunduh bukti.
- Klien pemilik dapat meminta perbaikan pada bukti terbaru dengan umpan balik wajib. Kiriman berikutnya tidak menimpa bukti atau umpan balik sebelumnya.
- Mutasi ditolak jika proyek bukan `Berjalan`. Milestone yang punya bukti tidak bisa dihapus. Tidak ada rute edit atau hapus bukti.
- Acuan: Proposal V02 NFR-07, UC-22/UC-23, `docs/modul-5.md`, serta K06 dan K07 pada `docs/00-integrasi.md`.

## 3. Ringkasan

Tambah bukti privat dan riwayat revisi pada workspace milestone. Server memisahkan izin peserta untuk baca, Freelancer untuk kirim, dan Klien untuk minta perbaikan. Perubahan penting dicatat melalui `LogAktivitasService`. Transaksi mutasi mengambil lock proyek lebih dulu; FK restriktif juga melindungi bukti ketika penghapusan melewati service.

## 4. Berkas dan Tabel yang Berubah

- **Database:** migrasi `2026_12_11_000001_create_submission_table.php`; FK `submission.milestone_id` dengan `RESTRICT`.
- **Backend:** `app/Modules/Proyek/`: model dan relasi, policy, Form Request, controller, service submission, penyesuaian lock pada `MilestoneService`, serta payload pada `ProyekController`; rute di `routes/modul5.php`.
- **Frontend:** `resources/js/components/proyek/bukti-kerja.tsx` dan `resources/js/pages/proyek/show.tsx`; tidak mengubah navigasi atau desain global.
- **Dokumentasi dan tes:** `docs/modul-5.md` dan `tests/Feature/PbiM502BuktiKerjaTest.php`.

## 5. Cara Uji Manual

### Alur Normal

1. Sebagai Freelancer peserta proyek `Berjalan`, buka **Bukti kerja** pada milestone. Kirim PDF dan tautan dengan catatan opsional.
2. Sebagai Klien pemilik, buka riwayat, unduh berkas, buka tautan, kemudian ajukan perbaikan dengan umpan balik.
3. Masuk kembali sebagai Freelancer dan kirim bukti baru. Pastikan kiriman terbaru muncul dan kiriman lama masih menyimpan umpan baliknya.

### Alur Gagal

1. Kirim formulir bukti tanpa berkas maupun tautan; periksa pesan validasi.
2. Coba akses bukti sebagai pihak luar, pakai ID induk yang tidak cocok, atau kirim revisi setelah proyek tidak aktif. Pastikan akses/mutasi ditolak.
3. Coba hapus milestone yang punya bukti dan pastikan kiriman serta berkas tetap utuh.

## 6. Hasil Uji dan Bukti Validasi

- PostgreSQL 18, database pengujian kosong terpisah: `php artisan migrate:fresh --seed` melaporkan migrasi `create_submission_table` dan `PbiM501Seeder` `DONE`. Database aplikasi tidak dipakai.
- PHP 8.4.19: `php artisan test --compact --no-ansi` menghasilkan **268 passed (1667 assertions)** di SQLite.
- Di PostgreSQL, PHPUnit terfokus untuk M5-01/M5-02/M5-03 dan model milestone: **OK (33 tests, 312 assertions)**; constraint `submission_milestone_id_foreign` terverifikasi.
- `npm run build`: Vite membangun **2046 modul**. `npm run lint -- --fix=false`: keluar 0 tanpa temuan. Prettier untuk dua file TSX: `All matched files use Prettier code style!`. Pint: `{"tool":"pint","result":"passed"}`. Frontend dijalankan dengan Node lokal 24.14.0, bukan Node 22 standar tim.
- `tsc --noEmit`: masih gagal pada halaman lain (antara lain konfigurasi Admin, autentikasi, dashboard, lowongan, profil dan verifikasi); tidak melaporkan error pada kedua file TSX yang diubah.
- Chromium pada database pengujian: 360 px (tidak ada overflow pada dialog, Enter untuk membuka, Escape menutup dan mengembalikan fokus); 1280 px (unduh, tautan tab baru, dan permintaan perbaikan); pengiriman ulang menampilkan kedua kiriman tanpa `pageerror`. Warna teks/aksi baru yang diperiksa mencapai minimal 5,70:1. Dialog menggunakan pola workspace yang ada; tidak ada aset baru.
- Setelah sinkronisasi `develop` ke `fc15e33` (PR #39 dan #41): SQLite **302 passed (1923 assertions)**; PostgreSQL 18 sementara melaporkan migrasi `submission`, tiga migrasi M4, dan seeding `DONE`, dengan hasil regresi Modul 5 **33 tests, 312 assertions**. Vite `built in 5.87s`, ESLint keluar 0, dan Pint melaporkan `passed`.

## 7. Ketergantungan ke Modul Lain

- Tahap konfirmasi dan pembayaran menunggu provider KE-27 dari Satriya dan kesepakatan transaksi K07. KE-23 mengaktifkan workspace melalui setoran; uji tahap ini memakai fixture `Berjalan`. KE-19 sudah masuk `develop` melalui PR #39, tetapi pembentukan proyek dari konfirmasi Freelance tetap ditolak sampai provider tagihan KE-23 tersedia.
- Admin tidak menerima bukti lewat workspace. Akses untuk sengketa KE-28 tidak diberikan oleh fitur ini.

## 8. Batasan dan Tindak Lanjut

- Tidak ada aksi konfirmasi akhir, transisi `Selesai`, atau pencairan sementara pada tahap pertama. Jangan menutup KE-20 sebelum integrasi, uji rollback dan uji pelepasan tunggal di PostgreSQL, serta review PIC.
- Pengujian browser dilakukan oleh pembuat perubahan pada akun fixture. Belum ada UAT anggota tim kedua atau tes konkurensi escrow.
