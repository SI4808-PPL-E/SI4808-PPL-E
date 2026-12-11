# Log Perubahan PBI

- **Tanggal**: 2026-12-11
- **Penulis (PIC)**: I Gede Satriya Pradnya Wiguna
- **Kode PBI / UC**: PBI-M6-04 (KE-27) / UC-24, UC-30; FR-M6-03; NFR-15
- **Branch**: feat/satriya

---

## 1. Prompt, Konteks, dan Interaksi

Jam tiap interaksi tidak tercatat. Semua terjadi pada 2026-12-11 dalam satu sesi Claude Code, dengan urutan seperti di bawah.

| Waktu | Pihak | Prompt / Permintaan | Konteks yang Diberikan | Respons / Keputusan | Tindakan / Bukti |
|---|---|---|---|---|---|
| 2026-12-11, sesi ini (1) | Pengguna | Kerjakan PBI-M6-04 dalam 7 tahap dan berhenti tiap tahap agar pengguna commit sendiri. Tunjukkan rencana dulu. Jangan commit/push/PR, jangan ubah hotspot, file modul lain, atau package-lock.json. | CLAUDE.md, AGENTS.md, docs/00-*, docs/modul-5.md, docs/modul-6.md, log M6-03 dan KE-20, serta kode `app/Modules/Pembayaran`. | AI membaca dokumen dan kode. Ditemukan dua pertentangan: (a) `GET /dompet` sudah ada di `routes/modul1.php` sebagai placeholder redirect ke dashboard; (b) kunci konfigurasi "minimal tarik saldo" tidak ada di ConfigurationService dan tidak disebut UC-30. | AI mengajukan dua pertanyaan keputusan. |
| 2026-12-11, sesi ini (2) | Pengguna | (a) Daftarkan `/dompet` di modul6.php dan catat bahwa placeholder modul1 harus dihapus PIC Modul 1. (b) Tanpa batas minimal; usulan kunci dicatat untuk Noval/PM. | Jawaban pilihan ganda. | Rencana ditulis. | Rencana disimpan. |
| 2026-12-11, sesi ini (3) | Pengguna | Koreksi rencana: pembuatan dompet Freelancer baru tidak boleh mengubah berkas di luar Modul 6 (RegisteredUserController, User, AppServiceProvider, modul Profil); dompet dibuat lazy + migrasi backfill. Seeder memakai ProyekService bila transisi Selesai tersedia. Minta daftar berkas di luar area Modul 6. | Rencana versi pertama ditolak pengguna. | Rencana diperbarui: `firstOrCreate` lazy, backfill, dan seeder tidak mengubah status proyek yang ada (transisi Selesai belum tersedia), tetapi membuat fixture proyek Selesai. | Rencana disetujui. |
| 2026-12-11, sesi ini (4) | AI | Langkah awal: `git fetch origin`, cek apakah develop sudah ter-merge, dan cek hook. | — | `origin/develop` (51ef8ee) sudah menjadi leluhur HEAD, jadi tidak perlu merge. `core.hooksPath=.husky/_`. | Output perintah di sesi. |
| 2026-12-11, sesi ini (5) | Pengguna / AI | Tahap 1–6 dikerjakan. Pengguna commit sendiri setelah tiap tahap. | — | Lihat bagian 4 dan 6. | Commit pengguna: `b236107`, `ab3792d`, `da1c7c0`, `e281b65`, `897dac6`, `71f3fc6`. |
| 2026-12-11, sesi ini (6) | AI | Tahap 3: uji `route:cache` terhadap rute `/dompet` yang bertumpuk. | — | `route("dompet")` melempar `RouteNotFoundException` setelah cache. Tidak ada kode yang memanggil nama itu. | Cache dihapus (`route:clear`). Dicatat di bagian 8. |
| 2026-12-11, sesi ini (7) | AI | Tahap 4: komponen bersama `resources/js/components/pembayaran/mutasi-dompet-tabel.tsx` ditambahkan di luar daftar berkas yang disepakati. | Tabel mutasi dipakai halaman Freelancer dan Admin. | Diberitahukan ke pengguna di akhir Tahap 4. | Berkas di folder komponen Modul 6 (M6-03). |
| 2026-12-11, sesi ini (8) | AI | Tahap 5: rumus biaya dibutuhkan seeder. | `TagihanEscrowService::hitungBiaya` sebelumnya private. | Dijadikan publik agar tidak ada rumus kedua. | Commit `897dac6`. |
| 2026-12-11, sesi ini (9) | AI | Tahap 7: uji konkurensi tarik saldo pertama keliru rancang. Saldo sudah 6,38 jt sehingga dua penarikan 2 jt memang sah. | — | Diulang dengan 2 × 1,5 jt terhadap saldo 2.387.500. | Hasil di bagian 6. |

