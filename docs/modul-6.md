# Modul 6 - Pengumuman, Reputasi, Escrow, dan Dompet

> **PIC**: I Gede Satriya Pradnya Wiguna (PBI-M6-01 s.d. M6-05)

## PBI

> **Acuan PBI**: [Proposal JobMate V02](../Proposal_Jobmate/Kelompok%20B_B%20Proposal%20PPL_V02.md), bagian Jadwal Pengembangan dan Pembagian Tugas. Nomor Jira mengikuti arahan PM pada `00-aturan-pengembangan.md`. Pengembangan terdiri dari **2 sprint**; Sprint 0 hanya persiapan dan tidak dihitung sebagai sprint pengembangan.

| Kode | Jira | Judul | PIC | Sprint | Referensi |
|---|---|---|---|---|---|
| PBI-M6-01 | KE-9 | Pengelolaan Pengumuman | I Gede Satriya Pradnya Wiguna | 1 | FR-M6-01; UC-26 |
| PBI-M6-02 | KE-22 | Ulasan dan Rating Pasca-Proyek | I Gede Satriya Pradnya Wiguna | 1 | FR-M6-02; UC-27 |
| PBI-M6-03 | KE-23 | Tagihan dan Setoran Dana Escrow (Simulasi) | I Gede Satriya Pradnya Wiguna | 1 | FR-M6-03; UC-28, UC-29; NFR-15 |
| PBI-M6-04 | KE-27 | Pelepasan Dana dan Dompet Virtual | I Gede Satriya Pradnya Wiguna | 2 | FR-M6-03; UC-24, UC-30; NFR-15 |
| PBI-M6-05 | KE-28 | Laporan Kendala dan Keputusan Pengembalian Dana | I Gede Satriya Pradnya Wiguna | 2 | FR-M6-04; UC-31, UC-32 |

---

## Batas Scope PBI Menurut Proposal

### PBI-M6-01 - Pengelolaan Pengumuman

Sebagai Admin, saya ingin mengelola pengumuman agar informasi tersampaikan lewat dashboard. Banner JPG/PNG maks. 2 MB, target semua/Klien/Freelancer, periode tayang valid. Disediakan sebagai komponen yang dipasang Rafsan di dashboard.

Status: Full CRUD

- Create: membuat pengumuman.
- Read: tampil di dashboard sesuai target dan periode.
- Update: mengubah atau menonaktifkan.
- Delete: menghapus.

### PBI-M6-02 - Ulasan dan Rating Pasca-Proyek

Sebagai Klien atau Freelancer, saya ingin memberi rating dan ulasan setelah proyek selesai agar reputasi terbentuk. Hanya proyek Selesai, satu kali per pihak per proyek, dan rata-rata dihitung ulang untuk dibaca PBI-M1-01.

Status: Full CRUD

- Create: rating 1–5 dan komentar.
- Read: daftar ulasan dan rata-rata.
- Update: mengubah ulasan (maks. 7 hari).
- Delete: Admin menghapus ulasan yang melanggar.

### PBI-M6-03 - Tagihan dan Setoran Dana Escrow (Simulasi)

Sebagai Klien, saya ingin melihat tagihan dan menyetor dana agar proyek terdanai sebelum dikerjakan. Tagihan diterbitkan sistem lewat layanan yang disediakan PBI ini. Batal otomatis dalam 2 hari bila belum disetor; transaksi atomik dan tidak diproses ganda.

Status: Full CRUD (C oleh sistem)

- Create: penerbitan tagihan otomatis oleh sistem.
- Read: melihat rincian dan status tagihan.
- Update: menyetor (status Dana Ditahan).
- Delete: membatalkan tagihan yang belum disetor.

### PBI-M6-04 - Pelepasan Dana dan Dompet Virtual

Sebagai Freelancer, saya ingin dana proyek dilepas ke dompet dan dapat menarik saldo (simulasi) agar pembayaran terjamin. Biaya layanan sesuai konfigurasi, dan kredit saldo, status tagihan, serta mutasi dalam satu transaksi dengan rollback. Penarikan tidak melebihi saldo.

Status: Partial CRUD (C, R, U)

- Create: mutasi dompet otomatis.
- Read: melihat saldo dan riwayat mutasi.
- Update: status tagihan menjadi Dilepas, kredit saldo, tarik saldo.
- Delete: tidak ada.

### PBI-M6-05 - Laporan Kendala dan Keputusan Pengembalian Dana

Sebagai Klien, saya ingin melaporkan kendala; sebagai Admin, saya ingin memutuskan pengembalian dana agar sengketa terselesaikan adil. Hanya pada proyek Berjalan. Tanggapan Admin wajib dan pengembalian dilakukan lewat layanan tagihan milik PBI-M6-03.

Status: Partial CRUD (C, R, U)

- Create: Klien membuat laporan.
- Read: Admin meninjau proyek, bukti, dan diskusi.
- Update: Admin memutuskan (kembalikan, lanjutkan, atau bagi dana; revisi 14 Desember 2026) dan memberi tanggapan.
- Delete: tidak ada.

---

