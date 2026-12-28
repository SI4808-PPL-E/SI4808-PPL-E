# Aturan Pengembangan JobMate (Modular Monolith & Jira)

Dokumen ini wajib dipatuhi setiap kali menghasilkan kode, menjalankan perintah git, atau
membuat commit/PR untuk JobMate (Laravel 12, React, Inertia.js, Tailwind CSS).

## 1. Pemetaan Resmi Tiket Jira (KE-XX) per Sprint, Anggota, dan Modul

> **Acuan PBI**: [Proposal JobMate V02](../Proposal_Jobmate/Kelompok%20B_B%20Proposal%20PPL_V02.md), bagian Jadwal Pengembangan dan Pembagian Tugas. Nomor Jira mengikuti arahan PM pada `00-aturan-pengembangan.md`. Pengembangan terdiri dari **2 sprint**; Sprint 0 hanya persiapan dan tidak dihitung sebagai sprint pengembangan.

### Sprint 1 - Core & Foundation

#### Modul 1 - Profil Freelancer

| Kode | PBI | Fitur | PIC |
|---|---|---|---|
| KE-10 | PBI-M1-01 | Pengelolaan Deskripsi dan Foto Profil | M. Rafsanzani |
| KE-13 | PBI-M1-02 | Pengelolaan Riwayat Pendidikan dan Pengalaman Kerja | M. Rafsanzani |

#### Modul 2 - Verifikasi dan Tata Kelola Admin

| Kode | PBI | Fitur | PIC |
|---|---|---|---|
| KE-12 | PBI-M2-01 | Pengajuan dan Pembatalan Verifikasi Dokumen oleh Freelancer | M. Rafsanzani |
| KE-15 | PBI-M2-02 | Peninjauan Verifikasi, Klasifikasi Tingkat, dan Pengelolaan Akun Pengguna | Noval Ariadi |
| KE-6 | PBI-M2-03 | Pengelolaan Parameter Bisnis dan Master Data | Noval Ariadi |

#### Modul 3 - Manajemen Lowongan

| Kode | PBI | Fitur | PIC |
|---|---|---|---|
| KE-8 | PBI-M3-01 | Pembuatan Lowongan dan Draf | Ardhyarino Dawai Farabi |
| KE-17 | PBI-M3-03 | Penelusuran dan Penyimpanan Lowongan (Bookmark) | Ardhyarino Dawai Farabi |

#### Modul 4 - Lamaran dan Perekrutan

| Kode | PBI | Fitur | PIC |
|---|---|---|---|
| KE-7 | PBI-M4-01 | Pengiriman, Pemantauan, dan Penarikan Lamaran Freelancer | Dimas Chairul Anam |
| KE-18 | PBI-M4-03 | Seleksi Pelamar dan Catatan Seleksi oleh Klien | Dimas Chairul Anam |

#### Modul 5 - Proyek dan Milestone

| Kode | PBI | Fitur | PIC |
|---|---|---|---|
| KE-11 | PBI-M5-01 | Pengelolaan Milestone dan Task Proyek | Galih Hirpana |
| KE-21 | PBI-M5-03 | Diskusi Proyek | Galih Hirpana |

#### Modul 6 - Pengumuman, Reputasi, dan Transaksi Virtual

| Kode | PBI | Fitur | PIC |
|---|---|---|---|
| KE-9 | PBI-M6-01 | Pengelolaan Pengumuman | I Gede Satriya Pradnya Wiguna |
| KE-22 | PBI-M6-02 | Ulasan dan Rating Pasca-Proyek | I Gede Satriya Pradnya Wiguna |
| KE-23 | PBI-M6-03 | Tagihan dan Setoran Dana Escrow (Simulasi) | I Gede Satriya Pradnya Wiguna |

### Sprint 2 - Advanced, Settlement & Analytics

#### Modul 1 - Profil Freelancer

| Kode | PBI | Fitur | PIC |
|---|---|---|---|
| KE-14 | PBI-M1-03 | Pengelolaan Portofolio | M. Rafsanzani |

#### Modul 2 - Verifikasi dan Tata Kelola Admin

| Kode | PBI | Fitur | PIC |
|---|---|---|---|
| KE-25 | PBI-M2-04 | Dashboard Analitik dan Laporan Tersimpan Admin | Noval Ariadi |
| KE-29 | PBI-M2-05 | Pengelolaan Keahlian (Skill Tags) dan Berkas CV Freelancer *(perluasan Sprint 2, disetujui Dosen PPL 21 Nov 2026)* | Noval Ariadi |

