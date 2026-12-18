# Modul 3 - Manajemen Lowongan

> **PIC**: Ardhyarino Dawai Farabi

## PBI

> **Acuan PBI**: [Proposal JobMate V02](../Proposal_Jobmate/Kelompok%20B_B%20Proposal%20PPL_V02.md), bagian Jadwal Pengembangan dan Pembagian Tugas. Nomor Jira mengikuti arahan PM pada `00-aturan-pengembangan.md`. Pengembangan terdiri dari **2 sprint**; Sprint 0 hanya persiapan dan tidak dihitung sebagai sprint pengembangan.

| Kode | Jira | Judul | PIC | Sprint | Referensi |
|---|---|---|---|---|---|
| PBI-M3-01 | KE-8 | Pembuatan Lowongan dan Draf | Ardhyarino Dawai Farabi | 1 | FR-M3-01; UC-11 |
| PBI-M3-03 | KE-17 | Penelusuran dan Penyimpanan Lowongan (Bookmark) | Ardhyarino Dawai Farabi | 1 | FR-M3-03; UC-13, UC-14; NFR-01 |
| PBI-M3-02 | KE-16 | Pengelolaan Lowongan Terbit dan Penggandaan Lowongan | Ardhyarino Dawai Farabi | 2 | FR-M3-02; UC-12; UC-36 (baru) |
| PBI-M3-04 | KE-30 | Penelusuran dan Penyimpanan Talenta (Shortlist) oleh Klien | Ardhyarino Dawai Farabi | 2 | FR-M3-04 (baru); UC-38 (baru); NFR-01, NFR-04 |

---

## Batas Scope PBI Menurut Proposal

### PBI-M3-01 - Pembuatan Lowongan dan Draf

Sebagai Klien, saya ingin membuat lowongan Mode Freelance atau Karier dan menyimpannya sebagai draf agar dapat dilengkapi sebelum terbit. Judul, deskripsi, anggaran, dan tenggat (setelah hari ini) divalidasi; draf tidak tampil publik. Cakupan PBI ini berhenti saat lowongan terbit.

Status: Full CRUD (siklus Draf)

- Create: membuat lowongan dari nol sebagai draf atau langsung terbit.
- Read: pratinjau draf.
- Update: melengkapi draf.
- Delete: menghapus draf.

### PBI-M3-03 - Penelusuran dan Penyimpanan Lowongan (Bookmark)

Sebagai Freelancer, saya ingin mencari, memfilter, dan menyimpan lowongan agar menemukan yang sesuai dan dapat membukanya kembali. Hanya lowongan Aktif yang ditampilkan, dengan paginasi (maks. 3 detik). Tombol Lamar hanya mengarah ke PBI-M4-01. Tidak membaca data proyek.

Status: Full CRUD (pada bookmark)

- Create: menyimpan lowongan ke bookmark.
- Read: mencari, memfilter, melihat detail dan daftar bookmark.
- Update: mengubah catatan bookmark.
- Delete: menghapus bookmark.

### PBI-M3-02 - Pengelolaan Lowongan Terbit dan Penggandaan Lowongan

Sebagai Klien, saya ingin mengubah, menutup, membatalkan, menghapus, dan menggandakan lowongan agar informasinya akurat dan lowongan serupa mudah dibuat ulang. Ubah detail hanya sebelum ada pelamar. Lowongan yang sudah menjadi proyek tidak dapat dihapus. Penggandaan menyalin data lowongan terbit menjadi draf baru; pembuatan dari nol tetap di PBI-M3-01.

Status: Full CRUD

- Create: menggandakan lowongan yang sudah ada menjadi draf baru.
- Read: melihat daftar lowongan milik Klien.
- Update: mengubah detail (sebelum ada pelamar), menutup, atau membatalkan.
- Delete: menghapus (soft delete) dengan konfirmasi.

### PBI-M3-04 - Penelusuran dan Penyimpanan Talenta (Shortlist) oleh Klien *(Perluasan Sprint 2)*