## Aturan Transaksi Keuangan (Wajib untuk Seluruh PBI Modul 6)
1. **Tipe Data `NUMERIC`**: Semua kolom nilai nominal uang (saldo, biaya layanan, nilai proyek, jumlah penarikan) **wajib menggunakan tipe data `NUMERIC(15,2)`**. Dilarang menggunakan integer biasa atau float.
2. **Lingkungan Simulasi Penuh**: Platform ini **TIDAK MENGGUNAKAN PAYMENT GATEWAY RIIL**; seluruh transaksi setoran dan penarikan bersifat **simulasi internal**.
3. **Transaksi Atomik & Kunci Baris (Row-Level Locking)**:
   - Setiap operasi transaksi (Setoran, Pelepasan Escrow, Pengembalian Dana/Refund, Penarikan Saldo) **WAJIB berada dalam 1 blok transaksi database atomik (`DB::transaction`) disertai *row locking* (`lockForUpdate()`)**.
   - Saldo tidak boleh tercatat sebagian atau bernilai negatif (`saldo >= 0` database constraint).
   - Mencegah *race condition* dan memastikan **satu tagihan tidak dapat diproses secara ganda**.
4. **Audit Mutasi & Log**:
   - Setiap mutasi saldo wajib mencatat baris baru di `mutasi_dompet` dengan nilai `saldo_sesudah`.
   - Setiap aksi keuangan penting wajib dicatat ke `log_aktivitas`.
5. **Daftar Status Tagihan (Invoice)**:
   - `Belum Dibayar`
   - `Dana Ditahan` (Escrow aktif)
   - `Dilepas` (Dana berhasil ditransfer ke Freelancer)
   - `Dikembalikan` (Refund ke Klien akibat sengketa/pembatalan)
   - `Dibatalkan` (Kadaluwarsa batas setoran atau dibatalkan Klien)
   - `Dibagi` (Revisi PBI-M6-05: dana dibagi atas keputusan kendala Bagi Dana; porsi milestone Done ke Freelancer, biaya layanan Klien atas bagian selesai ditahan platform, sisa harga dan biaya Klien atas bagian yang belum dikerjakan direfund ke Klien)
6. **Struktur Biaya Layanan**:
   - Nilai tagihan invoice = Nominal Proyek + Biaya Layanan Klien. Biaya layanan Freelancer dipotong dari nominal proyek saat pelepasan dana (FR-M6-03, UC-19, UC-24).
   - Persentase biaya layanan dibaca dari konfigurasi (`pengaturan_sistem`), **dilarang di-hardcode**.

---

## PBI-M6-01 Pengumuman (UC-26) - Aktor: Admin kelola; Klien dan Freelancer lihat
- Admin dapat membuat pengumuman (judul, konten teks, gambar banner, target pembaca: `Semua`/`Klien`/`Freelancer`, dan periode tanggal tayang).
- Admin dapat mengubah, menonaktifkan, atau menghapus pengumuman.
- Pengumuman tampil di dashboard pengguna sesuai target peran dan periode tayang yang aktif.
- **3a Isian atau format banner tidak valid**: tolak dengan validasi.
- **5a Di luar periode tayang atau berstatus nonaktif**: pengumuman otomatis tidak ditampilkan.
- Banner hanya JPG/PNG maksimal 2 MB, divalidasi di sisi server (NFR-07).
- Berkas gambar banner disimpan di disk privat Laravel (`banner_path`).

---

## PBI-M6-02 Ulasan dan Rating (UC-27)
- **Prakondisi**: Proyek berstatus `Selesai` dan pengguna belum pernah memberikan ulasan pada proyek tersebut.
- Pengguna memberikan rating bintang (skala 1 - 5) dan komentar ulasan.
- Sistem menghitung ulang rata-rata rating penerima ulasan secara otomatis -> ditampilkan pada profil publik Freelancer (Modul 1) atau informasi profil Klien di detail lowongan.
- **3a Sudah pernah mengulas proyek**: sistem menolak ulasan ganda (**maksimal 1 ulasan per pemberi per proyek**).
- **4a Batas Waktu Sunting Ulasan**: ulasan hanya dapat diubah dalam kurun waktu **maksimal 7 hari kalender** sejak pertama kali dikirimkan; setelah 7 hari pengubahan ditolak.
- **5a Moderasi Admin**: Admin memiliki hak menghapus ulasan yang melanggar norma/ketentuan platform menggunakan mekanisme *Soft Deletes* (`deleted_at`).

---

## PBI-M6-03 Tagihan dan Setoran Dana Simulasi (UC-28, UC-29)

### UC-28 Manajemen Tagihan:
- Klien dan Freelancer dapat melihat daftar tagihan miliknya (Admin dapat melihat seluruh tagihan di sistem).
- Rincian invoice memuat: nominal proyek, persentase dan nominal biaya layanan, total pembayaran, batas waktu jatuh tempo, dan status tagihan.
- **Progres escrow (16 Desember 2026)**: rincian tagihan menampilkan 3 tahap, yaitu Tagihan terbit, Dana ditahan, dan Selesai (Dilepas, Dikembalikan, atau Dibagi), beserta waktunya. Laporan kendala aktif ditandai "Dalam peninjauan Admin" di tahap Dana ditahan. Tagihan `Dibatalkan` menghentikan progres dengan keterangan batas setor terlewat atau dibatalkan Klien. Selama status `Belum Dibayar` atau `Dana Ditahan`, halaman memuat ulang data tagihan tiap 15 detik (bukan notifikasi).
- Klien dapat membatalkan tagihan yang berstatus `Belum Dibayar` selama batas waktu setoran belum lewat.
- **3a Sudah disetor**: pembatalan ditolak sistem.
- **3b Dibatalkan**: status proyek ikut berubah menjadi `Dibatalkan` dan terlihat oleh Freelancer di daftar proyeknya.
- **3c Batas setoran sudah lewat**: pembatalan oleh Klien ditolak sistem; tombol batal disembunyikan dari antarmuka dan pembatalan dilakukan scheduler (UC-29 butir 6a).
- **Arsip tagihan (revisi 14 Desember 2026, masukan dosen, diajukan ke PM Galih)**: Klien mengarsipkan tagihan `Dibatalkan` miliknya dan Admin mengarsipkan tagihan `Dibatalkan` mana pun. Alasan wajib untuk Admin dan Klien, 10–500 karakter (review PM Galih, 15 Desember 2026). Tagihan yang diarsipkan disembunyikan dari daftar Klien dan daftar default Admin. Admin melihatnya lewat filter **Diarsipkan** dan dapat memulihkannya. Tidak ada penghapusan data. Detail di catatan revisi di bawah tabel skema.

