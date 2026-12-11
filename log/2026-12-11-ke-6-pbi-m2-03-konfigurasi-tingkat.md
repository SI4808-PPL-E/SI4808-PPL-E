# Log Implementasi PBI-M2-03: Konfigurasi Tingkat Pengalaman

- **Tanggal**: 2026-12-11
- **Penulis (PIC)**: Noval Ariadi, dibantu AI
- **Kode PBI / UC**: KE-6 / PBI-M2-03 / UC-33
- **Branch**: feat/noval

## 1. Prompt, Konteks, dan Interaksi

| Waktu | Pihak | Prompt / Permintaan | Konteks yang Diberikan | Respons / Keputusan | Tindakan / Bukti |
|---|---|---|---|---|---|
| 2026-12-11 19:10 WIB | Pengguna | Selesaikan bagian Modul 2 yang menjadi tanggung jawab kita; integrasi lintas modul ditangani PM; sertakan alasan arsitektur. | Gap kuota efektif H+1 KE-6, analitik escrow menunggu kontrak K07, serta status DoD Modul 2 belum sepenuhnya terverifikasi. | Implementasikan pengelolaan tingkat dan kuota H+1 di batas M2; sediakan API `ConfigurationService` untuk integrasi, tanpa mengubah konsumen modul lain. | Migration, request, service, controller, route, UI konfigurasi, tes, dan catatan arsitektur M2 diperbarui. |
| 2026-12-11 19:11 WIB | Pengguna | Minta implementasi dilanjutkan dan diverifikasi, bukan berhenti pada rencana. | Worktree memuat perubahan lokal sebelumnya; jangan membuang atau mengubah pekerjaan di luar kebutuhan. | Pertahankan perubahan yang ada, batasi tambahan pada KE-6 dan catatan M2. | `git fetch origin`; `git merge origin/develop`: `Already up to date`. |

## 2. Konteks dan Kriteria Penerimaan

- **Masalah / tujuan bisnis**: Admin perlu mengubah rentang pengalaman dan kuota per tingkat; nilai kuota baru tidak boleh aktif sebelum 00.00 WIB hari berikutnya.
- **Dokumen acuan**: `docs/00-keputusan-pm.md`, `docs/00-aturan-pengembangan.md`, `docs/modul-2.md`, `DESIGN.md`, dan `log/TEMPLATE.md`.
- **Kriteria penerimaan**:
  - Perubahan rentang minimum/maksimum tervalidasi dan tidak bertumpang tindih.
  - Kuota aktif tetap digunakan sampai waktu efektif H+1 WIB; pembaca tetap memperoleh kuota baru meski scheduler terlambat.
  - Pengubahan jadwal tertunda dapat mengganti nilai berikutnya atau dibatalkan dengan memilih nilai aktif.
  - Perubahan dicatat di `log_aktivitas`; hanya Admin dapat mengubah konfigurasi.
  - Modul M2 tidak menulis/menebak data escrow atau mengubah implementasi konsumen lintas modul.

## 3. Ringkasan

Menambahkan migrasi untuk `kuota_berikutnya` dan `berlaku_mulai`, pengelolaan rentang/kuota dari halaman konfigurasi Admin, serta API pembacaan kuota efektif pada `ConfigurationService`. Rentang pengalaman tetap melekat pada tabel tingkat, sedangkan parameter key-value non-tingkat tetap berada di `pengaturan_sistem`. Kuota tertunda diselesaikan saat dibaca berdasarkan timestamp, bukan bergantung pada scheduler; perubahan database dikunci dan diaudit dalam transaksi.

Alasan UI: tiap tingkat pengalaman memakai panel sendiri karena rentang dan kuotanya merupakan satu unit konfigurasi yang disimpan secara terpisah; Admin dapat mengubah tingkat tanpa mencampur nilai atau aksi tingkat lain. Komponen mengikuti token dan pola yang sudah digunakan proyek, tanpa menambahkan dekorasi atau warna baru.

Catatan integrasi untuk PM: konsumen Profil/Lamaran perlu memakai `ConfigurationService::bacaKuotaLamaranHarian($tingkatId)`. Metrik escrow KE-25 tetap tidak tersedia sampai kontrak K07 disediakan Modul 6.

## 4. Berkas & Tabel yang Berubah

### Tabel Database (Migrations / Seeders)
- `database/migrations/2026_12_11_000006_add_scheduled_quota_to_tingkat_pengalaman_table.php`: menambahkan kolom nullable kuota tertunda dan timestamp berzona waktu.
- `tingkat_pengalaman`: menyimpan nilai kuota aktif, rentang pengalaman, dan nilai kuota terjadwal.
- Seeder tidak diubah; nilai awal yang ada tetap dipertahankan.

### Backend (Models, Services, Controllers, Form Requests, Policies)
- `TingkatPengalaman`: cast dan mass assignment untuk kolom penjadwalan.
- `ConfigurationService`: validasi rentang bebas tumpang tindih, update terkunci dan diaudit, serta pembacaan kuota efektif.
- `UpdateTingkatPengalamanRequest`, `PengaturanSistemController`, `routes/modul2.php`: validasi dan endpoint Admin untuk konfigurasi tingkat.
- `TinjauVerifikasiService`: menggunakan nilai kuota efektif dalam data tingkat yang disajikan Admin.

