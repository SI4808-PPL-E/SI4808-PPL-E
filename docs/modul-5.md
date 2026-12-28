# Modul 5 - Proyek dan Milestone (Workspace)

> **PIC**: Galih Hirpana (PM / Scrum Master)

## PBI

> **Acuan PBI**: [Proposal JobMate V02](../Proposal_Jobmate/Kelompok%20B_B%20Proposal%20PPL_V02.md), bagian Jadwal Pengembangan dan Pembagian Tugas. Nomor Jira mengikuti arahan PM pada `00-aturan-pengembangan.md`. Pengembangan terdiri dari **2 sprint**; Sprint 0 hanya persiapan dan tidak dihitung sebagai sprint pengembangan.

| Kode | Jira | Judul | PIC | Sprint | Referensi |
|---|---|---|---|---|---|
| PBI-M5-01 | KE-11 | Pengelolaan Milestone dan Task Proyek | Galih Hirpana | 1 | FR-M5-01; UC-20, UC-21 |
| PBI-M5-03 | KE-21 | Diskusi Proyek | Galih Hirpana | 1 | FR-M5-03; UC-25 |
| PBI-M5-02 | KE-20 | Bukti Kerja dan Konfirmasi Penyelesaian | Galih Hirpana | 2 | FR-M5-02; UC-22, UC-23; NFR-15 |
| PBI-M5-04 | KE-32 | Panduan Rencana Kerja dan Kriteria Penerimaan | Galih Hirpana | Perluasan | Di luar Proposal V02 |
| PBI-M5-05 | Belum terdaftar | Tinjauan dan Penerimaan Hasil Milestone | Galih Hirpana | Perluasan | Di luar Proposal V02 |

> **Catatan Pembagian**: Modul 5 berisi 3 PBI proposal dan 2 PBI perluasan yang diampu oleh Galih. PBI perluasan tidak masuk hitungan 24 PBI proposal. Untuk fitur Laporan Kendala, Sengketa & Pengembalian Dana (UC-31, UC-32) dikelompokkan ke dalam **PBI-M6-05 (KE-28)** di Modul 6 yang diampu oleh I Gede Satriya Pradnya Wiguna.

---

## Batas Scope PBI Menurut Proposal

### PBI-M5-01 - Pengelolaan Milestone dan Task Proyek

Sebagai Klien, saya ingin mengelola task; sebagai Freelancer, saya ingin menandai task selesai agar progres terpantau. Hanya pada proyek Berjalan. PBI ini juga menyediakan model Proyek dan transisi statusnya sebagai kontrak bagi PBI-M4-04, PBI-M6-03, dan PBI-M6-05.

Status: Full CRUD

- Create: Klien menambah task.
- Read: papan To-Do, In Progress, In Review, Perlu Perbaikan, Done (kolom dapat diciutkan/diperluas).
- Update: Klien mengubah task; Freelancer memperbarui progres task (To-Do, In Progress, In Review, Done).
- Delete: Klien menghapus task dengan konfirmasi.

> Cakupan di atas mengikuti proposal. Perilaku yang berlaku sekarang, yaitu Freelancer mengusulkan dan Klien menyetujui, ada pada bagian UC-20 di bawah.

### PBI-M5-03 - Diskusi Proyek

Sebagai Klien atau Freelancer, saya ingin berdiskusi dalam utas proyek agar komunikasi terpusat. Hanya pada proyek Berjalan, selain itu read-only. Pesan kosong ditolak dan hanya pemilik pesan yang dapat mengubahnya.

Status: Full CRUD

- Create: menulis atau membalas pesan.
- Read: melihat utas.
- Update: mengubah pesan sendiri.
- Delete: menghapus pesan sendiri.

### PBI-M5-02 - Bukti Kerja dan Konfirmasi Penyelesaian

Sebagai Freelancer, saya ingin mengirim bukti kerja; sebagai Klien, saya ingin meninjau dan mengonfirmasi penyelesaian agar hasil tervalidasi sebelum pembayaran. Konfirmasi hanya bila semua task Done, dan memanggil pelepasan dana dalam satu transaksi dengan rollback. Bukti tidak dapat dihapus.

Status: Partial CRUD (C, R, U)