#### Modul 3 - Manajemen Lowongan

| Kode | PBI | Fitur | PIC |
|---|---|---|---|
| KE-16 | PBI-M3-02 | Pengelolaan Lowongan Terbit dan Penggandaan Lowongan | Ardhyarino Dawai Farabi |
| KE-30 | PBI-M3-04 | Penelusuran dan Penyimpanan Talenta (Shortlist) oleh Klien *(perluasan Sprint 2, disetujui Dosen PPL 21 Nov 2026)* | Ardhyarino Dawai Farabi |

#### Modul 4 - Lamaran dan Perekrutan

| Kode | PBI | Fitur | PIC |
|---|---|---|---|
| KE-19 | PBI-M4-04 | Konfirmasi Lamaran dan Pembentukan Proyek | Dimas Chairul Anam |
| KE-31 | PBI-M4-02 | Pengelolaan Undangan Lowongan (*Invite to Job*) oleh Klien ke Freelancer *(perluasan Sprint 2, disetujui Dosen PPL 21 Nov 2026)* | Dimas Chairul Anam |

#### Modul 5 - Proyek dan Milestone

| Kode | PBI | Fitur | PIC |
|---|---|---|---|
| KE-20 | PBI-M5-02 | Bukti Kerja dan Konfirmasi Penyelesaian | Galih Hirpana |

#### Modul 6 - Pengumuman, Reputasi, dan Transaksi Virtual

| Kode | PBI | Fitur | PIC |
|---|---|---|---|
| KE-27 | PBI-M6-04 | Pelepasan Dana dan Dompet Virtual | I Gede Satriya Pradnya Wiguna |
| KE-28 | PBI-M6-05 | Laporan Kendala dan Keputusan Pengembalian Dana | I Gede Satriya Pradnya Wiguna |

### Perluasan Modul 5 (di luar Proposal V02)

| Kode | PBI | Fitur | PIC |
|---|---|---|---|
| KE-32 | PBI-M5-04 | Panduan Rencana Kerja dan Kriteria Penerimaan | Galih Hirpana |
| Belum terdaftar | PBI-M5-05 | Tinjauan dan Penerimaan Hasil Milestone | Galih Hirpana |

### Tiket Teknis (di luar PBI Proposal V02)

| Kode | Scope teknis | PIC |
|---|---|---|
| KE-33 | Rekonsiliasi dokumentasi utang teknis P0/P1/P2, pekan 1 | Galih Hirpana |
| KE-34 | P0: Optimasi transfer font ikon halaman publik | Galih Hirpana |
| KE-35 | P0: Indeks penuh Lamaran per Lowongan | Galih Hirpana |
| KE-36 | K04: FK nullable Proyek-Lamaran dengan RESTRICT | Galih Hirpana |
| KE-37 | P1: Pemindahan orkestrasi Dashboard inti dari Shared | Galih Hirpana |
| KE-38 | P1: Pemeriksaan lokal Deptrac untuk batas SharedCore | Galih Hirpana |
| KE-39 | P0: Runner k6 untuk QA lokal JobMate | Galih Hirpana |
| KE-40 | P0: Smoke browser Dashboard dan Registrasi pada QA lokal | Galih Hirpana |
| KE-41 | UAT hardening: alur escrow, dompet, milestone, dan undangan | Galih Hirpana |
| KE-42 | Redesign UI Liquid Glass untuk Klien, Freelancer, dan Admin | Galih Hirpana |
| KE-43 | Sinkronisasi dokumentasi docs dengan kode terkini | Galih Hirpana |

## 2. Aturan Git Commit Message dan Pull Request

DILARANG KERAS membuat pesan commit atau judul PR tanpa prefix `KE-XX` di bagian paling depan.

### A. Format Git Commit

```text
KE-<NOMOR_TIKET> <type>(<scope>): <deskripsi singkat>
```

Contoh:

- Galih (Task Proyek): `KE-11 feat(workspace): implement task and milestone CRUD`
- Galih (Diskusi Proyek): `KE-21 feat(workspace): add threaded comments controller`
- Rafsanzani (Profil): `KE-10 feat(profil): add profile photo upload validation`
- Noval (Konfigurasi): `KE-6 feat(config): add service layer for platform parameters`

### B. Format Judul Pull Request (PR)