## 2. Konteks dan Kriteria Penerimaan

- **Masalah / tujuan bisnis**: Freelancer perlu menerima dana proyek ke dompet virtual setelah Klien mengonfirmasi penyelesaian, dan dapat menarik saldo (simulasi). Pembayaran harus terjamin: atomik, tidak dobel, dan saldo tidak negatif. M5-02 (KE-20) menunggu provider pelepasan ini (log KE-20 §8).
- **Dokumen acuan**: docs/modul-6.md (PBI-M6-04, UC-24, UC-30, Aturan Transaksi Keuangan, skema `dompet`/`mutasi_dompet`); docs/modul-5.md (UC-23 memicu pelepasan satu kali saat proyek Selesai); docs/00-integrasi.md §2 K07, §4 (urutan lock proyek → invoice → dompet, tidak diproses dua kali); docs/00-keputusan-pm.md (biaya 5%); log M6-03.
- **Kriteria penerimaan**:
  - Pelepasan memotong biaya Freelancer (snapshot invoice), mengkredit dompet dengan nominal bersih, mengubah tagihan menjadi `Dilepas`, dan mencatat mutasi dengan `saldo_sesudah`, semuanya dalam satu transaksi. Bila gagal, dana tetap `Dana Ditahan`.
  - Satu tagihan tidak dapat dilepas dua kali.
  - Freelancer melihat saldo dan riwayat mutasi, lalu menarik saldo dengan nominal dan rekening tujuan. Penarikan yang melebihi saldo atau tidak valid ditolak (4a).
  - Saldo tidak pernah negatif. Mutasi dan perubahan saldo tercatat di `log_aktivitas`.
  - Persentase biaya tidak di-hardcode. Tidak ada notifikasi.
  - Akses: Freelancer hanya dompet miliknya; Admin memantau secara read-only.

## 3. Ringkasan

- **Tabel baru**:
  - `dompet`: 1:1 dengan `freelancer_profiles`, saldo NUMERIC(15,2), CHECK `saldo >= 0`, backfill dompet saldo 0 untuk Freelancer lama.
  - `mutasi_dompet`: `invoice_id` unik sebagai pengaman pelepasan ganda; CHECK tipe dan nominal.
- **Service `TagihanEscrowService::lepasDana(int $proyekId, ?int $aktorId = null)`** untuk dipanggil M5-02:
  - Urutan lock proyek → invoice → dompet.
  - Prasyarat: proyek `Selesai` dan invoice `Dana Ditahan`. Method ini tidak mengubah status proyek.
  - Idempoten: mengembalikan `sudahDiproses = true` bila tagihan sudah `Dilepas`.
- **Service `DompetService`**:
  - `dompetUntuk()` membuat dompet secara lazy.
  - `kredit()`.
  - `tarikSaldo()`.
  - Fungsi baca: `ringkasan()`, `riwayatMutasi()`, `daftarAdmin()`, `ringkasanAdmin()`.
- **Halaman Inertia**:
  - `/dompet` untuk Freelancer: saldo, ringkasan, riwayat, dan form tarik saldo dengan modal konfirmasi.
  - `/admin/dompet` dan `/admin/dompet/{dompet}` untuk Admin, read-only.
  - Rincian tagihan menampilkan waktu dana dilepas.
- **Seeder demo** `PbiM604DompetSeeder` yang idempoten.
- **Tes**: 49 feature test baru (18 pelepasan dana, 31 dompet termasuk 9 kasus data provider).

## 4. Berkas & Tabel yang Berubah

### Tabel Database (Migrations / Seeders)
- `database/migrations/2026_12_11_200001_create_dompet_table.php`: tabel `dompet`. FK `freelancer_profile_id` unik CASCADE (agar hapus akun Freelancer tidak gagal). `saldo` NUMERIC(15,2) default 0. CHECK `saldo >= 0` (PostgreSQL). Backfill `INSERT ... WHERE NOT EXISTS`.
- `database/migrations/2026_12_11_200002_create_mutasi_dompet_table.php`: tabel `mutasi_dompet`. FK `dompet_id` CASCADE. `invoice_id` nullable unik RESTRICT. `tipe`, `nominal`, `saldo_sesudah` NUMERIC(15,2), `keterangan`, index (`dompet_id`, `id`). PostgreSQL: CHECK tipe IN (`kredit`, `debit`), `nominal > 0`, `saldo_sesudah >= 0`.
- `database/seeders/PbiM604DompetSeeder.php`: tidak didaftarkan di DatabaseSeeder. Memanggil `PbiM603TagihanEscrowSeeder`, membuat satu fixture proyek `Selesai` (harga 2.750.000) dengan tagihan `Dana Ditahan` memakai snapshot biaya dari ConfigurationService. Setelah itu memanggil `lepasDana()`, lalu satu `tarikSaldo()` 500.000 bila belum ada debit. Status proyek lain tidak diubah.
- `database/factories/DompetFactory.php` (state `bersaldo()`) dan `database/factories/MutasiDompetFactory.php` (state `kredit()`, `debit()`).