### UC-29 Setor Dana Escrow (Simulasi oleh Klien):
- Tagihan berstatus `Belum Dibayar` dan masih berada dalam rentang batas waktu setoran (dari konfigurasi sistem, usulan awal: 2 hari).
- Klien membuka rincian tagihan -> klik tombol **Setor Dana (Simulasi)** -> konfirmasi modal -> sistem mengubah status tagihan menjadi `Dana Ditahan`, status proyek berubah menjadi `Berjalan`, dan ruang kerja (workspace) proyek otomatis aktif.
- **6a Batas waktu setoran lewat**: tagihan dan proyek otomatis dibatalkan oleh sistem melalui Laravel Scheduler (cron); status pembatalan langsung terlihat di halaman terkait tanpa notifikasi.

> **Revisi 20 Desember 2026 — batal hanya sistem dan perputaran escrow Admin**: setelah `jatuh_tempo` lewat, Klien tidak dapat lagi membatalkan tagihan `Belum Dibayar`. `TagihanEscrowService::batalkanOlehKlien()` menolak dengan pesan "Batas setoran sudah lewat. Tagihan dibatalkan otomatis oleh sistem.", tombol batal disembunyikan dari halaman rincian tagihan, dan pembatalan dijalankan `batalkanKedaluwarsa()` melalui Laravel Scheduler. Sejalan dengan itu, analitik Admin tidak lagi menampilkan pesan "belum terintegrasi": perputaran escrow dihitung dari `invoice` berstatus `Dana Ditahan`, `Dilepas`, atau `Dibagi` yang `waktu_bayar`-nya berada dalam periode, lalu ditampilkan sebagai total rupiah beserta jumlah tagihan. Periode tanpa setoran menampilkan "Belum ada setoran escrow pada periode yang dipilih."; tagihan `Dibatalkan` dan `Dikembalikan` tidak dihitung.

---

## PBI-M6-04 Pelepasan Dana dan Dompet Virtual (UC-24, UC-30)

### UC-24 Pelepasan Dana Escrow (Proses Sistem / Di-trigger dari UC-23):
- Sistem memotong biaya layanan platform untuk Freelancer sesuai persentase konfigurasi.
- Menghitung nominal bersih yang menjadi hak Freelancer.
- Menambahkan saldo bersih ke akun `dompet` Freelancer.
- Mengubah status tagihan menjadi `Dilepas`.
- Mencatat baris baru di `mutasi_dompet` beserta `saldo_sesudah`.
- **Aturan Transaksi**: Seluruh langkah di atas wajib berada dalam **SATU transaksi database atomik**. Jika salah satu langkah gagal -> sistem melakukan `rollback` penuh, dan dana tetap berstatus `Dana Ditahan`.

### UC-30 Pengelolaan Dompet Virtual (Aktor: Freelancer):
- Freelancer dapat melihat saldo aktif dan riwayat mutasi dompet secara transparan.
- Fitur **Tarik Saldo (Simulasi)**: Freelancer memasukkan nominal penarikan dan rekening tujuan simulasi -> sistem memvalidasi nominal -> jika valid, saldo berkurang dan record mutasi penarikan dicatat.
- **4a Nominal penarikan melebihi saldo atau tidak valid**: sistem menolak penarikan.
- **Aturan Pembentukan Dompet**: Dompet virtual dibuat otomatis saat registrasi akun Freelancer dengan saldo awal `0` (keputusan tim di Modul 1).

---

## PBI-M6-05 Laporan Kendala dan Pengembalian Dana (UC-31, UC-32) - PIC: I Gede Satriya Pradnya Wiguna

### UC-31 Lapor Kendala / Sengketa (Aktor: Klien):
- Saat proyek berstatus `Berjalan`, Klien dapat menekan tombol **Laporkan Kendala**.
- Klien memilih kategori kendala dan menuliskan deskripsi permasalahan yang dihadapi.
- Laporan disimpan dengan status `Dilaporkan` dan masuk ke antrean investigasi Admin.
- **4a Deskripsi kosong**: ditolak validasi form.

