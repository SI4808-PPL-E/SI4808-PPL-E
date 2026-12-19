# Log Perubahan PBI

- **Tanggal**: 2026-12-11
- **Penulis (PIC)**: Noval Ariadi
- **Kode PBI / UC**: PBI-M2-04 / UC-34 / KE-25
- **Branch**: feat/noval

---

## 1. Prompt, Konteks, dan Interaksi

Riwayat percakapan sebelumnya tersedia sebagai ringkasan sesi, bukan transkrip bertimestamp. Ringkasannya menyebut permintaan menyelesaikan KE-25 dan perluasan PBI-M2-05, keputusan untuk mengerjakan keduanya, serta kebutuhan koordinasi escrow dengan Modul 6. Tidak ada persetujuan kontrak escrow, dependency Recharts, atau UAT anggota kedua yang terdokumentasi.

| Waktu | Pihak | Prompt / Permintaan | Konteks yang Diberikan | Respons / Keputusan | Tindakan / Bukti |
|---|---|---|---|---|---|
| Tidak terdokumentasikan | Pengguna | Meminta KE-25 Modul 2 diselesaikan sampai DoD | PBI-M2-04 adalah bagian Sprint 2 Noval | Analitik dikerjakan sesuai scope; data escrow tidak direkayasa tanpa kontrak K07 | Halaman, service, penyimpanan laporan, ekspor CSV, dan tes ditambahkan |
| Tidak terdokumentasikan | Pengguna | Meminta alur bisnis mengambil rekomendasi marketplace kerja seperti Upwork | Referensi untuk alur bisnis, bukan penyalinan produk | Implementasi tetap mengikuti PBI dan identitas JobMate | Filter, tren, laporan tersimpan, dan ekspor disediakan tanpa klaim data escrow |
| 2026-12-16 17:19 WIB | Pengguna | Meminta commit dan push perubahan lokal pada laporan Slack | Perubahan membatasi panjang section log commit dan menambah tes | Commit hanya perubahan KE-25 yang relevan; branch tetap `feat/noval` digunakan | Tes terarah dan Pint dijalankan; perubahan kode, tes, dan log PBI disiapkan |
| 2026-12-18 22:27 WIB | Pengguna | Meminta penguatan `SendSlackDailyReport`, uji edge-case/RBAC analitik, dan sinkronisasi bukti validasi PR #96 | Sanitasi triple backtick Slack (`54ca18c`) dan uji akses/ekspor (`62985df`) sudah ter-commit di `feat/noval`; tersisa perapian format halaman analitik serta pembaruan log | Memperkuat bukti regresi tanpa menambah fitur di luar PBI dan mencatat hasil validasi mentah terbaru | Commit `54ca18c`, `62985df`, `810933e`, dan pembaruan log |

## 2. Konteks dan Kriteria Penerimaan

- **Masalah / tujuan bisnis**: Admin memerlukan ringkasan aktivitas platform yang dapat difilter, disimpan, dibuka, diubah, dihapus, dan diekspor.
- **Dokumen acuan**: `docs/modul-2.md` (PBI-M2-04, UC-34), `docs/00-integrasi.md` (K07 escrow).
- **Kriteria penerimaan**: Agregat pendaftar, verifikasi, lowongan, lamaran, proyek dan tren; filter mode lowongan; empty state; laporan tersimpan per Admin dengan audit; ekspor CSV streamed; analitik tidak menulis ke tabel domain lain.

## 3. Ringkasan

Ditambahkan halaman Analitik Admin dengan filter periode/mode, KPI, tabel status, tren, laporan tersimpan milik Admin, dan ekspor CSV streamed. Data agregat hanya dibaca dari domain lain. Perputaran escrow dinyatakan belum terintegrasi karena skema/kontrak K07 belum tersedia pada checkout ini; tidak ditampilkan sebagai angka nol atau data simulasi buatan. Grafik saat ini memakai SVG native sambil menunggu keputusan PM karena Recharts tidak tersedia dan `package.json` termasuk file yang dilindungi.