- Create: mengunggah bukti kerja atau tautan.
- Read: Klien meninjau bukti.
- Update: Klien meminta perbaikan atau mengonfirmasi Selesai.
- Delete: tidak ada.

---

## Siklus Status Proyek
```mermaid
stateDiagram-v2
    state "Menunggu Pendanaan" as menunggu
    [*] --> menunggu: Freelancer mengonfirmasi lamaran
    menunggu --> Berjalan: Klien menyetor escrow
    menunggu --> Dibatalkan: Klien membatalkan atau batas setor lewat
    Berjalan --> Selesai: Klien mengonfirmasi penyelesaian
    Berjalan --> Dihentikan: Admin memutuskan Kembalikan Dana atau Bagi Dana
    Selesai --> [*]
    Dibatalkan --> [*]
    Dihentikan --> [*]
```
- **Aturan Ruang Kerja (Workspace)**: Workspace proyek **HANYA AKTIF** ketika proyek berstatus `Berjalan` (yaitu setelah Klien melunasi setoran escrow dan dana berstatus `Dana Ditahan`).

### Kontrak Transisi Status (PR-1)

Kontrak ini hanya mencakup model/service dan belum menyediakan UI. Implementasi
berada di `App\Modules\Proyek\Services\ProyekService` agar Modul 4 dan Modul 6
dapat memakainya tanpa bergantung pada model `Lamaran`.

| Operasi | Status awal | Status akhir | Efek wajib |
|---|---|---|---|
| `bentukDariLamaran(int $lamaranId, int $klienProfileId, int $freelancerProfileId, string $hargaDisepakati)` | — | `Menunggu Pendanaan` | Membentuk proyek dari parameter primitif |
| `aktifkan(Proyek)` | `Menunggu Pendanaan` | `Berjalan` | Mengisi `tgl_mulai` |
| `batalkan(Proyek, string $alasan)` | `Menunggu Pendanaan` | `Dibatalkan` | Mengisi `dibatalkan_at` dan `alasan_batal` |
| `hentikan(Proyek)` | `Berjalan` | `Dihentikan` | — |

Setiap operasi berjalan dalam `DB::transaction`, mengunci baris proyek dengan
`lockForUpdate()`, dan mencatat perubahan status melalui
`LogAktivitasService`. Transisi di luar tabel ditolak dengan exception; status
tidak boleh diubah langsung di luar kontrak service.

Transisi `Berjalan` ke `Selesai` berada di `PenyelesaianProyekService::konfirmasiSelesai(User $klien, Proyek $proyek)`
(PBI-M5-02). Service ini mengunci proyek, tagihan, laporan kendala aktif, dan milestone, lalu memanggil
`TagihanEscrowService::lepasDana()` dalam transaksi yang sama.

---

## PBI-M5-01 Kelola Milestone dan Papan Progres (UC-20, UC-21)

### UC-20 Kelola Milestone / Task (Aktor: Freelancer mengusulkan, Klien menyetujui):

> **Revisi PM 20 Desember 2026**: aktor diubah dari "Klien kelola" menjadi "Freelancer mengusulkan, Klien menyetujui". Usulan baru disusun setelah escrow dibayar (proyek `Berjalan`). Templat rencana kerja (PBI-M5-04) berpindah menjadi alat bantu Freelancer saat mengusulkan.

- Freelancer pemilik membuka workspace proyek yang berstatus `Berjalan`.
- Freelancer menyusun **usulan milestone** (draf privat): judul task, alokasi bobot nominal, `deadline`, kriteria penerimaan, dan panduan bukti. Draf dapat dimulai dari templat Website atau Desain.
- Freelancer **mengajukan** draf kepada Klien. Selama status `Diajukan`, draf tidak dapat diubah.
- Klien pemilik **menyetujui** atau **meminta revisi disertai alasan**. Persetujuan membuat milestone `To-Do` dalam satu transaksi; meminta revisi mengembalikan status ke `Revisi` agar Freelancer memperbaiki usulan.
- **Satu baris `milestone` = satu task** (bukan induk berisi sub-task). Sistem menampilkan seluruh task pada **Papan Progres** datar 5 kolom: `To-Do`, `In Progress`, `In Review`, `Perlu Perbaikan`, `Done`.
- Jumlah `bobot_nominal` seluruh task pada satu proyek **tidak boleh melebihi** `harga_disepakati` (tipe `NUMERIC(15,2)`). Penjumlahan dilakukan dalam transaksi dengan `lockForUpdate` pada baris proyek.
- Klien pemilik tetap boleh menambah, mengubah, atau menghapus task sebagai jalur cadangan. Penambahan manual ditolak selama usulan berstatus `Diajukan` atau `Revisi`. Penghapusan meminta dialog konfirmasi dan dicatat di `log_aktivitas` (NFR-12).
- **1a Proyek belum didanai / bukan `Berjalan`**: workspace belum aktif, usulan dan aksi task ditolak sistem.