### UC-32 Penanganan Laporan oleh Admin:
- Admin membuka antrean laporan kendala -> melihat rincian bukti kerja, percakapan di diskusi proyek, dan timeline pengerjaan.
- Admin memutuskan salah satu tindakan:
  - **Opsi A - Kembalikan Dana (Refund)**: status proyek diubah menjadi `Dihentikan`, status tagihan escrow berubah menjadi `Dikembalikan` (dana dikembalikan ke Klien via transaksi atomik).
  - **Opsi B - Lanjutkan Proyek**: laporan ditutup dengan status `Ditolak/Selesai`, dan proyek berlanjut seperti biasa.
  - **Opsi C - Bagi Dana (revisi 14 Desember 2026)**: status proyek diubah menjadi `Dihentikan`, status tagihan menjadi `Dibagi`. Freelancer menerima nilai milestone yang sudah `Done` (dipotong biaya layanan Freelancer) ke dompet. Biaya layanan Klien atas bagian pekerjaan yang sudah selesai tetap ditahan platform karena layanan sudah diberikan. Biaya layanan Klien atas bagian yang belum dikerjakan dikembalikan bersama sisa harga. Refund ke Klien bersifat simulasi. Semuanya dalam satu transaksi atomik.
- **4a Tanggapan wajib**: Admin **wajib mengisi teks tanggapan keputusan**; jika kosong sistem menolak penyimpanan.
- Seluruh keputusan Admin dicatat ke dalam `log_aktivitas`.

---

## Skema Data Modul 6
| Tabel | Keterangan Kolom |
|---|---|
| `ulasan` | id, proyek_id (FK), pemberi_id (FK users), penerima_id (FK users), rating (integer 1-5), komentar, timestamps, deleted_at |
| `laporan_kendala` | id, proyek_id (FK), pelapor_id (FK users), kategori, deskripsi, tanggapan_admin, keputusan (`Kembalikan Dana`/`Lanjutkan Proyek`/`Bagi Dana`), status (`Dilaporkan`/`Diproses`/`Selesai`), bagi_porsi_freelancer, bagi_biaya_freelancer, bagi_biaya_klien, bagi_porsi_klien (`NUMERIC(15,2)` nullable), bagi_milestone (json nullable), timestamps |
| `invoice` | id, proyek_id (FK unik, 1:1, RESTRICT), nominal_proyek (`NUMERIC`), persen_biaya_klien (`NUMERIC(5,2)`, snapshot), biaya_klien (`NUMERIC`), persen_biaya_freelancer (`NUMERIC(5,2)`, snapshot), biaya_freelancer (`NUMERIC`), total (`NUMERIC`), jatuh_tempo, waktu_bayar, waktu_lepas, waktu_kembali, waktu_batal, diarsipkan_pada (nullable), status (`Belum Dibayar`/`Dana Ditahan`/`Dilepas`/`Dikembalikan`/`Dibatalkan`/`Dibagi`), timestamps |
| `dompet` | id, freelancer_profile_id (FK unik, 1:1, CASCADE), saldo (`NUMERIC(15,2)`, default 0, CHECK `saldo >= 0`), timestamps |
| `mutasi_dompet` | id, dompet_id (FK, CASCADE), invoice_id (FK nullable, **unik**, RESTRICT), tipe (`kredit`/`debit`), nominal (`NUMERIC(15,2)`, CHECK `> 0`), saldo_sesudah (`NUMERIC(15,2)`, CHECK `>= 0`), keterangan, timestamps |
| `pengumuman` | id, admin_id (FK users), judul, isi, banner_path, target (`Semua`/`Klien`/`Freelancer`), tanggal_mulai, tanggal_selesai, status (aktif/nonaktif), timestamps |

> **Catatan PBI-M6-03 (11 Desember 2026)**: kolom `persen_biaya_klien`, `persen_biaya_freelancer`, dan `waktu_batal` ditambahkan agar rincian tagihan (UC-28) menampilkan persentase yang berlaku saat tagihan terbit, walaupun Admin kemudian mengubah konfigurasi. Aturan hapus RESTRICT pada `proyek_id` mengikuti usulan `00-integrasi.md` §2 dan masih menunggu review PIC.

> **Catatan PBI-M6-04 (11 Desember 2026)**:
> - `mutasi_dompet.invoice_id` unik: satu tagihan hanya menghasilkan satu mutasi kredit, sebagai pengaman database terhadap pelepasan ganda. Penarikan memakai `invoice_id` NULL. Rekening tujuan penarikan simulasi tidak disimpan dalam kolom terpisah; nomor rekening disamarkan (4 digit terakhir) di `keterangan`.
> - Dompet dibuat lazy (`firstOrCreate`) oleh `DompetService` saat halaman dompet dibuka, saat tarik saldo, atau saat pelepasan dana. Freelancer yang sudah ada diisi migrasi backfill. Kode registrasi Modul 1 yang sudah ada tetap membuat dompet saldo 0 bila tabel tersedia.
> - FK `dompet.freelancer_profile_id` CASCADE agar penghapusan akun Freelancer tidak gagal. Penanganan akun yang masih bersaldo menunggu keputusan PM.
> - Tidak ada batas minimal tarik saldo karena UC-30 tidak menyebutnya. Penarikan harus > 0, maksimal 2 desimal, dan tidak melebihi saldo. Usulan kunci konfigurasi `minimal_tarik_saldo` menunggu Noval/PM.
> - Kontrak untuk M5-02 (sudah dipakai `PenyelesaianProyekService::konfirmasiSelesai()`): `TagihanEscrowService::lepasDana(int $proyekId, ?int $aktorId = null): array{invoice: Invoice, mutasi: ?MutasiDompet, sudahDiproses: bool}`. Prasyarat: proyek sudah `Selesai` (ditransisikan `PenyelesaianProyekService` pada transaksi yang sama) dan invoice `Dana Ditahan`. Nominal bersih = `nominal_proyek - biaya_freelancer` (snapshot invoice). Urutan lock proyek → invoice → dompet. Panggilan ulang pada invoice `Dilepas` tidak memproses ulang (`sudahDiproses = true`). Kondisi lain melempar `ValidationException` sehingga transaksi pemanggil di-rollback. `lepasDana` tidak mengubah status proyek.