### Backend (Models, Services, Controllers, Form Requests, Policies)
- `app/Modules/Pembayaran/Enums/TipeMutasi.php`.
- `app/Modules/Pembayaran/Models/Dompet.php`, `MutasiDompet.php`.
- `app/Modules/Pembayaran/Services/DompetService.php` (baru).
- `app/Modules/Pembayaran/Services/TagihanEscrowService.php`: `lepasDana()`, dependensi `DompetService`, `waktu_lepas` di data audit, dan `hitungBiaya()` menjadi publik.
- `app/Modules/Pembayaran/Requests/TarikSaldoRequest.php`: nominal desimal maks. 2 angka > 0; rekening hanya angka/spasi/strip, min. 4 digit, maks. 30 karakter; konfirmasi wajib. Pesan dalam Bahasa Indonesia.
- `app/Modules/Pembayaran/Policies/DompetPolicy.php`: `kelola` (Freelancer berprofil) dan `pantau` (Admin).
- `app/Modules/Pembayaran/Controllers/DompetController.php`, `AdminDompetController.php`.
- `app/Modules/Pembayaran/Controllers/TagihanController.php`: prop `waktu_lepas` pada rincian.
- `routes/modul6.php`: `GET /dompet` (`dompet.index`) dan `POST /dompet/tarik` untuk role Freelancer; `GET /admin/dompet` dan `GET /admin/dompet/{dompet}` untuk role Admin.

### Frontend (Pages, Components, Types)
- `resources/js/pages/dompet/index.tsx`.
- `resources/js/pages/admin/dompet/index.tsx`, `resources/js/pages/admin/dompet/show.tsx`.
- `resources/js/components/pembayaran/mutasi-dompet-tabel.tsx` (tabel mutasi + kartu ringkasan bersama).
- `resources/js/pages/tagihan/show.tsx`: baris "Dana dilepas".
- `resources/js/config/navigation/modul6.ts`: menu "Dompet" (Freelancer) dan "Pantau Dompet" (Admin).

### Dokumen dan Tes
- `docs/modul-6.md`: skema `dompet`/`mutasi_dompet` diperbarui, ditambah catatan PBI-M6-04 (dompet lazy, tanpa batas minimal tarik, usulan kontrak `lepasDana` untuk M5-02).
- `tests/Feature/Modul6/PelepasanDanaTest.php`, `tests/Feature/Modul6/DompetTest.php`.

Tidak diubah: berkas hotspot, `RegisteredUserController`, model User, AppServiceProvider, modul Profil, modul Proyek/ProyekService, ConfigurationService/PengaturanSistemSeeder, `routes/modul1.php`, DatabaseSeeder, package.json/package-lock.json.

## 5. Cara Uji Manual

Persiapan: `php artisan migrate` lalu `php artisan db:seed --class=PbiM604DompetSeeder`. Akun demo dari seeder M6-03/M5-01: `freelancer@jobmate.test`, `klien@jobmate.test`, `admin@jobmate.test`, kata sandi [REDACTED].

### Alur Normal (Happy Path)
1. Login sebagai Freelancer, lalu buka menu **Dompet** (`/dompet`). Saldo Rp2.112.500,00, total masuk Rp2.612.500,00, total ditarik Rp500.000,00, dan dua baris mutasi dengan saldo sesudah.
2. Klik "Lihat tagihan INV-…" pada mutasi kredit. Rincian tagihan berstatus `Dilepas` dan menampilkan baris "Dana dilepas".
3. Isi nominal `100000` dan rekening `1234 5678`, lalu klik **Tarik Saldo**. Modal menampilkan Rp100.000,00 ke `****5678`. Klik **Ya, tarik saldo**: muncul pesan sukses, saldo berkurang, dan mutasi debit baru muncul paling atas.
4. Login sebagai Admin, lalu buka **Pantau Dompet** (`/admin/dompet`). Ringkasan saldo beredar, dana dilepas, dan penarikan tampil. Klik "Lihat mutasi" untuk melihat riwayat dompet tersebut.
5. Login sebagai Freelancer baru yang belum punya dompet, lalu buka `/dompet`. Saldo Rp0,00, empty state riwayat, dan pesan bahwa penarikan belum bisa dilakukan.

