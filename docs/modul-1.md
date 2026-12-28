# Modul 1 - Profil dan Portofolio (+ fitur wajib Autentikasi dan Dashboard)

> **PIC**: M. Rafsanzani

## PBI

> **Acuan PBI**: [Proposal JobMate V02](../Proposal_Jobmate/Kelompok%20B_B%20Proposal%20PPL_V02.md), bagian Jadwal Pengembangan dan Pembagian Tugas. Nomor Jira mengikuti arahan PM pada `00-aturan-pengembangan.md`. Pengembangan terdiri dari **2 sprint**; Sprint 0 hanya persiapan dan tidak dihitung sebagai sprint pengembangan.

| Kode | Jira | Judul | PIC | Sprint | Referensi |
|---|---|---|---|---|---|
| PBI-M1-01 | KE-10 | Pengelolaan Deskripsi dan Foto Profil | M. Rafsanzani | 1 | FR-M1-01; UC-05 |
| PBI-M1-02 | KE-13 | Pengelolaan Riwayat Pendidikan dan Pengalaman Kerja | M. Rafsanzani | 1 | FR-M1-02; UC-06 |
| PBI-M1-03 | KE-14 | Pengelolaan Portofolio | M. Rafsanzani | 2 | FR-M1-03; UC-07 |

> **Catatan**: Fitur wajib (bukan PBI): **FR-AUTH-01** (UC-01 s.d. UC-03) dan **FR-AUTH-02** (UC-04 Dashboard).

---

## Batas Scope PBI Menurut Proposal

### PBI-M1-01 - Pengelolaan Deskripsi dan Foto Profil

Sebagai Freelancer, saya ingin mengisi dan mengubah deskripsi serta foto profil agar kredibilitas saya dapat dinilai Klien dan Admin. Foto JPG/PNG maks. 2 MB divalidasi server. Profil publik menampilkan tingkat dan rata-rata rating.

Status: Full CRUD

- Create: mengisi deskripsi dan mengunggah foto.
- Read: melihat profil publik.
- Update: mengubah deskripsi dan foto.
- Delete: menghapus foto (kembali ke foto bawaan).

### PBI-M1-02 - Pengelolaan Riwayat Pendidikan dan Pengalaman Kerja

Sebagai Freelancer, saya ingin mengelola riwayat pendidikan/bootcamp dan pengalaman kerja agar total durasi pengalaman tercatat otomatis. Tanggal selesai tidak boleh lebih awal dari mulai, dan periode yang tumpang tindih dihitung sekali. Total durasi hanya dibaca oleh PBI-M2-02.

Status: Full CRUD

- Create: menambah riwayat pendidikan atau pengalaman.
- Read: melihat daftar dan total durasi.
- Update: mengubah riwayat; durasi dihitung ulang.
- Delete: menghapus riwayat dengan konfirmasi.

### PBI-M1-03 - Pengelolaan Portofolio

Sebagai Freelancer, saya ingin mengelola portofolio agar hasil karya terdokumentasi di profil publik. Judul, deskripsi, tautan atau berkas (JPG/PNG/PDF maks. 5 MB) divalidasi. Portofolio tidak dipakai sebagai berkas verifikasi.

Status: Full CRUD

- Create: menambah item portofolio.
- Read: melihat daftar di profil publik.
- Update: mengubah detail item.
- Delete: menghapus item dengan konfirmasi.

---

## Fitur Wajib

### UC-01 Registrasi
- **Aktor**: Freelancer, Klien | **Prakondisi**: belum punya akun
1. Pengguna membuka halaman registrasi dan memilih peran (Klien / Freelancer).
2. Mengisi nama, email, kata sandi (Klien juga wajib mengisi nama organisasi).
3. Sistem memvalidasi, membuat akun dan profil sesuai peran, lalu mengarahkan ke login.
- **4a Email sudah terdaftar**: tolak dan tampilkan pesan kesalahan.
- **4b Isian tidak valid**: pesan galat spesifik per kolom.
- **Pascakondisi**: akun aktif; Freelancer berstatus belum terverifikasi (belum bisa melamar lowongan).
- **Aturan tim**: Dompet virtual Freelancer dibuat otomatis saat registrasi dengan saldo awal `0` (bagian fitur wajib, bukan PBI).

### UC-02 Login
- **Aktor**: Semua peran (Admin, Klien, Freelancer)
- Email + kata sandi -> verifikasi -> buat sesi di database -> arahkan ke dashboard sesuai peran.
- **3a Kredensial salah**: tampilkan pesan galat. Jika 5 percobaan gagal berturut-turut dalam 1 menit -> login dibatasi sementara (rate limiting).
- **3b Akun nonaktif**: ditolak dengan pesan kesalahan.

