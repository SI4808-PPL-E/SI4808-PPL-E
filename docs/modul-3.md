# Modul 3 - Manajemen Lowongan

> **PIC**: Ardhyarino Dawai Farabi

## PBI
| Kode | Judul | Sprint | UC |
|---|---|---|---|
| PBI-M3-01 | Buat lowongan dan draf | 1 | UC-11 |
| PBI-M3-03 | Telusuri lowongan dan bookmark | 1 | UC-13, UC-14 |
| PBI-M3-02 | Kelola lowongan dan gandakan | 2 | UC-12, UC-36 |

---

## PBI-M3-01 Buat Lowongan dan Draf (UC-11) - Aktor: Klien
- Klien memilih mode (`Freelance` / `Karier`) dan kategori keahlian (hanya dari master data `kategori_keahlian` yang berstatus aktif).
- Mengisi judul lowongan, deskripsi, rentang anggaran (anggaran minimum dan maksimum), serta tenggat waktu lamaran -> validasi form -> klik **Terbitkan** -> status menjadi `aktif` dan langsung tampil di daftar publik.
- **5a Simpan Draf**: status disimpan sebagai `draf`, lowongan tidak tampil ke publik.
- **4a Isian tidak valid**: termasuk jika tenggat waktu yang dipilih sudah lewat dari hari ini -> sistem menampilkan pesan galat validasi per kolom.
- **5b Draf tersimpan**: Klien dapat membuka kembali draf, melengkapi isian data, lalu menerbitkan atau menghapus draf tersebut.

---

## PBI-M3-03 Telusuri dan Bookmark (UC-13, UC-14)

### UC-13 Telusuri Lowongan (Aktor: Freelancer, Klien):
- Halaman beranda lowongan menyediakan pencarian berdasarkan kata kunci (*keyword search*) dan multi-filter (mode Freelance/Karier, kategori keahlian, kisaran bayaran/anggaran).
- Menampilkan daftar lowongan kerja berstatus **AKTIF** yang dilengkapi paginasi.
- Pengguna dapat mengklik kartu lowongan untuk membuka halaman detail lowongan.
- **3a Tidak ada hasil pencarian**: tampilkan pesan bahwa data lowongan "tidak ditemukan" (*empty state* yang informatif).
- **Optimasi Database**: Wajib membuat indeks database pada kolom-kolom pencarian (`judul`, `mode`, `kategori_id`, `status`).

### UC-14 Bookmark Lowongan (Aktor: Freelancer):
- Freelancer dapat menyimpan lowongan ke daftar bookmark / lowongan tersimpan.
- Fitur menambah atau mengubah catatan pribadi pada setiap item bookmark.
- Fitur menghapus lowongan dari daftar bookmark.
- **2a Sudah ada di daftar bookmark**: tampilkan pesan bahwa lowongan sudah tersimpan.
- **4a Lowongan asal sudah ditutup oleh Klien**: lowongan otomatis ditandai sebagai `tidak aktif` di halaman daftar bookmark Freelancer.

---

## PBI-M3-02 Kelola dan Gandakan (UC-12, UC-36) - Aktor: Klien

### UC-12 Kelola Lowongan:
- Menampilkan daftar seluruh lowongan milik Klien yang bersangkutan.
- Klien dapat mengubah detail lowongan, menutup lowongan, membatalkan, atau menghapus dengan dialog konfirmasi.
- **3a Sudah ada pelamar**: sistem **menolak pengubahan detail lowongan** (detail lowongan hanya boleh diubah sebelum ada pelamar pertama yang masuk).
- **5a Status Ditutup**: lowongan ditutup dan sistem tidak lagi menerima lamaran baru.
- **5b Sudah menjadi proyek berjalan**: sistem **menolak penghapusan lowongan**.
- **Mekanisme Hapus**: Tabel lowongan wajib menggunakan *Soft Deletes* (`deleted_at`).

### UC-36 Gandakan Lowongan (Duplicate):
- Berlaku untuk lowongan yang pernah terbit (status `aktif`, `ditutup`, atau `dibatalkan`).
- Sistem menyalin informasi mode, kategori, judul, deskripsi, dan rentang anggaran ke dalam record **DRAF baru**.
- **Ketentuan penting**:
  - Kolom **tenggat waktu dikosongkan**.
  - **4a Data pelamar, berkas lamaran, dan proyek dari lowongan asal TIDAK IKUT DISALIN**.
  - Sistem mengarahkan Klien ke halaman edit draf baru tersebut untuk dilengkapi sebelum diterbitkan (kembali ke alur UC-11).
  - **2a Lowongan asal sudah berstatus terhapus (*soft deleted*)**: tidak dapat digandakan.

---

## Skema Data Modul 3
| Tabel | Keterangan Kolom |
|---|---|
| `lowongan` | id, klien_profile_id (FK), kategori_id (FK), mode (`Freelance`/`Karier`), judul, deskripsi, anggaran_min (`NUMERIC`), anggaran_maks (`NUMERIC`), tenggat, status (`draf`/`aktif`/`ditutup`/`dibatalkan`), waktu_terbit, timestamps, deleted_at |
| `kategori_keahlian` | id, nama, aktif (boolean), timestamps |
| `lowongan_tersimpan` | id, freelancer_profile_id (FK), lowongan_id (FK), catatan, timestamps |

**Relasi**:
- `klien_profiles` **1 : N** `lowongan`
- `kategori_keahlian` **1 : N** `lowongan`
- `freelancer_profiles` **M : N** `lowongan` (melalui tabel penghubung `lowongan_tersimpan`)

---

## Ketergantungan Lintas Modul
- Klien adalah pemilik tunggal dari data lowongannya.
- Kategori keahlian dibaca dari master data `kategori_keahlian` aktif di **Modul 2 (PBI-M2-03)**.
- Lamaran (**Modul 4**) dan proyek (**Modul 5**) merujuk ke record `lowongan`; aturan bisnis hapus dan ubah detail lowongan sangat bergantung pada keberadaan data di kedua modul ini.
- **Aturan Tim**: PBI Modul 3 tidak boleh membuat fungsionalitas yang tumpang tindih atau bentrok dengan PBI Modul 5 milik Galih.

---

## Kriteria Selesai (Definition of Done)
- [ ] Lowongan berstatus `draf` tidak pernah bocor atau tampil ke publik; input tenggat waktu yang sudah lampau ditolak validasi.
- [ ] Pengubahan detail lowongan ditolak sistem jika sudah terdapat pelamar yang masuk.
- [ ] Penghapusan lowongan ditolak sistem jika lowongan tersebut sudah berlanjut menjadi proyek.
- [ ] Fitur pencarian, multi-filter, dan paginasi berjalan responsif; bookmark atas lowongan yang telah ditutup otomatis berlabel tidak aktif.
- [ ] Fitur penggandaan lowongan menghasilkan draf baru dengan tenggat kosong dan bersih tanpa membawa data pelamar/proyek lama.
- [ ] Hak akses teruji: hanya Klien pemilik yang memiliki izin mengubah atau menghapus lowongan miliknya sendiri.