### UC-21 Pembaruan Progres Task (Aktor: Freelancer):
- Freelancer memindahkan task ke `To-Do`, `In Progress`, `In Review`, atau `Done`. Task yang sudah `Done` tidak dapat dipindahkan lagi lewat papan.
- `Perlu Perbaikan` hanya muncul dari permintaan perbaikan Klien. Selama permintaan itu belum dijawab dengan bukti pengganti, task tidak dapat ditandai `Done`.
- Perubahan status task langsung tercermin pada papan progres dan terlihat oleh Klien.
- **2a Proyek tidak aktif (berstatus Dibatalkan / Dihentikan)**: aksi pembaruan ditolak.

---

## PBI-M5-03 Diskusi Proyek (UC-25) - Aktor: Klien, Freelancer
- Disediakan ruang diskusi berbasis utas berulir (*threaded discussion*) di dalam workspace proyek.
- Struktur pesan menggunakan `parent_id` untuk menunjuk pesan induk di proyek yang sama. FK komposit `(proyek_id, parent_id)` menjaga batas proyek; pesan utama memakai `parent_id = NULL`.
- Pengguna (Klien maupun Freelancer) dapat mengirim pesan, membalas, serta menyunting atau menghapus **PESAN MILIK SENDIRI**.
- **2a Pesan kosong**: ditolak dengan validasi form.
- **1a Proyek tidak aktif**: diskusi terkunci menjadi mode *read-only* (hanya bisa dibaca).
- **Mekanisme Hapus Pesan**: Menggunakan *Soft Deletes* (`deleted_at`).

---

## PBI-M5-02 Bukti Kerja dan Konfirmasi Penyelesaian (UC-22, UC-23)

### UC-22 Kirim Bukti Kerja (Aktor: Freelancer):
- Freelancer mengunggah berkas hasil kerja (format dan ukuran divalidasi) dan/atau memasukkan tautan URL hasil pekerjaan pada task terkait.
- Berkas bukti disimpan di disk privat (PDF/JPG/PNG maksimal 5 MB, sesuai NFR-07). Tautan harus HTTP(S). Hanya Freelancer dan Klien peserta proyek yang dapat melihat riwayat atau mengunduh berkas melalui workspace.
- Menyertakan catatan keterangan dari Freelancer -> sistem menyimpan data dan menampilkan bukti ke Klien.
- **3a Berkas tidak valid**: ditolak dengan pesan kesalahan.
- **1a Task berstatus Perlu Perbaikan**: Freelancer dapat mengunggah bukti baru (mendukung *multiple submissions* per milestone sebagai riwayat iterasi).
- **Integritas Bukti**: Berkas dan catatan bukti kerja yang sudah dikirimkan **TIDAK DAPAT DIHAPUS** untuk menjaga audit trail.
- Jika pengiriman baru gagal, submission lama tetap utuh. Berkas baru yang tidak bisa langsung dibersihkan masuk antrean retry berkas privat setelah rollback.
- **Hapus task setelah ada bukti**: pada PBI-M5-01 penghapusan task masih diperbolehkan. PBI-M5-02 **wajib** membatasi penghapusan task yang sudah punya `submission` (FK `restrict`).

