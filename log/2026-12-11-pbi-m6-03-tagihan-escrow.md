# Log Perubahan PBI

- **Tanggal**: 2026-12-11
- **Penulis (PIC)**: I Gede Satriya Pradnya Wiguna
- **Kode PBI / UC**: PBI-M6-03 (KE-23) / UC-28, UC-29; NFR-15
- **Branch**: feat/satriya

---

## 1. Prompt, Konteks, dan Interaksi

Jam pasti tiap interaksi tidak tercatat; semua terjadi pada 2026-12-11 dalam satu sesi Claude Code, berurutan seperti di bawah.

| Waktu | Pihak | Prompt / Permintaan | Konteks yang Diberikan | Respons / Keputusan | Tindakan / Bukti |
|---|---|---|---|---|---|
| 2026-12-11, sesi ini (1) | Pengguna | Kerjakan PBI-M6-03 bertahap (7 tahap), berhenti tiap tahap untuk commit sendiri; tunjukkan rencana dulu; jangan commit/push/PR, jangan ubah hotspot, file modul lain, atau package-lock.json. | CLAUDE.md, AGENTS.md, docs/00-*, docs/modul-4/5/6.md, log/TEMPLATE.md, contoh modul Ulasan dan Pengumuman. | AI membaca dokumen dan kode, lalu mengajukan tiga pertanyaan keputusan. | Rencana tertulis dan disetujui pengguna. |
| 2026-12-11, sesi ini (2) | Pengguna / AI | Tiga keputusan: lokasi scheduler, akses Freelancer, kolom snapshot. | `routes/console.php` bukan file Modul 6; docs UC-28 menyebut Freelancer dapat melihat tagihan, prompt hanya menyebut Klien + Admin; skema docs belum punya kolom persen. | Pengguna memilih: edit `routes/console.php`; Freelancer ikut docs (read-only); tambah kolom snapshot dan perbarui docs lebih dulu. | Dicatat di rencana dan di log ini. |
| 2026-12-11, sesi ini (3) | AI | Tahap 0: `git fetch` + `git merge origin/develop`. | develop maju 8 commit (M4 Dimas, Proposal V02, sinkron tiket). | Merge tanpa konflik. Ditemukan `PenerbitanTagihanGateway` (M4-04, default 503) dan usulan kontrak `TagihanEscrowService::terbitkanUntukProyek(int, int): int`; konflik PIC M6-05 di docs sudah diselesaikan develop (Satriya, KE-28); Proposal V02 menamai enum `StatusInvoice`. | Nama service dan enum diselaraskan dengan usulan tersebut. |
| 2026-12-11, sesi ini (4) | Pengguna | Koreksi Tahap 1: catatan PBI-M6-03 jangan disisipkan di tengah tabel skema. | Edit docs/modul-6.md pertama ditolak. | Baris invoice tetap diganti; blok catatan dipindah ke bawah tabel (setelah baris pengumuman). | docs/modul-6.md. |
| 2026-12-11, sesi ini (5) | Pengguna / AI | Tahap 1-6 dikerjakan; pengguna commit sendiri setelah tiap tahap. | — | Lihat bagian 4 dan 6. | Commit oleh pengguna (KE-23). |
| 2026-12-11, sesi ini (6) | Pengguna / AI | Menu Tagihan tidak terlihat oleh Klien/Freelancer karena navigasi mereka di-hardcode di komponen bersama modul lain. | `jobmate-proyek-shell.tsx`, `dynamic-island-nav.tsx`. | Pengguna memilih koordinasi dengan PM (tidak mengubah berkas modul lain). | Dicatat di bagian 7. |
| 2026-12-11, sesi ini (7) | Pengguna / AI | Jadwal scheduler: rencana awal setiap 5 menit, diusulkan `everyMinute` mengikuti scheduler lamaran Dimas. | `routes/console.php`. | Pengguna menyetujui `everyMinute`. | `schedule:list` dan tes jadwal. |
| 2026-12-11, sesi ini (8) | Pengguna / AI | Tahap 7: verifikasi PostgreSQL. | DB `.env` (`jobmate`) tidak boleh dikosongkan. | Pengguna mengizinkan membuat DB baru `jobmate_ke23_uji`. | `createdb jobmate_ke23_uji`; hasil di bagian 6. |