> **Catatan PBI-M6-05 (12 Desember 2026)**:
> - Kolom `laporan_kendala` tetap seperti tabel di atas. Kode berada di `app/Modules/Kendala/`.
> - Pelapor hanya Klien pemilik proyek `Berjalan` (UC-31). Freelancer proyek hanya dapat melihat laporan, status, dan tanggapan.
> - `kategori` (enum aplikasi, belum master data): `Kualitas Hasil Kerja`, `Keterlambatan Pengerjaan`, `Komunikasi`, `Ketidaksesuaian Lingkup`, `Lainnya`. Usulan master data lewat ConfigurationService menunggu Noval/PM.
> - Alur status `Dilaporkan` → `Diproses` (Admin mulai meninjau) → `Selesai` (Admin memutuskan). `keputusan` dan `tanggapan_admin` hanya terisi saat `Selesai`. Tanggapan wajib diisi, minimal 10 karakter. Opsi B UC-32 ("Ditolak/Selesai") dipetakan ke status `Selesai` dengan keputusan `Lanjutkan Proyek`.
> - Satu proyek hanya boleh punya satu laporan aktif (`Dilaporkan`/`Diproses`), dijaga oleh indeks unik parsial `laporan_kendala_satu_aktif_per_proyek`.
> - FK `proyek_id` RESTRICT (jejak sengketa). FK `pelapor_id` CASCADE mengikuti preseden `dompet` (menunggu keputusan PM).
> - PostgreSQL: CHECK untuk status, keputusan, dan kategori, serta konsistensi `status = 'Selesai'` ⇔ keputusan dan tanggapan terisi.
> - Kembalikan Dana dijalankan dalam satu transaksi dengan urutan lock proyek → invoice → laporan. Prosesnya: `ProyekService::hentikan()` (Berjalan → Dihentikan), lalu `TagihanEscrowService::kembalikanDana()` (Dana Ditahan → Dikembalikan, mengisi `waktu_kembali`, tanpa mutasi dompet karena refund ke Klien bersifat simulasi), lalu laporan menjadi `Selesai`. Tagihan yang sudah `Dilepas` tidak dapat dikembalikan.
> - **Kontrak akses Admin UC-32 (disetujui PM/PIC M5 Galih, 13 Desember 2026)**: Admin membaca bukti kerja dan diskusi proyek **hanya untuk proyek laporan yang dibuka**, read-only.
>   - Berlaku untuk laporan `Dilaporkan`, `Diproses`, dan `Selesai`. Laporan `Selesai` tetap dapat dibaca untuk audit, tetapi keputusannya tidak dapat diubah. Tidak ada perpanjangan retensi, pemulihan data terhapus, maupun snapshot historis.
>   - Model M5 hanya dibaca dari `LaporanKendalaService` dan `TinjauanKasusService` (data tinjauan read-only, dipanggil lewat `LaporanKendalaService`); file dan policy M5 tidak diubah. Otorisasi: middleware `role:Admin` + `LaporanKendalaPolicy::kelola`. Workspace M5 (`/proyek/{proyek}`) tetap tidak menampilkan bukti/diskusi untuk Admin, dan endpoint tulis M5 tetap menolak Admin.
>   - Unduh bukti: `GET /admin/kendala/{laporan}/bukti/{bukti}`. Bukti dicari lewat rantai laporan → proyek → milestone → submission. Bukti proyek lain atau berkas tidak ada → 404, non-Admin → 403, tamu → login. Berkas dikirim sebagai attachment dari disk privat dengan `Cache-Control: private, no-store` dan `X-Content-Type-Options: nosniff`, nama unduhan `bukti-kerja-{id}.{ext}`.
>   - Payload halaman hanya field terpilih; `file_path` dan URL storage tidak dikirim. Tautan hanya ditampilkan bila skemanya HTTP(S) dan tidak di-fetch server. Diskusi read-only (tanpa form kirim); pesan terhapus hanya tampil sebagai penanda tanpa isi.
>   - Timeline transaksi dibaca read-only dari `log_aktivitas`.