### UC-03 Logout
- Sesi diakhiri di database, arahkan pengguna kembali ke halaman login.
- **1a**: Sesi otomatis berakhir jika tidak aktif selama 30 menit (NFR-03).

### UC-04 Dashboard
- Menampilkan ringkasan aktivitas sesuai peran, pengumuman sesuai target audiens dan periode tayang yang aktif, serta menu navigasi utama.
- **3a**: Jika tidak ada pengumuman aktif -> bagian pengumuman menampilkan *empty state* yang rapi.

---

## Spesifikasi PBI

### PBI-M1-01 Profil Freelancer (UC-05)
- **Aktor**: Freelancer (kelola); Klien dan Admin (lihat profil publik).
- **CRUD**:
  - *Create*: isi bio/deskripsi diri dan unggah foto profil.
  - *Read*: profil publik (tingkat pengalaman, rata-rata rating, portofolio).
  - *Update*: ubah bio/deskripsi diri dan perbarui foto.
  - *Delete*: hapus foto profil -> kembali menggunakan foto profil bawaan (*default avatar*).
- **Alur**: Buka halaman profil -> isi/ubah deskripsi dan foto -> sistem validasi format dan ukuran -> simpan dan tampilkan.
- **3a Format/ukuran foto tidak sesuai**: ditolak dengan pesan galat. Foto hanya JPG/PNG maksimal 2 MB, divalidasi di sisi server (NFR-07).

### PBI-M1-02 Pendidikan dan Pengalaman (UC-06)
- CRUD penuh riwayat pendidikan/bootcamp (institusi, jurusan, tahun lulus, jenis) dan pengalaman kerja (posisi, instansi, tanggal mulai, dan tanggal selesai).
- **Aturan Perhitungan Pengalaman**:
  - Setiap penambahan/perubahan/penghapusan: sistem menghitung ulang total durasi pengalaman (dalam bulan).
  - Periode yang tumpang tindih (*overlapping periods*) hanya dihitung satu kali.
  - Total durasi bulan ini menjadi dasar penetapan tingkat pengalaman oleh Admin.
- **4a Tanggal selesai lebih awal dari tanggal mulai**: tolak dengan validasi.
- **Aksi Hapus**: wajib menampilkan dialog konfirmasi terlebih dahulu.

