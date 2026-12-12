# Log Perubahan PBI

- **Tanggal**: 2026-12-12
- **Penulis (PIC)**: I Gede Satriya Pradnya Wiguna
- **Kode PBI / UC**: PBI-M6-05 (KE-28) / UC-31, UC-32; FR-M6-04
- **Branch**: feat/satriya

---

## 1. Prompt, Konteks, dan Interaksi

Jam tiap interaksi tidak tercatat. Semua interaksi terjadi pada 2026-12-12 dalam satu sesi Claude Code, dengan urutan seperti di bawah.

| Waktu | Pihak | Prompt / Permintaan | Konteks yang Diberikan | Respons / Keputusan | Tindakan / Bukti |
|---|---|---|---|---|---|
| 2026-12-12, sesi ini (1) | Pengguna | Kerjakan PBI-M6-05 dalam 7 tahap dan berhenti tiap tahap agar pengguna commit sendiri. Tunjukkan rencana dulu. Jangan commit/push/PR. Jangan ubah hotspot, berkas modul lain, atau package-lock.json. | CLAUDE.md, AGENTS.md, docs/00-*, docs/modul-5.md, docs/modul-6.md, log M6-03/M6-04, kode `app/Modules/Pembayaran`, dan `ProyekService`. | AI membaca dokumen dan kode, lalu menemukan dua hal. (a) docs/modul-6.md UC-31 menyebut pelapor hanya Klien, sedangkan permintaan menyebut Klien/Freelancer. (b) Kategori kendala belum punya master data di ConfigurationService. `ProyekService::hentikan()` (Berjalan → Dihentikan) sudah ada, jadi Modul 5 tidak perlu diubah. | AI mengajukan dua pertanyaan keputusan. |
| 2026-12-12, sesi ini (2) | Pengguna | (a) Pelapor hanya Klien, mengikuti docs; Freelancer hanya melihat. (b) Kategori berupa enum di modul Kendala; usulan master data dicatat. | Jawaban pilihan ganda. | Rencana ditulis. | Rencana disimpan. |
| 2026-12-12, sesi ini (3) | Pengguna (meneruskan arahan PM Galih) | Lima tambahan dan koreksi: (1) antrean Admin dengan filter, Dilaporkan paling atas; (2) jangan kirim isi/metadata bukti kerja ke Admin, cukup jumlah; cek policy/test diskusi M5-03; (3) tanggapan wajib minimal 10 karakter di Form Request dan service; (4) timeline transaksi read-only dari `log_aktivitas`, ikut diuji; (5) moderasi lowongan dan subperan Admin di luar scope, cukup dicatat. | Rencana versi pertama ditolak pengguna. | AI memeriksa `PbiM502BuktiKerjaTest::test_pihak_lain_dan_admin_tidak_menerima_payload_atau_berkas_bukti`, `PbiM503DiskusiProyekTest::test_admin_mendapat_props_diskusi_kosong_dan_ditolak_dari_semua_aksi`, dan `DiskusiProyekPolicy::view`, yang hanya mengizinkan partisipan. Admin dilarang membaca isi diskusi, jadi hanya jumlahnya yang ditampilkan. Rencana diperbarui. | Rencana disetujui. |
| 2026-12-12, sesi ini (4) | AI | Langkah awal: `git fetch origin && git merge origin/develop`, lalu cek hook. | — | `Already up to date.` `core.hooksPath=.husky/_` (ada `commit-msg`). | Output perintah di sesi. |
| 2026-12-12, sesi ini (5) | Pengguna | Menolak perintah AI `php artisan migrate:fresh --database=sqlite --env=testing`. Alasannya: `DB_DATABASE=jobmate` di `.env` bisa mengarah ke berkas SQLite `jobmate` yang ter-track. Uji SQLite cukup memakai `DB_CONNECTION=sqlite DB_DATABASE=:memory:` atau `php artisan test`; konfigurasi testing cukup dibaca dari `phpunit.xml`. | — | Perintah tidak jalan, berkas `jobmate` tidak tersentuh. Uji SQLite berikutnya selalu in-memory. | Dipatuhi pada tahap 1–6. |
| 2026-12-12, sesi ini (6) | Pengguna / AI | Tahap 1–6 dikerjakan. Pengguna commit sendiri setelah tiap tahap. | — | Lihat bagian 4 dan 6. | Commit pengguna: `70e2b28`, `f02fb48`, `287f8aa`, `26edfb1`, `b0e4a59`, `ce3efcd`. |
| 2026-12-12, sesi ini (7) | AI | Tahap 4: batas minimal tanggapan awalnya ditulis ulang sebagai konstanta di frontend. | — | Diganti prop `minTanggapan` dari `LaporanKendalaService::MIN_PANJANG_TANGGAPAN` agar angka tidak dobel. | Commit `26edfb1`. |
| 2026-12-12, sesi ini (8) | AI | Tahap 7: uji constraint "hapus proyek 5" tertahan FK invoice lebih dulu, sehingga tidak membuktikan RESTRICT laporan. | — | Diulang pada proyek tanpa invoice yang punya laporan. | Hasil di bagian 6. |

