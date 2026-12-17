# PBI-M5-04 - Kandidat Panduan Rencana Kerja

- **Tanggal**: 2026-12-17
- **PIC**: Galih Hirpana
- **PBI / Jira**: PBI-M5-04 / KE-32, perluasan Modul 5
- **Branch pengiriman**: `feat/galih`

## 1. Prompt, Konteks, dan Interaksi

| Waktu | Pihak | Permintaan | Konteks | Keputusan | Bukti |
|---|---|---|---|---|---|
| 2026-12-17 | Galih | Siapkan Panduan Rencana Kerja | Konfirmasi KE-20 dan tes konkurensi escrow sudah ada di `develop` | Pisahkan hanya panduan dan kriteria; tahan commit tanpa tiket | Checkout `5feec8d`; pencarian Jira proyek `KE` tidak menemukan M5-04 |
| 2026-12-17 | Galih | Buat tiket Jira | Kandidat lokal sudah diuji dan belum dikirim | Daftarkan sebagai Story M5-04 tanpa memakai tiket PBI lain | Jira `KE-32` |

## 2. Konteks dan Kriteria Penerimaan

Klien pemilik proyek Berjalan dapat menyusun dan meninjau milestone dari template Website atau Desain. Total bobot tidak melebihi kontrak, penerapan memerlukan draf terbaru dan proyek tanpa milestone, serta penerapan ulang tidak mengubah escrow atau menggandakan milestone.

## 3. Ringkasan

Workspace memiliki panduan draf tiga langkah. Penyimpanan dan penerapan mengambil lock proyek; versi draf mencegah penerapan perubahan tab lain yang belum ditinjau. Freelancer melihat kriteria pada milestone yang sudah diterapkan, bukan draf. Aturan akses workspace tetap sama.

## 4. Berkas & Tabel yang Berubah

Migrasi menambah `rencana_kerja` dan dua kolom nullable pada `milestone`. Backend menambah Form Request, service, model, dan rute Modul 5. Frontend memakai dialog workspace yang sudah ada. Tidak ada perubahan pada workflow, dependensi, atau kode Modul 6.

## 5. Cara Uji Manual

1. Sebagai Klien pemilik proyek Berjalan yang belum punya milestone, pilih template, isi bobot serta tenggat, lalu simpan. Pastikan belum ada milestone dan dana tetap ditahan.
2. Terapkan draf terbaru, lalu buka workspace sebagai Freelancer. Pastikan kriteria tampil, milestone `To-Do`, dan escrow masih sama.
3. Coba penerapan ulang, bobot melampaui kontrak, draf dari tab lama, dan peran bukan pemilik. Pastikan tidak ada duplikasi atau perubahan dana. Uji juga urutan fokus keyboard dan layar sempit.

## 6. Hasil Uji dan Bukti Validasi

- Regresi penuh SQLite: 526 lulus, 7 dilewati (4283 asersi).
- PostgreSQL 18.6 lokal: 16 lulus (173 asersi), termasuk regresi KE-20. Migrasi dan seeding lulus pada database PostgreSQL QA baru.
- Build Vite Node 22, ESLint tanpa autofix, dan Pint lulus.

## 7. Catatan Sisa / Ketergantungan ke Modul Lain

Gunakan `KE-32` pada commit dan PR. Tidak memakai tiket KE-20 atau KE-28 untuk fitur ini.

## 8. Batasan dan Tindak Lanjut

Penerimaan hasil per milestone, perubahan akses Admin, dan UAT anggota kedua tidak termasuk kandidat ini. UAT desktop, keyboard, dan perangkat sempit masih perlu dilakukan.