Design Read: layar analitik untuk Admin yang meninjau aktivitas dan memutuskan laporan yang perlu disimpan; mengikuti identitas terang Closewise, ENERGY 2 / RHYTHM 2 / MOTION 1. KPI memberi ringkasan, tabel memberi status yang dapat dibandingkan, dan SVG memplot tren karena tanggal/jumlah adalah data utama. Kontrol diberi target sentuh minimal 44px; CSS dasar memberi pointer pada kontrol aktif dan not-allowed pada kontrol nonaktif.

Status: implementasi dan validasi lokal selesai, tetapi DoD keseluruhan belum terpenuhi karena angka escrow belum dapat diintegrasikan, keputusan dependensi grafik belum ada, dan UAT reviewer kedua/PR/demo belum tercatat.

Pembaruan 16 Desember 2026: section log commit pada laporan Slack dibatasi maksimum 3.000 karakter. Jika isinya lebih panjang, teks dipotong dan diakhiri elipsis agar memenuhi batas section Slack.

## 4. Berkas & Tabel yang Berubah

### Tabel Database (Migrations / Seeders)
- `laporan_tersimpan`: laporan milik Admin, filter/periode JSON, unique per Admin dan nama; tidak menambah atau mengubah tabel domain lain.

### Backend (Models, Services, Controllers, Form Requests, Policies)
- `app/Modules/Analitik/Models/LaporanTersimpan.php`
- `app/Modules/Analitik/Requests/AnalitikFilterRequest.php`
- `app/Modules/Analitik/Requests/SimpanLaporanRequest.php`
- `app/Modules/Analitik/Policies/LaporanTersimpanPolicy.php`
- `app/Modules/Analitik/Services/AnalitikService.php`
- `app/Modules/Analitik/Controllers/AnalitikController.php`
- `routes/modul2.php`
- `app/Console/Commands/SendSlackDailyReport.php`: menghapus ringkasan fitur, identitas PIC, jumlah tes, dan status blocker yang hardcoded; laporan kini memakai bukti yang diberikan pemanggil. Section log commit dibatasi maksimum 3.000 karakter.
- `config/services.php`: konfigurasi `SLACK_WEBHOOK_URL` melalui config, bukan pemanggilan `env()` di command.
- `tests/Feature/Commands/SendSlackDailyReportTest.php`: menguji payload dinamis, preview tanpa klaim hasil tes/kendala yang tidak tersedia, serta batas panjang section log commit Slack.

### Frontend (Pages, Components, Types)
- `resources/js/pages/admin/analitik/index.tsx`
- `resources/js/config/navigation/modul2.ts`
- `resources/js/components/ui/button.tsx`
- `resources/css/app.css`

## 5. Cara Uji Manual

### Alur Normal (Happy Path)
1. Masuk sebagai Admin dan buka `/admin/analitik`.
2. Pilih rentang tanggal dan mode lowongan, lalu terapkan filter; periksa KPI, tabel status, dan tren.
3. Simpan laporan, ubah nama/filter/periode, buka laporan, lalu ekspor CSV.

### Alur Gagal (Sad/Edge Path)
1. Pilih periode tanpa data dan pastikan empty state tampil.
2. Coba nama laporan kosong/duplikat atau rentang tanggal tidak valid dan pastikan validasi muncul.
3. Coba membuka atau menghapus laporan milik Admin lain dan pastikan akses ditolak.
4. Verifikasi perputaran escrow ditampilkan sebagai belum terintegrasi, bukan nilai palsu.

## 6. Hasil Uji dan Bukti Validasi

