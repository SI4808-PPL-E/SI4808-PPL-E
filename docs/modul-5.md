# Modul 5 - Proyek dan Milestone (Workspace)

> **PIC**: Galih Hirpana (PM / Scrum Master)

## PBI
| Kode | Judul | Sprint | UC |
|---|---|---|---|
| PBI-M5-01 | Kelola milestone/task dan papan progres | 1 | UC-20, UC-21 |
| PBI-M5-03 | Diskusi proyek | 1 | UC-25 |
| PBI-M5-02 | Bukti kerja dan konfirmasi penyelesaian | 2 | UC-22, UC-23 |

> **Catatan Pembagian**: Modul 5 berfokus pada 3 PBI workspace proyek. Untuk fitur Laporan Kendala, Sengketa & Pengembalian Dana (UC-31, UC-32) dikelompokkan ke dalam **PBI-M6-05** yang juga diampu oleh Galih.

---

## Siklus Status Proyek
```
Menunggu Pendanaan ──[Setoran Escrow]──> Berjalan ──[Konfirmasi Selesai]──> Selesai
        │                                   │
        └───[Jatuh Tempo/Batal]             └───[Sengketa/Refund]──> Dihentikan / Dibatalkan
```
- **Aturan Ruang Kerja (Workspace)**: Workspace proyek **HANYA AKTIF** ketika proyek berstatus `Berjalan` (yaitu setelah Klien melunasi setoran escrow dan dana berstatus `Dana Ditahan`).

---

## PBI-M5-01 Kelola Milestone dan Papan Progres (UC-20, UC-21)

### UC-20 Kelola Milestone / Task (Aktor: Klien kelola, Freelancer lihat):
- Klien membuka workspace proyek yang berstatus `Berjalan`.
- Klien dapat menambah milestone/task: memasukkan judul task, alokasi bobot nominal, dan tenggat waktu penyelesaian task.
- Sistem menampilkan seluruh task pada **Papan Progres (Kanban Board)** dengan kolom:
  - `To-Do`
  - `Perlu Perbaikan`
  - `Done`
- Klien dapat mengubah detail task atau menghapus task (penghapusan meminta dialog konfirmasi).
- **1a Proyek belum didanai**: workspace belum aktif, aksi ditolak sistem.

### UC-21 Pembaruan Progres Task (Aktor: Freelancer):
- Freelancer dapat memperbarui task yang berstatus `To-Do` atau `Perlu Perbaikan` menjadi `Done` setelah menyelesaikan pekerjaan.
- Perubahan status task langsung tercermin pada papan progres dan terlihat oleh Klien.
- **2a Proyek tidak aktif (berstatus Dibatalkan / Dihentikan)**: aksi pembaruan ditolak.

---

## PBI-M5-03 Diskusi Proyek (UC-25) - Aktor: Klien, Freelancer
- Disediakan ruang diskusi berbasis utas berulir (*threaded discussion*) di dalam workspace proyek.
- Struktur pesan menggunakan `parent_id` untuk menunjuk pesan induk (*nested replies*).
- Pengguna (Klien maupun Freelancer) dapat mengirim pesan, membalas, serta menyunting atau menghapus **PESAN MILIK SENDIRI**.
- **2a Pesan kosong**: ditolak dengan validasi form.
- **1a Proyek tidak aktif**: diskusi terkunci menjadi mode *read-only* (hanya bisa dibaca).
- **Mekanisme Hapus Pesan**: Menggunakan *Soft Deletes* (`deleted_at`).

---

## PBI-M5-02 Bukti Kerja dan Konfirmasi Penyelesaian (UC-22, UC-23)

### UC-22 Kirim Bukti Kerja (Aktor: Freelancer):
- Freelancer mengunggah berkas hasil kerja (format dan ukuran divalidasi) dan/atau memasukkan tautan URL hasil pekerjaan pada task terkait.
- Menyertakan catatan keterangan dari Freelancer -> sistem menyimpan data dan menampilkan bukti ke Klien.
- **3a Berkas tidak valid**: ditolak dengan pesan kesalahan.
- **1a Task berstatus Perlu Perbaikan**: Freelancer dapat mengunggah bukti baru (mendukung *multiple submissions* per milestone sebagai riwayat iterasi).
- **Integritas Bukti**: Berkas dan catatan bukti kerja yang sudah dikirimkan **TIDAK DAPAT DIHAPUS** untuk menjaga audit trail.