> **Catatan Revisi PBI-M6-03 — Arsip Tagihan (14 Desember 2026)**: revisi berdasarkan masukan dosen, sudah diajukan ke PM (Galih).
> - **Kolom `invoice.diarsipkan_pada`** (timestamp nullable, migrasi `2026_12_14_100001_add_diarsipkan_pada_to_invoice_table`), bukan SoftDeletes. Alasannya, global scope SoftDeletes akan (a) membuat rincian tagihan 404 lewat route model binding, (b) ikut menyaring query lain yang membaca `invoice`, misalnya `LaporanKendalaService`, `lepasDana`, dan `kembalikanDana`, dan (c) membuka jalan `forceDelete()`. Kolom eksplisit hanya disaring oleh daftar Klien dan daftar Admin. Tidak ada hard delete dalam kondisi apa pun.
> - **Status yang dapat diarsipkan: hanya `Dibatalkan`.** Enum `StatusInvoice` tidak memiliki status `Kedaluwarsa`. Tagihan yang lewat batas setoran diubah scheduler menjadi `Dibatalkan` (aksi log `BATALKAN_TAGIHAN_OTOMATIS`), sehingga tagihan kedaluwarsa sudah tercakup. Enum, CHECK PostgreSQL, dan scheduler tidak berubah. Status lain ditolak sebagai pesan validasi (`tagihan`).
> - **Ditolak juga** bila tagihan memiliki baris `mutasi_dompet` (`invoice_id`) atau proyeknya memiliki `laporan_kendala` (status apa pun). Model `LaporanKendala` hanya dibaca.
> - **Hak akses**: `InvoicePolicy::arsipkan` (Admin, atau Klien pemilik) dan `InvoicePolicy::pulihkan` (Admin). Rute `PATCH /tagihan/{invoice}/arsip` (`role:Klien`), `PATCH /admin/escrow/{invoice}/arsip`, dan `PATCH /admin/escrow/{invoice}/pulihkan` (`role:Admin`). Freelancer → 403, tamu → login. Form Request: `ArsipkanTagihanRequest` (alasan wajib untuk Admin dan Klien, 10–500 karakter; dialog arsip Klien dan Admin sama-sama menampilkan kolom alasan wajib) dan `PulihkanTagihanRequest`.
> - **Cakupan penyembunyian**: tagihan yang diarsipkan (oleh Klien maupun Admin) hilang dari daftar tagihan Klien dan daftar default Pantau Escrow, lalu tampil di filter `?arsip=1`. Daftar tagihan Freelancer, halaman rincian, dan ringkasan escrow per status tidak berubah. Hanya Admin yang dapat memulihkan.
> - **Transaksi dan audit**: `TagihanEscrowService::arsipkan()` / `pulihkan()` berjalan dalam `DB::transaction` dengan urutan lock proyek → invoice. Log `ARSIPKAN_TAGIHAN` (data lama/baru, peran, alasan) dan `PULIHKAN_TAGIHAN` (data lama/baru). Idempoten: arsip atau pulihkan berulang tidak error dan tidak menambah log.