- `& 'C:\Users\afria\AppData\Local\Programs\php-8.4.27\php.exe' artisan test`: exit code 0; **283 passed (1830 assertions)**.
- `npm.cmd run build`: exit code 0; Vite mentransformasi **2047 modul**.
- `npm.cmd run lint`: exit code 0; output `> lint` dan `> eslint . --fix`, tanpa temuan.
- `& 'C:\Users\afria\AppData\Local\Programs\php-8.4.27\php.exe' vendor\bin\pint --test`: exit code 0; hasil **passed**.
- `& 'C:\Users\afria\AppData\Local\Programs\php-8.4.27\php.exe' artisan migrate:fresh --seed --force`: exit code 0 pada PostgreSQL lokal `jobmate_pg_test`; seluruh migrasi termasuk migrasi Modul 2 berstatus DONE dan `PbiM501Seeder` selesai.
- `npx.cmd tsc --noEmit`: exit code 2; **13 diagnostic** pada auth, dashboard, lowongan, pendidikan/pengalaman, profil klien, proyek, dan verifikasi. Tidak ada diagnostic pada halaman Analitik atau Konfigurasi yang diubah.
- Regresi paginasi: `DokumenVerifikasiTest.php` **9 passed (117 assertions)**. Browser membuka URL halaman kedua setelah item terakhir dihapus; respons akhir HTTP 200 menuju `page=1`, dan pesan daftar kosong tidak tampil.
- `git diff --check`: exit code 0; tidak ada whitespace error.

### Validasi lanjutan (11 Desember 2026)

- `& 'C:\Users\afria\AppData\Local\Programs\php-8.4.27\php.exe' artisan test`: **287 passed (1854 assertions)**, durasi 30.36s.
- `& 'C:\Users\afria\AppData\Local\Programs\php-8.4.27\php.exe' artisan migrate:fresh --seed --force`: exit code 0 pada PostgreSQL `jobmate_pg_test`.
- `npm.cmd run build`: exit code 0; 2047 modul ditransformasi.
- `npm.cmd run lint -- --no-fix`: exit code 0; ESLint bersih tanpa perubahan berkas.
- `& 'C:\Users\afria\AppData\Local\Programs\php-8.4.27\php.exe' vendor\bin\pint --test`: exit code 0; lulus.
- `npx.cmd tsc --noEmit`: exit code 2 dengan 13 diagnostic pada berkas di luar halaman analitik.
- `git diff --check`: exit code 0.
- `report:slack` dengan ringkasan fitur, rencana, hasil uji, dan blocker aktual: exit code 0; Slack mengonfirmasi laporan terkirim. URL webhook tidak dicatat.

### Validasi akhir lintas Modul 2 (11 Desember 2026)

- `& 'C:\Users\afria\AppData\Local\Programs\php-8.4.27\php.exe' artisan test`: exit code 0; **293 passed (1901 assertions)**.
- `npm.cmd run build`: exit code 0; Vite mentransformasi 2047 modul.
- `npm.cmd run lint`: exit code 0; ESLint bersih.
- `& 'C:\Users\afria\AppData\Local\Programs\php-8.4.27\php.exe' vendor\bin\pint --test`: exit code 0; passed.
- `& 'C:\Users\afria\AppData\Local\Programs\php-8.4.27\php.exe' artisan migrate:fresh --seed`: exit code 0 pada PostgreSQL test DB `jobmate_pg_test`.
- `node_modules\.bin\tsc.cmd --noEmit`: exit code 2 dengan 13 diagnostic; seluruh diagnostik berada di file di luar halaman Analitik/Konfigurasi M2 yang diubah.
- `git diff --check`: exit code 0; bersih.

### Verifikasi resolusi konflik PR #43

