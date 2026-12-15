# Log Perubahan PBI

- **Tanggal**: 2026-12-14
- **Penulis (PIC)**: I Gede Satriya Pradnya Wiguna
- **Kode PBI / UC**: PBI-M6-05 (KE-28), revisi keputusan Bagi Dana / UC-32
- **Branch**: feat/satriya

---

## 1. Prompt, Konteks, dan Interaksi

Jam pasti tiap interaksi tidak tercatat. Semua terjadi pada 2026-12-14 dalam satu sesi Claude Code, berurutan seperti di bawah.

| Waktu | Pihak | Prompt / Permintaan | Konteks yang Diberikan | Respons / Keputusan | Tindakan / Bukti |
|---|---|---|---|---|---|
| 2026-12-14, sesi ini (1) | Pengguna | Revisi PBI-M6-05: keputusan ketiga "Bagi Dana" (masukan dosen tentang nasib Freelancer bila Klien bermasalah di tengah proyek, sudah diajukan ke PM Galih). Kontrak 7 butir: enum, porsi dari milestone Done (bcmath), tolak porsi 0/penuh, eksekusi atomik dengan urutan lock, simpan rincian dan audit, tampilan 5 halaman, dampak ke fitur Modul 6. Daftar tes wajib. 4 tahap dengan jeda commit oleh pengguna; rencana dulu; jangan commit/push/PR, jangan sentuh hotspot/modul lain/package-lock.json; aturan perintah tes SQLite/PostgreSQL; `npx eslint .` tanpa fix. | CLAUDE.md, docs/modul-6.md, kode `app/Modules/Kendala` dan `app/Modules/Pembayaran`, migrasi invoice/laporan_kendala/mutasi_dompet, model M5 `Milestone`, halaman React terkait, `LaporanKendalaTest`. | AI menemukan `invoice.total = nominal_proyek + biaya_klien` (CHECK PG), biaya Freelancer dipotong saat `lepasDana`, dan jumlah bobot milestone ≤ `harga_disepakati`. Akibatnya `total` ≠ jumlah bobot, dan porsi tidak pernah bisa sama dengan `total`. AI bertanya dua hal. | Pertanyaan diajukan lewat dialog pilihan. |
| 2026-12-14, sesi ini (2) | Pengguna | Jawaban: (a) biaya Freelancer dipotong dari porsi (seperti `lepasDana`), Klien menerima `total` − porsi (**digantikan** oleh rumus ACC PM Galih 15 Desember 2026: biaya Klien atas bagian selesai ditahan platform; lihat baris revisi review); (b) "porsi penuh" = jumlah bobot Done sama dengan `nominal_proyek`. | Opsi lain yang ditolak: tanpa biaya platform; kedua biaya proporsional; "penuh" = semua milestone Done. | Rencana 4 tahap ditulis dan disetujui pengguna. | Rencana disetujui. |
| 2026-12-14, sesi ini (3) | AI | Persiapan: `git fetch origin`, cek `origin/develop`, dan cek hook. | — | `HEAD..origin/develop` kosong, jadi merge tidak diperlukan. `core.hooksPath=.husky/_` dan `commit-msg` ada. | Output perintah di sesi. |
| 2026-12-14, sesi ini (4) | Pengguna / AI | Tahap 1 backend, lalu pengguna commit. | — | Dua penyesuaian dari rencana: (a) audit `BAGI_DANA_ESCROW` menyimpan rincian di kunci bersarang `bagi_dana` karena `dataAudit()` invoice sudah punya kunci `biaya_freelancer` (penggabungan datar akan membuang biaya bagi dana); (b) urutan lock nyata proyek → invoice → laporan → milestone → dompet, sehingga pemeriksaan "laporan sudah diputuskan" tetap lebih dulu. AI menjalankan smoke test sementara di folder scratchpad (di luar repo) pada SQLite dan PostgreSQL, serta `migrate:rollback --step=1` + `migrate` pada DB uji PostgreSQL. | Commit pengguna `af7d1ae KE-28 feat(kendala): add bagi dana decision backend`. |
| 2026-12-14, sesi ini (5) | Pengguna / AI | Tahap 2 React, lalu pengguna commit. | — | `npx tsc --noEmit` melaporkan error di 7 berkas modul lain. AI sempat mengusulkan `git stash` untuk membandingkan sebelum/sesudah. Pengguna menolak perintah itu sebelum dijalankan, dan meminta cukup memastikan tidak ada error tsc di berkas Tahap 2. Hasilnya tidak ada. | Commit pengguna `ec0a607 KE-28 feat(kendala): add bagi dana UI for admin, report, invoice and wallet`. |
| 2026-12-14, sesi ini (6) | Pengguna / AI | Tahap 3 tes, lalu pengguna commit. | — | 10 tes baru, dan `TagihanEscrowTest` disesuaikan (ringkasan 5 → 6 status). Uji mutasi sementara pada service (biaya Freelancer tidak dipotong dan penolakan porsi dimatikan) menghasilkan 7 tes gagal, lalu service dipulihkan dengan `git checkout -- <berkas>`. | Commit pengguna `8503b51 KE-28 test(kendala): add bagi dana decision feature tests`. |
| 2026-12-14, sesi ini (7) | Pengguna / AI | Tahap 4: docs, log, pint, test, eslint, build. | — | Suite lengkap di PostgreSQL gagal 1 tes Modul2 (`KelolaAkunTest`). Kegagalan yang sama sudah tercatat dan dibuktikan ada sebelum revisi KE-23 (lihat `log/2026-12-14-pbi-m6-03-revisi-arsip-tagihan.md`). | Bagian 6 dan 7. |
| 2026-12-15, sesi revisi review (1) | Pengguna | Revisi PR berdasarkan review PM Galih pada head `9d34e67`. Butir blocking KE-28: biaya Klien atas bagian pekerjaan selesai tetap ditahan platform (rumus final "ACC Galih 15 Des", opsi A): biaya Klien ditahan = `hitungBiaya(porsi, persen_biaya_klien snapshot)`, refund = total − porsi − biaya Klien ditahan; contoh wajib 300.000 → dompet 285.000, biaya F 15.000, biaya K 15.000, refund 735.000, platform 30.000. Kalimat aturan wajib ditulis di docs, pratinjau/rincian Admin, halaman Klien, dan audit; kalimat lama yang menyiratkan seluruh biaya Klien dikembalikan dihapus. Kolom `bagi_biaya_klien` lewat migrasi baru (migrasi `2026_12_14_200001` tidak diubah untuk kolom), CHECK diperbarui. Non-blocking: urutan lock, tes konkurensi PG, guard `down()`. Dikerjakan 3 tahap dengan jeda commit. | Review Galih (diteruskan pengguna di prompt; teks review asli dan bukti tertulis ACC tidak terlampir di repo). | AI memeriksa invoice: snapshot `persen_biaya_klien` sudah ada, jadi tidak perlu bertanya. AI bertanya dua hal: isi `bagi_biaya_klien` untuk baris Bagi Dana lama di DB lokal, dan apakah `down()` migrasi `2026_12_14_200001` boleh diubah. | Pertanyaan diajukan lewat dialog pilihan. |
| 2026-12-15, sesi revisi review (2) | Pengguna | Jawaban: (a) backfill `0.00` (sesuai kebijakan lama yang benar-benar terjadi); (b) boleh mengubah hanya `down()` migrasi `2026_12_14_200001`. Tambahan wajib untuk tes konkurensi: hanya jalan bila `RUN_PG_KONKURENSI=1`, driver `pgsql`, dan nama DB berakhiran `_uji`/`_test`; selain itu skip dengan pesan jelas tanpa `migrate:fresh`. | Opsi lain yang ditolak: `up()` gagal bila ada baris lama; tidak mengubah berkas migrasi lama. | Rencana 3 tahap disetujui. | Rencana disetujui. |
| 2026-12-15, sesi revisi review (3) | Pengguna / AI | Tahap 1 (KE-23 alasan arsip wajib), lalu pengguna commit. | — | Lihat log KE-23. | Commit pengguna `2864a95 KE-23 fix(pembayaran): require archive reason for client and admin`. |
| 2026-12-15, sesi revisi review (4) | AI | Tahap 2: biaya Klien ditahan platform. | — | Migrasi baru, rumus di `rincianBagiDana()`, penyimpanan/audit/serialisasi, UI, tes, docs, log. Backfill diuji di DB uji PostgreSQL: setelah `migrate:rollback --step=1`, satu baris Bagi Dana gaya lama disisipkan lewat skrip scratchpad (di luar repo), lalu `migrate` mengisinya `0.00`; DB uji kemudian di-`migrate:fresh --seed`. | Commit pengguna `836eeee KE-28 fix(kendala): retain client fee on completed portion in bagi dana`. |
| 2026-12-15, sesi revisi review (5) | AI | Tahap 3: urutan lock, tes konkurensi PostgreSQL, guard `down()`, docs, verifikasi penuh. | — | Urutan lock aktual sudah proyek → invoice → laporan → milestone → dompet (milestone dikunci `hitungBagiDana()` sebelum `bagiDana()` mengunci dompet), jadi tidak ada perubahan logika. Yang diubah hanya docblock kelas, ditambah tes urutan lock PG. Percobaan pertama tes konkurensi gagal `ArgumentCountError` karena SerializableClosure tertukar dengan closure bertingkat di baris yang sama. Closure dipindah ke method statis `tugasPutuskan()`. | Bagian 6. |
| 2026-12-15, sesi revisi review (6) | Pengguna | Koreksi tes `test_rollback_migrasi_bagi_dana_ditolak_bila_masih_ada_data_bagi_dana` sebelum ditulis: (a) assert biaya Klien versi AI tidak menguji apa pun dan angkanya salah, sehingga diganti `assertSame('16666.67', ...->bagi_biaya_klien)` sesuai fixture default 333.333,33; (b) pesan migrasi `2026_12_15` harus memuat '1 laporan kendala berkeputusan Bagi Dana', dan kedua pesan di-assert tanpa `if`. | Edit AI ditolak sebelum berkas ditulis. | AI menulis ulang tes sesuai koreksi. | Bagian 6. |