### UC-23 Tinjau Bukti dan Konfirmasi Penyelesaian (Aktor: Klien):
- Klien meninjau bukti hasil kerja pada masing-masing milestone.
- **Opsi Permintaan Perbaikan (3a)**: Klien mengubah status task menjadi `Perlu Perbaikan` dan wajib menyertakan umpan balik (*feedback* perbaikan); Freelancer dapat memperbaiki dan mengunggah ulang bukti.
- Satu permintaan perbaikan dicatat pada kiriman terbaru. Umpan balik lama tidak ditimpa setelah bukti baru dikirim. Setelah proyek tidak `Berjalan`, riwayat tetap bisa dibaca oleh peserta; kirim dan revisi ditolak.
- **Konfirmasi Penyelesaian**:
  - Jika seluruh pekerjaan telah sesuai, Klien menekan tombol **Konfirmasi Penyelesaian**.
  - **3b Masih ada task yang belum berstatus Done**: sistem **MENOLAK konfirmasi penyelesaian**.
  - Sistem juga menolak konfirmasi bila proyek belum `Berjalan`, tidak memiliki milestone, ada milestone tanpa bukti atau dengan revisi terbuka, **bukti terbaru milestone belum diterima Klien**, masih ada laporan kendala aktif, atau dana escrow tidak berstatus `Dana Ditahan`.
  - Hanya Klien pemilik yang dapat mengonfirmasi. Perubahan status proyek, pelepasan dana virtual, dan catatan audit terjadi dalam satu transaksi.
  - Jika valid, status proyek resmi berubah menjadi `Selesai`.
  - Sistem otomatis mengeksekusi proses **Pelepasan Dana Escrow (UC-24, Modul 6 - PBI-M6-04)** ke dompet Freelancer **satu kali** saat proyek berstatus `Selesai` (bukan pencairan per milestone).

**Batas implementasi saat ini:** workspace menandai kiriman terbaru dan membedakan progres task dari status proyek. Status task atau proyek bukan bukti bahwa dana sudah dilepas. Aturan proyek tanpa task dan kapan revisi dianggap selesai mengikuti catatan revisi di bawah; kewajiban bukti sudah diputuskan pada revisi 20 Desember 2026.

> **Revisi 20 Desember 2026 — bukti harus diterima:** kewajiban bukti yang sebelumnya dicatat menunggu keputusan PM ditetapkan sebagai syarat konfirmasi penyelesaian. Untuk setiap milestone, kiriman terbaru wajib memiliki `diterima_klien_pada` (diterima Klien lewat PBI-M5-05); adanya kiriman saja tidak cukup. Penghalang diperiksa `PenyelesaianProyekService::penghalangProyek()` dengan pesan "Terima bukti kerja terbaru setiap milestone sebelum mengonfirmasi penyelesaian." Urutan pemeriksaan: proyek `Berjalan`, tidak ada laporan kendala aktif, milestone tidak kosong, tidak ada revisi terbuka, task `Done` dan punya bukti, lalu bukti terbaru sudah diterima.

---

## PBI-M5-04 - Panduan Rencana Kerja dan Kriteria Penerimaan

Perluasan PM di luar Proposal V02 untuk membantu menyusun milestone. Tiket Jira: `KE-32`. Revisi PM 20 Desember 2026: templat berpindah ke Freelancer sebagai alat bantu usulan milestone.

- Freelancer pemilik proyek `Berjalan` bisa memulai dari template Website atau Desain, lalu meninjau hasil, batas lingkup, acuan, bobot, tenggat, kriteria penerimaan, dan panduan bukti.
- Draf hanya terlihat oleh Freelancer pemilik. Ringkasan menampilkan total bobot dan sisa anggaran. Pengajuan memerlukan versi draf terbaru dan proyek tanpa milestone; persetujuan ulang tidak menggandakan milestone.
- Setelah disetujui, peserta dapat melihat kriteria dan panduan bukti di workspace. Milestone dari rencana yang sudah memiliki bukti tidak bisa diedit. Tidak ada perubahan akses Admin.
- Persetujuan hanya membuat milestone `To-Do`; tidak menandai proyek selesai, mengubah saldo, atau melepas escrow. Penerimaan hasil per milestone diatur pada PBI-M5-05.

