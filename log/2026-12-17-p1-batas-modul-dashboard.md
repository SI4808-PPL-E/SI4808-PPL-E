# KE-37 / P1 - Pemindahan Orkestrasi Dashboard

## 1. Prompt, Konteks, dan Interaksi

Galih meminta melanjutkan pekerjaan batas modul Dashboard setelah K05. Kandidat berbasis `origin/develop` `1715a95`.

## 2. Konteks dan Kriteria Penerimaan

Service agregasi Dashboard mengimpor beberapa domain tetapi berada di Shared. Pindahkan kepemilikan orkestrasi ke modul Dashboard tanpa mengubah payload, kueri, filter audiens, atau akses peran.

## 3. Ringkasan

Pindah `DashboardService` dari `Shared\Services` ke `Dashboard\Services` dan arahkan ulang referensi. Isi service identik dengan baseline setelah normalisasi namespace dan akhir baris. Versi lokal yang mengubah agregat SQL Admin tidak ikut.

## 4. Berkas & Tabel yang Berubah

Pemindahan service, import di controller dan tes Pengumuman, pemetaan tiket teknis, serta log ini. Tidak ada perubahan skema, rute, middleware, frontend, dependensi, Deptrac, atau workflow.

## 5. Cara Uji Manual

Buka `/dashboard` sebagai tamu dan pastikan dialihkan ke login. Buka sebagai Freelancer, Klien, dan Admin; periksa ringkasan peran dan metrik Admin. Pastikan pengumuman nonaktif atau untuk audiens lain tidak tampil.

## 6. Hasil Uji dan Bukti Validasi

- `migrate --seed` berhasil pada PostgreSQL 18.6 QA baru. Suite `DashboardTest` dan `PengumumanTest`: `12 passed (99 assertions)`.
- Regresi SQLite: `7 skipped, 527 passed (4287 assertions)`. Build Node 22: `built in 30.38s`. ESLint tanpa autofix selesai dengan kode 0; Pint: `{"tool":"pint","result":"passed"}`.

## 7. Catatan Sisa / Ketergantungan ke Modul Lain

Task teknis `KE-37`, terpisah dari PBI Analitik Admin `KE-25`. Reviewer yang diminta: Rafsan, PIC Dashboard inti.

## 8. Batasan dan Tindak Lanjut

Ini pemindahan orkestrasi, bukan pemisahan seluruh query lintas modul. Aturan Deptrac yang terarah dan optimasi query perlu bukti serta PR masing-masing. Worktree dan database harian tidak diubah.