## 2. Konteks dan Kriteria Penerimaan

- **Masalah / tujuan bisnis**: saat Klien bermasalah di tengah proyek, Admin hanya bisa memilih Kembalikan Dana (refund penuh) atau Lanjutkan Proyek. Freelancer yang sudah menyelesaikan sebagian milestone tidak mendapat apa pun. Dosen meminta jalan tengah.
- **Dokumen acuan**: docs/modul-6.md (PBI-M6-05, UC-32, catatan revisi 14 Desember 2026); CLAUDE.md (Aturan Keras 4, 5, 8, 10; hotspot); prompt revisi pengguna (kontrak 7 butir).
- **Kriteria penerimaan**:
  - Keputusan `Bagi Dana` hanya untuk laporan `Diproses` dan proyek `Berjalan`, dengan tanggapan minimal 10 karakter.
  - Porsi Freelancer = jumlah `bobot_nominal` milestone `Done` (M5 read-only). Hitungan memakai bcmath dan `NUMERIC(15,2)`. Biaya Freelancer dipotong dari porsi. Biaya Klien atas porsi tersebut ditahan platform, dan refund Klien = `total` − porsi − biaya Klien ditahan (revisi review ACC Galih 15 Desember 2026).
  - Aturan yang wajib tertulis di docs, pratinjau/rincian Admin, halaman Klien, dan audit: "Biaya layanan Klien atas bagian pekerjaan yang sudah selesai tetap ditahan platform karena layanan sudah diberikan. Biaya layanan Klien atas bagian yang belum dikerjakan dikembalikan bersama sisa harga."
  - Porsi 0 ditolak dengan arahan ke Kembalikan Dana. Porsi = `nominal_proyek` ditolak dengan arahan ke Lanjutkan Proyek.
  - Eksekusi berjalan dalam satu transaksi dengan lock: dompet dikredit lewat `DompetService`, refund Klien mengisi `waktu_kembali`, tagihan `Dibagi`, proyek dihentikan lewat `ProyekService`, dan laporan `Selesai`. Operasinya idempoten (tanpa mutasi dobel).
  - Rincian pembagian disimpan dan tampil di halaman laporan dan timeline. Audit dicatat lewat `LogAktivitasService`.
  - Admin melihat pratinjau sebelum konfirmasi. Hasil tampil di laporan Klien/Freelancer, rincian tagihan, Pantau Escrow, dan dompet, dengan badge `Dibagi`.
  - Arsip tetap hanya untuk `Dibatalkan`.