## Skema Data Modul 5
| Tabel | Keterangan Kolom |
|---|---|
| `proyek` | id, lamaran_id (unik 1:1, nullable, FK `RESTRICT` ke `lamaran.id`; target akhir `NOT NULL`), klien_profile_id (FK), freelancer_profile_id (FK), status (`Menunggu Pendanaan`/`Berjalan`/`Selesai`/`Dibatalkan`/`Dihentikan`), tgl_mulai, tgl_selesai, dibatalkan_at, alasan_batal, harga_disepakati (`NUMERIC(15,2)`), timestamps |
| `rencana_kerja` | id, proyek_id (FK unik, 1:1), jenis, hasil_utama, batas_lingkup (nullable), acuan (nullable), status (`Draf`/`Diajukan`/`Revisi`/`Diterapkan`), catatan_revisi (nullable), item (json), diterapkan_pada (nullable), timestamps |
| `milestone` | id, proyek_id (FK), judul, bobot_nominal (`NUMERIC(15,2)`), deadline, status (`To-Do`/`In Progress`/`In Review`/`Perlu Perbaikan`/`Done`), kriteria_penerimaan (nullable), panduan_bukti (nullable), timestamps |
| `submission` | id, milestone_id (FK `RESTRICT`), file_path (nullable), tautan (nullable), catatan_freelancer (nullable), umpan_balik_klien (nullable), diterima_klien_pada (nullable), timestamps |
| `diskusi_proyek` | id, proyek_id (FK), user_id (FK), parent_id (nullable; FK komposit bersama proyek_id), pesan, timestamps, deleted_at |

**Relasi**:
- `proyek` **1 : 0..1** `rencana_kerja`
- `proyek` **1 : N** `milestone`
- `proyek` **1 : N** `diskusi_proyek`
- `milestone` **1 : N** `submission`

---

## Ketergantungan Lintas Modul
- Record proyek pertama kali dibentuk dari konfirmasi lamaran di **Modul 4 (UC-19)**. FK tahap pertama mempertahankan unik 1:1 dan membolehkan `NULL` untuk proyek lama. Penerapan `NOT NULL` diselesaikan terpisah bersama PIC Modul 4.
- Workspace proyek diaktifkan setelah proses setoran dana escrow berhasil diverifikasi di **Modul 6 (UC-29)**.
- Konfirmasi penyelesaian proyek (UC-23) memicu pemanggilan proses pelepasan dana virtual (UC-24 di **Modul 6**), yang wajib dieksekusi secara **atomik**.
- **Aturan Bebas Tumpang Tindih**: PBI Modul 5 tidak boleh tumpang tindih atau bentrok dengan cakupan lowongan di Modul 3 milik Dawai.

---

## PBI-M5-05 - Tinjauan dan Penerimaan Hasil Milestone

Perluasan Modul 5 di luar Proposal V02, sudah ada di kode. Tiket Jira: **belum terdaftar**.

- Dialog bukti mempertemukan hasil, kriteria penerimaan, panduan bukti, dan kiriman terbaru. Satu konfirmasi mencakup teks kriteria yang tersimpan; untuk milestone lama tanpa kriteria tertulis, acuan tinjauan adalah hasil yang dijanjikan pada judul milestone.
- Hanya Klien pemilik proyek `Berjalan` boleh menerima hasil atau meminta perbaikan atas kiriman terbaru. Satu kiriman hanya menerima satu keputusan; kiriman pengganti mulai sebagai `Menunggu tinjauan`. Peserta tetap dapat membaca hasil tinjauan sebelumnya.
- Penerimaan menyimpan waktu pada kiriman dan mencatat aktor serta acuan tinjauan di audit. Permintaan perbaikan tetap menggunakan alasan dan transisi `Perlu Perbaikan` yang sudah ada di UC-23.
- `Diterima Klien` adalah status tinjauan, bukan status task atau dana. Penerimaan tidak mengubah `Done`, harga, bobot, atau escrow. Sejak revisi 20 Desember 2026, penerimaan bukti terbaru menjadi syarat konfirmasi penyelesaian (KE-20). Dasar Bagi Dana tetap milestone berstatus `Done`. Tidak ada perubahan akses Admin atau Modul 6.
- Skenario nilai tambah: Klien non-teknis meninjau desain menu UMKM, menjelaskan kriteria yang belum terpenuhi, lalu menerima kiriman pengganti tanpa memindahkan dana.
- Selama revisi terbaru belum dijawab dengan bukti pengganti, Freelancer tidak dapat menandai milestone Done melalui tombol atau papan progres. Setelah ada bukti, judul dan bobot milestone manual tidak boleh berubah.

---

## Catatan Integrasi Proyek-Lamaran (4 November 2026)

