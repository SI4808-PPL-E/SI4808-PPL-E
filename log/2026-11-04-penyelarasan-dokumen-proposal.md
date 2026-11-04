# Log Penyelarasan Dokumen dengan Proposal

- **Tanggal**: 2026-11-04
- **Penulis (PIC)**: Galih Hirpana (PM), dibantu AI
- **Kode PBI / UC**: Dokumentasi lintas 21 PBI; tidak menambah PBI
- **Branch**: feat/galih

## 1. Prompt, Konteks, dan Interaksi

| Waktu | Pihak | Prompt / Permintaan | Konteks yang Diberikan | Respons / Keputusan | Tindakan / Bukti |
|---|---|---|---|---|---|
| 2026-11-04 (jam tidak terdokumentasi) | PM | Jadikan proposal lokal acuan; samakan pemilik, modul, scope, dan sprint pada Markdown lain. | Proposal V01; nomor Jira terbaru dari PM; Sprint 0 hanya persiapan. | Gunakan 21 PBI, 14 di Sprint 1 dan 7 di Sprint 2. | Tabel pada docs/ diselaraskan dengan backlog proposal. |
| 2026-11-04 (jam tidak terdokumentasi) | AI | Klarifikasi kuota Mode Karier. | Ruang Lingkup proposal menyebut kedua mode, UC-15 dan tabel PBI-M4-01 menyebut Karier tanpa kuota. | PM menetapkan kuota berlaku pada kedua mode. | Proposal, Modul 4, dan spesifikasi lintas modul diperbaiki sesuai keputusan PM. |

## 2. Konteks dan Kriteria Penerimaan

- Acuan: `Proposal_Jobmate/Kelompok B_B Proposal PPL_V01.md`, bagian Jadwal Pengembangan dan Pembagian Tugas.
- Nomor Jira mengikuti pembaruan PM pada `docs/00-aturan-pengembangan.md`.
- Setiap PBI mempunyai judul, PIC, modul, dan sprint yang sesuai proposal; Sprint 0 tidak menambah jumlah sprint pengembangan.

## 3. Ringkasan

Menyelaraskan tabel dan scope PBI; menempatkan M6-05 pada Modul 6 dengan PIC Galih; menegaskan M2-01 milik Rafsanzani pada Modul 2. Memperjelas dua sprint pengembangan serta sumber acuan di petunjuk agen.

## 4. Berkas & Tabel yang Berubah

- Dokumentasi: `AGENTS.md`, `CLAUDE.md`, `docs/00-aturan-pengembangan.md`, `docs/00-spesifikasi.md`, `docs/modul-1.md` sampai `docs/modul-6.md`, `log/README.md`, dan log ini.
- Database, backend, frontend: tidak berubah.
- Proposal sumber diperbaiki sesuai klarifikasi PM tentang kuota kedua mode; label daftar isi Sprint 3/4 dan kode M6-05 yang terpotong juga diselaraskan. Log implementasi lama dipertahankan sebagai bukti historis.

## 5. Cara Uji Manual

1. Bandingkan tiap baris PBI dengan tabel backlog proposal, termasuk PIC lintas modul.
2. Pastikan totalnya 21 PBI: 14 pada Sprint 1 dan 7 pada Sprint 2.
3. Periksa nomor Jira M6-02 = KE-22, M6-03 = KE-23, M6-05 = KE-26, M6-04 = KE-27.
4. Periksa bahwa Sprint 0 dijelaskan sebagai persiapan, bukan sprint pengembangan ketiga.

## 6. Hasil Uji dan Bukti Validasi

Validasi perbandingan dokumen dengan Python menghasilkan:

```text
PASS: 21/21 PBI cocok dengan proposal (judul, PIC, modul, sprint).
PASS: Sprint 1 = 14 PBI; Sprint 2 = 7 PBI; Sprint 0 = persiapan.
PASS: 21/21 PBI muncul sekali pada pemetaan Jira.
```

`git diff --check -- AGENTS.md CLAUDE.md docs log/README.md`: exit 0, tanpa output.

Validasi tambahan sebelum commit:

```text
npm install: up to date, audited 483 packages in 7s
25 vulnerabilities (4 low, 6 moderate, 13 high, 2 critical)
git config --get core.hooksPath: .husky/_
php artisan test: Tests: 152 passed (714 assertions); Duration: 13.37s
npm run build: 2028 modules transformed; built in 9.98s (exit 0)
npm run lint: eslint . --fix (exit 0)
php vendor/bin/pint --test: {"tool":"pint","result":"passed"} (exit 0)
```

Tidak menjalankan migrate:fresh --seed karena perubahan hanya dokumentasi dan perintah tersebut menghapus data lokal. Tidak ada klaim migrasi PostgreSQL teruji atau persetujuan reviewer.

## 7. Catatan Sisa / Ketergantungan ke Modul Lain

- PM telah menetapkan kuota berlaku pada kedua mode; pertentangan dalam proposal diselaraskan.
- Nomor tiket pada log lama adalah konteks historis; pemetaan terbaru ada pada aturan pengembangan.

## 8. Batasan dan Tindak Lanjut

- Perubahan ini menyelaraskan dokumentasi; tidak menyatakan implementasi semua PBI sudah sesuai.
- PM meminta npm install, commit, dan PR. npm install telah dijalankan; hook aktif pada `.husky/_` dan `.husky/_/commit-msg` tersedia.
- Commit dokumentasi menggunakan KE-11 (PBI-M5-01 milik PM); perubahan juga mencatat pemetaan lintas PBI. Tidak mengubah workflow branch tetap. Push mengikuti izin PM karena AGENTS.md melarang agen push tanpa pengecualian.