## 3. Ringkasan

- Enum `KeputusanKendala::BAGI_DANA` (`Bagi Dana`) dan `StatusInvoice::DIBAGI` (`Dibagi`).
- Empat kolom rincian baru di `laporan_kendala`, CHECK PostgreSQL untuk status dan keputusan baru, serta konsistensi rincian.
- `TagihanEscrowService::rincianBagiDana()`: satu rumus untuk pratinjau dan eksekusi.
- `TagihanEscrowService::bagiDana()`: tagihan `Dibagi`, kredit dompet, dan audit `BAGI_DANA_ESCROW`.
- `LaporanKendalaService::putuskan()` mendapat cabang Bagi Dana. Ditambah `pratinjauBagiDana()`, `serialisasiBagiDana()`, dan `bagiDanaUntukProyek()`.
- UI: opsi ketiga dengan pratinjau dan alasan penolakan, komponen bersama `RincianBagiDanaTabel`, serta badge `Dibagi` di tagihan dan dompet.
- 10 feature test baru.
- Revisi review (15 Desember 2026): kolom `bagi_biaya_klien`, rumus biaya Klien ditahan platform, baris rincian terpisah (porsi, biaya Freelancer, diterima Freelancer, biaya Klien ditahan, refund, total) beserta kalimat aturan, audit memuat `bagi_biaya_klien`/`biaya_klien_ditahan` dan `kebijakan_biaya_klien`, serta 1 tes baru dengan contoh acuan 300.000.

