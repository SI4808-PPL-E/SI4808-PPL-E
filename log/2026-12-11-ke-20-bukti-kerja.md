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

### Tindak lanjut audit pada `4635056`

- `feat/galih` di-fast-forward dari `9338919` ke `develop` `4635056b78b6359fa1652824139fc92e1d6569f6`; perubahan lokal di luar KE-20 tidak disentuh.
- Submission menyiapkan path unik sebelum menulis. Setelah rollback, `PrivateFileCleanupService` mencatat dan mencoba menghapus path baru. Jika hapus gagal, entri tetap ada; kesalahan cleanup dicatat terpisah tanpa mengganti error asal.
- Fixture proyek `Berjalan` dan bukti lama; disk `local` fake. Regresi HTTP menulis audit lalu melempar error lewat service yang diinjeksi dan mengembalikan `false` dari hapus fisik. Hasil: HTTP 500, satu submission lama, tanpa audit baru, dua berkas, dan satu entri retry dengan `attempts=1`. Error asal dan cleanup tercatat. Kedua peserta tetap bisa mengunduh bukti lama. Setelah storage dipulihkan, `storage:retry-private-file-cleanup` melaporkan `Cleanup mencoba 1 berkas tertunda.`; hanya berkas lama yang tersisa, tanpa entri retry.
- Regresi lain menginjeksi kegagalan metadata dan storage yang berhasil menulis lalu mengembalikan `false`. Keduanya mempertahankan versi lama; untuk kegagalan storage, halaman mendapat error `berkas` tanpa pesan sukses, dan unggah ulang berhasil.
- `php artisan migrate:fresh --seed --force --no-ansi` selesai di PostgreSQL disposable `jobmate_ke20_seed`. `php vendor/bin/phpunit --no-progress --no-coverage --colors=never tests/Feature/{ProyekService,ProyekMilestoneModel,PbiM501MilestoneTask,PbiM502BuktiKerja,PbiM503DiskusiProyek}Test.php tests/Feature/Lamaran/PbiM404KonfirmasiLamaranTest.php tests/Feature/Modul6/UlasanTest.php tests/Feature/Modul2/PrivateFileCleanupTest.php`: **72 tes, 531 asersi, 0 skip** di `jobmate_ke20_fix`. Tes M4 yang sudah ada memakai fixture dan mock gateway untuk kasus orkestrasi; ulasan memakai fixture `Selesai`. Tidak ada provider pembayaran resmi yang dijalankan.
- `php artisan test --compact --no-ansi` (SQLite): **339 lulus, 2.298 asersi**. Node `22.24.0`: `npm run build` membangun 2.053 modul, `npm run lint -- --fix=false` keluar 0. Pint dan `git diff --check` lulus.

### Bukti pengiriman awal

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

### Verifikasi lanjutan KE-19 / KE-23 / KE-27

- `feat/galih` dan `feat/dimas` berbasis `4635056b78b6359fa1652824139fc92e1d6569f6`; patch lokal kedua PIC tidak dimuat di worktree uji. Ref Satriya `826a2d4d47e7e4d81591f21932c64477b0208545` diuji detached. `git merge-tree --write-tree origin/develop origin/feat/satriya` menemukan konflik `routes/console.php`; tidak ada merge atau SHA integrasi produksi.
- **KE-23:** `php artisan migrate:fresh --seed --force --no-ansi` berhasil pada PostgreSQL disposable, termasuk migrasi `invoice`. Setelah `npm ci` dan `npm run build`, `php vendor/bin/phpunit --no-progress --no-coverage --colors=never tests/Feature/Modul6/TagihanEscrowTest.php` menghasilkan **26 tes, 229 asersi, 0 skip**. Setoran gagal pada fixture proyek yang sudah `Berjalan`: sebelum dan sesudah, invoice tetap `Belum Dibayar`, waktu bayar kosong, dan tidak ada audit setoran.
- **KE-19:** `php vendor/bin/phpunit --no-progress --no-coverage --colors=never 'C:/Users/galih/AppData/Local/Temp/KE23M4ContractTest.php'` menghasilkan **2 tes, 46 asersi, 0 skip**. Gateway asli mengembalikan `503`. Binding khusus tes meneruskan ke `TagihanEscrowService::terbitkanUntukProyek(int, int): int` yang asli, tanpa mock invoice. Fixture lamaran `Accepted` menghasilkan satu proyek dan satu invoice, nominal `1000.00`, total `1050.00`, meski request membawa harga `9.99`. Retry konfirmasi ditolak; dua POST setoran menghasilkan satu audit dan status `Dana Ditahan` / `Berjalan`. Trigger PostgreSQL menggagalkan audit setelah invoice ditulis: sebelum dan sesudah, proyek dan invoice nol, lamaran `Accepted` tanpa cap konfirmasi, dan audit terkait nol.
- **KE-27/KE-28:** ref Satriya tersebut belum menyediakan operasi `Dana Ditahan -> Dilepas`, migrasi dompet/mutasi, atau provider refund. KE-23 mengunci proyek lalu invoice; perlu review bersama sebelum memperpanjang urutan ini ke dompet dan mutasi. Jangan pakai pembatalan invoice belum dibayar sebagai bukti refund.
- **KE-20:** aturan PM untuk proyek tanpa task, bukti wajib per task, dan kapan revisi dianggap selesai belum ditemukan di dokumen. Konfirmasi akhir tidak diaktifkan; rollback KE-23 tidak membuktikan rollback pelepasan. Uji persetujuan ganda, kedua urutan persetujuan/revisi, serta pelepasan/refund menunggu jalur resmi.

## 8. Batasan dan Tindak Lanjut

- Pada tindak lanjut ini, `origin/feat/satriya` `137dda55298058f906a3ef05ac076aee931d5ae9` menyediakan penerbitan/setoran KE-23, bukan service pelepasan KE-27 maupun migrasi saldo dan mutasi. Tidak ada route atau mock produksi yang menyetujui proyek. Workspace menandai versi terbaru dan tidak menyimpulkan pelepasan dari `Done` atau `Selesai`.
- Menunggu PM untuk proyek tanpa task, kewajiban bukti per task, dan apakah kiriman baru menyelesaikan revisi atau perlu tinjauan Klien. Setelah provider tersedia, uji persetujuan ganda dan kedua urutan persetujuan/revisi di PostgreSQL, termasuk rollback status proyek, invoice, saldo, mutasi, dan audit saat KE-27 gagal. Konflik jumlah kolom task dan FK proyek-lamaran terpisah di KE-11/K04.
- Retry cleanup memerlukan database yang menerima entri antrean serta scheduler/command yang berjalan. Penghentian paksa proses sebelum kompensasi belum diuji.
- Tidak ada aksi konfirmasi akhir, transisi `Selesai`, atau pencairan sementara pada tahap pertama. Jangan menutup KE-20 sebelum integrasi, uji rollback dan uji pelepasan tunggal di PostgreSQL, serta review PIC.
- Pengujian browser dilakukan oleh pembuat perubahan pada akun fixture. Belum ada UAT anggota tim kedua atau tes konkurensi escrow.

### Rekonsiliasi 18 Desember 2026

Tinjauan per versi memperluas UC-23. Usulan M5-05 belum memiliki tiket tersendiri. Keputusan dicatat tanpa mengubah escrow. Hasil uji ada di [log rekonsiliasi](2026-12-18-rekonsiliasi-lokal-galih.md).