### Alur Gagal (Sad/Edge Path)
1. Tarik nominal lebih besar dari saldo: ditolak dengan pesan "Nominal penarikan melebihi saldo dompet (Rp …)." dan saldo tidak berubah.
2. Tarik dengan nominal `0`, `-5000`, `1000.123`, atau huruf: ditolak dengan pesan validasi.
3. Rekening `abc` atau `123`: ditolak dengan pesan validasi.
4. Login sebagai Klien atau Admin lalu buka `/dompet`: 403. Login sebagai Freelancer atau Klien lalu buka `/admin/dompet`: 403.
5. Pelepasan dana belum punya tombol UI (dipicu M5-02). Uji lewat `php artisan tinker`: `app(TagihanEscrowService::class)->lepasDana(<proyek Berjalan>)` ditolak dengan pesan "Dana hanya dapat dilepas setelah proyek dikonfirmasi Selesai oleh Klien."

## 6. Hasil Uji dan Bukti Validasi

Dijalankan 2026-12-11 pada PHP lokal + PostgreSQL 16.16 (Homebrew). Output mentah diringkas per baris.

- `./vendor/bin/pint --test`: `{"tool":"pint","result":"passed"}`.
- `php artisan test` (SQLite, seluruh suite): `Tests: 414 passed (2784 assertions)`, `Duration: 5.88s`.
  - `PelepasanDanaTest`: 18 passed (65 assertions).
  - `DompetTest`: 31 passed (192 assertions).
  - Modul6 + `Auth/RegistrationTest`: 106 passed (620 assertions).
- `npm run lint` (`eslint . --fix`): exit 0, tanpa perubahan berkas (`git status` bersih).
- `npm run build`: `✓ built in 1.79s`.
- `npx tsc --noEmit`: tidak ada error pada berkas PBI ini. Ada 8 error yang sudah ada sebelumnya di berkas modul lain (`lowongan/edit.tsx`, `lowongan/index.tsx`, `profil/klien/show.tsx`, `verifikasi/index.tsx`, dll.); tidak disentuh.
- **Uji mutasi tes** (service sengaja dirusak, lalu dikembalikan dengan `git checkout`):

  | Kerusakan | Hasil |
  |---|---|
  | Cek saldo dihapus | 2 failed |
  | Guard idempoten dihapus | 1 failed |
  | Biaya Freelancer tidak dipotong | 5 failed |

- **PostgreSQL `jobmate_ke23_uji`** (dipastikan lewat `DB::connection()->getDatabaseName()` sebelum dijalankan):
  - `migrate:fresh --seed`: `create_dompet_table ... DONE`, `create_mutasi_dompet_table ... DONE`.
  - `db:seed --class=PbiM604DompetSeeder` dua kali. Hasilnya 1 dompet (saldo 2112500.00), 2 mutasi (kredit 2612500.00 → 2612500.00 dengan invoice 5; debit 500000.00 → 2112500.00 dengan `****9012`), invoice 5 `Dilepas` dengan `waktu_lepas`, serta log `KREDIT_DOMPET` 1, `LEPAS_DANA_ESCROW` 1, `TARIK_SALDO` 1. Jumlah freelancer = jumlah dompet = 1 (backfill/lazy).
  - Constraint terpasang: `dompet_saldo_check`, `dompet_freelancer_profile_id_unique`, `mutasi_dompet_invoice_id_unique`, `mutasi_dompet_tipe_check`, `mutasi_dompet_nominal_check`, FK CASCADE/RESTRICT sesuai rancangan.
  - Uji tolak constraint (tiap perintah dibungkus `BEGIN … ROLLBACK`):

    | Perintah | Hasil |
    |---|---|
    | Saldo -0.01 | ERROR `dompet_saldo_check` |
    | Mutasi kedua invoice 5 | ERROR `mutasi_dompet_invoice_id_unique` |
    | Tipe `transfer` | ERROR `mutasi_dompet_tipe_check` |
    | Nominal 0 | ERROR `mutasi_dompet_nominal_check` |
    | Dompet kedua untuk profil yang sama | ERROR `dompet_freelancer_profile_id_unique` |
    | Hapus invoice 5 | ERROR FK `mutasi_dompet_invoice_id_foreign` |

    Data tetap: saldo 2112500.00, 2 mutasi.
  - **Uji konkurensi** (dua proses `php artisan tinker`). Proses A memanggil service di dalam transaksi luar dan menahan lock 3 detik; proses B dimulai 1 detik kemudian.
    - Pelepasan bersamaan proyek #5 (status proyek di DB uji di-set `Selesai` sebagai fixture): `A sudahDiproses=false mutasi=6`, `A commit t=3.1`, `B sudahDiproses=true mutasi=6 menunggu=2.3s`. Mutasi invoice #4 = 1; saldo 6387500.00 (= 2.112.500 + 4.275.000).
    - Tarik bersamaan 2 × 1.500.000 dengan saldo 2.387.500: `A berhasil saldo_sesudah=887500.00`, `B ditolak: Nominal penarikan melebihi saldo dompet (Rp 887.500,00). menunggu=2.3s`. Saldo akhir 887500.00.
    - Percobaan pertama (2 × 2.000.000 dengan saldo 6.387.500) keduanya sah sehingga tidak membuktikan penolakan; diulang seperti di atas. Data DB uji berubah karena uji ini (DB boleh dikosongkan).