Skill `antislop` yang dirujuk AGENTS.md (`.agents/skills/antislop/SKILL.md`) tidak ada di repo, sehingga tidak dipakai. Halaman mengikuti gaya halaman tagihan dan escrow M6-03.

## 2. Konteks dan Kriteria Penerimaan

- **Masalah / tujuan bisnis**: Klien perlu melaporkan kendala pada proyek yang berjalan, dan Admin perlu memutuskan pengembalian dana atau kelanjutan proyek agar sengketa selesai dengan adil. Dana escrow yang ditahan (M6-03) harus bisa dikembalikan tanpa tercampur pelepasan (M6-04).
- **Dokumen acuan**:
  - docs/modul-6.md: PBI-M6-05, UC-31, UC-32, Aturan Transaksi Keuangan, skema `laporan_kendala`.
  - docs/modul-5.md: `hentikan(Proyek)` Berjalan → Dihentikan.
  - docs/00-integrasi.md §2 K04/K05/K07 dan §4: urutan lock, tidak diproses dua kali.
  - Log M6-03 dan M6-04.
- **Kriteria penerimaan**:
  - Hanya Klien pemilik yang dapat melapor, dan hanya untuk proyek `Berjalan`. Isinya kategori dan deskripsi; deskripsi kosong ditolak (4a). Laporan tersimpan berstatus `Dilaporkan`.
  - Admin melihat antrean dengan filter status, Dilaporkan paling atas. Admin meninjau proyek, tagihan, ringkasan bukti dan diskusi, serta timeline.
  - Admin memutuskan **Kembalikan Dana** (proyek `Dihentikan` lewat ProyekService, tagihan `Dana Ditahan` → `Dikembalikan` dengan `waktu_kembali`, satu transaksi atomik) atau **Lanjutkan Proyek** (proyek dan tagihan tetap).
  - Tanggapan wajib (4a). Keputusan tidak dapat diproses dua kali. Dana yang sudah `Dilepas` tidak dapat dikembalikan.
  - Semua keputusan tercatat di `log_aktivitas` (data lama dan baru). Tidak ada notifikasi.

## 3. Ringkasan

- Modul baru `app/Modules/Kendala/`: enum, model, service, policy, request, controller.
- Alur laporan **Dilaporkan → Diproses → Selesai**. Satu proyek hanya boleh punya satu laporan aktif. Aturan ini dijaga service (di dalam lock proyek) dan indeks unik parsial di database. Laporan baru boleh dibuat setelah laporan sebelumnya Selesai dengan keputusan Lanjutkan.
- `putuskan()` berjalan dalam satu `DB::transaction` dengan urutan lock **proyek → invoice → laporan**. Untuk Kembalikan Dana, prosesnya:
  1. `ProyekService::hentikan()`
  2. `TagihanEscrowService::kembalikanDana()`
  3. laporan diubah menjadi `Selesai`
  4. audit dicatat

  Kegagalan di langkah mana pun me-rollback seluruhnya.
