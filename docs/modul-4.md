# Modul 4 - Lamaran / Bidding

> **PIC**: Dimas Chairul Anam

## PBI

> **Acuan PBI**: [Proposal JobMate V01](../Proposal_Jobmate/Kelompok%20B_B%20Proposal%20PPL_V01.md), bagian Jadwal Pengembangan dan Pembagian Tugas. Nomor Jira mengikuti arahan PM pada `00-aturan-pengembangan.md`. Pengembangan terdiri dari **2 sprint**; Sprint 0 hanya persiapan dan tidak dihitung sebagai sprint pengembangan.

| Kode | Jira | Judul | PIC | Sprint | Referensi |
|---|---|---|---|---|---|
| PBI-M4-01 | KE-7 | Pengiriman, Pemantauan, dan Penarikan Lamaran Freelancer | Dimas Chairul Anam | 1 | FR-M4-01, FR-M4-02; UC-15, UC-16, UC-17 |
| PBI-M4-03 | KE-18 | Seleksi Pelamar dan Catatan Seleksi oleh Klien | Dimas Chairul Anam | 1 | FR-M4-03; UC-18; UC-35 (baru) |
| PBI-M4-04 | KE-19 | Konfirmasi Lamaran dan Pembentukan Proyek | Dimas Chairul Anam | 2 | FR-M4-03; UC-19; NFR-15 |

---

## Batas Scope PBI Menurut Proposal

### PBI-M4-01 - Pengiriman, Pemantauan, dan Penarikan Lamaran Freelancer

Sebagai Freelancer terverifikasi, saya ingin mengirim, memantau, dan menarik lamaran agar mengelola peluang kerja dalam batas kuota harian. Satu lamaran per lowongan; kuota berlaku pada Mode Freelance dan Mode Karier dengan nilai awal 10/5/2 per hari kalender WIB, lamaran yang ditarik tetap terhitung. Tarik hanya sebelum ditinjau Klien.

Status: Partial CRUD (C, R, D)

- Create: mengirim lamaran dengan proposal, harga, dan estimasi.
- Read: melihat daftar, detail, filter status, dan sisa kuota.
- Update: tidak ada.
- Delete: menarik lamaran (status Ditarik, tanpa hapus fisik).

### PBI-M4-03 - Seleksi Pelamar dan Catatan Seleksi oleh Klien

Sebagai Klien, saya ingin meninjau pelamar, menetapkan statusnya, dan menyimpan catatan seleksi pribadi agar dapat membandingkan kandidat. Hanya Klien pemilik lowongan yang dapat mengakses. Catatan bersifat privat, tidak terlihat Freelancer. Status Accepted meneruskan permintaan konfirmasi ke PBI-M4-04.

Status: Full CRUD (pada catatan seleksi)

- Create: menulis catatan seleksi per pelamar.
- Read: melihat daftar pelamar, profil, proposal, dan catatan.
- Update: mengubah status lamaran (Under Review/Accepted/Rejected) dan mengubah catatan.
- Delete: menghapus catatan seleksi (lamaran tetap sebagai jejak).

### PBI-M4-04 - Konfirmasi Lamaran dan Pembentukan Proyek

Sebagai Freelancer, saya ingin mengonfirmasi lamaran yang diterima agar kerja sama dimulai. Mode Karier berakhir di sini. Mode Freelance membentuk proyek dan tagihan lewat layanan milik PBI-M5-01 dan PBI-M6-03. Tidak dijawab dalam batas konfirmasi (usulan 2 hari) berarti lamaran ditutup.

Status: Partial CRUD (C, R, U)

- Create: membentuk proyek dan menerbitkan tagihan otomatis.
- Read: melihat permintaan konfirmasi.
- Update: mengonfirmasi atau menolak.
- Delete: tidak ada.

---

## PBI-M4-01 Kirim, Pantau, dan Tarik Lamaran (UC-15, UC-16, UC-17) - Aktor: Freelancer

> Sesuai keputusan PM, kuota harian berlaku pada **Mode Freelance dan Mode Karier**.

### UC-15 Kirim Lamaran:
- **Prakondisi**: Freelancer berstatus **TERVERIFIKASI** (`status_verifikasi = Approved/Verified`) dan status lowongan masih dibuka (`aktif`).
- Freelancer mengisi form: teks proposal, penawaran harga (*bidding amount*), dan estimasi pengerjaan (dalam hari).
- Sistem memanggil pengecekan kuota harian (UC-16).
- Sistem memverifikasi batasan integritas: belum pernah melamar pada lowongan yang sama (`UNIQUE(lowongan_id, freelancer_profile_id)`).
- Simpan record lamaran dengan status awal `Dikirim`.
- **1a Belum terverifikasi**: sistem menolak dan mengarahkan Freelancer ke menu verifikasi akun (Modul 2).
- **4a Kuota harian habis**: tolak pendaftaran lamaran dan tampilkan informasi kuota yang berlaku.
- **5a Sudah pernah melamar**: tolak duplikasi lamaran.

