# Aturan Pengembangan JobMate (Modular Monolith & Jira)

Dokumen ini wajib dipatuhi setiap kali menghasilkan kode, menjalankan perintah git, atau
membuat commit/PR untuk JobMate (Laravel 13, React, Inertia.js, Tailwind CSS).

## 1. Pemetaan Resmi Tiket Jira (KE-XX) per Sprint, Anggota, dan Modul

### Sprint 1 — Core & Foundation

#### Modul 1 — Profil Freelancer (Developer: M. Rafsanzani / MR)

| Kode | PBI | Fitur |
|---|---|---|
| KE-10 | PBI-M1-01 | Pengelolaan Deskripsi dan Foto Profil |
| KE-13 | PBI-M1-02 | Pengelolaan Riwayat Pendidikan dan Pengalaman Kerja |

#### Modul 2 — Tata Kelola & Verifikasi (Developer: Noval Ariadi / NA & M. Rafsanzani / MR)

| Kode | PBI | Fitur |
|---|---|---|
| KE-12 | PBI-M2-01 | Pengajuan dan Pembatalan Verifikasi Dokumen oleh Freelancer |
| KE-15 | PBI-M2-02 | Peninjauan Verifikasi, Klasifikasi Tingkat, dan Pengelolaan Akun Pengguna |
| KE-6 | PBI-M2-03 | Pengelolaan Parameter Bisnis dan Master Data / Konfigurasi Platform |

#### Modul 3 — Manajemen Lowongan (Developer: Ardhyarino Dawai Farabi / A)

| Kode | PBI | Fitur |
|---|---|---|
| KE-8 | PBI-M3-01 | Pembuatan Lowongan dan Draf |
| KE-17 | PBI-M3-03 | Penelusuran dan Penyimpanan Lowongan (Bookmark) |

#### Modul 4 — Lamaran & Perekrutan (Developer: Dimas Chairul Anam / DA)

| Kode | PBI | Fitur |
|---|---|---|
| KE-7 | PBI-M4-01 | Pengiriman, Pemantauan, dan Penarikan Lamaran Freelancer |
| KE-18 | PBI-M4-03 | Seleksi Pelamar dan Catatan Seleksi oleh Klien |

#### Modul 5 — Workspace & Komunikasi Proyek (Developer: Galih Hirpana / GH)

| Kode | PBI | Fitur |
|---|---|---|
| KE-11 | PBI-M5-01 | Pengelolaan Milestone dan Task Proyek |
| KE-21 | PBI-M5-03 | Diskusi Proyek (Threaded Comments) |

#### Modul 6 — Transaksi Virtual, Escrow & Reputasi (Developer: I Gede Satriya Pradnya Wiguna / IW)

| Kode | PBI | Fitur |
|---|---|---|
| KE-9 | PBI-M6-01 | Pengelolaan Pengumuman |
| KE-24 | PBI-M6-02 | Ulasan dan Rating Pasca-Proyek |
| KE-22 | PBI-M6-03 | Tagihan dan Setoran Dana Escrow (Simulasi) |

### Sprint 2 — Advanced, Settlement & Analytics

#### Modul 1 — Profil Freelancer (Developer: M. Rafsanzani / MR)

| Kode | PBI | Fitur |
|---|---|---|
| KE-14 | PBI-M1-03 | Pengelolaan Portofolio |

#### Modul 2 — Tata Kelola Admin (Developer: Noval Ariadi / NA)

| Kode | PBI | Fitur |
|---|---|---|
| KE-25 | PBI-M2-04 | Dashboard Analitik dan Laporan Tersimpan Admin |

#### Modul 3 — Manajemen Lowongan (Developer: Ardhyarino Dawai Farabi / A)

| Kode | PBI | Fitur |
|---|---|---|
| KE-16 | PBI-M3-02 | Pengelolaan Lowongan Terbit dan Penggandaan Lowongan |

#### Modul 4 — Lamaran & Perekrutan (Developer: Dimas Chairul Anam / DA)

| Kode | PBI | Fitur |
|---|---|---|
| KE-19 | PBI-M4-04 | Konfirmasi Lamaran dan Pembentukan Proyek |

#### Modul 5 — Workspace & Kendala (Developer: Galih Hirpana / GH)

| Kode | PBI | Fitur |
|---|---|---|
| KE-20 | PBI-M5-02 | Bukti Kerja dan Konfirmasi Penyelesaian |
| KE-23 | PBI-M6-05 | Laporan Kendala dan Keputusan Pengembalian Dana |

#### Modul 6 — Transaksi Virtual & Escrow (Developer: I Gede Satriya Pradnya Wiguna / IW)

| Kode | PBI | Fitur |
|---|---|---|
| KE-26 | PBI-M6-04 | Pelepasan Dana dan Dompet Virtual |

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

Setiap kali diminta melakukan `git push`, pastikan push diarahkan ke branch tetap
anggota yang bersangkutan.

## 5. Kebutuhan Non-Fungsional & Aturan Teknis Ketat

Saat menulis Controller, Service, Model, atau Migration, aturan berikut WAJIB
dipatuhi:

1. **Tipe Data & Keuangan**: Seluruh kolom nominal uang WAJIB menggunakan
   `NUMERIC(15,2)`. Seluruh transaksi escrow dan dompet WAJIB memakai
   `DB::transaction` dan `lockForUpdate()` untuk mencegah *race condition*.
2. **Konfigurasi Tanpa Hardcode**: DILARANG melakukan *hardcode* untuk angka
   kuota harian, rentang pengalaman, batas hari konfirmasi, atau persentase biaya
   layanan. Semuanya WAJIB dibaca secara dinamis dari tabel
   `pengaturan_sistem` melalui service konfigurasi.
3. **Penyimpanan Berkas Privat**: Seluruh berkas, termasuk dokumen, foto, dan
   bukti kerja, WAJIB disimpan di disk privat (`storage/app/private`).
4. **Penghapusan Berkas Fisik**: Jika entitas dihapus secara permanen (bukan
   *Soft Delete*), misalnya dokumen verifikasi yang tidak valid atau portofolio,
   berkas fisiknya di disk penyimpanan WAJIB ikut dihapus.
5. **Autentikasi & Sesi**: Sesi akun yang statusnya diubah menjadi `nonaktif` oleh
   Admin harus segera dihentikan dari database. Dompet virtual Freelancer harus
   dibuat otomatis dengan saldo `0` saat registrasi.