### Frontend (Pages, Components, Types)
- `resources/js/pages/admin/konfigurasi/index.tsx`: editor rentang pengalaman dan kuota dengan tampilan status/jadwal efektif H+1.

## 5. Cara Uji Manual

### Alur Normal (Happy Path)
1. Login sebagai Admin dan buka `/admin/konfigurasi`.
2. Ubah rentang tingkat tanpa tumpang tindih; simpan dan pastikan rentang langsung diperbarui.
3. Ubah kuota; pastikan UI menampilkan kuota aktif dan kuota baru beserta waktu efektif tengah malam WIB berikutnya.
4. Baca kuota melalui `ConfigurationService::bacaKuotaLamaranHarian($tingkatId)` sebelum dan sesudah waktu efektif.

### Alur Gagal (Sad/Edge Path)
1. Kirim rentang bertumpang tindih atau maksimum lebih kecil dari minimum; pastikan validasi menolak dan data tetap.
2. Ubah kuota tertunda sebelum waktu efektif; pastikan nilai berikutnya terganti tanpa mengaktifkan dini.
3. Masukkan kuota aktif sebagai nilai baru saat ada jadwal tertunda; pastikan jadwal dibatalkan.
4. Coba endpoint sebagai Freelancer; pastikan menerima `403`.

## 6. Hasil Uji dan Bukti Validasi

- `& 'C:\Users\afria\AppData\Local\Programs\php-8.4.27\php.exe' artisan test --filter=PengaturanTingkatPengalamanTest`: exit code 0; **6 passed (47 assertions)**, durasi 2.68s.
- `& 'C:\Users\afria\AppData\Local\Programs\php-8.4.27\php.exe' artisan test`: exit code 0; **293 passed (1901 assertions)**, durasi 28.03s.
- `npm.cmd run build`: exit code 0; Vite mentransformasi **2047 modul**.
- `npm.cmd run lint`: exit code 0; ESLint bersih.
- `& 'C:\Users\afria\AppData\Local\Programs\php-8.4.27\php.exe' vendor\bin\pint --test`: exit code 0; `passed`.
- `& 'C:\Users\afria\AppData\Local\Programs\php-8.4.27\php.exe' artisan migrate:fresh --seed`: exit code 0 pada PostgreSQL lokal `jobmate_pg_test`; migrasi `2026_12_11_000006_add_scheduled_quota_to_tingkat_pengalaman_table` dan `PbiM501Seeder` selesai.
- `node_modules\.bin\tsc.cmd --noEmit`: exit code 2 dengan **13 diagnostic** pada file auth, dashboard, lowongan, pendidikan/pengalaman, profil klien, proyek, dan verifikasi; tidak ada diagnostic pada halaman Konfigurasi yang diubah.
- Pemeriksaan PostgreSQL saat kuota tertunda: database timezone `Asia/Bangkok`; nilai aktif `15`, kuota berikutnya `16`, waktu tersimpan `2026-12-11T17:00:00Z`, dan service masih mengembalikan kuota `15`. UI menampilkan waktu efektif `12 Desember 2026 pukul 00.00 WIB`; setelah pembatalan, jadwal kosong.
- Uji browser konfigurasi: menyimpan kuota tertunda, membatalkan dengan nilai kuota aktif, menolak rentang tumpang tindih, lalu memulihkan rentang. Pada viewport 360px, lebar dokumen 360px; tidak ada console error.
- Setelah QA, target database diverifikasi sebagai PostgreSQL `jobmate_pg_test` di `127.0.0.1`; `artisan migrate:fresh --seed` berhasil dijalankan ulang untuk memulihkan data hasil seeder. Server QA lokal dihentikan.
- `artisan report:slack`: exit code 0; laporan daily terkirim ke channel tim. URL webhook tidak dicatat.
- `git diff --check`: exit code 0; bersih.

## 7. Catatan Sisa / Ketergantungan ke Modul Lain

- PM/PIC Profil dan Lamaran mengintegrasikan pembacaan kuota melalui `ConfigurationService`; perubahan konsumen sengaja tidak termasuk KE-6 M2 ini.
- K07 Modul 6 menjadi sumber integrasi escrow untuk KE-25. Nilai escrow tidak direkayasa sebagai data kosong/angka pengganti yang tampak nyata.
- UAT anggota kedua, peer review/merge PR, dan demo Sprint Review belum terdokumentasi.

## 8. Batasan dan Tindak Lanjut

- Rentang pengalaman disimpan per tingkat dan perubahan berlaku langsung; hanya kuota lamaran mengikuti kebijakan H+1 WIB.
- Pembacaan efektif tidak bergantung pada scheduler. Kolom lama dapat tetap menyimpan state tertunda yang sudah efektif; service selalu menghitung nilai berdasarkan waktu saat dibaca.
- Identitas/verifikasi formal, kebijakan retensi CV, dan kontrak escrow berada di luar perubahan ini.
- PM mengoordinasikan adapter lintas modul dan uji bersama; pemilik PBI melengkapi UAT/review/demo sesuai alur tim.