> **Konteks Perluasan (Keputusan PM, 21 November 2026)**:
> Berdasarkan evaluasi kesiapan menjelang Sprint 2, pasar dua sisi (*job & freelance site*) JobMate masih timpang karena Klien hanya dapat menunggu pelamar secara pasif tanpa bisa menelusuri talenta terverifikasi. PM telah mengonfirmasi langsung kepada Dosen Pengampu PPL (Pak Rizqi, 21 Nov 2026) dan mendapat izin perluasan ruang lingkup dengan syarat **dokumen proposal ikut diperbarui**. PBI ini didelegasikan ke **Ardhyarino Dawai Farabi** untuk pemerataan beban tim (dari total 3 PBI menjadi 4 PBI) sekaligus selaras penuh dengan domain penelusuran & bookmark Modul 3 (`PBI-M3-03`). Nomor tiket Jira resmi: `KE-30`; gunakan nomor ini untuk commit dan judul PR.

Sebagai Klien, saya ingin menelusuri, memfilter, dan menyimpan daftar talenta Freelancer terverifikasi (*Shortlist*) beserta catatan kebutuhan pribadi agar saya dapat membandingkan kandidat potensial sebelum atau selama proses perekrutan. Hanya Freelancer berstatus akun **Aktif** dan **Terverifikasi** yang ditampilkan, dengan paginasi responsif. Fitur ini **tidak** mencakup alur *Invite to Job* (undangan langsung tanpa lowongan tetap di luar scope Sprint 2).

Status: Full CRUD (pada shortlist `talenta_tersimpan`)

- Create: menyimpan Freelancer terverifikasi ke daftar *Talenta Tersimpan* (*Shortlist*) milik Klien, opsional disertai catatan pribadi.
- Read: menelusuri dan memfilter daftar Freelancer terverifikasi (kata kunci nama/bio, keahlian/skill tags dari `PBI-M2-05`, tingkat pengalaman, dan rating ulasan) dengan paginasi, melihat tautan ke profil publik (`/profil/freelancer/{user}`), serta membuka halaman daftar *Talenta Tersimpan*.
- Update: menambah atau mengubah catatan pribadi pada item talenta yang sudah disimpan di shortlist.
- Delete: menghapus talenta dari daftar *Talenta Tersimpan* milik sendiri (dengan konfirmasi atau aksi hapus satuan/massal).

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

## PBI-M3-04 Penelusuran dan Shortlist Talenta (UC-38) - Aktor: Klien *(Perluasan Sprint 2)*

### Alur Penelusuran Talenta (`/talenta`):
- Hanya dapat diakses oleh pengguna berperan **Klien** (middleware `auth`, `role:Klien`).
- Menyediakan pencarian kata kunci (nama Freelancer / ringkasan bio) dan multi-filter: **tingkat pengalaman**, **keahlian / skill tags** (dibaca dari hasil `PBI-M2-05` milik Noval; fallback aman bila skill belum diisi), serta **pengurutan** (terbaru, rating tertinggi, pengalaman terbanyak).
- Hanya menampilkan Freelancer dengan `users.status = Aktif` dan `freelancer_profiles.status_verifikasi` terverifikasi.
- Setiap kartu talenta menampilkan: avatar/inisial, nama, badge terverifikasi + tingkat pengalaman, ringkasan bio, daftar *skill tags*, rata-rata rating & jumlah ulasan (batch query, dilarang N+1), tombol **Lihat Profil Publik** (`/profil/freelancer/{user}`), dan tombol toggle **Simpan Talenta** (`bookmark`).
- **Empty state**: bila tidak ada talenta yang cocok dengan filter, tampilkan pesan informatif dan tombol reset filter.