## 4. Berkas & Tabel yang Berubah

### Tabel Database (Migrations / Seeders)
- `database/migrations/2026_12_14_200001_add_bagi_dana_to_laporan_kendala_table.php`:
  - Kolom `bagi_porsi_freelancer`, `bagi_biaya_freelancer`, `bagi_porsi_klien` (NUMERIC(15,2) nullable) dan `bagi_milestone` (json nullable).
  - PostgreSQL: `invoice_status_check` dan `laporan_kendala_keputusan_check` dibuat ulang dengan nilai baru, ditambah `laporan_kendala_bagi_dana_check`.
  - `down()` membalik semuanya.
- `database/migrations/2026_12_15_100001_add_bagi_biaya_klien_to_laporan_kendala_table.php` (revisi review): kolom `bagi_biaya_klien` NUMERIC(15,2) nullable; backfill `0.00` untuk laporan Bagi Dana lama; PostgreSQL: `laporan_kendala_bagi_dana_check` dibuat ulang dengan `bagi_biaya_klien IS NOT NULL` dan `>= 0`. `down()` mengembalikan CHECK lama lalu menghapus kolom.
- Revisi review Tahap 3: `down()` kedua migrasi (`2026_12_14_200001`, hanya `down()` atas izin pengguna; dan `2026_12_15_100001`) melempar `RuntimeException` dengan jumlah data bila masih ada invoice `Dibagi` / laporan `Bagi Dana`. Tidak ada data yang dihapus.
- Seeder tidak berubah.

### Backend (Models, Services, Controllers, Form Requests, Policies)
- `app/Modules/Kendala/Enums/KeputusanKendala.php`, `app/Modules/Pembayaran/Enums/StatusInvoice.php`: nilai baru.
- `app/Modules/Kendala/Models/LaporanKendala.php`: fillable dan cast kolom `bagi_*`.
- `app/Modules/Pembayaran/Services/TagihanEscrowService.php`: `rincianBagiDana()` dan `bagiDana()`.
- `app/Modules/Kendala/Services/LaporanKendalaService.php`:
  - Cabang Bagi Dana di `putuskan()`.
  - Metode `pratinjauBagiDana()`, `serialisasiBagiDana()`, `bagiDanaUntukProyek()`, dan `hitungBagiDana()` (privat).
  - Label timeline `BAGI_DANA_ESCROW` dan kolom `bagi_*` di `dataAudit()`.
- `app/Modules/Pembayaran/Services/DompetService.php`: `riwayatMutasi()` menyertakan `status_tagihan`.
- `app/Modules/Kendala/Controllers/AdminLaporanKendalaController.php`: prop `pratinjauBagiDana`, `laporan.bagi_dana`, dan pesan sukses untuk tiga keputusan.
- `app/Modules/Kendala/Controllers/LaporanKendalaController.php`: `laporan.bagi_dana`.
- `app/Modules/Pembayaran/Controllers/TagihanController.php`: `tagihan.bagi_dana` untuk status `Dibagi`.
- `app/Modules/Kendala/Requests/PutuskanLaporanKendalaRequest.php`: hanya docblock (`Rule::enum` sudah menerima nilai baru).
- Revisi review biaya Klien:
  - `TagihanEscrowService`: konstanta `KEBIJAKAN_BIAYA_KLIEN`, `rincianBagiDana()` menghitung `biaya_klien_ditahan` dan refund baru, audit `BAGI_DANA_ESCROW` memuat kalimat kebijakan.
  - `LaporanKendalaService`: `putuskan()` menyimpan `bagi_biaya_klien`, audit `PUTUSKAN_LAPORAN_KENDALA` Bagi Dana memuat `kebijakan_biaya_klien`, `dataAudit()` memuat `bagi_biaya_klien`, `serialisasiBagiDana()` menambah `biaya_klien_ditahan` dan `total`.
  - `LaporanKendala` (fillable/cast), pesan sukses `AdminLaporanKendalaController`, docblock `KeputusanKendala`.