- Atas arahan Galih, gabungkan `develop` tanpa membuang keterampilan/CV privat, rating, ulasan, portofolio, atau undangan. Tiga jadwal dari kedua branch tetap terdaftar. Ringkasan dan pengiriman lamaran sekarang memakai pembaca kuota efektif yang sama.
- SQLite: **328 passed (2168 assertions)**. PostgreSQL 18 sementara: migrasi dari kosong dan upgrade dari baseline `develop` dengan fixture berhasil; regresi lintas modul menghasilkan **183 tests, 1422 assertions, 1 failure, 1 skipped**. Tes H+1 dan hak akses CV lulus. Kegagalan `test_admin_terakhir_tidak_dapat_dinonaktifkan` direproduksi tanpa perubahan Noval pada tree baseline PR #41. Tidak mengubah perilaku penonaktifan akun dalam resolusi ini.
- Node 22.24.0: Vite `built in 5.22s`, ESLint keluar 0. Pint melaporkan `passed`. `git diff --check` terhadap parent `develop` tidak melaporkan masalah baru.
- Chromium 360/1280 px: skill, rating, salin tautan, undangan Klien, halaman Skill & CV, dan halaman analitik Admin. Uji browser ini bukan UAT anggota kedua.

### Validasi batas panjang laporan Slack (16 Desember 2026)

- `php artisan test tests\Feature\Commands\SendSlackDailyReportTest.php`: gagal dengan PHP 8.2.12 karena dependensi proyek memerlukan PHP >= 8.4.1.
- `& 'C:\Users\afria\AppData\Local\Programs\php-8.4.27\php.exe' artisan test tests\Feature\Commands\SendSlackDailyReportTest.php`: **3 passed (7 assertions)**, durasi 3.47s.
- `& 'C:\Users\afria\AppData\Local\Programs\php-8.4.27\php.exe' vendor\bin\pint --test app\Console\Commands\SendSlackDailyReport.php tests\Feature\Commands\SendSlackDailyReportTest.php`: `passed`.
- `git diff --check`: exit code 0; tidak ada whitespace error.

## 7. Catatan Sisa / Ketergantungan ke Modul Lain

- K07 escrow berstatus usulan pada `docs/00-integrasi.md`; perlu kontrak skema/interface final dari PIC Modul 6 sebelum agregat transaksi dibuat.
- Recharts tidak tercantum di dependency dan `package.json` dilindungi aturan PM; minta keputusan PM apakah dependency boleh ditambahkan atau SVG native diterima.
- UAT oleh anggota kedua, review/merge PR, dan demo Sprint Review belum terdokumentasi.
- Tampilan Analitik belum diuji melalui pilihan tema gelap; data chart memakai palet `jm-*`, sedangkan garis tren memakai aksen tetap.

### Catatan untuk PM: hasil cross-check rekomendasi (11 Desember 2026)

Rekomendasi berikut belum diimplementasikan karena sebagian mengubah scope PBI atau bergantung pada keputusan lintas PIC:

1. **Formalitas PBI-M2-05**: selesai diselaraskan dalam Proposal V02 dan `docs/00-aturan-pengembangan.md`; kode resmi KE-29, UC-37, PIC Noval, dan kriteria penerimaan sudah tercatat.
2. **Dokumen verifikasi (M2-02)**: paginasi, penandaan status kedaluwarsa/lewat retensi setiap lima menit, audit, serta retry cleanup berkas telah diimplementasikan dan diuji. Retensi 180 hari hanya menandai untuk tinjauan Admin, bukan penghapusan otomatis.
3. **Akses CV (M2-05)**: kriteria resmi kini menetapkan allowlist `Dikirim`, `Under Review`, dan `Accepted`; akses ditolak untuk `Rejected`, `Ditarik`, dan `Ditutup`. Kasus `Ditutup` tercakup dalam pengujian regresi.
4. **Taksonomi skill (M2-05/M3-04)**: mohon PIC M2 dan M3 menyepakati tag kanonis, sinonim/kategori, tingkat kemahiran, dan bukti skill sebelum model pencarian diperluas.
5. **Sinyal kepercayaan**: mohon bedakan secara eksplisit verifikasi dokumen, tingkat pengalaman, identitas, dan reputasi; tentukan kebutuhan riwayat koreksi/sanggah serta PIC-nya. Status terverifikasi tidak boleh ditafsirkan sebagai jaminan kualitas kerja.
6. **Funnel analitik (M2-04)**: sebelum menambah rasio konversi, tetapkan definisi cohort, waktu kejadian, denominator, dan sumber status lintas M3-M6. Pembentukan proyek dari lamaran dan status pendanaannya harus mengikuti kontrak resmi; K07 masih berstatus usulan, sehingga angka escrow/funded tidak boleh disimpulkan dari status proyek.
7. **Risiko, sengketa, dan pengulangan kerja**: mohon PM menetapkan apakah metrik atau alur moderasi ini masuk backlog berikutnya dan menetapkan PIC/PBI tersendiri. Tidak ada notifikasi yang diusulkan.

