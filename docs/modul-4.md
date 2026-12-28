# Modul 4 - Lamaran / Bidding

> **PIC**: Dimas Chairul Anam

## PBI

> **Acuan PBI**: [Proposal JobMate V02](../Proposal_Jobmate/Kelompok%20B_B%20Proposal%20PPL_V02.md), bagian Jadwal Pengembangan dan Pembagian Tugas. Nomor Jira mengikuti arahan PM pada `00-aturan-pengembangan.md`. Pengembangan terdiri dari **2 sprint**; Sprint 0 hanya persiapan dan tidak dihitung sebagai sprint pengembangan.

| Kode | Jira | Judul | PIC | Sprint | Referensi |
|---|---|---|---|---|---|
| PBI-M4-01 | KE-7 | Pengiriman, Pemantauan, dan Penarikan Lamaran Freelancer | Dimas Chairul Anam | 1 | FR-M4-01, FR-M4-02; UC-15, UC-16, UC-17 |
| PBI-M4-03 | KE-18 | Seleksi Pelamar dan Catatan Seleksi oleh Klien | Dimas Chairul Anam | 1 | FR-M4-03; UC-18; UC-35 (baru) |
| PBI-M4-04 | KE-19 | Konfirmasi Lamaran dan Pembentukan Proyek | Dimas Chairul Anam | 2 | FR-M4-03; UC-19; NFR-15 |
| PBI-M4-02 | KE-31 | Pengelolaan Undangan Lowongan (*Invite to Job*) oleh Klien ke Freelancer | Dimas Chairul Anam | 2 | FR-M4-04 (baru); UC-39 (baru); NFR-04, NFR-12, NFR-14 |

---

## Batas Scope PBI Menurut Proposal

### PBI-M4-01 - Pengiriman, Pemantauan, dan Penarikan Lamaran Freelancer

Sebagai Freelancer terverifikasi, saya ingin mengirim, memantau, dan menarik lamaran agar mengelola peluang kerja dalam batas kuota harian. Maksimal satu lamaran aktif per pasangan Freelancer-lowongan. Lamaran yang ditarik dapat diajukan ulang sebagai record attempt baru; riwayat sebelumnya tidak dihapus. Setiap pengiriman, termasuk attempt yang kemudian ditarik, tetap dihitung dalam kuota harian. Kuota berlaku pada Mode Freelance dan Mode Karier dengan nilai awal 10/5/2 per hari kalender WIB. Tarik hanya sebelum ditinjau Klien.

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

### PBI-M4-02 - Pengelolaan Undangan Lowongan (*Invite to Job*) oleh Klien ke Freelancer *(Perluasan Sprint 2)*

> **Konteks Perluasan**: Fitur ini ditambahkan pada Sprint 2 berdasarkan persetujuan Dosen Pengampu PPL (Pak Rizqi, 21 November 2026: *"boleh dengan catatan proposal di update jg"*). Sebelum perluasan, Klien tidak dapat mengundang talenta secara langsung ke lowongan miliknya, padahal `PBI-M3-04` (Cari Talenta & Shortlist milik Dawai) sudah menyediakan pencarian kandidat. Penugasan ini juga mengisi slot kosong `PBI-M4-02` dan menyeimbangkan beban PBI seluruh anggota non-PM menjadi minimal 4 PBI (Dimas naik dari 3 menjadi 4 PBI). Nomor tiket Jira resmi: `KE-31`; gunakan nomor ini untuk commit dan judul PR.

Sebagai Klien, saya ingin mengundang Freelancer terverifikasi secara langsung ke salah satu lowongan aktif milik saya agar dapat merekrut kandidat pilihan secara proaktif; dan sebagai Freelancer, saya ingin melihat serta merespons undangan lowongan yang masuk agar dapat memutuskan untuk melamar atau menolaknya.

Status: Full CRUD

