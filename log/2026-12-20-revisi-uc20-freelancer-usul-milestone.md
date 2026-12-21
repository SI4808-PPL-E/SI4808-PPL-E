# Revisi UC-20: Freelancer Mengusulkan Milestone, Klien Menyetujui

- **Tanggal**: 2026-12-20
- **Penulis (PIC)**: Galih
- **Kode PBI / UC**: PBI-M5-01 / UC-20 (revisi PM), terkait PBI-M5-04 / KE-32
- **Branch**: `feat/galih`

## 1. Prompt, Konteks, dan Interaksi

Saat UAT, PM mempertanyakan mengapa Klien harus menyusun seluruh milestone padahal Freelancer yang melamar dan mengeksekusi. PM memutuskan perubahan kontrak UC-20 dengan tiga keputusan: Freelancer mengusulkan dan Klien menyetujui, usulan disusun setelah escrow dibayar, dan templat rencana kerja tetap ada tetapi dipakai Freelancer.

## 2. Konteks dan Kriteria Penerimaan

- Acuan: `docs/modul-5.md` UC-20 dan PBI-M5-04 (direvisi 20 Desember 2026).
- Freelancer pemilik proyek `Berjalan` menyusun draf privat, lalu mengajukannya.
- Klien pemilik menyetujui (milestone dibuat) atau meminta revisi disertai alasan.
- Draf hanya terlihat Freelancer; usulan terlihat Klien. Admin tidak memperoleh akses baru.
- Persetujuan tidak melepas dana atau mengubah status proyek.

## 3. Ringkasan

Alur rencana kerja dibalik dari "Klien menyusun dan menerapkan" menjadi "Freelancer mengusulkan, Klien menyetujui". Templat Website/Desain menjadi alat bantu Freelancer. Status rencana bertambah `Diajukan` dan `Revisi`, dengan kolom `catatan_revisi`.

## 4. Berkas & Tabel yang Berubah

### Tabel Database
- Migrasi `2026_12_20_100000_add_catatan_revisi_to_rencana_kerja_table` menambah kolom `catatan_revisi` (nullable) pada `rencana_kerja`.

### Backend
- `RencanaKerjaService`: otorisasi per peran, metode `simpanDraf`, `ajukan`, `setujui`, `mintaRevisi`; status baru.
- `RencanaKerjaController` dan request `AjukanRencanaKerjaRequest`, `SetujuiRencanaKerjaRequest`, `RevisiRencanaKerjaRequest`.
- `ProyekWorkspaceService`: payload `rencana` sadar peran, `can.susun_rencana`, `can.setujui_rencana`.
- `routes/modul5.php`: rute `rencana.ajukan`, `rencana.setujui`, `rencana.revisi`; rute lama `rencana.terapkan` diarahkan ke `setujui`.

### Frontend
- `resources/js/components/proyek/panduan-rencana-kerja.tsx`: penyusun untuk Freelancer, panel persetujuan/revisi untuk Klien.
- `resources/js/pages/proyek/show.tsx`: meneruskan peran dan izin baru.

## 5. Cara Uji Manual

1. Sebagai Freelancer pada proyek `Berjalan`, buka workspace, susun usulan dari templat, simpan draf, lalu ajukan.
2. Sebagai Klien, buka proyek yang sama, tinjau usulan, lalu setujui atau minta revisi dengan alasan.
3. Setelah disetujui, pastikan milestone `To-Do` muncul, status proyek tetap `Berjalan`, dan saldo/escrow tidak berubah.
4. Sebagai Klien, pastikan draf privat Freelancer tidak terlihat sebelum diajukan.

## 6. Hasil Uji dan Bukti Validasi

- `php artisan test --filter=RencanaKerjaTest`: 10 lulus, 126 asersi.
- Regresi penuh: 632 lulus, 7 dilewati, 6.122 asersi.
- `npm run build`, ESLint, Prettier, dan Pint lulus.
- Migrasi diterapkan pada database lokal; kolom `catatan_revisi` terverifikasi.

## 7. Catatan Sisa / Ketergantungan ke Modul Lain

- Klien tetap dapat menambah/mengubah milestone sebagai jalur cadangan; perilaku ini dipertahankan agar tidak memutus alur yang sudah diuji.
- Jalur `rencana.terapkan` lama tetap ada sebagai alias `setujui` untuk kompatibilitas.

## 8. Batasan dan Tindak Lanjut

- Proposal V02 (docx) belum diperbarui; `docs/modul-5.md` menjadi acuan revisi.
- Perubahan lokal; belum di-commit atau dipush.
