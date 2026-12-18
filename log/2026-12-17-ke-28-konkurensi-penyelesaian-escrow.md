# KE-28 - Uji Konkurensi Konfirmasi Proyek dan Keputusan Escrow

- **Tanggal**: 2026-12-17
- **PBI / UC**: PBI-M6-05 / UC-32, integrasi PBI-M5-02 / UC-23
- **Branch pengiriman**: `feat/galih`

## 1. Prompt, Konteks, dan Interaksi

| Waktu | Pihak | Permintaan | Konteks | Keputusan | Bukti |
|---|---|---|---|---|---|
| 2026-12-17 | Galih | Kerjakan uji konkurensi KE-20 dan KE-28 | PR #74 sudah masuk `develop`; job PostgreSQL baru menguji keputusan dua Admin | Tambahkan skenario lintas modul sebelum melanjutkan PBI-M5-04 | Baseline `f44e03d` |

## 2. Konteks dan Kriteria Penerimaan

Konfirmasi akhir tidak boleh melepaskan escrow ketika masih ada laporan aktif atau Admin telah menghentikan proyek. Bagi Dana menghasilkan tepat satu kredit parsial, sedangkan Kembalikan Dana tidak menghasilkan kredit Freelancer.

## 3. Ringkasan

Dua skenario menjalankan Klien dan Admin di proses PHP terpisah. Proses ketiga menahan lock proyek sampai PostgreSQL melaporkan bahwa kedua proses sedang menunggu lock. Kedua urutan setelah pelepasan lock diterima, tetapi hasil finansial akhirnya harus sama untuk setiap skenario.

## 4. Berkas & Tabel yang Berubah

Tambahkan skenario ke kelas konkurensi yang sudah dipanggil CI dan perbarui instruksi Modul 6. Tidak ada perubahan workflow, kode aplikasi, atau skema.

## 5. Cara Uji Manual

Jalankan `php artisan test --filter=KonkurensiKeputusanKendalaTest --fail-on-skipped` dengan `APP_ENV=testing`, `RUN_PG_KONKURENSI=1`, dan `PG_KONKURENSI_DATABASE` yang menunjuk ke `DB_DATABASE` baru dan kosong di PostgreSQL loopback. Lihat `docs/modul-6.md` untuk syarat koneksi.

## 6. Hasil Uji dan Bukti Validasi

- PostgreSQL lokal 18.6: 9 lulus, 80 asersi, tanpa skip. Kedua skenario baru mengamati dua koneksi menunggu lock.
- Regresi SQLite: 518 lulus, 7 dilewati, 4196 asersi. Dua skenario baru dilewati sesuai desain.
- Migrasi dan seeding PostgreSQL QA baru, build Node 22, dan ESLint tanpa autofix lulus.
- PostgreSQL 16 diverifikasi oleh job CI pada PR.

## 7. Catatan Sisa / Ketergantungan ke Modul Lain

Mohon PIC Modul 6 meninjau hasil Bagi Dana dan refund; PIC Modul 5 meninjau alasan penolakan konfirmasi.

## 8. Batasan dan Tindak Lanjut

Tidak mencakup keputusan Lanjutkan Proyek, yang tidak menghentikan proyek dan tidak membayar escrow. Tidak ada perubahan pada M5-04.