- Create: Klien mengirim undangan lowongan `aktif` miliknya ke Freelancer terverifikasi disertai pesan undangan singkat.
- Read: Klien memantau daftar undangan terkirim beserta statusnya; Freelancer melihat daftar undangan masuk dan detail lowongannya.
- Update: Klien menyunting pesan undangan selama berstatus `Menunggu`; Freelancer merespons undangan dengan **Terima** (lanjut ke form lamaran lowongan terkait) atau **Tolak** (dengan alasan opsional).
- Delete: Klien membatalkan/menghapus undangan yang masih berstatus `Menunggu` dengan dialog konfirmasi.

---

## PBI-M4-01 Kirim, Pantau, dan Tarik Lamaran (UC-15, UC-16, UC-17) - Aktor: Freelancer

> Sesuai keputusan PM, kuota harian berlaku pada **Mode Freelance dan Mode Karier**.

### UC-15 Kirim Lamaran:
- **Prakondisi**: Freelancer berstatus **TERVERIFIKASI** (`status_verifikasi = Approved/Verified`) dan status lowongan masih dibuka (`aktif`).
- Freelancer mengisi form: teks proposal, penawaran harga (*bidding amount*), dan estimasi pengerjaan (dalam hari).
- Sistem memanggil pengecekan kuota harian (UC-16).
- Sistem memverifikasi batasan integritas: tidak ada lamaran aktif untuk pasangan `(lowongan_id, freelancer_profile_id)`. Lamaran berstatus `Ditarik` boleh diajukan ulang sebagai record baru; attempt lama tetap tersimpan dan dihitung dalam kuota.
- Simpan record lamaran dengan status awal `Dikirim`.
- **1a Belum terverifikasi**: sistem menolak dan mengarahkan Freelancer ke menu verifikasi akun (Modul 2).
- **4a Kuota harian habis**: tolak pendaftaran lamaran dan tampilkan informasi kuota yang berlaku.
- **5a Sudah ada lamaran aktif**: tolak duplikasi lamaran. Lamaran berstatus selain `Ditarik` tetap menghalangi pengiriman baru.

### UC-16 Periksa Kuota Harian (Proses Sistem / Extend UC-15):
- Sistem membaca tingkat pengalaman Freelancer (`Pemula` / `Menengah` / `Lanjutan`) dari profilnya.
- Sistem menghitung total lamaran yang telah diajukan pada **hari kalender berjalan berdasarkan zona waktu Indonesia Barat (WIB, 00:00 - 23:59 WIB)**.
- **Aturan Ketat**: Lamaran yang berstatus `Ditarik` (*withdrawn*) **TETAP DIHITUNG** mengurangi jatah kuota harian.
- Setiap pengiriman ulang adalah attempt baru dan dihitung sebagai satu pengiriman pada hari tersebut; menarik attempt tidak mengembalikan kuota.
- Sistem membandingkan jumlah lamaran dengan kuota per tingkat dari `ConfigurationService`, yang membaca tabel `tingkat_pengalaman` beserta perubahan kuota H+1:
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

> **Revisi 20 Desember 2026 — satu lowongan satu Freelancer**: satu lowongan hanya boleh memiliki satu lamaran `Accepted`. Menetapkan `Accepted` pada lamaran kedua di lowongan yang sama ditolak sistem dengan pesan "Lowongan ini sudah memiliki kandidat yang diterima. Satu lowongan hanya untuk satu Freelancer." Konfirmasi pada UC-19 juga ditolak bila lowongan sudah tidak `aktif`/terhapus atau sudah memiliki proyek dari kandidat lain.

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
- Saat Klien menetapkan `Accepted`, sistem mencatat `waktu_diterima`. Batas respons dibaca dari `ConfigurationService` melalui `batas_konfirmasi_lamaran_hari` (keputusan PM: 2 hari kalender / 48 jam); tenggat dihitung dari `waktu_diterima`, bukan dari waktu lamaran dikirim atau pertama ditinjau.
- **Mode Karier**:
  - Freelancer mengonfirmasi penerimaan -> sistem mencatat `waktu_konfirmasi` -> alur di dalam platform JobMate selesai (proses wawancara dan kontrak kerja formal berlanjut di luar platform). Status lamaran tetap `Accepted` sebagai riwayat keputusan.