### Alur Shortlist / Talenta Tersimpan (`/talenta/tersimpan`):
- Menampilkan daftar talenta yang disimpan oleh Klien pemilik (`klien_profile_id`).
- Klien dapat menambahkan/menyunting catatan pribadi (`catatan`, maks. 1000 karakter) dan menghapus talenta dari shortlist.
- **Aturan privasi & hak akses**: Catatan shortlist bersifat **privat milik Klien** (dijaga `Policy`; Freelancer dan Klien lain tidak boleh melihat, mengubah, atau menghapus).
- **Integrasi Undangan Lowongan (`PBI-M4-02`)**: Pengiriman undangan langsung (*Invite to Job*) menjadi tanggung jawab **Modul 4 (`PBI-M4-02`, PIC: Dimas Chairul Anam)**. Kartu talenta dan daftar shortlist di Modul 3 cukup menyediakan tombol tautan/pemicu ke alur undangan milik Modul 4 setelah tersedia; jangan menduplikasi tabel atau logika undangan di Modul 3.
- **2a Talenta sudah ada di shortlist**: toggle/simpan menangani secara idempoten tanpa duplikasi (`UNIQUE(klien_profile_id, freelancer_profile_id)`).
- **4a Akun talenta dinonaktifkan Admin**: tandai status talenta tidak aktif di daftar shortlist Klien tanpa mematahkan halaman.
- **Standar UI & Performa**: Wajib memakai `JobMateProyekShell` (navbar radial pojok kiri atas) dengan palet Closewise (`DESIGN.md`), bebas N+1 query, dan seluruh kolom FK wajib diberi index di migrasi PostgreSQL.

---

## Skema Data Modul 3
| Tabel | Keterangan Kolom |
|---|---|
| `lowongan` | id, klien_profile_id (FK), kategori_id (FK), mode (`Freelance`/`Karier`), judul, deskripsi, anggaran_min (`NUMERIC`), anggaran_maks (`NUMERIC`), tenggat, status (`draf`/`aktif`/`ditutup`/`dibatalkan`), waktu_terbit, timestamps, deleted_at |
| `kategori_keahlian` | id, nama, aktif (boolean), timestamps |
| `lowongan_tersimpan` | id, freelancer_profile_id (FK), lowongan_id (FK), catatan, timestamps |
| `talenta_tersimpan` | id, klien_profile_id (FK, indexed), freelancer_profile_id (FK, indexed), catatan (text nullable), timestamps; `UNIQUE(klien_profile_id, freelancer_profile_id)` *(baru — PBI-M3-04)* |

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

## Catatan PM untuk PIC (4 November 2026)

Standar seluruh anggota: **Laravel 12, PHP 8.4.x minimal 8.4.1, Node.js 22.x, PostgreSQL 16+**. Gunakan `composer install` dan `npm ci`; jangan mengubah lockfile atau dependensi untuk mengatasi beda versi lokal. Detail, alasan, dan status penerapan ada pada [keputusan PM bersama](00-keputusan-pm.md).

**Dawai**: kategori keahlian tetap master M2-03; baca melalui kontrak ConfigurationService yang disepakati. Status aktif dan aturan hapus/nonaktif harus kompatibel. KategoriKeahlianSeeder akan didaftarkan PM setelah siap; tidak menambah fitur lowongan di luar PBI.

Keputusan di atas menambah klarifikasi terhadap proposal, bukan klaim implementasi/tes telah selesai. Laporan SQLite dari PIC tidak menggantikan bukti PostgreSQL. Nomor tiket teknis session belum tersedia; jangan mengarang KE.

## Kontrak Integrasi Modul 3

Lihat [spesifikasi integrasi teknis](00-integrasi.md): matriks PBI, data bersama K01-K08, interface aktual, dan daftar kontrak usulan untuk review PIC. Bagian ketergantungan dan catatan PM pada modul ini tetap berlaku.

| Peran | Kontrak konkret | PIC pasangan |
|---|---|---|
| Menyediakan | K03: identitas lowongan, mode, kategori, status dan pemilik | Dimas |
| Memakai | K01 master kategori; K03/K04 keberadaan pelamar/proyek | Noval, Dimas, Galih |
| Uji bersama | Lowongan aktif/draf, edit setelah pelamar, larangan hapus terkait proyek | Dimas, Galih |

Status dan signature mengikuti dokumen induk; hubungan di tabel bukan bukti persetujuan atau tes bersama.

### Catatan integrasi lokal

Halaman Lowongan Tersimpan memakai ringkasan kuota yang sama dengan pengiriman lamaran. Jika tingkat belum ditetapkan, halaman tidak menampilkan angka kuota pengganti.
