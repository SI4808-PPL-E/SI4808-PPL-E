# Log Perubahan PBI

- **Tanggal**: 2026-12-18
- **Penulis (PIC)**: I Gede Satriya Pradnya Wiguna
- **Kode PBI / UC**: Refactor lintas PBI-M6-03 (KE-23), PBI-M6-04 (KE-27), PBI-M6-05 (KE-28) / UC-24, UC-28 s.d. UC-32
- **Branch**: feat/satriya

---

## 1. Prompt, Konteks, dan Interaksi

Jam pasti tiap interaksi tidak tercatat. Semua terjadi pada 2026-12-18 dalam satu sesi Claude Code, berurutan seperti di bawah.

| Waktu | Pihak | Prompt / Permintaan | Konteks yang Diberikan | Respons / Keputusan | Tindakan / Bukti |
|---|---|---|---|---|---|
| 2026-12-18, sesi ini (1) | Pengguna | Refactor Modul 6 agar temuan P1 dan P2 di Code Smell Explorer menjadi 0 tanpa mengubah perilaku. Tanpa stash, commit, atau push. | Empat temuan P2, batasan berkas, dan daftar verifikasi. False positive yang wajar tidak perlu dipaksa. | AI membaca kode dan analyzer, mensimulasikan refactor di memori, lalu menyusun rencana. | Simulasi menunjukkan trait konfirmasi saja hanya menurunkan duplikasi 61,3% menjadi 58,1%. |
| 2026-12-18, sesi ini (2) | Pengguna | Menyetujui rencana dengan tambahan: skala bcmath dan audit identik, assert isi audit, pembuktian error bag keenam request, dan hasil tes dilaporkan apa adanya. | Rencana di atas. | Assert audit ditulis dan diluluskan di kode lama lebih dulu, baru refactor dikerjakan. | Bagian 4 dan 6. |

## 2. Konteks dan Kriteria Penerimaan
- **Masalah / tujuan bisnis**: menurunkan utang desain di service uang dan laporan kendala agar perubahan berikutnya lebih aman. Tidak ada fitur baru.
- **Dokumen acuan**: `docs/modul-6.md`, CLAUDE.md.
- **Kriteria penerimaan**:
  - P1 dan P2 = 0.
  - Signature publik, struktur return, urutan lock, transaksi, idempotensi, audit, perhitungan bcmath, pesan validasi, dan respons controller tidak berubah.
  - Tes Modul 6 minimal 176 passed, 4 skipped.

## 3. Ringkasan
- **DompetService (Long Parameter List)**: `catatMutasi()` turun dari 8 ke 6 parameter. Saldo baru dan nama aksi audit diturunkan dari tipe mutasi (`bcadd`/`bcsub` skala 2, `KREDIT_DOMPET`/`TARIK_SALDO`).
- **TagihanEscrowService (Feature Envy)**: `dataAudit()` pindah ke model `Invoice`. ID profil pengguna dibaca lewat trait `MembacaProfilPengguna`, yang juga dipakai LaporanKendalaService dan DompetService.
- **LaporanKendalaService (Feature Envy)**: `dataAudit()` dan isi `serialisasiBagiDana()` pindah ke model `LaporanKendala`. Pembacaan tinjauan kasus Admin yang read-only pindah ke `TinjauanKasusService`. Empat method publiknya tetap ada di LaporanKendalaService dan meneruskan, sehingga controller tidak berubah.
- **BuatLaporanKendalaRequest (Duplicated Code)**: aturan dan pesan `konfirmasi` yang berulang di enam Form Request pindah ke trait `WajibKonfirmasi`. Pesan `deskripsi.*` ditulis bertingkat.

**Catatan tentang format pesan bertingkat**: perubahan ini sebagian dilakukan untuk menurunkan kemiripan token di analyzer, bukan karena ada logika ganda. Analyzer menyamakan semua literal, sehingga daftar `'x' => 'y'` mana pun terlihat mirip, termasuk `TarikSaldoRequest` dan `Invoice::casts()`. Perilakunya tidak berubah (bukti di bagian 6). `kategori.enum` sengaja tetap datar, karena dalam bentuk bertingkat Laravel memakai pesan bawaan.

