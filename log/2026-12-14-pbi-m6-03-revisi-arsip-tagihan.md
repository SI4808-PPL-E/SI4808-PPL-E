# Log Perubahan PBI

- **Tanggal**: 2026-12-14
- **Penulis (PIC)**: I Gede Satriya Pradnya Wiguna
- **Kode PBI / UC**: PBI-M6-03 (KE-23), revisi arsip tagihan / UC-28
- **Branch**: feat/satriya

---

## 1. Prompt, Konteks, dan Interaksi

Jam pasti tiap interaksi tidak tercatat. Semua terjadi pada 2026-12-14 dalam satu sesi Claude Code, berurutan seperti di bawah.

| Waktu | Pihak | Prompt / Permintaan | Konteks yang Diberikan | Respons / Keputusan | Tindakan / Bukti |
|---|---|---|---|---|---|
| 2026-12-14, sesi ini (1) | Pengguna | Revisi PBI-M6-03: arsip tagihan escrow (masukan dosen, sudah diajukan ke PM Galih). Kontrak 6 butir (siapa, status Dibatalkan/Kedaluwarsa, soft delete atau kolom, alasan Admin, filter dan pulihkan, larangan mutasi/kendala, Policy + Form Request, idempoten). Dikerjakan 4 tahap dengan jeda commit oleh pengguna; rencana dulu; jangan commit/push/PR, jangan sentuh hotspot, modul lain, atau package-lock.json; aturan perintah tes SQLite/PostgreSQL. | CLAUDE.md, AGENTS.md, docs/modul-6.md, kode `app/Modules/Pembayaran`, halaman tagihan dan admin/escrow, `TagihanEscrowTest`. | AI menemukan enum `StatusInvoice` tidak memiliki `Kedaluwarsa` (tagihan lewat tempo diubah scheduler menjadi `Dibatalkan`). AI bertanya dua hal. | Pertanyaan diajukan lewat dialog pilihan. |
| 2026-12-14, sesi ini (2) | Pengguna | Jawaban: (a) arsip hanya untuk `Dibatalkan`; (b) satu kolom `diarsipkan_pada`, arsip oleh siapa pun menyembunyikan dari daftar Klien dan daftar default Admin, daftar Freelancer tetap. | Opsi lain yang ditolak: Belum Dibayar lewat tempo ikut diarsipkan; menambah status enum `Kedaluwarsa`; menyembunyikan juga dari Freelancer. | Rencana 4 tahap ditulis dan disetujui pengguna. Alasan kolom alih-alih SoftDeletes dicatat di rencana. | Rencana disetujui. |
| 2026-12-14, sesi ini (3) | AI | Persiapan: `git fetch origin`, cek `origin/develop`, dan cek hook. | — | `HEAD..origin/develop` kosong, jadi merge tidak diperlukan. `core.hooksPath=.husky/_` dan `commit-msg` ada. | Output perintah di sesi. |
| 2026-12-14, sesi ini (4) | Pengguna / AI | Tahap 1 backend, lalu pengguna commit. | — | Lihat bagian 4. | Commit pengguna `9a012ad KE-23 feat(pembayaran): add invoice archive and restore backend`. |
| 2026-12-14, sesi ini (5) | Pengguna / AI | Tahap 2 React, lalu pengguna commit. | `npm run lint` memakai `eslint . --fix` ke seluruh repo. | Saat Tahap 2, AI memakai `npx eslint .` tanpa `--fix` agar tidak mengubah berkas di luar tugas. | Commit pengguna `483e373 KE-23 feat(pembayaran): add invoice archive UI for client and admin`. |
| 2026-12-14, sesi ini (6) | Pengguna / AI | Tahap 3 tes, lalu pengguna commit. | — | AI keliru menjalankan `DB_DATABASE=jobmate_ke23_uji php artisan test` tanpa `DB_CONNECTION=pgsql`. `phpunit.xml` memakai sqlite sehingga terbentuk berkas SQLite tak terlacak `jobmate_ke23_uji` di root repo. Berkas buatan AI itu dihapus, lalu tes diulang dengan `DB_CONNECTION=pgsql`. AI juga menjalankan uji mutasi sementara pada service untuk memastikan tes menangkap regresi, lalu service dikembalikan ke HEAD. | Commit pengguna `87f5848 KE-23 test(pembayaran): add invoice archive and restore feature tests`. |
| 2026-12-14, sesi ini (7) | Pengguna / AI | Tahap 4: docs, log, pint, test, lint, build. | — | Suite lengkap di PostgreSQL gagal 1 tes Modul2 (`KelolaAkunTest`). AI membuktikan kegagalan itu sudah ada sebelum revisi ini dengan menjalankan tes yang sama di worktree sementara pada commit `699ed30`; worktree lalu dihapus. | Bagian 6 dan 7. |
| 2026-12-15, sesi revisi review (1) | Pengguna | Revisi PR berdasarkan review PM Galih pada head `9d34e67`. Butir blocking KE-23: alasan arsip wajib untuk Admin **dan** Klien (`required|string|min:10|max:500`), dialog arsip Klien di `tagihan/index` dan `tagihan/show` menampilkan kolom alasan wajib, tes Klien tanpa alasan / alasan < 10 karakter ditolak, tes lama yang menerima alasan null diperbarui, docs dan log disamakan. Dikerjakan bertahap dengan jeda commit oleh pengguna. | Review Galih (diteruskan pengguna di prompt; teks review asli tidak terlampir di repo). | AI menyusun rencana 3 tahap (KE-23 alasan wajib, KE-28 biaya Klien, KE-28 lock/konkurensi/down()) dan disetujui pengguna. `git fetch origin`: `origin/develop` maju 4 commit (PR #54, modul 3, tidak menyentuh berkas tugas ini); merge tidak dijalankan karena pengguna melarang commit, dan dicatat sebagai tindak lanjut. | Rencana disetujui. |
| 2026-12-15, sesi revisi review (2) | AI | Tahap 1: KE-23 alasan wajib. | — | Request, service (`arsipkan()` kini menerima `string $alasan` wajib), dialog Klien, tes, docs, log. Semua tes lama yang mengirim arsip Klien tanpa alasan diberi alasan, karena Form Request kini menolaknya sebelum service (mis. tes status/mutasi/laporan kendala akan gagal di `alasan`, bukan di `tagihan`). | Bagian 6. |

## 2. Konteks dan Kriteria Penerimaan

- **Masalah / tujuan bisnis**: tagihan yang sudah batal menumpuk di daftar Klien. Dosen meminta fitur arsip tanpa menghapus data, dengan jejak audit, dan Admin dapat memulihkan.
- **Dokumen acuan**: docs/modul-6.md (PBI-M6-03, UC-28, catatan revisi 14 Desember 2026); CLAUDE.md (Aturan Keras 4, 5, 8; hotspot); prompt revisi pengguna (kontrak 6 butir).
- **Kriteria penerimaan**:
  - Klien mengarsipkan tagihan `Dibatalkan` miliknya, dan Admin mengarsipkan tagihan `Dibatalkan` mana pun. Status lain ditolak. "Kedaluwarsa" dipetakan ke `Dibatalkan` (keputusan pengguna).
  - Tidak ada hard delete. Arsip mengisi `diarsipkan_pada`.
  - Alasan wajib untuk Admin dan Klien (10–500 karakter; awalnya opsional untuk Klien, diubah atas review PM Galih 15 Desember 2026). Semua arsip dan pemulihan tercatat lewat `LogAktivitasService`, termasuk alasannya.
  - Arsip menyembunyikan tagihan dari daftar Klien. Admin punya filter Diarsipkan dan dapat memulihkan.
  - Tagihan dengan mutasi dompet atau laporan kendala ditolak.
  - Otorisasi lewat `InvoicePolicy`, input lewat Form Request, dan operasinya idempoten.

## 3. Ringkasan

- Kolom baru `invoice.diarsipkan_pada` (bukan SoftDeletes; alasannya di docs/modul-6.md).
- `TagihanEscrowService::arsipkan()` dan `pulihkan()` berjalan dalam transaksi dengan lock proyek → invoice. Cek di dalamnya: pemilik, sudah diarsipkan (idempoten tanpa log), status `Dibatalkan`, tanpa mutasi dompet, tanpa laporan kendala. Aksi dicatat sebagai `ARSIPKAN_TAGIHAN` / `PULIHKAN_TAGIHAN`.
- Daftar Klien menyaring tagihan yang diarsipkan. Daftar Admin default menyaringnya, dan `?arsip=1` hanya menampilkan tagihan arsip.
- UI: tombol Arsipkan dengan dialog konfirmasi beralasan wajib di daftar dan rincian tagihan Klien. Admin mendapat pil filter Diarsipkan serta tombol Arsipkan (alasan wajib) dan Pulihkan (tanpa alasan).
- 17 feature test (16 awal + 1 tes alasan wajib Klien dari revisi review).

## 4. Berkas & Tabel yang Berubah

### Tabel Database (Migrations / Seeders)
- `database/migrations/2026_12_14_100001_add_diarsipkan_pada_to_invoice_table.php`: `invoice.diarsipkan_pada` timestamp nullable. `down()` menghapus kolom.
- Seeder tidak berubah.

### Backend (Models, Services, Controllers, Form Requests, Policies)
- `app/Modules/Pembayaran/Models/Invoice.php`: `diarsipkan_pada` (fillable, cast datetime).
- `app/Modules/Pembayaran/Services/TagihanEscrowService.php`: `arsipkan()`, `pulihkan()`, `daftarUntuk()` (saringan khusus Klien), `daftarAdmin(?StatusInvoice, bool $diarsipkan = false, int $perPage = 15)`.
- `app/Modules/Pembayaran/Policies/InvoicePolicy.php`: `arsipkan()`, `pulihkan()`.
- `app/Modules/Pembayaran/Requests/ArsipkanTagihanRequest.php` (baru; revisi review: `alasan` `required` untuk semua peran), `PulihkanTagihanRequest.php` (baru).
- `TagihanEscrowService::arsipkan(User $aktor, Invoice $invoice, string $alasan)`: revisi review, parameter alasan tidak lagi opsional.
- `app/Modules/Pembayaran/Controllers/TagihanController.php`: `arsip()`, flag `dapat_diarsipkan`, `diarsipkan_pada`, `izin.arsip`.
- `app/Modules/Pembayaran/Controllers/AdminEscrowController.php`: filter `arsip`, `arsip()`, `pulihkan()`.
- `routes/modul6.php`: `tagihan.arsip` (Klien), `admin.escrow.arsip`, `admin.escrow.pulihkan` (Admin).

### Frontend (Pages, Components, Types)
- `resources/js/components/pembayaran/arsip-tagihan-dialog.tsx` (baru): dialog konfirmasi bersama. Kolom alasan tampil dan wajib bila `wajibAlasan` (arsip Klien dan Admin); dialog Pulihkan Admin tanpa alasan.
- `resources/js/pages/tagihan/index.tsx`, `resources/js/pages/tagihan/show.tsx` (revisi review: `wajibAlasan`), `resources/js/pages/admin/escrow/index.tsx`.
- `resources/js/types/index.ts` tidak diubah.

### Tes dan Dokumentasi
- `tests/Feature/Modul6/ArsipTagihanTest.php` (baru, 17 tes). Revisi review: tes baru `test_klien_wajib_mengisi_alasan_minimal_sepuluh_karakter`; tes `test_klien_mengarsipkan_tagihan_dibatalkan_miliknya` kini meng-assert alasan tercatat (sebelumnya null); semua arsip Klien di tes lain mengirim alasan.
- `docs/modul-6.md`: butir arsip di UC-28, kolom skema `invoice`, dan blok catatan revisi.

## 5. Cara Uji Manual

AI tidak menjalankan uji manual di browser pada sesi ini. Langkah berikut untuk pengguna dan reviewer.

### Alur Normal (Happy Path)
1. Login sebagai Klien yang punya tagihan `Belum Dibayar`, buka **Tagihan Escrow → Rincian**, lalu **Batalkan Tagihan**.
2. Di rincian tagihan yang kini `Dibatalkan`, klik **Arsipkan Tagihan**, isi alasan minimal 10 karakter, lalu konfirmasi. Halaman kembali ke daftar, tagihan tidak tampil, dan pesan sukses muncul.
3. Login sebagai Admin, buka **Pantau Escrow**. Tagihan tersebut tidak ada di daftar default. Klik pil **Diarsipkan**: tagihan tampil dengan tanggal arsip.
4. Klik **Pulihkan** lalu konfirmasi. Tagihan kembali muncul di daftar Klien.
5. Sebagai Admin, klik **Arsipkan** pada tagihan `Dibatalkan`, isi alasan minimal 10 karakter, lalu konfirmasi.

### Alur Gagal (Sad/Edge Path)
1. Klien atau Admin mengisi alasan kurang dari 10 karakter (atau kosong): tombol nonaktif. Bila dikirim langsung ke server, muncul pesan "Alasan pengarsipan minimal 10 karakter."
2. Tagihan berstatus selain `Dibatalkan` tidak menampilkan tombol Arsipkan. Request langsung ditolak dengan pesan validasi `tagihan`.
3. Klien lain yang membuka URL arsip mendapat 403. Freelancer juga 403. Tamu diarahkan ke login.
4. Tagihan yang proyeknya memiliki laporan kendala, atau yang punya mutasi dompet, ditolak dengan pesan validasi.

## 6. Hasil Uji dan Bukti Validasi

Dijalankan pada 2026-12-14 setelah commit `87f5848`, dengan perubahan docs/log ini belum di-commit.

- `./vendor/bin/pint --test`: `{"tool":"pint","result":"passed"}`, exit 0.
- `DB_DATABASE=jobmate_ke23_uji php artisan migrate:fresh --seed --force` (PostgreSQL): `Dropping all tables ... DONE`, `2026_12_14_100001_add_diarsipkan_pada_to_invoice_table ... DONE`, `INFO  Seeding database.`, exit 0.
- `DB_CONNECTION=sqlite DB_DATABASE=:memory: php artisan test`: `Tests: 484 passed (3561 assertions)`, `Duration: 6.99s`.
- `DB_CONNECTION=pgsql DB_DATABASE=jobmate_ke23_uji php artisan test`: `Tests: 1 failed, 1 skipped, 482 passed (3553 assertions)`, `Duration: 23.90s`.
  - Tes yang gagal: `Tests\Feature\Modul2\KelolaAkunTest > admin terakhir tidak dapat dinonaktifkan`, `Failed asserting that two variables reference the same object. -StatusAkun (NONAKTIF) +StatusAkun (AKTIF)` di `tests/Feature/Modul2/KelolaAkunTest.php:165`.
  - Kegagalan ini sudah ada sebelum revisi: tes yang sama di worktree sementara pada `699ed30` (sebelum revisi KE-23 ini, tanpa migrasi `diarsipkan_pada`) dengan `DB_CONNECTION=pgsql DB_DATABASE=jobmate_ke23_uji` juga gagal (`Tests: 1 failed (2 assertions)`). Lihat bagian 7.
- `DB_CONNECTION=pgsql DB_DATABASE=jobmate_ke23_uji php artisan test tests/Feature/Modul6` (Tahap 3): `Tests: 161 passed (1236 assertions)`, `Duration: 8.68s`.
- `DB_CONNECTION=sqlite DB_DATABASE=:memory: php artisan test tests/Feature/Modul6/ArsipTagihanTest.php` (Tahap 3): `Tests: 16 passed (197 assertions)`.
- Uji mutasi (Tahap 3, sementara lalu dikembalikan): cek mutasi dompet dan cek idempoten di `arsipkan()` dimatikan, hasilnya `Tests: 2 failed, 14 passed (188 assertions)`. Yang gagal adalah dua tes yang menjaga bagian itu. Service dipulihkan dengan `git checkout` dan `git diff` bersih.
- `npm run lint` (`eslint . --fix`): exit 0, tanpa perubahan berkas (`git status` hanya menampilkan docs/log).
- `npm run build`: `✓ built in 1.63s`.

Revisi review PM Galih (2026-12-15, Tahap 1, sebelum commit pengguna):

- `DB_CONNECTION=sqlite DB_DATABASE=:memory: php artisan test tests/Feature/Modul6/ArsipTagihanTest.php`: `Tests: 17 passed (208 assertions)`, `Duration: 0.49s`.
- `DB_CONNECTION=pgsql DB_DATABASE=jobmate_ke23_uji php artisan test tests/Feature/Modul6/ArsipTagihanTest.php`: `Tests: 17 passed (208 assertions)`, `Duration: 1.12s`.
- `DB_CONNECTION=sqlite DB_DATABASE=:memory: php artisan test` untuk `ArsipTagihanTest`, `LaporanKendalaTest`, `TagihanEscrowTest`: `Tests: 1 skipped, 100 passed (1158 assertions)` (yang di-skip: tes CHECK constraint khusus PostgreSQL).
- Perintah yang sama dengan `DB_CONNECTION=pgsql DB_DATABASE=jobmate_ke23_uji`: `Tests: 101 passed (1165 assertions)`.
- `./vendor/bin/pint --test` pada berkas PHP yang diubah: `{"tool":"pint","result":"passed"}`. `npx eslint` pada tiga berkas TSX yang diubah: exit 0 tanpa keluaran.
- Suite lengkap, `npx eslint .`, dan `npm run build` dijalankan di akhir Tahap 3 revisi review (lihat log KE-28 `2026-12-14-pbi-m6-05-revisi-bagi-dana.md`).

## 7. Catatan Sisa / Ketergantungan ke Modul Lain

- `Tests\Feature\Modul2\KelolaAkunTest::test_admin_terakhir_tidak_dapat_dinonaktifkan` gagal di PostgreSQL, tetapi lolos di SQLite. Kegagalannya sudah ada sebelum revisi ini dan berada di luar Modul 6, jadi tidak diubah. Perlu diteruskan ke PIC Modul 2 / PM.
- Modul lain hanya dibaca: `App\Modules\Kendala\Models\LaporanKendala` di `TagihanEscrowService::arsipkan()`. Tidak ada berkas modul lain yang diubah.
- Ringkasan escrow per status (Admin) dan `DashboardService` tetap menghitung tagihan yang diarsipkan karena datanya masih ada.

## 8. Batasan dan Tindak Lanjut

- **Batasan yang diketahui**:
  - Uji manual di browser belum dilakukan oleh AI (lihat bagian 5).
  - Klien tidak dapat membatalkan arsip sendiri; hanya Admin yang dapat memulihkan, sesuai kontrak.
  - Klien yang membuka URL rincian tagihan arsip tetap dapat melihatnya (read-only, dengan lencana Diarsipkan).
  - Kondisi "Dibatalkan tetapi punya mutasi dompet atau laporan kendala" tidak terbentuk lewat alur normal. Cek ini bersifat defensif, dan tesnya memakai fixture langsung.
- **Tindak lanjut / PIC / target**:
  - Persetujuan tertulis PM (Galih) atas revisi ini: Satriya, sebelum merge ke `develop`.
  - Kegagalan `KelolaAkunTest` di PostgreSQL: PIC Modul 2 / PM.
  - `origin/develop` maju 4 commit (PR #54) saat revisi review; `git merge origin/develop` belum dijalankan karena AI dilarang commit. Pengguna menjalankan merge sebelum push.