### PBI-M1-03 Portofolio (UC-07)
- CRUD item portofolio (judul, deskripsi, tautan URL dan/atau berkas); tampil di halaman profil publik.
- Berkas format PDF/JPG/PNG dengan ukuran maksimal 5 MB (NFR-07); berkas yang tidak memenuhi kriteria ditolak dengan pesan galat yang jelas.
- **Aksi Hapus**: wajib menampilkan dialog konfirmasi terlebih dahulu. Jika data dihapus, berkas fisik di disk wajib ikut terhapus (Aturan Keras #7).

---

## Skema Data Modul 1

| Tabel | Keterangan Isi Kolom |
|---|---|
| `users` | id, name, email (unik), password (ter-hash), role (`Admin`/`Klien`/`Freelancer`), status (`Aktif`/`Nonaktif`), timestamps |
| `klien_profiles` | id, user_id (FK), nama_organisasi, jenis (nullable; `jenis_organisasi` hanya accessor baca), alamat (nullable), timestamps |
| `freelancer_profiles` | id, user_id (FK), bio, foto_path, jalur_verifikasi (nullable), status_verifikasi, reviewed_at (nullable), cv_path dan cv_nama_asli (nullable, PBI-M2-05), total_bulan_pengalaman, tingkat_id (FK ke tingkat_pengalaman; tingkat_pengalaman_id hanya accessor baca), timestamps |
| `riwayat_pendidikan` | id, freelancer_profile_id (FK), institusi, jurusan, tahun_lulus, jenis, timestamps |
| `pengalaman_kerja` | id, freelancer_profile_id (FK), posisi, instansi, tanggal_mulai, tanggal_selesai, timestamps |
| `portofolio` | id, freelancer_profile_id (FK), judul, deskripsi, file_path, tautan, timestamps |
| `tingkat_pengalaman` | id, nama (Pemula/Menengah/Lanjutan), rentang_bulan_min, rentang_bulan_max, kuota_lamaran_harian, kuota_berikutnya (nullable), berlaku_mulai (nullable), timestamps |

**Relasi**:
- `freelancer_profiles` **1 : N** `riwayat_pendidikan`, `pengalaman_kerja`, `portofolio`
- `freelancer_profiles` **1 : 1** `dompet` (dibuat pada Modul 6)

---

## Ketergantungan Lintas Modul
- Tingkat pengalaman dan total durasi bulan dibaca oleh **Modul 2** (Klasifikasi Admin) dan **Modul 4** (Pengecekan kuota harian pelamar).
- Status verifikasi profil menentukan hak akses boleh/tidaknya melamar lowongan di **Modul 4**.
- Rata-rata rating di profil publik dihitung dari ulasan pada **Modul 6**.
- Skill tag pada profil publik berasal dari **PBI-M2-05 / KE-29**; jika migrasi tabel skill belum dijalankan, profil tetap dapat dibuka dan daftar skill ditampilkan kosong sampai skema tersedia.

---

## Kriteria Selesai (Definition of Done) Modul 1
- [ ] Registrasi Klien dan Freelancer berhasil; email ganda ditolak; pendaftaran Klien wajib mengisi nama organisasi.
- [ ] Login, logout, pembatasan 5 percobaan gagal per menit (rate limiting), dan auto-logout 30 menit tidak aktif teruji.
- [ ] Akun nonaktif tidak bisa login, dan sesinya langsung dihentikan jika sedang aktif.
- [ ] CRUD profil, pendidikan, pengalaman kerja, dan portofolio teruji untuk alur normal maupun alur gagal.
- [ ] Algoritma total durasi bulan pengalaman berjalan akurat (termasuk penanganan periode tumpang tindih).
- [ ] Kebijakan otorisasi antar-peran dan antar-pengguna teruji (Freelancer tidak dapat melihat/mengubah data privat Freelancer lain).
- [ ] Tidak ada fitur notifikasi; pull request telah ditinjau minimal 1 rekan; catatan di `log/` terisi.

## Catatan PM untuk PIC (4 November 2026)

Standar seluruh anggota: **Laravel 12, PHP 8.4.x minimal 8.4.1, Node.js 22.x, PostgreSQL 16+**. Gunakan `composer install` dan `npm ci`; jangan mengubah lockfile atau dependensi untuk mengatasi beda versi lokal. Detail, alasan, dan status penerapan ada pada [keputusan PM bersama](00-keputusan-pm.md).

**Rafsan**: M2-01 / KE-12 tetap milik Anda walaupun domainnya Modul 2. Validasi pengajuan membaca persyaratan aktif dari ConfigurationService milik Noval: akademik minimal satu KTM/SKL/ijazah, profesional minimal satu sertifikat bootcamp/portofolio awal. Jangan mengharuskan semua sekaligus atau hardcode daftar. Noval menyediakan kelompok_alternatif; validator server M2-01 tetap tanggung jawab Anda. Koordinasikan accessor kuota efektif H+1 pada TingkatPengalaman dengan Noval dan Dimas. Session 30 menit menunggu tiket teknis terpisah; bukan KE-6.

Uji integrasi KE-12: KTM saja pada jalur akademik dan portofolio awal saja pada jalur profesional memenuhi kelompok awal; tanpa dokumen ditolak; jenis nonaktif atau dari jalur lain tidak memenuhi syarat; dokumen wajib individual tetap harus dipenuhi jika dikonfigurasi. Uji juga format/ukuran, satu pengajuan aktif, dan akses dokumen pengguna lain ditolak. Portofolio awal untuk verifikasi tidak otomatis menjadi item portofolio publik M1-03.

Keputusan di atas menambah klarifikasi terhadap proposal, bukan klaim implementasi/tes telah selesai. Laporan SQLite dari PIC tidak menggantikan bukti PostgreSQL. Nomor tiket teknis session belum tersedia; jangan mengarang KE.

## Kontrak Integrasi Modul 1

Lihat [spesifikasi integrasi teknis](00-integrasi.md): matriks PBI, data bersama K01-K08, interface aktual, dan daftar kontrak usulan untuk review PIC. Bagian ketergantungan dan catatan PM pada modul ini tetap berlaku.

| Peran | Kontrak konkret | PIC pasangan |
|---|---|---|
| Menyediakan | K02: profil, tingkat_id dan data pengalaman | Noval, Dimas |
| Memakai | K01: dokumen alternatif/kuota; K08: rating; K07: registrasi-dompet | Noval, Satriya |
| Uji bersama | Validator KE-12, akses berkas, kuota efektif dan profil rating | Noval, Dimas, Satriya |

Status dan signature mengikuti dokumen induk; hubungan di tabel bukan bukti persetujuan atau tes bersama.

### Catatan integrasi lokal

Foto profil dan portofolio disimpan di disk privat. Perubahan data, audit, dan antrean penghapusan berkas lama dilakukan dalam satu transaksi. Berkas lama baru dihapus setelah commit. Jika transaksi gagal, unggahan baru dibersihkan.

Perubahan identitas akun dan profil organisasi Klien disimpan dalam satu transaksi. Jika pembaruan organisasi gagal, data akun tetap seperti semula.