- `routes/modul6.php`, Policy, dan berkas hotspot tidak diubah.

### Frontend (Pages, Components, Types)
- `resources/js/components/kendala/rincian-bagi-dana.tsx` (baru): tabel rincian bersama.
- `resources/js/pages/admin/kendala/show.tsx`: opsi ketiga, pratinjau, alasan penolakan, dialog konfirmasi bernominal, dan rincian setelah diputuskan.
- `resources/js/pages/kendala/show.tsx`, `resources/js/pages/tagihan/show.tsx`: bagian Rincian Bagi Dana.
- `resources/js/components/pembayaran/tagihan-ui.tsx`: badge `Dibagi`.
- `resources/js/components/kendala/status-laporan-badge.tsx`: warna keputusan Bagi Dana.
- `resources/js/components/pembayaran/mutasi-dompet-tabel.tsx`: badge `Dibagi` pada mutasi.
- `resources/js/pages/admin/escrow/index.tsx`: grid ringkasan 6 status.
- Revisi review biaya Klien: `rincian-bagi-dana.tsx` (tipe + baris biaya Klien ditahan, refund, total, dan kalimat aturan), `admin/kendala/show.tsx` (keterangan opsi dan dialog konfirmasi), `kendala/show.tsx` (keterangan keputusan).
- `resources/js/types/index.ts` tidak diubah.

### Tes dan Dokumentasi
- `tests/Feature/Modul6/LaporanKendalaTest.php`: 10 tes baru, dengan fixture `kasusBagiDana()` dan `assertBelumDibagi()`.
- `tests/Feature/Modul6/TagihanEscrowTest.php`: jumlah ringkasan status 5 → 6.
- Revisi review Tahap 3:
  - `tests/Feature/Modul6/KonkurensiKeputusanKendalaTest.php` (baru, 2 tes PostgreSQL multi-proses). Cara jalan dan guard ada di bagian 6 dan docs/modul-6.md.
  - `LaporanKendalaTest`: `test_urutan_lock_postgresql_keputusan_bagi_dana_dan_kembalikan_dana` (PG saja) dan `test_rollback_migrasi_bagi_dana_ditolak_bila_masih_ada_data_bagi_dana` (SQLite dan PG).
  - Docblock urutan lock di `TagihanEscrowService` dan `LaporanKendalaService`; docs/modul-6.md: urutan lock per jalur, uji konkurensi, guard rollback, batasan KE-20.
- Revisi review biaya Klien (`LaporanKendalaTest`): tes baru `test_bagi_dana_biaya_klien_atas_bagian_selesai_ditahan_platform` (refund 735.000, bukan 750.000 dan bukan 700.000; biaya Klien 15.000; platform 30.000); kasus sen kini refund 700.000,00 dan biaya Klien 16.666,67; kasus anggaran belum teralokasi refund 420.000; helper `jumlahBagiDana()` memastikan dompet + biaya Freelancer + biaya Klien ditahan + refund = total dari nilai tersimpan; tes CHECK PG ditambah kasus biaya Klien null dan negatif.
- `docs/modul-6.md`: CRUD PBI-M6-05, daftar status tagihan, UC-32 Opsi C, kolom skema `laporan_kendala` dan `invoice`, serta blok catatan revisi.

## 5. Cara Uji Manual

AI tidak menjalankan uji manual di browser pada sesi ini. Langkah berikut untuk pengguna dan reviewer.