> **Catatan Revisi PBI-M6-05 — Keputusan Bagi Dana (14 Desember 2026)**: revisi berdasarkan masukan dosen (nasib Freelancer bila Klien bermasalah di tengah proyek), sudah diajukan ke PM (Galih). Sebelumnya hanya ada Kembalikan Dana (refund penuh) dan Lanjutkan Proyek, sehingga Freelancer yang sudah menyelesaikan sebagian milestone tidak mendapat apa pun.
> - **Syarat**: sama dengan keputusan lain, yaitu laporan `Diproses`, proyek `Berjalan`, dan tanggapan Admin minimal 10 karakter. Tagihan harus `Dana Ditahan`.
> - **Aturan biaya Klien (ACC PM Galih, 15 Desember 2026, review PR)**: Biaya layanan Klien atas bagian pekerjaan yang sudah selesai tetap ditahan platform karena layanan sudah diberikan. Biaya layanan Klien atas bagian yang belum dikerjakan dikembalikan bersama sisa harga.
> - **Rumus (bcmath, `NUMERIC(15,2)`, persen memakai snapshot invoice, `hitungBiaya()` yang sama seperti pelepasan dana)**:
>   - porsi Freelancer = jumlah `bobot_nominal` milestone berstatus `Done` (model M5 hanya dibaca);
>   - biaya Freelancer = `hitungBiaya(porsi, persen_biaya_freelancer)`;
>   - biaya Klien ditahan = `hitungBiaya(porsi, persen_biaya_klien)`;
>   - refund Klien (`porsi_klien`) = `total` − porsi − biaya Klien ditahan;
>   - diterima Freelancer (dompet) = porsi − biaya Freelancer.
>   - Diterima Freelancer + biaya Freelancer + biaya Klien ditahan + refund Klien = `total`. Pendapatan platform = biaya Freelancer + biaya Klien ditahan.
>   - Contoh: harga 1.000.000, total 1.050.000, milestone Done 300.000 → dompet 285.000, biaya Freelancer 15.000, biaya Klien ditahan 15.000, refund Klien 735.000, pendapatan platform 30.000.
> - **Keputusan komponen biaya**: `total` tagihan tidak sama dengan jumlah bobot milestone karena memuat biaya Klien. Biaya Freelancer tetap dipotong agar Freelancer tidak menerima lebih banyak lewat sengketa daripada lewat penyelesaian normal ("biaya Freelancer dipotong saat pelepasan", keputusan PM; pengguna/PIC 14 Desember 2026). Biaya Klien mengikuti aturan ACC PM Galih di atas (menggantikan rumus awal 14 Desember).
> - **Penolakan**: porsi 0 (belum ada milestone `Done`) ditolak dengan arahan memakai Kembalikan Dana. Porsi = `nominal_proyek` ditolak dengan arahan memakai Lanjutkan Proyek. Porsi tidak pernah dapat menyamai `total` karena `total` memuat biaya Klien, sehingga batas "penuh" diukur terhadap `nominal_proyek` (keputusan pengguna). Bila semua milestone `Done` tetapi masih ada anggaran yang belum dialokasikan ke milestone, Bagi Dana tetap boleh dan sisa anggaran kembali ke Klien.
> - **Transaksi**: satu `DB::transaction` dengan urutan lock proyek → invoice → laporan → milestone → dompet. Langkahnya: `ProyekService::hentikan()`, lalu `TagihanEscrowService::bagiDana()` (tagihan `Dibagi`, `waktu_kembali` diisi, `DompetService::kredit()` sebesar porsi bersih dengan mutasi tipe `kredit` dan keterangan "Bagi dana kendala proyek #X (tagihan #Y)"), lalu laporan `Selesai` dengan keputusan `Bagi Dana`. Kegagalan apa pun me-rollback seluruhnya. Keputusan kedua ditolak (laporan sudah `Selesai`, dan `bagiDana()` menolak tagihan selain `Dana Ditahan`). `mutasi_dompet.invoice_id` yang unik menjadi pengaman tambahan terhadap mutasi ganda.
> - **Rincian tersimpan** di `laporan_kendala` (migrasi `2026_12_14_200001_add_bagi_dana_to_laporan_kendala_table`, lalu `2026_12_15_100001_add_bagi_biaya_klien_to_laporan_kendala_table`): `bagi_porsi_freelancer`, `bagi_biaya_freelancer`, `bagi_biaya_klien` (biaya Klien ditahan), `bagi_porsi_klien` (refund), dan `bagi_milestone` (snapshot id, judul, dan bobot milestone `Done`). Laporan Bagi Dana yang dibuat sebelum migrasi `2026_12_15_100001` (hanya di DB lokal, kebijakan lama) diisi `bagi_biaya_klien = 0.00`, sesuai yang benar-benar terjadi.
> - **Audit**: `PUTUSKAN_LAPORAN_KENDALA` (data lama/baru termasuk `bagi_biaya_klien`, ditambah `kebijakan_biaya_klien` berisi kalimat aturan di atas) dan `BAGI_DANA_ESCROW` (status tagihan, rincian `bagi_dana` termasuk `biaya_klien_ditahan`, `kebijakan_biaya_klien`, `mutasi_id`). Timeline menampilkan "Dana dibagi ke Freelancer dan Klien".
> - **PostgreSQL**: CHECK `invoice_status_check` ditambah `Dibagi`, CHECK `laporan_kendala_keputusan_check` ditambah `Bagi Dana`, dan CHECK baru `laporan_kendala_bagi_dana_check` (keputusan `Bagi Dana` ⇔ kelima kolom rincian terisi, porsi Freelancer dan porsi Klien > 0, biaya Freelancer dan biaya Klien ≥ 0; `bagi_biaya_klien` ditambahkan ke CHECK oleh migrasi `2026_12_15_100001`).
> - **Tampilan**: halaman tinjau Admin menampilkan pratinjau nominal sebelum konfirmasi (dihitung ulang oleh server saat disimpan), atau alasan penolakan. Pratinjau dan rincian (komponen bersama `RincianBagiDanaTabel`) menampilkan baris terpisah: porsi Freelancer, biaya Freelancer, diterima Freelancer, biaya Klien ditahan, refund Klien, dan total, diikuti kalimat aturan biaya Klien. Rincian hasil tampil di laporan Klien/Freelancer, rincian tagihan, Pantau Escrow (badge, filter, dan ringkasan status `Dibagi`), serta riwayat mutasi dompet (badge `Dibagi`).
> - **Dampak ke fitur lain Modul 6**: ringkasan dan filter Pantau Escrow membaca seluruh `StatusInvoice` sehingga `Dibagi` ikut otomatis. Arsip tagihan (revisi KE-23) tetap hanya untuk `Dibatalkan`; tagihan `Dibagi` juga punya mutasi dompet sehingga tetap ditolak. `lepasDana()` dan `kembalikanDana()` menolak tagihan `Dibagi`. Ringkasan dompet Admin "total dilepas" menghitung seluruh mutasi kredit, termasuk kredit Bagi Dana.
> - **Urutan lock per jalur (review PM Galih, 15 Desember 2026)**: urutan global proyek → invoice → laporan → milestone → dompet, tidak pernah dibalik. Bagi Dana: proyek → invoice → laporan → milestone (`hitungBagiDana()` dengan `lockForUpdate`) → dompet (`DompetService::kredit()` di dalam `bagiDana()`). Kembalikan Dana: proyek → invoice → laporan. `lepasDana()`: proyek → invoice → dompet. Jalur M5 yang mengubah milestone (`MilestoneService`, `SubmissionService`) mengunci proyek lebih dulu, sehingga berantre di lock proyek dan tidak membentuk urutan terbalik. Dibuktikan tes PostgreSQL `test_urutan_lock_postgresql_keputusan_bagi_dana_dan_kembalikan_dana` (mencatat tabel pada query `FOR UPDATE`; di-skip di SQLite karena SQLite mengabaikan `FOR UPDATE`).
> - **Uji konkurensi PostgreSQL** (`tests/Feature/Modul6/KonkurensiKeputusanKendalaTest.php`): proses PHP terpisah menguji Bagi Dana vs Bagi Dana, Bagi Dana vs Kembalikan Dana, dan konfirmasi akhir Klien vs masing-masing keputusan penghentian Admin. Pada dua skenario terakhir, PostgreSQL harus memperlihatkan kedua proses menunggu lock sebelum lock proyek dilepas. Tes memastikan keputusan Admin berlaku, konfirmasi Klien ditolak, dan tidak ada pelepasan dana kedua. Job `postgres-concurrency` menjalankannya di PostgreSQL 16. Suite SQLite melewati skenario konkurensi. Untuk lokal, pakai database QA loopback **baru dan kosong** dengan akhiran `_uji` atau `_test`; suite menjalankan `migrate`, bukan `migrate:fresh`:
>   `APP_ENV=testing RUN_PG_KONKURENSI=1 DB_CONNECTION=pgsql DB_DATABASE=jobmate_ke23_uji PG_KONKURENSI_DATABASE=jobmate_ke23_uji php artisan test --filter=KonkurensiKeputusanKendalaTest --fail-on-skipped`
> - **Rollback migrasi**: `down()` migrasi `2026_12_14_200001_add_bagi_dana_to_laporan_kendala_table` gagal dengan `RuntimeException` bila masih ada invoice `Dibagi` atau laporan `Bagi Dana`; `down()` migrasi `2026_12_15_100001_add_bagi_biaya_klien_to_laporan_kendala_table` gagal bila masih ada laporan `Bagi Dana`. Pesan menyebut jumlah datanya dan tidak ada data yang dihapus. Dibuktikan tes `test_rollback_migrasi_bagi_dana_ditolak_bila_masih_ada_data_bagi_dana` (SQLite dan PostgreSQL). Tanpa data Bagi Dana, rollback berjalan normal.
> - **Integrasi M5 (diperbarui 27 Desember 2026)**: konfirmasi selesai M5 (KE-20) sudah memanggil `lepasDana()`. Laporan kendala aktif memblokir konfirmasi sampai Admin memutuskan.