- `TagihanEscrowService::kembalikanDana(int $proyekId, ?int $aktorId = null): array{invoice, sudahDiproses}` mengikuti pola `lepasDana`:
  - Tagihan sudah `Dikembalikan`: tidak diproses ulang (`sudahDiproses = true`).
  - Tagihan selain `Dana Ditahan`, termasuk `Dilepas`, ditolak.
  - Proyek harus sudah `Dihentikan`.
  - Tanpa mutasi dompet, karena refund ke Klien bersifat simulasi.
- Tanggapan wajib minimal 10 karakter (`LaporanKendalaService::MIN_PANJANG_TANGGAPAN`), dicek di Form Request dan diulang di service.
- Rincian kasus Admin hanya memuat data aman:
  - jumlah milestone per status;
  - per milestone hanya nomor urut, status, dan jumlah bukti, tanpa judul, isi, catatan, tautan, `file_path`, atau nama berkas;
  - jumlah pesan diskusi aktif.
- Timeline transaksi dibaca read-only dari `log_aktivitas` untuk entitas proyek, tagihan, dan seluruh laporan pada proyek tersebut. Yang ditampilkan hanya label peristiwa, status lama/baru, keputusan, pelaku, dan waktu, tanpa `data_lama`/`data_baru` mentah. Tidak ada tabel baru.
- Tidak ada parameter bisnis baru. UC-31/32 tidak memuat angka konfigurasi, sehingga ConfigurationService tidak disentuh.

## 4. Berkas & Tabel yang Berubah

### Tabel Database (Migrations / Seeders)
- `database/migrations/2026_12_12_100001_create_laporan_kendala_table.php`:
  - Tabel `laporan_kendala`: id, proyek_id, pelapor_id, kategori, deskripsi, tanggapan_admin, keputusan, status, timestamps.
  - FK `proyek_id` RESTRICT. FK `pelapor_id` CASCADE (lihat bagian 8).
  - Indeks `(status, created_at)` dan `proyek_id`, plus indeks unik parsial `laporan_kendala_satu_aktif_per_proyek` (SQLite dan PostgreSQL).
  - Khusus PostgreSQL: CHECK status, keputusan, dan kategori, serta konsistensi Selesai ⇔ keputusan dan tanggapan terisi.
- `database/factories/LaporanKendalaFactory.php`: state `diproses()` dan `selesai($keputusan)`.
- `database/seeders/PbiM605LaporanKendalaSeeder.php`: data demo, idempoten. Belum didaftarkan di DatabaseSeeder.

### Backend (Models, Services, Controllers, Form Requests, Policies)
- `app/Modules/Kendala/Enums/StatusLaporanKendala.php`, `KeputusanKendala.php`, `KategoriKendala.php`.
- `app/Modules/Kendala/Models/LaporanKendala.php`.
- `app/Modules/Kendala/Services/LaporanKendalaService.php`: `buat`, `proses`, `putuskan`, `daftarUntuk`, `daftarAdmin`, `ringkasanStatus`, `proyekDapatDilaporkan`, `rincianTinjauan`, `timeline`, `adalahPelapor`, `adalahFreelancerProyek`.
- `app/Modules/Kendala/Policies/LaporanKendalaPolicy.php` (ditemukan otomatis): `viewAny`, `view`, `create`, `kelola`.
- `app/Modules/Kendala/Requests/BuatLaporanKendalaRequest.php`, `ProsesLaporanKendalaRequest.php`, `PutuskanLaporanKendalaRequest.php`. Seluruh pesan berbahasa Indonesia.
- `app/Modules/Kendala/Controllers/LaporanKendalaController.php` dan `AdminLaporanKendalaController.php`.
- `app/Modules/Pembayaran/Services/TagihanEscrowService.php`: method `kembalikanDana()`, `waktu_kembali` masuk data audit, PHPDoc kelas diperbarui.
- `app/Modules/Pembayaran/Controllers/TagihanController.php`: rincian tagihan mengirim `waktu_kembali`.
- `routes/modul6.php`:
  - `GET /kendala` dan `GET /kendala/{laporan}` (Klien, Freelancer)
  - `POST /kendala` (Klien)
  - `GET /admin/kendala`, `GET /admin/kendala/{laporan}`, `PATCH /admin/kendala/{laporan}/proses`, `PATCH /admin/kendala/{laporan}/putuskan` (Admin)