## 2. Konteks dan Kriteria Penerimaan

- **Masalah / tujuan bisnis**: Klien perlu melihat tagihan dan menyetor dana escrow (simulasi) agar proyek terdanai sebelum dikerjakan. Tagihan diterbitkan sistem saat lamaran Freelance dikonfirmasi (M4-04) dan dibatalkan otomatis bila tidak disetor dalam batas waktu.
- **Dokumen acuan**: docs/modul-6.md (PBI-M6-03, UC-28, UC-29, Aturan Transaksi Keuangan); docs/00-integrasi.md §3-4 (K04, K07, urutan lock); docs/00-keputusan-pm.md §3 (biaya 5%/5%, batas setoran 48 jam); docs/modul-4.md dan docs/modul-5.md (ketergantungan); Proposal V02 (nama `StatusInvoice`).
- **Kriteria penerimaan**:
  - Tagihan = nominal proyek + biaya Klien; persen dan batas waktu dibaca dari `ConfigurationService`, tanpa hardcode.
  - Klien pemilik menyetor -> `Dana Ditahan`, proyek `Berjalan` lewat `ProyekService::aktifkan()`.
  - Klien membatalkan tagihan `Belum Dibayar` -> proyek `Dibatalkan`; pembatalan setelah setor ditolak (3a).
  - Tagihan lewat batas dibatalkan scheduler beserta proyeknya (6a), tanpa notifikasi.
  - Transaksi atomik dengan `lockForUpdate`; satu tagihan tidak diproses ganda.
  - Klien dan Freelancer melihat tagihan miliknya; Admin memantau seluruh tagihan.
  - Perubahan penting tercatat di `log_aktivitas`.

## 3. Ringkasan

- Modul baru `app/Modules/Pembayaran` dengan tabel `invoice` (NUMERIC(15,2), snapshot persen, CHECK constraint di PostgreSQL).
- `TagihanEscrowService`:
  - `terbitkanTagihan()` / `terbitkanUntukProyek()` untuk M4-04, idempoten.
  - `setor()` idempoten (setoran ulang tidak diproses).
  - `batalkanOlehKlien()` dan `batalkanKedaluwarsa()`.
  - Urutan lock proyek -> invoice; aritmetika bcmath.
- Halaman Inertia:
  - Daftar dan rincian tagihan untuk Klien (setor/batal dengan modal konfirmasi) dan Freelancer (lihat saja).
  - Pantau Escrow untuk Admin (ringkasan per status, filter, tabel).
- Command `tagihan:batalkan-kedaluwarsa` dijadwalkan setiap menit.
- Seeder demo idempoten.
- 26 feature test.

## 4. Berkas & Tabel yang Berubah

### Tabel Database (Migrations / Seeders)
- `database/migrations/2026_12_11_100001_create_invoice_table.php`:
  - Tabel `invoice` dengan `proyek_id` unik, FK RESTRICT.
  - Kolom nominal, biaya, dan total NUMERIC(15,2); `persen_biaya_klien` dan `persen_biaya_freelancer` NUMERIC(5,2).
  - Kolom waktu: `jatuh_tempo`, `waktu_bayar`, `waktu_lepas`, `waktu_kembali`, `waktu_batal`; serta `status` dan index (`status`, `jatuh_tempo`).
  - PostgreSQL: CHECK status, nominal, persen, dan `total = nominal_proyek + biaya_klien`.
  - Nomor `100001` dipakai karena `000001`-`000003` pada tanggal yang sama sudah dipakai migrasi M4.
- `database/seeders/PbiM603TagihanEscrowSeeder.php`:
  - Memanggil `PengaturanSistemSeeder` dan `PbiM501Seeder`; membuat akun Admin demo (`admin@jobmate.test`, kata sandi [REDACTED]).
  - Empat skenario: tagihan aktif pada proyek M501, tagihan aktif demo, tagihan lewat batas (khusus demo, `jatuh_tempo` dimundurkan), dan tagihan sudah disetor.
  - Belum didaftarkan di `DatabaseSeeder` (hotspot).