---

## Ketergantungan Lintas Modul
- Tagihan invoice pertama kali dibuat dari proses konfirmasi lamaran di **Modul 4 (UC-19)**.
- Pembayaran setoran escrow mengaktifkan status proyek menjadi `Berjalan` di **Modul 5**.
- Konfirmasi penyelesaian proyek (UC-23 di **Modul 5**) memanggil langsung fungsi pelepasan dana (UC-24 di **Modul 6**).
- Persentase biaya layanan dan batas waktu jatuh tempo dibaca terpusat dari `pengaturan_sistem` (**Modul 2 - PBI-M2-03**).
- Tabel `dompet` terikat 1:1 dengan `freelancer_profiles` (dibuat sejak registrasi di **Modul 1**).
- Ulasan proyek mempengaruhi kalkulasi nilai rata-rata rating di profil publik Freelancer (**Modul 1**).

---

## Kriteria Selesai (Definition of Done)
- [ ] Seluruh transaksi keuangan terbukti atomik dengan row-level locking; lolos uji konkurensi (satu tagihan tidak dapat diproses lebih dari satu kali).
- [ ] Saldo dompet tidak pernah bernilai negatif; setiap mutasi dompet menyimpan nilai `saldo_sesudah` yang akurat; seluruh mutasi tercatat di `log_aktivitas`.
- [ ] Dana escrow hanya dapat dilepaskan setelah adanya konfirmasi penyelesaian dari Klien; mekanisme `rollback` bekerja sempurna saat terjadi kendala sistem.
- [ ] Tagihan yang tidak disetor dalam batas waktu jatuh tempo otomatis dibatalkan oleh Laravel Scheduler.
- [ ] Aturan ulasan 1 kali per proyek dan pembatasan sunting maksimal 7 hari berjalan tepat.
- [ ] Persentase biaya layanan platform dibaca dinamis dari konfigurasi sistem tanpa hardcoding di dalam kode.

## Catatan PM untuk PIC (4 November 2026)

Standar seluruh anggota: **Laravel 12, PHP 8.4.x minimal 8.4.1, Node.js 22.x, PostgreSQL 16+**. Gunakan `composer install` dan `npm ci`; jangan mengubah lockfile atau dependensi untuk mengatasi beda versi lokal. Detail, alasan, dan status penerapan ada pada [keputusan PM bersama](00-keputusan-pm.md).

**Satriya**: biaya awal Klien/Freelancer masing-masing 5%, tagihan = nominal proyek + biaya Klien; biaya Freelancer dipotong saat pelepasan. Batas setoran 48 jam sejak tagihan, dibaca dari konfigurasi. Nilai ini keputusan PM, bukan hardcode. Audit mengikuti service bersama. M6-05 (KE-28) milik Satriya; seeder pengaturan dikoordinasikan dengan Noval.

Keputusan di atas menambah klarifikasi terhadap proposal, bukan klaim implementasi/tes telah selesai. Laporan SQLite dari PIC tidak menggantikan bukti PostgreSQL. Nomor tiket teknis session belum tersedia; jangan mengarang KE.

## Kontrak Integrasi Modul 6

Lihat [spesifikasi integrasi teknis](00-integrasi.md): matriks PBI, data bersama K01-K08, interface aktual, dan daftar kontrak usulan untuk review PIC. Bagian ketergantungan dan catatan PM pada modul ini tetap berlaku.

| Peran | Kontrak konkret | PIC pasangan |
|---|---|---|
| Menyediakan | K07: provider keuangan/dompet; K08 rating; pengumuman dashboard | Dimas, Galih, Rafsan |
| Memakai | K01 biaya/batas; K04 status proyek; K05 bukti diskusi untuk kendala | Noval, Galih |
| Uji bersama | Registrasi-dompet, setoran-aktivasi, selesai-pelepasan, refund dan rating | Rafsan, Dimas, Galih |

Status dan signature mengikuti dokumen induk; hubungan di tabel bukan bukti persetujuan atau tes bersama.

### Catatan integrasi lokal

Penggantian dan penghapusan lampiran pengumuman memakai antrean penghapusan berkas privat setelah transaksi berhasil. Jika transaksi gagal, lampiran sebelumnya tetap tersedia.