### Alur Normal (Happy Path)
1. Siapkan proyek `Berjalan` dengan tagihan `Dana Ditahan` dan tiga milestone, satu di antaranya `Done`.
2. Login sebagai Klien, buka **Laporan Kendala**, lalu laporkan proyek tersebut.
3. Login sebagai Admin, buka **Tangani Kendala → laporan**, lalu klik **Proses Laporan**.
4. Pilih **Bagi Dana**. Pratinjau menampilkan milestone Done, porsi Freelancer, biaya layanan Freelancer, jumlah diterima Freelancer, biaya layanan Klien yang ditahan platform, refund Klien, total escrow, dan kalimat aturan biaya Klien. Contoh: harga 1.000.000 dengan milestone Done 300.000 menampilkan 300.000 / 15.000 / 285.000 / 15.000 / 735.000 / 1.050.000.
5. Isi tanggapan (minimal 10 karakter), klik **Simpan Keputusan**, lalu konfirmasi. Dialog menampilkan nominal yang sama.
6. Periksa hasilnya:
   - Laporan `Selesai · Bagi Dana` dengan rincian, dan timeline memuat "Dana dibagi ke Freelancer dan Klien".
   - Pantau Escrow menampilkan badge dan filter `Dibagi`.
   - Klien/Freelancer melihat rincian di laporan dan rincian tagihan.
   - Dompet Freelancer bertambah sebesar porsi bersih dengan badge `Dibagi`.

### Alur Gagal (Sad/Edge Path)
1. Tanpa milestone `Done`: opsi Bagi Dana nonaktif dengan alasan "Gunakan keputusan Kembalikan Dana". Request langsung ditolak dengan pesan yang sama.
2. Semua bobot Done = harga proyek: opsi nonaktif dengan alasan "Gunakan keputusan Lanjutkan Proyek".
3. Mengirim keputusan kedua ditolak ("Laporan sudah diputuskan"); saldo dan mutasi tidak bertambah.
4. Klien/Freelancer yang memanggil rute putuskan mendapat 403.

## 6. Hasil Uji dan Bukti Validasi

Dijalankan pada 2026-12-14 setelah commit `8503b51`, dengan perubahan docs/log ini belum di-commit.

- `./vendor/bin/pint --test`: `{"tool":"pint","result":"passed"}`, exit 0.
- `DB_CONNECTION=pgsql DB_DATABASE=jobmate_ke23_uji php artisan migrate:fresh --seed --force`: `Dropping all tables ... DONE`, `2026_12_14_100001_add_diarsipkan_pada_to_invoice_table ... DONE`, `2026_12_14_200001_add_bagi_dana_to_laporan_kendala_table ... DONE`, `INFO  Seeding database.`
- `DB_CONNECTION=sqlite DB_DATABASE=:memory: php artisan test`: `Tests: 1 skipped, 494 passed (3838 assertions)`, `Duration: 7.37s`. Tes yang dilewati adalah `constraint postgresql status dibagi dan keputusan bagi dana` (khusus PostgreSQL).
- `DB_CONNECTION=pgsql DB_DATABASE=jobmate_ke23_uji php artisan test`: `Tests: 1 failed, 1 skipped, 493 passed (3837 assertions)`, `Duration: 24.79s`.
  - Tes yang gagal: `Tests\Feature\Modul2\KelolaAkunTest > admin terakhir tidak dapat dinonaktifkan` (`tests/Feature/Modul2/KelolaAkunTest.php:165`). Ini kegagalan yang sama yang sudah dibuktikan ada sebelum revisi KE-23 (lihat bagian 7).
  - Tes yang dilewati: `unique constraint fallback does not return server error` (bukan tes Modul 6).
- Tahap 3:
  - `DB_CONNECTION=pgsql DB_DATABASE=jobmate_ke23_uji php artisan test tests/Feature/Modul6`: `Tests: 172 passed (1520 assertions)`.
  - SQLite pada folder yang sama: `Tests: 1 skipped, 171 passed (1513 assertions)`.
- Tes M5 `PbiM502BuktiKerjaTest` + `PbiM503DiskusiProyekTest`: `Tests: 26 passed (316 assertions)` di SQLite dan di PostgreSQL.
- Uji mutasi (Tahap 3, sementara lalu dikembalikan): biaya Freelancer tidak dipotong dan penolakan porsi dimatikan menghasilkan `Tests: 7 failed, 1 skipped, 50 passed` pada `LaporanKendalaTest`. Service dipulihkan dengan `git checkout -- <berkas>`, dan `git diff app/` bersih.
- `npx eslint .` (tanpa `--fix`): exit 0, tanpa output.
- `npx tsc --noEmit` (Tahap 2): tidak ada error di berkas kendala/tagihan/escrow/dompet/rincian-bagi-dana/mutasi. Error yang ada berada di 7 berkas modul lain (auth, dashboard, lowongan, profil, verifikasi), di luar tugas ini.
- `npm run build`: `✓ built in 1.60s`.