### Frontend (Pages, Components, Types)
- `resources/js/components/kendala/status-laporan-badge.tsx`.
- `resources/js/pages/kendala/index.tsx`: daftar laporan dan dialog lapor dua langkah (isi, lalu konfirmasi). Empty state untuk daftar kosong dan untuk "tidak ada proyek Berjalan".
- `resources/js/pages/kendala/show.tsx`: rincian, status, keputusan, dan tanggapan. Empty state saat menunggu peninjauan.
- `resources/js/pages/admin/kendala/index.tsx`: antrean dengan ringkasan per status, filter, tabel, dan empty state.
- `resources/js/pages/admin/kendala/show.tsx`: laporan, proyek, tagihan, ringkasan pengerjaan, dan timeline, masing-masing dengan empty state. Modal konfirmasi untuk Proses dan Putuskan; untuk refund, tombolnya berwarna merah dan menyebut nominal.
- `resources/js/pages/tagihan/show.tsx`: baris "Dana dikembalikan".
- `resources/js/config/navigation/modul6.ts`: menu "Laporan Kendala" (Klien, Freelancer) dan "Tangani Kendala" (Admin). Komentar PIC M6-05 dikoreksi menjadi Satriya.
- `docs/modul-6.md`: catatan PBI-M6-05. Kolom skema tidak berubah.

## 5. Cara Uji Manual

Siapkan data: `php artisan migrate:fresh --seed`, lalu `php artisan db:seed --class=PbiM605LaporanKendalaSeeder`. Akun demo M6-03: `klien@jobmate.test`, `freelancer@jobmate.test`, `admin@jobmate.test`, password [REDACTED].

### Alur Normal (Happy Path)
1. Login sebagai Klien, buka **Laporan Kendala** (`/kendala`). Tiga laporan demo terlihat: LK-1 Dilaporkan, LK-2 Selesai/Lanjutkan Proyek, LK-3 Selesai/Kembalikan Dana.
2. Klik **Laporkan Kendala**. Proyek yang bisa dipilih hanya proyek Berjalan tanpa laporan aktif; proyek LK-2 (Rp2.250.000) masih bisa dipilih. Isi kategori dan deskripsi, klik **Lanjut**, lalu **Ya, kirim laporan**. Halaman rincian terbuka dengan status Dilaporkan dan keterangan "menunggu ditinjau Admin".
3. Login sebagai Admin, buka **Tangani Kendala** (`/admin/kendala`). Laporan Dilaporkan ada di atas, laporan terlama lebih dulu. Coba filter status.
4. Buka LK-1. Terlihat proyek, tagihan Dana Ditahan, ringkasan jumlah milestone, bukti, dan diskusi, serta timeline (tagihan terbit, status proyek, dana disetor, kendala dilaporkan). Klik **Proses Laporan** dan konfirmasi; status menjadi Diproses.
5. Pilih **Kembalikan Dana**, isi tanggapan minimal 10 karakter, klik **Simpan Keputusan**, lalu konfirmasi. Status menjadi Selesai. Timeline bertambah: proyek Berjalan → Dihentikan, dana dikembalikan, laporan diputuskan. Di halaman tagihan Klien (`/tagihan/{id}`) status menjadi Dikembalikan dan ada baris "Dana dikembalikan".
6. Login sebagai Klien atau Freelancer proyek tersebut, buka rincian laporan. Keputusan dan tanggapan Admin terlihat.