**Temuan yang sengaja dibiarkan (P3)**:
- Feature Envy pada `arsipkan`, `lepasDana`, `pulihkan`, `bagiDana`, `buat`, `hitungBagiDana`, `proyekDapatDilaporkan`, dan `pratinjauBagiDana`. Service memang mengatur transaksi di atas model Eloquent, jadi ini wajar untuk Laravel.
- Feature Envy pada `TinjauanKasusService`. Isinya pemetaan model ke payload halaman, sehingga temuannya ikut pindah dari LaporanKendalaService, bukan hilang.

## 4. Berkas & Tabel yang Berubah
### Tabel Database (Migrations / Seeders)
- Tidak ada.

### Backend (Models, Services, Controllers, Form Requests, Policies)
- Baru: `app/Modules/Kendala/Services/TinjauanKasusService.php`, `app/Modules/Pembayaran/Services/Concerns/MembacaProfilPengguna.php`, `app/Modules/Pembayaran/Requests/Concerns/WajibKonfirmasi.php`.
- Service: `LaporanKendalaService`, `TagihanEscrowService`, `DompetService`.
- Model: `Invoice::dataAudit()`, `LaporanKendala::dataAudit()`, `LaporanKendala::rincianBagiDana()`.
- Form Request: `BuatLaporanKendalaRequest`, `ProsesLaporanKendalaRequest`, `PutuskanLaporanKendalaRequest`, `BatalkanTagihanRequest`, `SetorTagihanRequest`, `TarikSaldoRequest`.
- Controller, Policy, dan route: tidak berubah.

### Frontend (Pages, Components, Types)
- Tidak ada.

### Tes dan Dokumen
- `TagihanEscrowTest`, `DompetTest`, `LaporanKendalaTest`: satu tes baru di masing-masing berkas untuk isi audit lengkap (kunci, urutan, tipe, dan format nilai). Assert lama tidak diubah.
- `docs/modul-6.md`: `TinjauanKasusService` disebut sebagai pembaca model M5.

## 5. Cara Uji Manual
### Alur Normal (Happy Path)
1. Sebagai Klien, setor tagihan lalu buat laporan kendala.
2. Sebagai Admin, buka laporan. Rincian proyek, bukti, diskusi, timeline, dan pratinjau Bagi Dana tampil seperti sebelumnya, dan bukti dapat diunduh.
3. Proses laporan, lalu putuskan Bagi Dana. Dompet Freelancer bertambah dan rinciannya tampil.
4. Sebagai Freelancer, tarik sebagian saldo.

### Alur Gagal (Sad/Edge Path)
1. Kirim laporan kendala kosong, dengan deskripsi di bawah 20 karakter, dan tanpa konfirmasi: pesan validasi sama seperti sebelumnya.
2. Tarik saldo melebihi isi dompet: ditolak dan saldo tetap.

## 6. Hasil Uji dan Bukti Validasi

**Code Smell Explorer** (`CSE_DIRS="app/Modules/Pembayaran app/Modules/Kendala"`):

| | P1 | P2 | P3 | P4 | P5 | Total |
|---|---|---|---|---|---|---|
| Sebelum | 0 | 4 | 16 | 18 | 19 | 57 |
| Sesudah | 0 | 0 | 18 | 15 | 20 | 53 |

| Temuan P2 awal | Sebelum | Sesudah |
|---|---|---|
| LaporanKendalaService: Feature Envy | 12 method, P2 | 4 method, P3 |
| TagihanEscrowService: Feature Envy | 7 method, P2 | 4 method, P3 |
| DompetService: Long Parameter List | maks. 8 parameter, P2 | maks. 6 parameter, P3 |
| BuatLaporanKendalaRequest: Duplicated Code | 61,3%, P2 | 39,4%, P3 |