- `docs/modul-6.md`: baris skema `invoice` diperbarui; catatan PBI-M6-03 di bawah tabel skema.

### Backend (Models, Services, Controllers, Form Requests, Policies)
- `app/Modules/Pembayaran/Enums/StatusInvoice.php`
- `app/Modules/Pembayaran/Models/Invoice.php`
- `app/Modules/Pembayaran/Services/TagihanEscrowService.php`
- `app/Modules/Pembayaran/Policies/InvoicePolicy.php` (ditemukan otomatis; `AppServiceProvider` tidak diubah)
- `app/Modules/Pembayaran/Requests/SetorTagihanRequest.php`, `BatalkanTagihanRequest.php`
- `app/Modules/Pembayaran/Controllers/TagihanController.php`, `AdminEscrowController.php`
- `routes/modul6.php`: `tagihan.index`, `tagihan.show` (Klien, Freelancer); `tagihan.setor`, `tagihan.batal` (Klien); `admin.escrow.index` (Admin).
- `routes/console.php` (file bersama, diubah atas persetujuan pengguna): command dan jadwal `tagihan:batalkan-kedaluwarsa` (`everyMinute`, `withoutOverlapping`).

### Frontend (Pages, Components, Types)
- `resources/js/components/pembayaran/tagihan-ui.tsx`: badge status, format rupiah/persen/waktu, paginasi.
- `resources/js/pages/tagihan/index.tsx`, `resources/js/pages/tagihan/show.tsx`
- `resources/js/pages/admin/escrow/index.tsx`
- `resources/js/config/navigation/modul6.ts`: menu "Tagihan" (Klien, Freelancer) dan "Pantau Escrow" (Admin).
- `resources/js/types/index.ts` tidak diubah; tipe halaman lokal per berkas.

### Tes
- `tests/Feature/Modul6/TagihanEscrowTest.php` (26 tes).

## 5. Cara Uji Manual

Siapkan data di DB uji: `php artisan migrate:fresh --seed` lalu `php artisan db:seed --class=PbiM603TagihanEscrowSeeder`. Akun demo: `klien@jobmate.test`, `freelancer@jobmate.test`, `admin@jobmate.test` (kata sandi [REDACTED], lihat seeder).

### Alur Normal (Happy Path)
1. Login sebagai Klien, buka `/tagihan` (lewat URL; lihat bagian 7 soal menu). Terlihat 4 tagihan dengan status masing-masing.
2. Buka tagihan berstatus "Belum Dibayar" yang belum lewat batas, periksa rincian: nominal, biaya Klien 5%, total, dan batas setoran.
3. Klik **Setor Dana (Simulasi)**, lalu konfirmasi di modal. Status menjadi "Dana Ditahan" dan status proyek "Berjalan".
4. Buka tagihan aktif lain, klik **Batalkan Tagihan**, lalu konfirmasi. Tagihan dan proyek menjadi "Dibatalkan".
5. Login sebagai Freelancer, buka `/tagihan`. Tagihan yang sama terlihat tanpa tombol aksi.
6. Jalankan `php artisan tagihan:batalkan-kedaluwarsa`. Tagihan yang lewat batas menjadi "Dibatalkan" beserta proyeknya.
7. Login sebagai Admin, buka **Pantau Escrow**. Ringkasan per status dan filter tampil.

### Alur Gagal (Sad/Edge Path)
1. Kirim ulang setoran pada tagihan yang sudah disetor. Muncul pesan "sudah disetor sebelumnya" dan tidak ada proses kedua.
2. Batalkan tagihan yang sudah disetor. Ditolak dengan pesan "Tagihan sudah disetor sehingga tidak dapat dibatalkan."
3. Tagihan yang lewat batas menampilkan label "Lewat batas setoran" dan tombol setor tidak tersedia; setoran lewat request langsung ditolak.
4. Klien lain atau Freelancer lain membuka `/tagihan/{id}`: 403. Klien/Freelancer membuka `/admin/escrow`: 403.