### Alur Gagal (Sad/Edge Path)
1. Kirim laporan dengan deskripsi kosong atau kurang dari 20 karakter: ditolak dengan pesan validasi.
2. Admin menyimpan keputusan dengan tanggapan kosong atau kurang dari 10 karakter: tombol tidak aktif. Bila dikirim langsung (mis. lewat curl), ditolak dengan "Tanggapan keputusan wajib diisi minimal 10 karakter."
3. Admin memutuskan laporan yang sudah Selesai (kirim ulang PATCH): ditolak dengan "Laporan sudah diputuskan. Keputusan tidak dapat diproses dua kali."
4. Freelancer membuka `/kendala` tidak melihat tombol lapor; POST `/kendala` menghasilkan 403. Klien atau Freelancer membuka `/admin/kendala` mendapat 403. Admin membuka `/kendala` juga 403.
5. Klien melapor proyek yang masih punya laporan aktif: ditolak dengan "Proyek ini masih memiliki laporan kendala yang belum diputuskan Admin."

## 6. Hasil Uji dan Bukti Validasi

Dijalankan 2026-12-12 pada PHP lokal dan PostgreSQL 16.16 (Homebrew). Output mentah diringkas per baris.

- `./vendor/bin/pint --test`: `{"tool":"pint","result":"passed"}`.
- `php artisan test` (SQLite in-memory dari phpunit.xml, seluruh suite): `Tests: 464 passed (3281 assertions)`, `Duration: 6.36s`.
  - `tests/Feature/Modul6/LaporanKendalaTest.php`: `43 passed (366 assertions)`. Cakupan: alur normal 9, gagal lapor 5, gagal keputusan 6, otorisasi 8, idempotensi 7, antrean 2, batas data Admin 1, timeline 2, edge case 4.
  - `tests/Feature/Modul6` (seluruh modul): `141 passed (956 assertions)`.
- `npm run lint` (`eslint . --fix`): exit 0. `git status` bersih setelahnya, tanpa perubahan otomatis.
- `npm run build`: `✓ built in 1.51s`.
- `npx tsc --noEmit`: 8 error yang sudah ada sebelumnya, semuanya di berkas modul lain (`auth/login.tsx`, `auth/reset-password.tsx`, `dashboard.tsx`, `lowongan/edit.tsx`, `lowongan/index.tsx`, `profil/klien/show.tsx`, `verifikasi/index.tsx`). Tidak ada error di berkas PBI ini.
- **Uji mutasi tes**: guard service sengaja dirusak, lalu dikembalikan dengan `git checkout -- <berkas>`; `git status` bersih setelahnya.

  | Kerusakan | Hasil `LaporanKendalaTest` |
  |---|---|
  | Guard "sudah diputuskan" dihapus | 1 failed, 42 passed |
  | Cek panjang tanggapan di service dihapus | 1 failed, 42 passed |
  | Cek laporan aktif di service dihapus | 1 failed, 42 passed (indeks unik DB tetap menahan) |
  | `ProyekService::hentikan()` dilewati | 6 failed, 37 passed |