- **Mode Freelance**:
  - Freelancer mengonfirmasi penerimaan -> sistem **otomatis membentuk record Proyek baru berstatus `Menunggu Pendanaan`** (Modul 5) dan **menerbitkan tagihan setoran / invoice escrow** (Modul 6) dengan nilai total = nominal proyek yang disepakati + biaya layanan Klien.
- Proses konfirmasi wajib mengunci lamaran dan menjalankan pencatatan konfirmasi serta seluruh efek lintas modul dalam satu transaksi atomik. Permintaan kedua ditolak; invoice/proyek tidak boleh terbentuk sebagian.
- **2a Penolakan atau Kadaluwarsa Batas Waktu**:
  - Jika Freelancer memilih menolak, ATAU tidak memberikan respons hingga batas waktu konfirmasi terlampaui (parameter konfigurasi, usulan: 2 hari):
  - Sistem otomatis mengubah status lamaran menjadi `Ditutup`.
  - Proyek dan tagihan tidak terbentuk.
  - Penutupan otomatis dieksekusi secara terjadwal melalui Laravel Scheduler (cron).

---

## PBI-M4-02 Pengelolaan Undangan Lowongan (*Invite to Job*) (UC-39) - Aktor: Klien & Freelancer *(Perluasan Sprint 2)*

### Alur Klien — Kirim, Pantau, Ubah, dan Batalkan Undangan (`/undangan-lowongan` atau tab di `/pelamar`):
- **Prakondisi**: Pengguna berperan **Klien** dan memiliki minimal satu lowongan berstatus `aktif`. Target adalah Freelancer dengan `users.status = Aktif` dan `freelancer_profiles.status_verifikasi` terverifikasi. Nilai status verifikasi yang diterima untuk kompatibilitas data adalah `Approved`, `Verified`, dan `Terverifikasi`; semua alur Modul 4 menggunakan daftar nilai yang sama dengan pencarian talenta.
- **Create (Kirim Undangan)**:
  - Dapat dipicu dari halaman Profil Publik Freelancer (`/profil/freelancer/{user}`) maupun dari kartu talenta/shortlist hasil `PBI-M3-04` (Dawai).
  - Klien memilih salah satu lowongan `aktif` miliknya dan menulis pesan undangan (`pesan`, wajib, maks. 1000 karakter).
  - **Validasi Integritas**:
    - Tolak jika lowongan bukan milik Klien tersebut atau statusnya bukan `aktif`.
    - Tolak jika Freelancer sudah pernah melamar pada lowongan tersebut (`lamaran` sudah ada dengan status selain `Ditarik`).
    - Tolak duplikasi undangan aktif: hanya boleh ada 1 undangan berstatus `Menunggu` untuk pasangan `(lowongan_id, freelancer_profile_id)`.
    - Jika pengiriman ditolak karena lamaran atau undangan aktif sebelumnya, tampilkan alasannya pada pilihan lowongan.
  - Simpan record dengan status awal `Menunggu` dan catat di `log_aktivitas`.
- **Read (Pantau Undangan Terkirim)**:
  - Klien melihat daftar seluruh undangan yang pernah dikirim, difilter berdasarkan lowongan atau status (`Menunggu`, `Diterima`, `Ditolak`, `Dibatalkan`), lengkap dengan tautan profil Freelancer, judul lowongan, pesan, waktu kirim, dan status respons.
- **Update (Ubah Pesan Undangan)**:
  - Klien dapat menyunting `pesan` undangan **hanya selama status masih `Menunggu`**. Jika sudah direspons Freelancer, sistem menolak perubahan.
- **Delete (Batalkan Undangan)**:
  - Klien dapat membatalkan undangan yang masih berstatus `Menunggu` setelah dialog konfirmasi (ubah status menjadi `Dibatalkan` atau hapus sesuai desain transaksi; wajib catat di `log_aktivitas`).
  - **Aturan Ketat**: Undangan yang sudah `Diterima` atau `Ditolak` oleh Freelancer tidak dapat dibatalkan oleh Klien.

