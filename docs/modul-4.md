# Modul 4 - Lamaran / Bidding

> **PIC**: Dimas Chairul Anam

## PBI
| Kode | Judul | Sprint | UC |
|---|---|---|---|
| PBI-M4-01 | Kirim, pantau, dan tarik lamaran (termasuk kuota harian) | 1 | UC-15, UC-16, UC-17 |
| PBI-M4-03 | Seleksi pelamar dan catatan seleksi privat | 1 | UC-18, UC-35 |
| PBI-M4-04 | Konfirmasi lamaran diterima | 2 | UC-19 |

---

## PBI-M4-01 Kirim, Pantau, dan Tarik Lamaran (UC-15, UC-16, UC-17) - Aktor: Freelancer

### UC-15 Kirim Lamaran:
- **Prakondisi**: Freelancer berstatus **TERVERIFIKASI** (`status_verifikasi = Approved/Verified`) dan status lowongan masih dibuka (`aktif`).
- Freelancer mengisi form: teks proposal, penawaran harga (*bidding amount*), dan estimasi pengerjaan (dalam hari).
- Sistem memanggil pengecekan kuota harian (UC-16).
- Sistem memverifikasi batasan integritas: belum pernah melamar pada lowongan yang sama (`UNIQUE(lowongan_id, freelancer_profile_id)`).
- Simpan record lamaran dengan status awal `Dikirim`.
- **1a Belum terverifikasi**: sistem menolak dan mengarahkan Freelancer ke menu verifikasi akun (Modul 2).
- **4a Kuota harian habis**: tolak pendaftaran lamaran dan tampilkan informasi kuota yang berlaku.
- **5a Sudah pernah melamar**: tolak duplikasi lamaran.
- Nilai terverifikasi yang menjadi acuan adalah `Approved` atau `Verified` (lihat ketergantungan Modul 2).
- Validasi `lowongan_id` di form memastikan bilangan bulat positif; integritas keberadaan lowongan dijaga oleh foreign key.
- Penawaran harga memakai `NUMERIC(15,2)`. **Asumsi sementara implementasi**: batas minimum Rp0,01; batas maksimum mengikuti kapasitas kolom, Rp9.999.999.999.999,99.
- `estimasi_hari` divalidasi sebagai bilangan bulat minimal 1 di Form Request, tanpa CHECK constraint database agar migrasi tetap kompatibel dengan SQLite.
- Proposal pada mockup UI dibatasi 150–1.500 karakter dan divalidasi di sisi klien serta Form Request.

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
- Klien melihat daftar pelamar pada lowongan miliknya.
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
  - Jika Freelancer memilih menolak, ATAU tidak memberikan respons hingga batas waktu konfirmasi terlampaui (parameter konfigurasi, usulan: 2 hari kerja kalender):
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