```text
[KE-<NOMOR_TIKET>] <Kode PBI>: <Nama Fitur>
```

Contoh:

- `[KE-11] PBI-M5-01: Pengelolaan Milestone dan Task Proyek`
- `[KE-21] PBI-M5-03: Diskusi Proyek`

## 3. Aturan Arsitektur Kode (Modular Monolith)

Seluruh logika domain modul HARUS berada di dalam `app/Modules/{NamaModul}/` dengan
struktur wajib:

```text
app/Modules/{Domain}/
├── Controllers/
├── Requests/
├── Services/
├── Models/
└── Enums/
```

- Controller, Form Request, Service, Model, Enum, dan Policy milik satu domain tidak
  boleh diletakkan di `app/Http/Controllers`, `app/Http/Requests`, atau `app/Policies`
  (kecuali fitur framework seperti Auth, Settings, dan Dashboard inti).
- Namespace mengikuti folder: `App\Modules\{Domain}\Controllers`, dan seterusnya.
- Rute tetap didaftarkan di `routes/modul<N>.php`, bukan di `routes/web.php`.
- Policy ditemukan otomatis oleh Laravel; letakkan di
  `app/Modules/{Domain}/Policies/` atau `app/Policies/` sesuai konvensi.
- Enum yang dipakai lintas modul (mis. `Role`, `StatusAkun`) tetap di
  `app/Modules/Shared/Enums/` agar tidak ada dependensi silang antar modul.

## 4. Aturan Git Branching (Wajib)

Dosen mewajibkan pengembangan dilakukan di **satu branch tetap per anggota**.
DILARANG membuat branch baru per PBI.

Daftar branch tetap:

- Galih: `feat/galih`
- Dawai: `feat/dawai`
- Satriya: `feat/satriya`
- Rafsan: `feat/rafsan`
- Noval: `feat/noval`
- Dimas: `feat/dimas`

Agen hanya boleh menjalankan `git push` dengan izin eksplisit dari anggota tim.
Push diarahkan ke branch tetap anggota yang bersangkutan; perubahan ke `develop`
atau `main` masuk lewat PR, bukan push langsung.

## 5. Kebutuhan Non-Fungsional & Aturan Teknis Ketat

Saat menulis Controller, Service, Model, atau Migration, aturan berikut WAJIB
dipatuhi:

1. **Tipe Data & Keuangan**: Seluruh kolom nominal uang WAJIB menggunakan
   `NUMERIC(15,2)`. Seluruh transaksi escrow dan dompet WAJIB memakai
   `DB::transaction` dan `lockForUpdate()` untuk mencegah *race condition*.
2. **Konfigurasi Tanpa Hardcode**: DILARANG melakukan *hardcode* untuk angka
   kuota harian, rentang pengalaman, batas konfirmasi lamaran, retensi dokumen,
   atau persentase biaya layanan. Seluruh parameter dan master data WAJIB dibaca
   melalui satu `ConfigurationService`: kuota dan rentang bulan dari
   `tingkat_pengalaman`, parameter non-tingkat dari `pengaturan_sistem`, serta
   master data dari tabel terkait.
3. **Penyimpanan Berkas Privat**: Seluruh berkas, termasuk dokumen, foto, dan
   bukti kerja, WAJIB disimpan di disk privat (`storage/app/private`).
4. **Penghapusan Berkas Fisik**: Jika entitas dihapus secara permanen (bukan
   *Soft Delete*), misalnya dokumen verifikasi yang tidak valid atau portofolio,
   berkas fisiknya di disk penyimpanan WAJIB ikut dihapus.
5. **Autentikasi & Sesi**: Sesi akun yang statusnya diubah menjadi `nonaktif` oleh
   Admin harus segera dihentikan dari database. Dompet virtual Freelancer harus
   dibuat otomatis dengan saldo `0` saat registrasi.

## 6. Standar Lingkungan dan Keputusan Lintas PIC

Wajib mengikuti [00-keputusan-pm.md](00-keputusan-pm.md): Laravel 12, PHP 8.4.x minimal 8.4.1, Node.js 22.x, PostgreSQL 16+, instalasi `composer install` dan `npm ci`. Keputusan kelompok dokumen, kuota H+1, nilai awal, seeder, dan skema audit ada pada dokumen yang sama. Perubahan ini tidak mengubah pemetaan tiket, branch tetap, atau memberi izin push.
