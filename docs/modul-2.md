# Modul 2 - Verifikasi dan Tata Kelola Admin

> **PIC**: M. Rafsanzani (PBI-M2-01), Noval (PBI-M2-02 s.d. M2-04)

## PBI
| Kode | Judul | PIC | Sprint | UC |
|---|---|---|---|---|
| PBI-M2-01 | Pengajuan dan pembatalan verifikasi dokumen | Rafsanzani | 1 | UC-08 |
| PBI-M2-02 | Tinjau dan klasifikasi Freelancer; kelola akun dan dokumen tidak valid | Noval | 1 | UC-09, UC-10 |
| PBI-M2-03 | Konfigurasi platform (parameter bisnis + master data) | Noval | 1 | UC-33 |
| PBI-M2-04 | Analitik dan laporan tersimpan Admin | Noval | 2 | UC-34 |

---

## PBI-M2-01 Pengajuan Verifikasi (UC-08) - Aktor: Freelancer
- **Prakondisi**: belum terverifikasi, atau pengajuan sebelumnya ditolak/dibatalkan.
- **Alur**: Buka menu verifikasi -> pilih jalur:
  - *Akademik*: KTM, SKL, ijazah
  - *Profesional mandiri*: sertifikat bootcamp, portofolio awal
  -> sistem menampilkan dokumen yang dipersyaratkan -> unggah dokumen -> validasi format dan ukuran -> simpan berstatus `Pending` -> pantau status.
- **5a Sudah ada pengajuan aktif**: tolak pengajuan baru (aturan ketat: 1 pengajuan aktif per Freelancer).
- **6a Format/ukuran tidak sesuai**: pesan galat, unggah ulang.
- **8a Ditolak (Rejected)**: Freelancer melihat alasan penolakan dan dapat mengunggah ulang pengajuan baru.
- **8b Batalkan pengajuan Pending**: sistem meminta konfirmasi dialog -> status diubah menjadi `Dibatalkan` (tanpa hapus fisik berkas) -> Freelancer diperbolehkan mengajukan ulang.
- **CRUD**:
  - *Create*: pengajuan + dokumen
  - *Read*: status pengajuan
  - *Update*: batalkan pengajuan (saat Pending)
  - *Delete*: tidak ada
- **Daftar Status**: `Pending`, `Approved`, `Rejected`, `Dibatalkan`

---

## PBI-M2-02 Tinjau dan Kelola (UC-09, UC-10) - Aktor: Admin

### UC-09 Tinjau dan Klasifikasi:
- Admin membuka antrean pengajuan berstatus `Pending` -> pilih salah satu pengajuan -> sistem menampilkan dokumen dan total durasi pengalaman (dihitung otomatis dari Modul 1) -> Admin memeriksa manual -> jika `Approved`, tetapkan tingkat (`Pemula` / `Menengah` / `Lanjutan` sesuai rentang bulan pada konfigurasi) -> sistem menyimpan keputusan, memperbarui status dan tingkat Freelancer di `freelancer_profiles` (menjadi dasar perhitungan kuota harian di Modul 4), serta mencatat riwayat lengkap (peninjau, waktu, alasan).
- **6a Rejected**: alasan penolakan wajib diisi; Freelancer dapat mengajukan ulang setelahnya.
- **6b Peninjauan Ulang**: Admin dapat meninjau dan mengubah tingkat Freelancer yang sudah berstatus terverifikasi.

