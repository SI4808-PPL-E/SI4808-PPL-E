# Aturan Pengembangan JobMate (Modular Monolith & Jira)

Dokumen ini wajib dipatuhi setiap kali menghasilkan kode, menjalankan perintah git, atau
membuat commit/PR untuk JobMate (Laravel 13, React, Inertia.js, Tailwind CSS).

---

## 1. Pemetaan Tiket Jira (KE-XX) per Anggota & Modul

Gunakan pemetaan ini untuk menentukan kode `KE-XX` pada pesan commit dan judul PR.

### Modul 1 — Profil Freelancer & Klien (Developer: MR / Rafsanzani)

| Kode | PBI | Fitur |
|---|---|---|
| KE-10 | PBI-M1-01 | Profil Freelancer |
| KE-13 | PBI-M1-02 | Pengelolaan Profil Klien & Organisasi |
| KE-14 | PBI-M1-03 | Pengelolaan Portofolio & Skill Freelancer |

### Modul 2 — Verifikasi & Tata Kelola Admin (Developer: NA / Noval)

| Kode | PBI | Fitur |
|---|---|---|
| KE-12 | PBI-M2-01 | Pengajuan dan Verifikasi Dokumen Freelancer |
| KE-15 | PBI-M2-02 | Manajemen Akun & Penangguhan (Suspension) Akun |
| KE-6 | PBI-M2-03 | Konfigurasi Platform |

### Modul 3 — Manajemen Lowongan (Developer: A / Ardhyarino)

| Kode | PBI | Fitur |
|---|---|---|
| KE-8 | PBI-M3-01 | Manajemen Lowongan |
| KE-16 | PBI-M3-02 | Pencarian, Filtering, & Rekomendasi Lowongan |
| KE-17 | PBI-M3-03 | Pengelolaan Status Lowongan & Penutupan Proyek |

### Modul 4 — Lamaran & Perekrutan (Developer: DA / Dimas)

| Kode | PBI | Fitur |
|---|---|---|
| KE-7 | PBI-M4-01 | Lamaran dan Perekrutan |
| KE-18 | PBI-M4-02 | Penilaian, Seleksi, & Wawancara Pelamar |
| KE-19 | PBI-M4-03 | Penawaran Kontrak & Perekrutan Freelancer |

### Modul 5 — Workspace & Komunikasi Proyek (Developer: GH / Galih Hirpana)

| Kode | PBI | Fitur |
|---|---|---|
| KE-11 | PBI-M5-01 | Proyek dan Milestone |
| KE-20 | PBI-M5-02 | Pengiriman Bukti Kerja (Work Submission) & Revisi |
| KE-21 | PBI-M5-03 | Diskusi Proyek (Threaded Comments) & Catatan Aktivitas |

### Modul 6 — Transaksi Virtual & Escrow (Developer: IW / Satriya)

| Kode | PBI | Fitur |
|---|---|---|
| KE-9 | PBI-M6-01 | Pengumuman, Reputasi, dan Transaksi Virtual |
| KE-22 | PBI-M6-02 | Pencairan Dana Escrow & Invoice Virtual |
| KE-23 | PBI-M6-03 | Pengajuan Sengketa (Dispute) & Arbitrase Admin |
| KE-24 | PBI-M6-04 | Ulasan Mutual & Rating Otomatis |

---

## 2. Aturan Git Commit Message & Pull Request

DILARANG KERAS membuat pesan commit atau judul PR tanpa prefix `KE-XX` di paling depan.

### A. Format Git Commit

```text
KE-<NOMOR_TIKET> <type>(<scope>): <deskripsi singkat>
```

Contoh:

- Galih (Modul 5): `KE-11 feat(workspace): add milestone migration and model`
- Galih (Modul 5): `KE-20 feat(workspace): implement work submission form request`
- Rafsanzani (Modul 1): `KE-10 feat(profil): add freelancer profile form request`
- Noval (Modul 2): `KE-12 fix(verifikasi): fix document upload validation`

### B. Format Judul Pull Request

```text
[KE-<NOMOR_TIKET>] <Kode PBI>: <Nama Fitur>
```

Contoh:

- `[KE-11] PBI-M5-01: Implementasi Proyek dan Milestone`
- `[KE-20] PBI-M5-02: Fitur Pengiriman Bukti Kerja`

---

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
