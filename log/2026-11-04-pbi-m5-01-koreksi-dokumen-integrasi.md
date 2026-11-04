# Log Koreksi Dokumen dan Pemeriksaan Integrasi

- **Tanggal**: 2026-11-04
- **Penulis (PIC)**: Galih Hirpana (PM), dibantu AI
- **Kode PBI / UC**: PBI-M5-01 / KE-11; dokumentasi terkait PBI-M5-03 / KE-21
- **Branch**: feat/galih

## 1. Prompt, Konteks, dan Interaksi

| Waktu | Pihak | Prompt / Permintaan | Konteks yang Diberikan | Respons / Keputusan | Tindakan / Bukti |
|---|---|---|---|---|---|
| 2026-11-04 (jam tidak terdokumentasi) | AI | Laporkan kesesuaian develop/main dengan prompt terbaru. | Proposal TR-02 menyebut Laravel 13; composer.json Laravel 12; dokumen diskusi memakai isi; relasi proyek masih nullable. | Sarankan Laravel 12, koreksi kolom pesan, dan pemeriksaan integrasi bersama Dimas. | Pemeriksaan Git dan kode repo. |
| 2026-11-04 (jam tidak terdokumentasi) | PM | okay lakukan | Persetujuan atas saran koreksi dan pemeriksaan tersebut. | Laravel 12 menjadi versi resmi. | Proposal TR-02, AGENTS.md, CLAUDE.md, spesifikasi dan Modul 5 diperbaiki. |
| 2026-11-04 (jam tidak terdokumentasi) | AI | Apakah dua proyek lokal data contoh yang boleh dibuat ulang atau harus dipertahankan? | Dua proyek belum memiliki lamaran_id; migrasi lamaran lokal Pending. | Menunggu keputusan penanganan data. | Database diperiksa baca-saja; belum dimigrasi atau dihapus. |

## 2. Konteks dan Kriteria Penerimaan

- Acuan: keputusan PM pada percakapan ini; Proposal V01 TR-02; composer.json; docs/modul-5.md; model dan migrasi diskusi/proyek/lamaran.
- Laravel 12 tercantum konsisten, minimum PHP 8.2 mengikuti composer.json dan rekomendasi PHP 8.3+ dipertahankan.
- Skema dokumentasi diskusi menggunakan pesan sesuai kode dan kesepakatan tim, tanpa mengklaim proposal merinci nama kolom tersebut.
- Integrasi proyek-lamaran dilaporkan berdasarkan kondisi aktual tanpa mengarang pemetaan data.

## 3. Ringkasan

Mengoreksi versi backend serta nama kolom diskusi, lalu mencatat hambatan integrasi FK proyek-lamaran. Tidak mengubah bisnis Modul 4 atau menghapus data lokal.

## 4. Berkas & Tabel yang Berubah

- Dokumen: AGENTS.md, CLAUDE.md, Proposal_Jobmate/Kelompok B_B Proposal PPL_V01.md, docs/00-spesifikasi.md, docs/modul-5.md, log ini.
- Tabel/migrasi/seeder/backend/frontend: tidak berubah.
- Perubahan .gitignore dan media lokal di luar tugas dipertahankan.

## 5. Cara Uji Manual

1. Bandingkan TR-02, petunjuk agen, dan spesifikasi dengan composer.json: Laravel 12, PHP 8.2+ (disarankan 8.3+).
2. Bandingkan kolom diskusi pada Modul 5 dengan model dan migrasi: pesan.
3. Periksa migrate:status tanpa menjalankan migrasi atau fresh.
4. Periksa jumlah proyek NULL secara baca-saja; jangan menganggap migrasi FK dapat diterapkan pada data tersebut.

## 6. Hasil Uji dan Bukti Validasi

```text
git merge origin/develop: Updating 88ce522..6c50eb5; Fast-forward
git config --get core.hooksPath: .husky/_
PASS: 4 dokumen versi backend konsisten; kolom diskusi memakai pesan.
php artisan test: Tests: 152 passed (714 assertions); Duration: 13.96s
npm run build: 2028 modules transformed; built in 9.46s (exit 0)
npm run lint: eslint . --fix (exit 0)
php vendor/bin/pint --test: {"tool":"pint","result":"passed"} (exit 0)
git diff --check (berkas tugas): exit 0, tanpa output
```

Pemeriksaan PostgreSQL lokal:

```text
driver: pgsql
proyek count: 2
proyek where lamaran_id IS NULL count: 2
ID 1: Berjalan, lamaran_id NULL
ID 2: Menunggu Pendanaan, lamaran_id NULL
create_kategori_keahlian_table: Pending
create_lowongan_table: Pending
create_lowongan_tersimpan_table: Pending
create_lamaran_table: Pending
```

Query jumlah lamaran menghasilkan SQLSTATE[42P01] karena tabel lamaran lokal belum ada. Tidak menjalankan migrate:fresh --seed pada database lokal yang berisi data. Tidak mengklaim FK atau migrasi PostgreSQL telah teruji.

## 7. Catatan Sisa / Ketergantungan ke Modul Lain

- Galih dan Dimas perlu menyepakati pemetaan proyek lama ke lamaran valid sebelum migrasi NOT NULL + FK.
- Sesuaikan seeder proyek dan fixture pengujian saat integrasi; saat ini masih membuat proyek tanpa lamaran.
- Kode migrasi lamaran sudah tersedia di develop, tetapi belum diterapkan ke database lokal.

## 8. Batasan dan Tindak Lanjut

- Koreksi dokumentasi selesai; integrasi database belum selesai karena keputusan data lama masih diperlukan.
- Belum commit atau push pada tugas ini. Izin push tugas PR #21 tidak dianggap izin permanen.
- Tidak ada klaim koordinasi dengan Dimas, review anggota lain, atau persetujuan tim selain persetujuan PM yang tercatat di atas.