### Alur Freelancer — Lihat dan Respons Undangan Masuk (`/undangan` atau tab di `/lamaran`):
- **Read (Daftar Undangan Masuk)**:
  - Freelancer terverifikasi dapat membuka daftar melalui menu **Peluang → Undangan** atau rute `/undangan`.
  - Visibilitas menu **Undangan** dan lencana terverifikasi di seluruh halaman Freelancer (`Dashboard`, `Profil`, `Lamaran`, serta halaman yang memakai `JobMateProyekShell`) bersumber dari boolean `is_terverifikasi` yang dihitung backend lewat `FreelancerProfile::isTerverifikasi()` (`Approved`, `Verified`, `Terverifikasi`) dan dibagikan melalui props halaman serta `nav_counts`, tanpa pemeriksaan substring maupun hardcode `true` di frontend.
  - Freelancer terverifikasi melihat daftar undangan lowongan yang ditujukan kepadanya (status `Menunggu`, `Diterima`, `Ditolak`, `Dibatalkan`), menampilkan nama Klien/organisasi, judul & mode lowongan, anggaran/tenggat, pesan dari Klien, serta status lowongan (jika lowongan asal sudah ditutup/dibatalkan oleh Klien, tandai `Lowongan tidak aktif` dan nonaktifkan tombol Terima).
- **Update (Terima atau Tolak Undangan)**:
  - **Terima Undangan**:
    - Hanya berlaku jika status undangan `Menunggu` dan lowongan masih `aktif`.
    - Sistem mengubah status undangan menjadi `Diterima` (`waktu_respons = now()`), mencatat di `log_aktivitas`, lalu mengarahkan Freelancer ke halaman kirim lamaran lowongan terkait (`/lamaran/create?lowongan_id=...`) agar Freelancer tetap mengirim proposal/penawaran melalui alur resmi `PBI-M4-01`.
    - **Keputusan Bisnis**: Menerima undangan tetap mengikuti verifikasi dan aturan kuota harian `PBI-M4-01` saat Freelancer mengirimkan lamarannya (tidak melompati pembentukan `lamaran`).
  - **Tolak Undangan**:
    - Freelancer menolak undangan dengan alasan singkat opsional (`alasan_tolak`, maks. 500 karakter).
    - Status berubah menjadi `Ditolak` (`waktu_respons = now()`) dan langsung terlihat oleh Klien di daftar undangan terkirim.