## 8. Batasan dan Tindak Lanjut

- **Batasan yang diketahui**: Analitik tidak menampilkan jumlah escrow sampai sumber nyata terintegrasi. Grafik memakai SVG native sementara, belum Recharts. UAT anggota kedua, review/merge PR, dan demo Sprint Review belum terdokumentasi. Laporan Slack telah diperbaiki agar tidak mengarang progres atau hasil tes; laporan hanya dikirim setelah bukti aktual tersedia.
- **Tindak lanjut / PIC / target**: Noval berkoordinasi dengan PIC Modul 6 untuk kontrak keuangan dan meminta keputusan PM tentang grafik. Anggota kedua menjalankan UAT sebelum PBI dinyatakan selesai; kemudian lanjutkan review/PR, merge, dan demo Sprint Review.

### Rekonsiliasi 18 Desember 2026

Ringkasan dan funnel menggunakan hitungan status yang sama. Hasil uji ada di [log rekonsiliasi](2026-12-18-rekonsiliasi-lokal-galih.md).

### Penguatan & Validasi Penuh PR #96 (18 Desember 2026)

1. **Sanitasi Slack (`SendSlackDailyReport` & `SendSlackDailyReportTest`, commit `54ca18c`)**: output log commit menukar triple backtick menjadi karakter zero-width separator agar tidak memutus blok kode Slack; `test_truncates_long_commit_log_to_slack_section_limit` memverifikasi akhiran `"\n```"` dan `test_sanitizes_commit_fences_and_uses_five_commit_fallback` menguji fallback 5 commit terakhir saat rentang 24 jam kosong (`4 passed`).
2. **Edge-case & RBAC Analitik (`AnalitikAdminTest`, commit `62985df`)**: menguji akses ditolak `403` untuk Freelancer/Klien pada `index`, `ekspor`, dan `laporan.simpan`, validasi rentang tanggal terbalik pada filter & ekspor, ekspor CSV pada periode kosong tetap menghasilkan header `['Metrik', 'Status', 'Jumlah', 'Konversi (%)']` dan baris ringkasan `Pendaftar = 0`, serta penolakan buka/ubah/hapus `laporan_tersimpan` milik Admin lain (`9 passed`).
3. **Format Halaman Analitik (commit `810933e`)**: `resources/js/pages/admin/analitik/index.tsx` dirapikan dengan Prettier.
4. **Validasi Penuh (18 Desember 2026)**:
   - `php artisan migrate:fresh --seed` (PHP 8.4.27, PostgreSQL lokal `jobmate_pg_test`): exit code 0; 50 migrasi `DONE` dan `Database\Seeders\PbiM501Seeder` selesai (`1,047 ms DONE`).
   - `php artisan test` (PHP 8.4.27, SQLite sesuai `phpunit.xml`): exit code 0; **`7 skipped, 569 passed (4587 assertions)`**, durasi `162.88s` (`2m46s`). Ketujuh tes yang dilewati adalah uji khusus PostgreSQL (`RUN_PG_KONKURENSI=1` / trigger & constraint PostgreSQL).
   - `npm.cmd run build`: exit code 0; `✓ 2079 modules transformed.`, `✓ built in 51.63s`.
   - `npm.cmd run lint`: exit code 0; `eslint . --fix` bersih.
   - `php vendor\bin\pint --test`: exit code 0; `{"tool":"pint","result":"passed"}`.
   - `npx.cmd tsc --noEmit`: exit code 0; bersih tanpa error TypeScript.