- **Target spesifikasi**: setiap proyek merujuk tepat satu lamaran yang valid melalui `proyek.lamaran_id` (NOT NULL, unik, FK ke `lamaran.id`).
- **Tahap pertama**: migrasi FK terpisah menolak referensi yatim, membiarkan `NULL`, dan menolak penghapusan lamaran yang masih dirujuk. Tidak ada perubahan data otomatis.
- **Temuan PostgreSQL QA**: dua proyek fixture belum memiliki `lamaran_id`. Hitungan ini bukan hasil pemeriksaan database harian atau produksi.
- **Tindak lanjut (Galih + Dimas)**: tentukan pasangan lamaran yang benar untuk proyek lama dan sesuaikan seeder serta fixture sebelum menambahkan `NOT NULL`. Jalankan preflight pada target dan uji upgrade serta rollback sebelum deployment.
- Jangan menghapus proyek, membuat lamaran fiktif untuk data pengguna, atau menebak relasi otomatis. Penanganan data lama memerlukan keputusan PM berdasarkan data yang benar.
- **Kolom diskusi**: nama `pesan` mengikuti kesepakatan tim dan migrasi/model yang sudah ada; tabel ringkas proposal menjelaskan pesan diskusi tanpa merinci nama kolom tersebut.

## Kriteria Selesai (Definition of Done)
- [ ] Workspace proyek terbukti hanya aktif saat proyek berstatus `Berjalan`; Freelancer menyusun usulan milestone, Klien menyetujui atau meminta revisi, dan Freelancer memiliki wewenang menandai task menjadi `Done`.
- [ ] Hak akses workspace dan diskusi proyek terisolasi ketat hanya untuk partisipan proyek bersangkutan (Klien dan Freelancer terkait).
- [ ] Konfirmasi penyelesaian proyek ditolak tegas oleh sistem jika masih terdapat task yang belum berstatus `Done` atau bukti terbaru suatu milestone belum diterima Klien (revisi 20 Desember 2026).
- [ ] Berkas bukti kerja tidak dapat dihapus oleh pengguna dan tersimpan aman di disk privat Laravel.
- [ ] Eksekusi konfirmasi penyelesaian berhasil memicu pelepasan saldo escrow ke dompet Freelancer dalam satu transaksi database atomik.

## Catatan PM untuk PIC (4 November 2026)

Standar seluruh anggota: **Laravel 12, PHP 8.4.x minimal 8.4.1, Node.js 22.x, PostgreSQL 16+**. Gunakan `composer install` dan `npm ci`; jangan mengubah lockfile atau dependensi untuk mengatasi beda versi lokal. Detail, alasan, dan status penerapan ada pada [keputusan PM bersama](00-keputusan-pm.md).

**Galih**: bukti kerja dan konfirmasi selesai tetap M5-02 / KE-20 (kendala M6-05 / KE-28 dialihkan ke Satriya). Baca parameter lintas modul melalui ConfigurationService, audit memakai entitas_tipe + entitas_id / JSONB tanpa ip_address. Integrasi dua proyek lokal tanpa lamaran belum selesai; jangan menebak relasi atau menghapus data. Koordinasikan dengan Dimas.

Keputusan di atas menambah klarifikasi terhadap proposal, bukan klaim implementasi/tes telah selesai. Laporan SQLite dari PIC tidak menggantikan bukti PostgreSQL. Nomor tiket teknis session belum tersedia; jangan mengarang KE.

## Kontrak Integrasi Modul 5

Lihat [spesifikasi integrasi teknis](00-integrasi.md): matriks PBI, data bersama K01-K08, interface aktual, dan daftar kontrak usulan untuk review PIC. Bagian ketergantungan dan catatan PM pada modul ini tetap berlaku.

| Peran | Kontrak konkret | PIC pasangan |
|---|---|---|
| Menyediakan | K04/K05: transisi proyek, workspace dan diskusi | Dimas, Satriya |
| Memakai | K07: pelepasan/refund; K06 audit; K04 lamaran valid | Satriya, Dimas |
| Uji bersama | FK/data lama, selesai/refund bersamaan, pesan privat dan terhapus | Dimas, Satriya |

Status dan signature mengikuti dokumen induk; hubungan di tabel bukan bukti persetujuan atau tes bersama.