### UC-16 Periksa Kuota Harian (Proses Sistem / Extend UC-15):
- Sistem membaca tingkat pengalaman Freelancer (`Pemula` / `Menengah` / `Lanjutan`) dari profilnya.
- Sistem menghitung total lamaran yang telah diajukan pada **hari kalender berjalan berdasarkan zona waktu Indonesia Barat (WIB, 00:00 - 23:59 WIB)**.
- **Aturan Ketat**: Lamaran yang berstatus `Ditarik` (*withdrawn*) **TETAP DIHITUNG** mengurangi jatah kuota harian.
- Sistem membandingkan jumlah lamaran dengan kuota per tingkat dari service konfigurasi (`pengaturan_sistem`):
  - Nilai usulan awal: *Pemula* = 10, *Menengah* = 5, *Lanjutan* = 2.
  - **DILARANG KERAS melakukan hardcode angka kuota di dalam kode program**.

### UC-17 Pantau dan Tarik Lamaran:
- Menampilkan daftar seluruh lamaran milik Freelancer dengan filter status dan informasi detail.
- Freelancer dapat melakukan **Tarik Lamaran** -> sistem meminta konfirmasi dialog -> status diubah menjadi `Ditarik` (tanpa menghapus record secara fisik di database).
- **4a Sudah ditinjau oleh Klien**: jika status lamaran sudah berpindah menjadi `Under Review`, `Accepted`, atau `Rejected`, sistem **menolak penarikan lamaran**.
- **5a Pengaruh Kuota**: lamaran yang ditarik tetap tercatat mengurangi kuota harian hari pengajuan tersebut.

---

## PBI-M4-03 Seleksi Pelamar dan Catatan Privat (UC-18, UC-35) - Aktor: Klien

### UC-18 Kelola Pelamar:
- Klien dapat membuka daftar lowongan miliknya untuk memilih lowongan, lalu melihat daftar pelamar pada lowongan tersebut.
- Klien dapat membuka detail isi proposal dan meninjau profil lengkap Freelancer.
- Klien dapat memperbarui status pelamar menjadi:
  - `Under Review`
  - `Rejected`: status penolakan langsung terlihat oleh Freelancer di daftar lamarannya (UC-17).
  - `Accepted`: status penerimaan lamaran menunggu konfirmasi akhir dari Freelancer (UC-19).
- Setiap perubahan status dicatat di sistem.

### UC-35 Catatan Seleksi Privat:
- Klien dapat menulis catatan **PRIVAT** pada masing-masing pelamar untuk keperluan komparasi kandidat.
- Klien dapat melihat, mengubah, dan menghapus catatan privat tersebut (penghapusan meminta dialog konfirmasi).
- **2a Catatan kosong**: ditolak dengan validasi.
- **Privasi Mutlak**: Catatan ini **HANYA DAPAT DILIHAT OLEH KLIEN PEMILIK LOWONGAN**. Catatan ini sama sekali tidak boleh bocor atau terlihat oleh Freelancer bersangkutan maupun Klien pengguna lain.
- Pembuatan/pengubahan catatan privat tidak mempengaruhi status lamaran.

---

## PBI-M4-04 Konfirmasi Lamaran Diterima (UC-19) - Aktor: Freelancer
- **Prakondisi**: Lamaran telah diubah statusnya menjadi `Accepted` oleh Klien.
- **Mode Karier**:
  - Freelancer mengonfirmasi penerimaan -> sistem mencatat konfirmasi -> alur di dalam platform JobMate selesai (proses wawancara dan kontrak kerja formal berlanjut di luar platform).
- **Mode Freelance**:
  - Freelancer mengonfirmasi penerimaan -> sistem **otomatis membentuk record Proyek baru berstatus `Menunggu Pendanaan`** (Modul 5) dan **menerbitkan tagihan setoran / invoice escrow** (Modul 6) dengan nilai total = nominal proyek yang disepakati + biaya layanan Klien.
- **2a Penolakan atau Kadaluwarsa Batas Waktu**:
  - Jika Freelancer memilih menolak, ATAU tidak memberikan respons hingga batas waktu konfirmasi terlampaui (parameter konfigurasi, usulan: 2 hari):
  - Sistem otomatis mengubah status lamaran menjadi `Ditutup`.
  - Proyek dan tagihan tidak terbentuk.
  - Penutupan otomatis dieksekusi secara terjadwal melalui Laravel Scheduler (cron).