### UC-23 Tinjau Bukti dan Konfirmasi Penyelesaian (Aktor: Klien):
- Klien meninjau bukti hasil kerja pada masing-masing milestone.
- **Opsi Permintaan Perbaikan (3a)**: Klien mengubah status task menjadi `Perlu Perbaikan` dan wajib menyertakan umpan balik (*feedback* perbaikan); Freelancer dapat memperbaiki dan mengunggah ulang bukti.
- **Konfirmasi Penyelesaian**:
  - Jika seluruh pekerjaan telah sesuai, Klien menekan tombol **Konfirmasi Penyelesaian**.
  - **3b Masih ada task yang belum berstatus Done**: sistem **MENOLAK konfirmasi penyelesaian**.
  - Jika valid, status proyek resmi berubah menjadi `Selesai`.
  - Sistem otomatis mengeksekusi proses **Pelepasan Dana Escrow (UC-24, Modul 6 - PBI-M6-04)** ke dompet Freelancer.

---

## Skema Data Modul 5
| Tabel | Keterangan Kolom |
|---|---|
| `proyek` | id, lamaran_id (FK unik, 1:1), klien_profile_id (FK), freelancer_profile_id (FK), status (`Menunggu Pendanaan`/`Berjalan`/`Selesai`/`Dibatalkan`/`Dihentikan`), tanggal_mulai, tanggal_selesai, harga_disepakati (`NUMERIC`), alasan_batal, timestamps |
| `milestone` | id, proyek_id (FK), judul, bobot_nominal (`NUMERIC`), tenggat, status (`To-Do`/`Perlu Perbaikan`/`Done`), timestamps |
| `submission` | id, milestone_id (FK), file_path, tautan, catatan_freelancer, umpan_balik_klien, timestamps |
| `diskusi_proyek` | id, proyek_id (FK), user_id (FK), parent_id (FK nullable self-referencing), isi, timestamps, deleted_at |

**Relasi**:
- `proyek` **1 : N** `milestone`
- `proyek` **1 : N** `diskusi_proyek`
- `milestone` **1 : N** `submission`

---

## Ketergantungan Lintas Modul
- Record proyek pertama kali dibentuk dari konfirmasi lamaran di **Modul 4 (UC-19)**.
- Workspace proyek diaktifkan setelah proses setoran dana escrow berhasil diverifikasi di **Modul 6 (UC-29)**.
- Konfirmasi penyelesaian proyek (UC-23) memicu pemanggilan proses pelepasan dana virtual (UC-24 di **Modul 6**), yang wajib dieksekusi secara **atomik**.
- **Aturan Bebas Tumpang Tindih**: PBI Modul 5 tidak boleh tumpang tindih atau bentrok dengan cakupan lowongan di Modul 3 milik Dawai.

---

## Kriteria Selesai (Definition of Done)
- [ ] Workspace proyek terbukti hanya aktif saat proyek berstatus `Berjalan`; milestone hanya dapat ditambah/diubah oleh Klien, dan Freelancer hanya memiliki wewenang menandai task menjadi `Done`.
- [ ] Hak akses workspace dan diskusi proyek terisolasi ketat hanya untuk partisipan proyek bersangkutan (Klien dan Freelancer terkait).
- [ ] Konfirmasi penyelesaian proyek ditolak tegas oleh sistem jika masih terdapat task yang belum berstatus `Done`.
- [ ] Berkas bukti kerja tidak dapat dihapus oleh pengguna dan tersimpan aman di disk privat Laravel.
- [ ] Eksekusi konfirmasi penyelesaian berhasil memicu pelepasan saldo escrow ke dompet Freelancer dalam satu transaksi database atomik.