- **PostgreSQL `jobmate_ke23_uji`** (dipastikan lewat `DB::connection()->getDatabaseName()` sebelum dijalankan: `pgsql jobmate_ke23_uji PostgreSQL 16.16`):
  - `migrate:fresh --seed`: `2026_12_12_100001_create_laporan_kendala_table ... 7.03ms DONE`.
  - `db:seed --class=PbiM605LaporanKendalaSeeder` dijalankan dua kali. Hasil sama dengan sekali jalan, tanpa data atau audit dobel:
    ```
    LK-1 proyek#5 4500000.00 Dilaporkan                | proyek Berjalan   | invoice#4 Dana Ditahan
    LK-2 proyek#7 2250000.00 Selesai Lanjutkan Proyek  | proyek Berjalan   | invoice#6 Dana Ditahan
    LK-3 proyek#8 1250000.00 Selesai Kembalikan Dana   | proyek Dihentikan | invoice#7 Dikembalikan waktu_kembali=2026-12-12 13:17:39
    BUAT_LAPORAN_KENDALA=3 PROSES_LAPORAN_KENDALA=2 PUTUSKAN_LAPORAN_KENDALA=2 KEMBALIKAN_DANA_ESCROW=1
    ```
  - Constraint terpasang: `laporan_kendala_status_check`, `laporan_kendala_kategori_check`, `laporan_kendala_keputusan_check`, `laporan_kendala_keputusan_selesai_check`, `laporan_kendala_proyek_id_foreign` (ON DELETE RESTRICT), `laporan_kendala_pelapor_id_foreign` (ON DELETE CASCADE), serta indeks `laporan_kendala_satu_aktif_per_proyek ... WHERE status IN ('Dilaporkan','Diproses')`.
  - Uji tolak constraint (tiap perintah di dalam transaksi yang di-rollback):

    | Perintah | Hasil |
    |---|---|
    | status `Ditolak` | ERROR 23514 `laporan_kendala_status_check` |
    | kategori `Penipuan` | ERROR 23514 `laporan_kendala_kategori_check` |
    | keputusan `Tolak` | ERROR 23514 `laporan_kendala_keputusan_check` |
    | Selesai tanpa tanggapan | ERROR 23514 `laporan_kendala_keputusan_selesai_check` |
    | Dilaporkan dengan keputusan | ERROR 23514 `laporan_kendala_keputusan_selesai_check` |
    | Laporan aktif kedua untuk proyek 5 | ERROR 23505 `laporan_kendala_satu_aktif_per_proyek` |
    | Laporan Selesai tambahan untuk proyek 5 | Diterima (sesuai rancangan) |
    | Hapus proyek 5 | ERROR 23503 `invoice_proyek_id_foreign` (FK invoice menahan lebih dulu) |
    | Hapus proyek tanpa invoice yang punya laporan | ERROR `laporan_kendala_proyek_id_foreign` |

    Jumlah laporan setelah uji tetap 3.
  - **Uji konkurensi**: dua proses PHP paralel (skrip sementara di scratchpad, tidak di-commit). Proses A menjalankan service di dalam transaksi luar dan menahan lock 3 detik; proses B dimulai 1 detik kemudian.
    - Putuskan bersamaan LK-1 (A: Kembalikan Dana, B: Lanjutkan Proyek): `A berhasil: Kembalikan Dana t=0.0`, `A commit t=3.0`, `B ditolak: Laporan sudah diputuskan. Keputusan tidak dapat diproses dua kali. menunggu=2.0s`. Akhirnya LK-1 Selesai/Kembalikan Dana, proyek #5 Dihentikan, invoice #4 Dikembalikan. Log `PUTUSKAN_LAPORAN_KENDALA` untuk LK-1 = 1, `KEMBALIKAN_DANA_ESCROW` untuk invoice #4 = 1.
    - Buat laporan bersamaan pada proyek #7: `A berhasil: LK-6 t=0.0`, `A commit t=3.0`, `B ditolak: Proyek ini masih memiliki laporan kendala yang belum diputuskan Admin. menunggu=2.0s`. Laporan aktif proyek #7 = 1. ID LK-4 dan LK-5 terpakai oleh insert uji constraint yang di-rollback (sequence PostgreSQL).
    - Data DB uji berubah karena uji ini (DB boleh dikosongkan).