Revisi review biaya Klien (2026-12-15, Tahap 2, sebelum commit pengguna):

- `DB_CONNECTION=sqlite DB_DATABASE=:memory: php artisan test tests/Feature/Modul6`: `Tests: 1 skipped, 173 passed (1564 assertions)` (yang di-skip: tes CHECK constraint khusus PostgreSQL).
- `DB_CONNECTION=pgsql DB_DATABASE=jobmate_ke23_uji php artisan test tests/Feature/Modul6`: `Tests: 174 passed (1573 assertions)`.
- Migrasi di DB uji PostgreSQL (`DB_CONNECTION=pgsql DB_DATABASE=jobmate_ke23_uji`): `migrate:fresh --seed --force` → `2026_12_15_100001_add_bagi_biaya_klien_to_laporan_kendala_table ... DONE`, `INFO  Seeding database.`; `migrate:rollback --step=1 --force` → `2026_12_15_100001_... DONE`; sisipkan 1 laporan Bagi Dana gaya lama (porsi 300.000, biaya F 15.000, refund 750.000); `migrate --force` → `DONE`; hasil `bagi_biaya_klien = "0.00"`, `bagi_porsi_klien = "750000.00"`. DB uji lalu di-`migrate:fresh --seed` (jumlah `laporan_kendala` = 0).
- `./vendor/bin/pint --test` pada berkas PHP yang diubah dan migrasi baru: `{"tool":"pint","result":"passed"}`. `npx eslint` pada tiga berkas TSX yang diubah: exit 0 tanpa keluaran. `npx tsc --noEmit`: tidak ada error di berkas kendala/tagihan/rincian-bagi-dana.

Revisi review (2026-12-15, Tahap 3, sebelum commit pengguna):

- Guard tes konkurensi (tanpa `migrate:fresh` di ketiga kasus):
  - `DB_CONNECTION=pgsql DB_DATABASE=jobmate_ke23_uji php artisan test --filter=KonkurensiKeputusanKendalaTest`: `Tests: 2 skipped (0 assertions)`, pesan "set RUN_PG_KONKURENSI=1 untuk menjalankannya".
  - `RUN_PG_KONKURENSI=1 DB_CONNECTION=sqlite DB_DATABASE=:memory: ...`: `2 skipped`, pesan "driver koneksi 'sqlite' adalah 'sqlite', bukan pgsql".
  - `RUN_PG_KONKURENSI=1 DB_CONNECTION=pgsql DB_DATABASE=jobmate_guard_cek ...` (nama sengaja bukan uji dan tidak ada, agar guard yang gagal hanya berujung galat koneksi): `2 skipped`, pesan "menolak migrate:fresh pada database bukan uji 'jobmate_guard_cek'".
- `RUN_PG_KONKURENSI=1 DB_CONNECTION=pgsql DB_DATABASE=jobmate_ke23_uji php artisan test --filter=KonkurensiKeputusanKendalaTest`: lolos 5 kali (1 run setelah perbaikan closure, 3 run berturut-turut, dan 1 run di verifikasi akhir): `2 passed (37 assertions)`, lalu `37`, `37`, `35`, `35` assertions, masing-masing sekitar 5,7 detik. Jumlah assertion berbeda karena pemenang skenario Bagi Dana vs Kembalikan Dana tidak tetap, sehingga cabang assert yang dijalankan berbeda.
- Uji mutasi (sementara, lalu dipulihkan dari salinan di scratchpad karena berkas punya perubahan docblock yang belum di-commit): tiga `lockForUpdate` awal di `putuskan()` dihapus. Hasilnya `Tests: 2 failed (16 assertions)` dengan pesan pihak kalah "Transisi status Dihentikan ke Dihentikan tidak diizinkan." alih-alih "sudah diputuskan". Setelah dipulihkan, `git diff` service hanya berisi perubahan docblock.
- `DB_CONNECTION=pgsql DB_DATABASE=jobmate_ke23_uji php artisan test tests/Feature/Modul6/LaporanKendalaTest.php --filter="urutan_lock|rollback_migrasi"`: `Tests: 2 passed (12 assertions)`. Di SQLite: `Tests: 1 skipped, 1 passed (10 assertions)`.
- `./vendor/bin/pint --test`: `{"tool":"pint","result":"passed"}`, exit 0.
- `DB_CONNECTION=sqlite DB_DATABASE=:memory: php artisan test`: `Tests: 4 skipped, 497 passed (3899 assertions)`, `Duration: 7.30s`.
- `DB_CONNECTION=pgsql DB_DATABASE=jobmate_ke23_uji php artisan test`: `Tests: 1 failed, 3 skipped, 497 passed (3902 assertions)`, `Duration: 22.57s`.
  - Yang gagal: `Tests\Feature\Modul2\KelolaAkunTest > admin terakhir tidak dapat dinonaktifkan` (`KelolaAkunTest.php:165`, `-StatusAkun (NONAKTIF) +StatusAkun (AKTIF)`). Ini kegagalan lama yang sama (bagian 7).
  - Yang di-skip: `unique constraint fallback does not return server error` (bukan Modul 6) dan 2 tes konkurensi (tanpa `RUN_PG_KONKURENSI`).