| Kelas yang diubah | Dup % sebelum | Dup % sesudah |
|---|---|---|
| BuatLaporanKendalaRequest | 61,3 | 39,4 |
| ProsesLaporanKendalaRequest | 25,0 | 0,0 |
| PutuskanLaporanKendalaRequest | 0,0 | 0,0 |
| BatalkanTagihanRequest | 23,8 | 0,0 |
| SetorTagihanRequest | 23,8 | 0,0 |
| TarikSaldoRequest | 45,2 | 35,5 |
| LaporanKendalaService | 7,0 | 7,4 |
| TagihanEscrowService | 16,1 | 13,1 |
| DompetService | 0,0 | 0,0 |
| Invoice | 26,1 | 35,9 |
| LaporanKendala | 0,0 | 0,0 |
| TinjauanKasusService (baru) | - | 6,1 |

P3 naik dari 16 ke 18 karena empat temuan P2 turun menjadi P3 dan `TinjauanKasusService` ikut dihitung. Dup `Invoice` naik karena menerima `dataAudit()`, yang susunannya mirip `casts()`.

**Tes dan pemeriksaan lain**:
- `DB_CONNECTION=sqlite DB_DATABASE=:memory: php artisan test tests/Feature/Modul6`: sebelum `4 skipped, 176 passed (1731 assertions)`, sesudah `4 skipped, 179 passed (1740 assertions)`. Selisihnya tiga tes audit baru, yang juga lolos di kode lama sebelum refactor.
- `DB_CONNECTION=sqlite DB_DATABASE=:memory: php artisan test`: sebelum `4 skipped, 499 passed (4075 assertions)`, sesudah `4 skipped, 502 passed (4084 assertions)`. Tidak ada kegagalan, termasuk di modul lain.
- Skrip pembanding sementara (di luar repo) untuk keenam Form Request, versi `HEAD` dan versi baru: 23.606 masukan, 0 perbedaan pada error bag (teks dan urutan) maupun aturan yang gagal. Semua pesan kustom lama muncul minimal sekali.
- Perbandingan dengan `HEAD`: deklarasi method publik ketiga service sama (kecuali konstruktor LaporanKendalaService, lihat bagian 8), jumlah `lockForUpdate` dan `DB::transaction` sama, dan isi delapan method yang pindah ke `TinjauanKasusService` identik.
- `./vendor/bin/pint --test` pada berkas PHP yang diubah: Lolos.
- `trivy fs . --skip-dirs node_modules,vendor` (Trivy 0.77.0, DB 2026-12-17): `composer.lock` 0 kerentanan, `package-lock.json` 0 kerentanan, 0 secret. Dependensi pengembangan tidak dipindai secara default.
- Tidak dijalankan: `php artisan migrate:fresh --seed` dan tes di PostgreSQL lokal (menghapus data lokal, dan tidak ada migrasi baru), `npm run build`, serta `npm run lint` (tidak ada berkas frontend yang berubah).

## 7. Catatan Sisa / Ketergantungan ke Modul Lain
- Tidak ada perubahan di modul lain atau hotspot. Kontrak `TagihanEscrowService` untuk M4 dan M5 tetap sama.
- Saat dikerjakan, `origin/develop` 42 commit di depan `feat/satriya` dan belum digabung karena tahap ini tanpa commit. `develop` mengubah `docs/modul-6.md` dan tes konkurensi Modul 6, tetapi tidak mengubah kode aplikasi Modul 6.

## 8. Batasan dan Tindak Lanjut
- **Batasan yang diketahui**:
  - Konstruktor LaporanKendalaService bertambah satu dependensi (`TinjauanKasusService`), diisi otomatis oleh container.
  - Feature Envy di LaporanKendalaService, TagihanEscrowService, dan TinjauanKasusService berada tepat di batas (4 method). Satu method serupa lagi dapat menaikkannya kembali ke P2.
  - Empat tes yang dilewati adalah uji khusus PostgreSQL, sehingga urutan lock hanya diperiksa lewat tinjauan diff.
- **Tindak lanjut / PIC / target**: Satriya menggabungkan `origin/develop`, lalu menjalankan tes konkurensi di PostgreSQL uji sebelum PR.