## 6. Hasil Uji dan Bukti Validasi

Semua perintah di bawah dijalankan pada 2026-12-11 di mesin pengembang. PostgreSQL yang dipakai adalah DB baru `jobmate_ke23_uji` (PostgreSQL 16.16, Homebrew); DB `.env` (`jobmate`) tidak disentuh.

- `php artisan test --filter=TagihanEscrowTest`: `Tests: 26 passed (229 assertions)`. Percobaan pertama: 2 gagal karena perbandingan waktu di tes memakai mikrodetik, padahal kolom tersimpan dengan presisi detik; tes diperbaiki, kode aplikasi tidak berubah.
- `php artisan test` (seluruh suite, SQLite): `Tests: 310 passed (1971 assertions)`.
- `./vendor/bin/pint --test`: `{"tool":"pint","result":"passed"}`, exit 0.
- `npm run lint` (`eslint . --fix`): exit 0; `git status` bersih setelahnya.
- `npm run build`: `✓ built in 1.49s`.
- `npx tsc --noEmit`: 0 error pada berkas M6-03; 15 error di berkas modul lain sudah ada sebelum perubahan ini (log M4-04 mencatat 14).
- `DB_DATABASE=jobmate_ke23_uji php artisan migrate:fresh --seed`: berhasil; `migrate:status` menunjukkan 31 migrasi `Ran`, termasuk `2026_12_11_100001_create_invoice_table`.
- Seeder `PbiM603TagihanEscrowSeeder` dijalankan dua kali di PostgreSQL: tetap 5 proyek dan 4 invoice.
- Tipe kolom PostgreSQL (`information_schema`): nominal/biaya/total `numeric(15,2)`, persen `numeric(5,2)`. Constraint: `invoice_status_check`, `invoice_nominal_check`, `invoice_persen_check`, `invoice_total_check`, FK `ON DELETE RESTRICT`, `UNIQUE (proyek_id)`.
- Uji constraint manual (psql): `total + 1` ditolak `invoice_total_check`; status `Lunas` ditolak `invoice_status_check`; hapus proyek bertagihan ditolak FK `invoice_proyek_id_foreign`.
- **Uji konkurensi PostgreSQL** (dua proses PHP terpisah, mulai bersamaan, lock ditahan 0,3 detik per query `for update`):
  - Dua setor bersamaan pada invoice #2: `[B] OK sudahDiproses=false (0.95s)`, `[A] OK sudahDiproses=true (1.57s)`. `SETOR_ESCROW` tercatat 1 kali.
  - Setor dan batal bersamaan pada invoice #1: `[B] batal OK (0.98s)`, `[A] setor -> ValidationException: Tagihan berstatus Dibatalkan tidak dapat disetor. (1.62s)`. Hasil akhir: tagihan dan proyek Dibatalkan, tidak tercatat setoran.
  - Skrip uji sementara berada di scratchpad dan sudah dihapus; tidak masuk repo.