## 7. Catatan Sisa / Ketergantungan ke Modul Lain

- **M5 (Galih)**:
  - `ProyekService::hentikan()` dipakai apa adanya; Modul 5 tidak diubah.
  - Konfirmasi penyelesaian M5-02 belum memeriksa laporan aktif. Bila proyek dikonfirmasi Selesai dan dananya dilepas saat laporan masih Diproses, Admin tidak lagi bisa memutuskan, karena keputusan mensyaratkan proyek Berjalan. Laporan itu akan tertahan di Diproses.
  - `ProyekService::catatTransisi()` mencatat `userId: null`, sehingga pelaku transisi proyek di timeline tertulis "Sistem".
  - Halaman proyek Modul 5 belum punya tombol "Laporkan Kendala". Untuk sekarang Klien melapor lewat menu Laporan Kendala.
- **M2 (Noval)**: kategori kendala berupa enum `KategoriKendala`; usulan master data lewat ConfigurationService. `DashboardService` (Shared) sudah membaca `laporan_kendala` (status Dilaporkan/Diproses, kategori, deskripsi) dan sekarang terisi data nyata; berkas itu tidak diubah.
- **Kontrak untuk M5/PM (usulan, belum direview)**: `TagihanEscrowService::kembalikanDana(int $proyekId, ?int $aktorId = null): array{invoice: Invoice, sudahDiproses: bool}`. Prasyarat: proyek sudah `Dihentikan` (oleh pemanggil, dalam transaksi yang sama) dan invoice `Dana Ditahan`. Urutan lock proyek → invoice. Method ini tidak mengubah status proyek.

## 8. Batasan dan Tindak Lanjut

- **Batasan yang diketahui**:
  - Admin hanya melihat ringkasan jumlah bukti kerja dan diskusi. Isi, tautan, dan berkas tidak dikirim, mengikuti PBI-M5-02/M5-03. UC-32 menyebut Admin "melihat rincian bukti kerja, percakapan di diskusi proyek"; akses penuh Admin untuk investigasi sengketa **perlu keputusan PM**.
  - Pelaku transisi proyek di timeline tertulis "Sistem" (lihat bagian 7).
  - FK `pelapor_id` CASCADE: menghapus akun Klien ikut menghapus laporannya. Pilihan ini mengikuti preseden `dompet` agar penghapusan akun tidak gagal. Jejak sengketa tetap ada di `log_aktivitas` dan di tagihan; perlu keputusan PM.
  - Refund ke Klien bersifat simulasi: status tagihan `Dikembalikan` dan `waktu_kembali` saja, tanpa dompet Klien.
  - Keputusan hanya untuk proyek `Berjalan` (lihat bagian 7, laporan yang bisa tertahan).
  - Uji konkurensi PostgreSQL dijalankan manual, bukan bagian test suite (CI memakai SQLite).
  - Tampilan halaman belum diperiksa di browser; yang sudah dicek adalah lint, typecheck, build, dan props Inertia di feature test.
- **Tindak lanjut / PIC / target**:
  - PM (Galih): putuskan akses penuh Admin ke isi bukti kerja dan diskusi untuk sengketa, aturan FK `pelapor_id`, dan pendaftaran `PbiM605LaporanKendalaSeeder` di DatabaseSeeder (hotspot).
  - Galih (M5-02): tolak konfirmasi selesai selama ada laporan aktif (bisa memakai `LaporanKendala` berstatus Dilaporkan/Diproses); review urutan lock proyek → invoice → laporan; pertimbangkan mencatat aktor pada `catatTransisi`; tambahkan tombol "Laporkan Kendala" di halaman proyek (tautan ke `/kendala`).
  - Noval / PM: putuskan perlu tidaknya master data kategori kendala.
  - **Usulan untuk PM, di luar scope KE-28 dan tidak dikerjakan**: moderasi lowongan oleh Admin dan subperan Admin.