- Migrasi di DB uji PostgreSQL: `migrate:fresh --seed --force` → `2026_12_14_200001 ... DONE`, `2026_12_15_100001 ... DONE`, `INFO  Seeding database.`; `migrate:rollback --step=1` → `2026_12_15_100001 ... DONE`; `migrate` → `DONE`; `migrate:rollback --step=2` (tanpa data Bagi Dana) → `2026_12_15_100001 ... DONE`, `2026_12_14_200001 ... DONE`; `migrate` → keduanya `DONE`.
- `npx eslint .` (tanpa `--fix`): exit 0, tanpa output.
- `npm run build`: `✓ built in 1.53s`.

## 7. Catatan Sisa / Ketergantungan ke Modul Lain

- `Tests\Feature\Modul2\KelolaAkunTest::test_admin_terakhir_tidak_dapat_dinonaktifkan` masih gagal di PostgreSQL dan lolos di SQLite. Kegagalan ini sudah ada sebelum revisi KE-23 maupun revisi ini dan berada di luar Modul 6. Masih perlu diteruskan ke PIC Modul 2 / PM.
- Modul lain hanya dibaca: `App\Modules\Proyek\Models\Milestone` (status dan bobot, dengan `lockForUpdate` saat eksekusi) dan `ProyekService::hentikan()` (dipanggil, tidak diubah). Tidak ada berkas M5 yang diubah.
- Ringkasan dompet Admin "total dilepas" menghitung seluruh mutasi kredit, termasuk kredit Bagi Dana. Label tidak diubah agar tidak menambah lingkup.

## 8. Batasan dan Tindak Lanjut

- **Batasan yang diketahui**:
  - Uji manual di browser belum dilakukan oleh AI (lihat bagian 5).
  - Refund ke Klien tetap simulasi (tanpa mutasi), sama seperti Kembalikan Dana.
  - Pratinjau di halaman Admin memakai status milestone saat halaman dibuka. Nominal final dihitung ulang server saat disimpan, dengan milestone terkunci.
  - `lockForUpdate` tidak teruji nyata di SQLite (CI). Uji konkurensi nyata hanya ada di PostgreSQL lokal dan harus dijalankan manual dengan `RUN_PG_KONKURENSI=1` pada database `_uji`/`_test`. CI dan `php artisan test` biasa men-skip-nya.
  - Integrasi konfirmasi selesai M5 → `lepasDana()` dan alur refund lewat KE-20 belum tersambung (`lepasDana()` belum punya pemanggil di kode aplikasi). Tidak dikerjakan di revisi ini.
  - `origin/develop` maju 4 commit (PR #54) selama revisi review. `git merge origin/develop` belum dijalankan karena AI dilarang commit.
- **Tindak lanjut / PIC / target**:
  - Rumus biaya Klien mengikuti "ACC Galih 15 Des" sebagaimana disampaikan pengguna di prompt revisi; bukti tertulis (komentar review PR) dirujuk di PR, bukan di repo: Satriya.
  - Persetujuan tertulis PM (Galih) atas revisi ini secara keseluruhan: Satriya, sebelum merge ke `develop`.
  - Kegagalan `KelolaAkunTest` di PostgreSQL: PIC Modul 2 / PM.