- **Aturan Bebas Notifikasi (`AGENTS.md` #3)**: Tidak ada push notification/email/badge notifikasi real-time. Status undangan cukup terlihat langsung saat Klien/Freelancer membuka halaman undangan/lamaran masing-masing.
- **Standar UI & Performa**: Wajib memakai `JobMateProyekShell` (sidebar kaca `GlassNav`) dengan tema Liquid Glass (`DESIGN.md`), bebas N+1 query, dan seluruh kolom FK wajib diberi index di migrasi PostgreSQL.

---

## Skema Data Modul 4
| Tabel | Keterangan Kolom |
|---|---|
| `lamaran` | id, lowongan_id (FK), freelancer_profile_id (FK), proposal, penawaran_harga (`NUMERIC`), estimasi_hari, status (`Dikirim`/`Under Review`/`Accepted`/`Rejected`/`Ditarik`/`Ditutup`), waktu_tinjau, waktu_diterima, waktu_konfirmasi, waktu_penarikan, timestamps; unique index parsial pada `(lowongan_id, freelancer_profile_id)` untuk status selain `Ditarik` |
| `catatan_pelamar` | id, lamaran_id (FK), klien_profile_id (FK), isi, waktu_ubah, timestamps |
| `undangan_lowongan` | id, lowongan_id (FK, indexed), klien_profile_id (FK, indexed), freelancer_profile_id (FK, indexed), pesan (text), status (`Menunggu`/`Diterima`/`Ditolak`/`Dibatalkan`), alasan_tolak (text nullable), waktu_respons (timestamp nullable), timestamps *(baru — PBI-M4-02)* |

**Relasi**:
- `lowongan` **1 : N** `lamaran`
- `lamaran` **1 : N** `catatan_pelamar`
- `lamaran` **1 : 1** `proyek` (terbentuk saat lamaran freelance dikonfirmasi)
- `lowongan` **1 : N** `undangan_lowongan`
- `klien_profiles` **1 : N** `undangan_lowongan`
- `freelancer_profiles` **1 : N** `undangan_lowongan`

**Aturan attempt lamaran**: pasangan Freelancer-lowongan hanya boleh memiliki satu lamaran yang statusnya bukan `Ditarik`. Pengajuan ulang setelah penarikan membuat record baru dan mempertahankan record lama; tidak ada pengajuan ulang setelah status lain. Aturan ini mengikuti alur proposal standar Upwork yang memperbolehkan pengajuan proposal baru setelah proposal sebelumnya ditarik ([panduan Upwork](https://support.upwork.com/hc/en-us/articles/211060288-How-to-withdraw-and-resubmit-a-proposal-on-Upwork)); pengecualian produk Upwork untuk proposal boosted/video-interview tidak dimodelkan JobMate.

---

## Ketergantungan Lintas Modul
- Status verifikasi dan tingkat pengalaman Freelancer dibaca dari **Modul 1** dan **Modul 2**.
- Kuota harian dibaca dari `tingkat_pengalaman`, sedangkan batas waktu konfirmasi dari `pengaturan_sistem`. Keduanya lewat `ConfigurationService` (**Modul 2 - PBI-M2-03**).
- Pembuatan entitas `proyek` (**Modul 5**) dan `invoice` tagihan escrow (**Modul 6**) dipicu langsung saat Freelancer melakukan konfirmasi penerimaan di UC-19.
- **Integrasi Cari Talenta (`PBI-M3-04`)**: Pemicu *Invite to Job* pada `PBI-M4-02` dapat dipanggil dari halaman profil publik Freelancer dan dari daftar hasil/shortlist talenta milik **Modul 3 (`PBI-M3-04`, Dawai)**.
- **Aturan Bebas Notifikasi**: Perubahan status lamaran maupun undangan cukup tercermin langsung di antarmuka halaman terkait tanpa push notification/email.

---

## Kriteria Selesai (Definition of Done)
- [ ] Hanya akun Freelancer yang berstatus terverifikasi yang diperbolehkan melamar; maksimal satu lamaran aktif per pasangan Freelancer-lowongan, dan pengajuan ulang setelah penarikan membuat attempt baru tanpa menghapus riwayat.
- [ ] Pengecekan kuota harian akurat berdasarkan tingkat pengalaman dan batas hari kalender WIB, lamaran yang ditarik tetap terhitung (wajib disertai uji otomatis).
- [ ] Penarikan lamaran ditolak sistem jika lamaran telah berstatus ditinjau/diputuskan Klien; data lamaran yang ditarik tidak dihapus secara fisik.
- [ ] Catatan seleksi pelamar terbukti privat dan tidak dapat diakses oleh pihak selain Klien pemilik.
- [ ] Konfirmasi lamaran mode Freelance berhasil membentuk record proyek dan tagihan escrow; lamaran yang melewati batas waktu konfirmasi otomatis ditutup oleh Scheduler.
- [ ] (`PBI-M4-02`) Klien hanya dapat mengundang Freelancer terverifikasi ke lowongan `aktif` miliknya sendiri, tanpa duplikasi undangan `Menunggu`; Klien hanya bisa mengubah/membatalkan saat status `Menunggu`; Freelancer dapat menerima (diarahkan ke form lamaran) atau menolak; hak akses dijaga Policy & tercatat di `log_aktivitas`; lolos `php artisan migrate:fresh --seed` di PostgreSQL lokal dan uji fitur otomatis.

## Catatan PM untuk PIC (4 November 2026)

Standar seluruh anggota: **Laravel 12, PHP 8.4.x minimal 8.4.1, Node.js 22.x, PostgreSQL 16+**. Gunakan `composer install` dan `npm ci`; jangan mengubah lockfile atau dependensi untuk mengatasi beda versi lokal. Detail, alasan, dan status penerapan ada pada [keputusan PM bersama](00-keputusan-pm.md).

**Dimas**: kuota berlaku pada kedua mode dan tetap bersumber dari tingkat_pengalaman melalui ConfigurationService. Koordinasikan accessor efektif H+1 dengan Noval/Rafsan agar LamaranService tidak membaca kuota lama setelah tengah malam WIB. Konfirmasi lamaran memakai parameter 48 jam, bukan hardcode. Integrasi FK proyek-lamaran tetap perlu koordinasi Galih.

Keputusan di atas menambah klarifikasi terhadap proposal, bukan klaim implementasi/tes telah selesai. Laporan SQLite dari PIC tidak menggantikan bukti PostgreSQL. Nomor tiket teknis session belum tersedia; jangan mengarang KE.

## Catatan PM untuk PIC (21 November 2026 — Perluasan Sprint 2: PBI-M4-02)

- **Alasan penambahan**: Berdasarkan evaluasi kesiapan produk sebelum Sprint 2 dan persetujuan Dosen Pengampu PPL (Pak Rizqi, 21 November 2026 — *"boleh dengan catatan proposal di update jg"*), JobMate menambahkan fitur **Undangan Lowongan (*Invite to Job*)** sebagai **`PBI-M4-02`** pada Sprint 2.
- **Alasan delegasi ke Dimas**: Sebelum perluasan, Dimas memiliki 3 PBI (`M4-01`, `M4-03`, `M4-04`) dengan slot `PBI-M4-02` yang kosong, sementara fitur *Invite to Job* berada langsung di domain perekrutan/lamaran (Modul 4). Penambahan ini menyeimbangkan beban seluruh anggota non-PM menjadi minimal 4 PBI (Satriya 5, Rafsan 4, Dawai 4, Noval 4, Dimas 4; Galih 3 + PM).
- **Koordinasi lintas PIC**:
  - Koordinasikan tombol/tautan masuk *Undang ke Lowongan* dari halaman Cari Talenta & Shortlist dengan **Dawai** (`PBI-M3-04`).
  - Pastikan menerima undangan tetap mengalir ke form lamaran `PBI-M4-01` (bukan langsung membentuk proyek tanpa lamaran/kuota).
- **Catatan Teknis**:
  - Tambahkan rute di `routes/modul4.php` (dilarang menyentuh `routes/web.php` tanpa koordinasi PM).
  - Seluruh logika bisnis berada di `app/Modules/Lamaran/` (Controller tipis, validasi via Form Request, bisnis via `UndanganLowonganService`, hak akses via `UndanganLowonganPolicy`).
  - Wajib menambahkan index pada semua kolom FK (`lowongan_id`, `klien_profile_id`, `freelancer_profile_id`) dan composite index `(freelancer_profile_id, status)` di migrasi PostgreSQL.
  - Gunakan prefix `KE-31` untuk commit dan judul PR `PBI-M4-02`.

## Kontrak Integrasi Modul 4

Lihat [spesifikasi integrasi teknis](00-integrasi.md): matriks PBI, data bersama K01-K08, interface aktual, dan daftar kontrak usulan untuk review PIC. Bagian ketergantungan dan catatan PM pada modul ini tetap berlaku.

| Peran | Kontrak konkret | PIC pasangan |
|---|---|---|
| Menyediakan | K03/K04: lamaran valid dan pemanggil konfirmasi | Galih, Satriya |
| Memakai | K01/K02 kuota/verifikasi; K03 lowongan; K04 proyek; K07 invoice | Noval, Rafsan, Dawai, Galih, Satriya |
| Uji bersama | Kuota kedua mode, konfirmasi Karier/Freelance, rollback proyek-tagihan | PIC penyedia terkait |

Status dan signature mengikuti dokumen induk; hubungan di tabel bukan bukti persetujuan atau tes bersama.