- `tagihan:batalkan-kedaluwarsa` di PostgreSQL: pertama `dibatalkan: 1.` (invoice #3 dan proyeknya Dibatalkan), kedua `dibatalkan: 0.`
- `php artisan schedule:list`: `* * * * *  php artisan tagihan:batalkan-kedaluwarsa`.
- Kandidat perbaikan PR #45 memindahkan handler kedaluwarsa ke command Artisan yang ditemukan otomatis. `routes/console.php` hanya menjadwalkannya; service pembayaran tetap mengatur transaksi dan status. Preview tiga arah terhadap `develop` `4635056` dan PR `826a2d4` tidak berkonflik dan memuat keempat jadwal tepat sekali. Pada worktree kandidat, migrasi PostgreSQL disposable selesai, `schedule:list` menampilkan jadwal tagihan tiap menit, `TagihanEscrowTest` menghasilkan 26 tes dan 229 asersi tanpa skip, serta Pint lulus. Preview bukan merge PR.
- Halaman React belum diperiksa visual di browser; render props diuji lewat Inertia assertion di feature test.
- UAT oleh anggota kedua: belum dilakukan.

## 7. Catatan Sisa / Ketergantungan ke Modul Lain

- **M4-04 (Dimas)**: `PenerbitanTagihanGateway::terbitkanUntukProyek()` masih melempar 503. Provider sekarang tersedia sebagai `App\Modules\Pembayaran\Services\TagihanEscrowService::terbitkanUntukProyek(int $proyekId, int $aktorUserId): int` (sesuai usulan di 00-integrasi.md §3). Perilakunya:
  - Idempoten per proyek.
  - Melempar `ValidationException` bila proyek bukan Menunggu Pendanaan atau konfigurasi hilang.
  - Ikut rollback transaksi pemanggil (tes `test_terbitkan_ikut_rollback_bila_transaksi_pemanggil_gagal`).
  - Gateway M4 tidak diubah; integrasinya pekerjaan Dimas dan perlu review bersama.
- **Navigasi Klien/Freelancer (PM)**: menu di `modul6.ts` hanya tampil di sidebar `AppLayout` (Admin). Usulan untuk PM/pemilik komponen:
  - Tambahkan item "Tagihan" (`/tagihan`) di `resources/js/components/dynamic-island-nav.tsx` dan `resources/js/components/proyek/jobmate-proyek-shell.tsx`, serta nilai `'tagihan'` pada tipe `activeNav` shell.
  - Tab "Tagihan" di `resources/js/layouts/JobMateDashboardLayout.tsx` mengarah ke `/dompet`, bukan `/tagihan`.
  - Ketiganya tidak diubah oleh PBI ini.
- **DatabaseSeeder (PM)**: `PbiM603TagihanEscrowSeeder` (dan `PengaturanSistemSeeder`) belum terdaftar. Usulan: daftarkan setelah review.
- **M5 (Galih)**:
  - Proyek "Berjalan" dari `PbiM501Seeder` tidak memiliki tagihan (fixture lama); tidak dibuatkan invoice di luar service.
  - Status proyek hanya diubah lewat `ProyekService::aktifkan()` / `batalkan()`.
- **M6-04 / M6-05 (Satriya)**: kolom `waktu_lepas`, `waktu_kembali`, dan snapshot `biaya_freelancer` disiapkan untuk pelepasan dan pengembalian dana; urutan lock proyek -> invoice harus dipertahankan.
- **Aturan FK RESTRICT** pada `invoice.proyek_id` mengikuti usulan 00-integrasi.md §2 dan masih menunggu review PIC terkait. Akibatnya, menghapus akun Klien/Freelancer yang proyeknya punya tagihan akan ditolak database.

## 8. Batasan dan Tindak Lanjut

- **Batasan yang diketahui**:
  - Uji konkurensi PostgreSQL dilakukan manual dengan dua proses, bukan tes otomatis di CI (CI memakai SQLite).
  - Tampilan halaman belum diperiksa di browser.
  - Klien/Freelancer belum punya menu menuju `/tagihan` di navigasi mereka.
  - Data demo tagihan lewat batas memakai `jatuh_tempo` yang dimundurkan langsung oleh seeder; setelah dibatalkan scheduler, demo ulang membutuhkan `migrate:fresh` di DB uji.
  - Merge `origin/develop` ke `feat/satriya` dilakukan sebelum Tahap 1 dan menjadi commit merge lokal.
- **Tindak lanjut / PIC / target**:
  - Satriya: UAT bersama 1 anggota lain dan cek visual halaman sebelum PR; buka PR `[KE-23] PBI-M6-03: Tagihan dan Setoran Dana Escrow (Simulasi)` ke `develop`.
  - Dimas: ganti gateway M4 ke provider M6 dan uji konfirmasi Freelance end-to-end.
  - PM (Galih): putuskan penambahan menu Tagihan di komponen navigasi bersama dan pendaftaran seeder di `DatabaseSeeder`; review FK RESTRICT bersama PIC terkait.