### UC-10 Kelola Akun dan Dokumen Tidak Valid:
- Daftar seluruh pengguna sistem dengan pencarian dan filter; ubah status akun `aktif` / `nonaktif` disertai alasan penonaktifan.
- Daftar dokumen kedaluwarsa atau tidak valid; hapus dengan dialog konfirmasi; **wajib hapus data record DAN berkas fisik di disk** (Aturan Keras #7); catat aksi di `log_aktivitas`.
- **3a Akun dinonaktifkan**: sesi pengguna dihentikan segera (di database), pengguna tidak bisa login.
- **3b Admin menonaktifkan akun sendiri atau Admin terakhir**: ditolak oleh sistem.
- **6a Konfirmasi dibatalkan**: tidak ada perubahan data maupun berkas.

---

## PBI-M2-03 Konfigurasi Platform (UC-33) - Aktor: Admin
- **Parameter Bisnis**: kuota lamaran harian per tingkat, rentang bulan per tingkat, persentase biaya layanan (Klien & Freelancer), batas waktu setoran escrow, batas waktu konfirmasi lamaran diterima, masa retensi dokumen.
- **Master Data**: `jenis_dokumen`, `kategori_keahlian` (beserta status pakai/aktif).
- **4a Nilai tidak valid**: nilai kosong, angka negatif, atau rentang tingkat pengalaman yang saling tumpang tindih -> tolak dengan pesan galat validasi.
- **3a Perubahan kuota**: berlaku mulai hari berikutnya (H+1 WIB).
- **5a Master data belum pernah dipakai**: boleh dihapus fisik (dengan dialog konfirmasi).
- **5b Master data sudah pernah dipakai**: hanya boleh dinonaktifkan (`aktif = false`), dilarang dihapus.
- Setiap perubahan nilai konfigurasi maupun master data **wajib dicatat di log audit (`log_aktivitas`) dengan nilai lama dan nilai baru**.
- **WAJIB**: Seluruh modul lain membaca nilai konfigurasi melalui **SATU service pengaturan terpusat** (`ConfigurationService`). Dilarang keras melakukan *hardcode*.

---

## PBI-M2-04 Analitik (UC-34) - Aktor: Admin
- Admin memilih rentang periode dan filter -> sistem menampilkan grafik dan tabel agregat (jumlah pendaftar, hasil verifikasi, lowongan kerja, lamaran masuk, proyek berjalan/selesai, perputaran escrow simulasi) beserta tren data.
- Fitur simpan konfigurasi laporan (nama laporan, filter yang dipilih, rentang periode); Admin dapat membuka, mengubah, dan menghapus laporan milik sendiri.
- Fitur **Ekspor CSV** melalui *streamed response* (hemat memori).
- **3a Tidak ada data pada periode**: tampilkan pesan data kosong (*empty state*).
- **4a Nama laporan kosong atau sudah dipakai**: tolak validasi.
- **5a Hapus laporan**: wajib meminta dialog konfirmasi.
- **Aturan Ketat**: Analitik hanya berupa query agregat **BACA-SAJA (read-only)**; dilarang melakukan operasi tulis/ubah ke tabel modul lain. Berikan indeks pada kolom periode/tanggal di database.

---

## Skema Data Modul 2
| Tabel | Keterangan Kolom |
|---|---|
| `pengajuan_verifikasi` | id, freelancer_profile_id (FK), jalur (akademik/profesional), status (Pending/Approved/Rejected/Dibatalkan), alasan_penolakan, reviewed_by (FK users), waktu_tinjau, timestamps |
| `dokumen_verifikasi` | id, pengajuan_verifikasi_id (FK), jenis_dokumen_id (FK), file_path, kedaluwarsa, timestamps |
| `jenis_dokumen` | id, nama, jalur, wajib (boolean), aktif (boolean), timestamps |
| `laporan_tersimpan` | id, admin_id (FK users), nama, filter (JSON), periode, timestamps |
| `pengaturan_sistem` | id, kunci (unik), nilai, tipe, deskripsi, timestamps |
| `log_aktivitas` | id, user_id (FK nullable), aksi, entitas, data_lama (JSON), data_baru (JSON), ip_address, timestamps |
| `tingkat_pengalaman` | id, nama, rentang_bulan_min, rentang_bulan_max, kuota_lamaran_harian, timestamps |

**Relasi**:
- `freelancer_profiles` **1 : N** `pengajuan_verifikasi`
- `pengajuan_verifikasi` **1 : N** `dokumen_verifikasi`
- `dokumen_verifikasi` **N : 1** `jenis_dokumen`

---

## Ketergantungan Lintas Modul
- Membaca total durasi bulan pengalaman dari **Modul 1**; menuliskan status verifikasi dan tingkat pengalaman ke `freelancer_profiles`.
- Tingkat pengalaman menentukan kuota harian di **Modul 4**; `pengaturan_sistem` dipakai luas oleh **Modul 4, 5, dan 6**.
- Seluruh hak akses di modul ini milik peran **Admin** (kecuali UC-08 yang dilakukan oleh Freelancer).

---

## Kriteria Selesai (Definition of Done)
- [ ] Aturan 1 pengajuan aktif per Freelancer berjalan; pembatalan hanya dapat dilakukan saat status `Pending`.
- [ ] Penolakan verifikasi (`Rejected`) wajib mengisi alasan; riwayat keputusan tersimpan lengkap.
- [ ] Admin tidak dapat menonaktifkan akun miliknya sendiri atau akun Admin terakhir; sesi akun nonaktif langsung dihentikan.
- [ ] Hapus dokumen tidak valid turut menghapus berkas fisik di disk penyimpanan.
- [ ] Seluruh parameter konfigurasi tervalidasi, dibaca lewat satu service terpusat, dan perubahannya tercatat di `log_aktivitas`.
- [ ] Fitur analitik murni query agregat baca-saja tanpa menulis ke tabel lain; unduh berkas CSV via *streamed response* berjalan lancar.