## 7. Catatan Sisa / Ketergantungan ke Modul Lain

- **M5-02 / KE-20 (Galih)**: kontrak usulan `TagihanEscrowService::lepasDana(int $proyekId, ?int $aktorUserId = null): array{invoice: Invoice, mutasi: ?MutasiDompet, sudahDiproses: bool}`.
  - Pemanggil mentransisikan proyek ke `Selesai` lewat ProyekService pada transaksi yang sama, lalu memanggil `lepasDana`.
  - `ValidationException` (proyek belum Selesai, tagihan bukan Dana Ditahan, tanpa tagihan) harus dibiarkan naik agar seluruh transaksi di-rollback.
  - Urutan lock proyek → invoice → dompet. ProyekService saat ini belum punya transisi `Berjalan → Selesai`.
  - Kontrak ini belum direview Galih.
- **Modul 1 (Rafsan)**: kode registrasi yang sudah ada (`Schema::hasTable('dompet')` + `insertOrIgnore`) kini aktif karena tabel tersedia. Aman bersama pembuatan lazy karena kolom unik.
- **M6-05 / KE-28**: refund ke Klien tidak memakai dompet Freelancer. Kolom `waktu_kembali` dan status `Dikembalikan` tetap milik alur M6-05.

## 8. Batasan dan Tindak Lanjut

- **Batasan yang diketahui**:
  - `routes/modul1.php` masih mendaftarkan `GET /dompet` (nama `dompet`, redirect ke dashboard). Rute M6 menimpanya karena modul6 dimuat belakangan. Dengan `php artisan route:cache`, `route('dompet')` melempar `RouteNotFoundException`. Saat ini tidak ada kode yang memakai nama itu.
  - Link `/dompet` berlabel "Tagihan" di `resources/js/layouts/JobMateDashboardLayout.tsx` tampil juga untuk Klien (yang akan mendapat 403). Layout ini hanya diimpor `JobMateStitchLayout`, dan `JobMateStitchLayout` tidak diimpor halaman mana pun, jadi saat ini tidak terlihat pengguna.
  - Pelepasan dana belum punya pemicu UI; menunggu konfirmasi penyelesaian M5-02. Seeder dan tes memakai fixture proyek `Selesai`.
  - Tidak ada batas minimal tarik saldo (UC-30 tidak menyebutnya).
  - Penarikan dua kali karena klik ganda dianggap dua penarikan sah selama saldo cukup. UI menonaktifkan tombol saat memproses; tidak ada tabel idempotensi (sesuai 00-integrasi §4).
  - Hapus akun Freelancer yang masih bersaldo ikut menghapus dompet (CASCADE). Aturan bisnisnya belum ada.
  - Uji konkurensi PostgreSQL dijalankan manual lewat tinker, bukan bagian test suite (CI memakai SQLite).
- **Tindak lanjut / PIC / target**:
  - Rafsan (Modul 1): hapus placeholder `GET /dompet` di `routes/modul1.php` sebelum PR KE-27 di-merge. Tinjau link "Tagihan" → `/dompet` di `JobMateDashboardLayout.tsx` bila layout itu akan dipakai.
  - Galih (M5-02): review kontrak `lepasDana` dan urutan lock. Sediakan transisi `Selesai` di ProyekService. Setelah itu seeder M6-04 diganti memakai transisi tersebut. Uji bersama persetujuan ganda dan rollback di PostgreSQL.
  - Noval / PM: putuskan perlu tidaknya kunci `minimal_tarik_saldo` di `pengaturan_sistem`.
  - PM: aturan penghapusan akun Freelancer yang masih bersaldo. Pendaftaran `PbiM604DompetSeeder` di DatabaseSeeder (hotspot).