---

## Skema Data Modul 4
| Tabel | Keterangan Kolom |
|---|---|
| `lamaran` | id, lowongan_id (FK), freelancer_profile_id (FK), proposal, penawaran_harga (`NUMERIC`), estimasi_hari, status (`Dikirim`/`Under Review`/`Accepted`/`Rejected`/`Ditarik`/`Ditutup`), waktu_tinjau, waktu_konfirmasi, waktu_penarikan, timestamps |
| `catatan_pelamar` | id, lamaran_id (FK), klien_profile_id (FK), isi, waktu_ubah, timestamps |

**Relasi**:
- `lowongan` **1 : N** `lamaran`
- `lamaran` **1 : N** `catatan_pelamar`
- `lamaran` **1 : 1** `proyek` (terbentuk saat lamaran freelance dikonfirmasi)

---

## Ketergantungan Lintas Modul
- Status verifikasi dan tingkat pengalaman Freelancer dibaca dari **Modul 1** dan **Modul 2**.
- Parameter kuota harian dan batas waktu kedaluwarsa konfirmasi dibaca dari `pengaturan_sistem` (**Modul 2 - PBI-M2-03**).
- Pembuatan entitas `proyek` (**Modul 5**) dan `invoice` tagihan escrow (**Modul 6**) dipicu langsung saat Freelancer melakukan konfirmasi penerimaan di UC-19.
- **Aturan Bebas Notifikasi**: Perubahan status cukup tercermin langsung di antarmuka halaman daftar lamaran pengguna tanpa push notification/email.

---

## Kriteria Selesai (Definition of Done)
- [ ] Hanya akun Freelancer yang berstatus terverifikasi yang diperbolehkan melamar; aturan 1 lamaran per lowongan berjalan mutlak.
- [ ] Pengecekan kuota harian akurat berdasarkan tingkat pengalaman dan batas hari kalender WIB, lamaran yang ditarik tetap terhitung (wajib disertai uji otomatis).
- [ ] Penarikan lamaran ditolak sistem jika lamaran telah berstatus ditinjau/diputuskan Klien; data lamaran yang ditarik tidak dihapus secara fisik.
- [ ] Catatan seleksi pelamar terbukti privat dan tidak dapat diakses oleh pihak selain Klien pemilik.
- [ ] Konfirmasi lamaran mode Freelance berhasil membentuk record proyek dan tagihan escrow; lamaran yang melewati batas waktu konfirmasi otomatis ditutup oleh Scheduler.

## Catatan PM untuk PIC (4 November 2026)

Standar seluruh anggota: **Laravel 12, PHP 8.4.x minimal 8.4.1, Node.js 22.x, PostgreSQL 16+**. Gunakan `composer install` dan `npm ci`; jangan mengubah lockfile atau dependensi untuk mengatasi beda versi lokal. Detail, alasan, dan status penerapan ada pada [keputusan PM bersama](00-keputusan-pm.md).

**Dimas**: kuota berlaku pada kedua mode dan tetap bersumber dari tingkat_pengalaman melalui ConfigurationService. Koordinasikan accessor efektif H+1 dengan Noval/Rafsan agar LamaranService tidak membaca kuota lama setelah tengah malam WIB. Konfirmasi lamaran memakai parameter 48 jam, bukan hardcode. Integrasi FK proyek-lamaran tetap perlu koordinasi Galih.

Keputusan di atas menambah klarifikasi terhadap proposal, bukan klaim implementasi/tes telah selesai. Laporan SQLite dari PIC tidak menggantikan bukti PostgreSQL. Nomor tiket teknis session belum tersedia; jangan mengarang KE.

## Kontrak Integrasi Modul 4

Lihat [spesifikasi integrasi teknis](00-integrasi.md): matriks PBI, data bersama K01-K08, interface aktual, dan daftar kontrak usulan untuk review PIC. Bagian ketergantungan dan catatan PM pada modul ini tetap berlaku.

| Peran | Kontrak konkret | PIC pasangan |
|---|---|---|
| Menyediakan | K03/K04: lamaran valid dan pemanggil konfirmasi | Galih, Satriya |
| Memakai | K01/K02 kuota/verifikasi; K03 lowongan; K04 proyek; K07 invoice | Noval, Rafsan, Dawai, Galih, Satriya |
| Uji bersama | Kuota kedua mode, konfirmasi Karier/Freelance, rollback proyek-tagihan | PIC penyedia terkait |

Status dan signature mengikuti dokumen induk; hubungan di tabel bukan bukti persetujuan atau tes bersama.
