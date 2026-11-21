# Modul 2 - Verifikasi dan Tata Kelola Admin

> **PIC**: M. Rafsanzani (PBI-M2-01), Noval Ariadi (PBI-M2-02 s.d. M2-05)

## PBI

> **Acuan PBI**: [Proposal JobMate V01](../Proposal_Jobmate/Kelompok%20B_B%20Proposal%20PPL_V01.md), bagian Jadwal Pengembangan dan Pembagian Tugas. Nomor Jira mengikuti arahan PM pada `00-aturan-pengembangan.md`. Pengembangan terdiri dari **2 sprint**; Sprint 0 hanya persiapan dan tidak dihitung sebagai sprint pengembangan.

| Kode | Jira | Judul | PIC | Sprint | Referensi |
|---|---|---|---|---|---|
| PBI-M2-01 | KE-12 | Pengajuan dan Pembatalan Verifikasi Dokumen oleh Freelancer | M. Rafsanzani | 1 | FR-M2-01; UC-08 |
| PBI-M2-02 | KE-15 | Peninjauan Verifikasi, Klasifikasi Tingkat, dan Pengelolaan Akun Pengguna | Noval Ariadi | 1 | FR-M2-02, FR-M2-03; UC-09, UC-10; NFR-04, NFR-06, NFR-12 |
| PBI-M2-03 | KE-6 | Pengelolaan Parameter Bisnis dan Master Data | Noval Ariadi | 1 | FR-M2-04 (baru); UC-33 (baru); NFR-12, NFR-14, NFR-16 |
| PBI-M2-04 | KE-25 | Dashboard Analitik dan Laporan Tersimpan Admin | Noval Ariadi | 2 | FR-M2-05 (baru); UC-34 (baru); NFR-01, NFR-04, NFR-06 |
| PBI-M2-05 | TBD | Pengelolaan Keahlian (Skill Tags) dan Berkas CV Freelancer | Noval Ariadi | 2 | Perluasan Sprint 2 (disetujui Dosen PPL 21 Nov 2026; wajib update proposal) |

---

## Batas Scope PBI Menurut Proposal

### PBI-M2-01 - Pengajuan dan Pembatalan Verifikasi Dokumen oleh Freelancer

Sebagai Freelancer, saya ingin mengajukan verifikasi lewat jalur akademik atau profesional mandiri agar status pemula saya divalidasi. Dokumen wajib mengikuti jenis dokumen per jalur (PDF/JPG/PNG maks. 5 MB), disimpan privat, dengan satu pengajuan aktif per Freelancer. Pengajuan Pending dapat dibatalkan. Keputusan hanya diambil Admin lewat PBI-M2-02.

Status: Full CRUD

- Create: memilih jalur dan mengunggah dokumen wajib.
- Read: melihat status (Pending/Approved/Rejected/Dibatalkan) dan alasan penolakan.
- Update: mengirim ulang dokumen setelah ditolak.
- Delete: membatalkan pengajuan yang masih Pending (status Dibatalkan, tanpa hapus fisik).

### PBI-M2-02 - Peninjauan Verifikasi, Klasifikasi Tingkat, dan Pengelolaan Akun Pengguna

Sebagai Admin, saya ingin meninjau pengajuan verifikasi, menetapkan tingkat pengalaman, mengelola status akun, dan membersihkan dokumen tidak valid atau kedaluwarsa agar ekosistem tetap tepercaya dan kuota lamaran sesuai pengalaman. Cakupan: antrean pengajuan dan detail dokumen beserta total durasi pengalaman, keputusan setujui atau tolak (alasan wajib), penetapan dan peninjauan ulang tingkat, daftar pengguna dengan cari dan filter, aktif atau nonaktif akun (sesi dihentikan), serta penghapusan dokumen.

Status: Full CRUD (Create berupa riwayat keputusan)

- Create: mencatat keputusan tinjauan (peninjau, waktu, alasan) sebagai riwayat.
- Read: melihat antrean, dokumen, total durasi, daftar pengguna, dan dokumen kedaluwarsa.
- Update: menyetujui atau menolak pengajuan, menetapkan dan mengubah tingkat, mengubah status akun (alasan wajib).
- Delete: menghapus dokumen tidak valid atau kedaluwarsa beserta berkas fisiknya, dengan konfirmasi.

### PBI-M2-03 - Pengelolaan Parameter Bisnis dan Master Data

Sebagai Admin, saya ingin mengubah aturan main platform tanpa mengubah kode agar kebijakan dapat disesuaikan. Cakupan: kuota lamaran dan rentang bulan per tingkat, persentase biaya layanan, batas waktu setoran; serta master data jenis dokumen dan kategori keahlian. Nilai divalidasi, dan perubahan kuota berlaku mulai hari berikutnya. Seluruh modul lain hanya membaca lewat satu service pengaturan.

Status: Full CRUD (hapus fisik bila belum dipakai; nonaktif bila pernah dipakai)

- Create: menambah jenis dokumen dan kategori keahlian baru.
- Read: melihat seluruh parameter dan daftar master data beserta status pakai.
- Update: mengubah nilai parameter, mengubah atau menonaktifkan master data. Perubahan tercatat di log audit.
- Delete: menghapus master data yang belum pernah dipakai. Yang sudah dipakai hanya dapat dinonaktifkan.

### PBI-M2-04 - Dashboard Analitik dan Laporan Tersimpan Admin

Sebagai Admin, saya ingin memantau kondisi platform melalui halaman analitik agar keputusan tata kelola berbasis data. Cakupan: jumlah pendaftar dan hasil verifikasi, lowongan, lamaran, proyek, serta perputaran escrow simulasi, dengan filter periode dan tren. Admin menyimpan konfigurasi laporan (filter dan periode) dan mengekspor hasilnya ke CSV. Beda dengan dashboard wajib: dashboard hanya ringkasan 3–4 angka per peran, analitik adalah halaman khusus Admin.

Status: Full CRUD

- Create: menyimpan konfigurasi laporan baru (nama, filter, periode).
- Read: melihat grafik dan tabel analitik, membuka laporan tersimpan, mengekspor CSV.
- Update: mengubah filter, periode, atau nama laporan tersimpan.
- Delete: menghapus laporan tersimpan milik sendiri.

### PBI-M2-05 - Pengelolaan Keahlian (Skill Tags) dan Berkas CV Freelancer *(Perluasan Sprint 2)*

> **Konteks Perluasan (Keputusan PM, 21 November 2026)**:
> Berdasarkan evaluasi kesiapan menjelang Sprint 2, JobMate memerlukan data keahlian terstruktur (*multi-skill tags*) serta berkas **CV (PDF)** agar konsep *hybrid* (Mode Freelance + Mode Karier) dan pencarian talenta (`PBI-M3-04`) berjalan nyata seperti platform kerja profesional. PM telah mengonfirmasi langsung kepada Dosen Pengampu PPL (Pak Rizqi, 21 Nov 2026) dan mendapat izin perluasan dengan syarat **dokumen proposal ikut diperbarui**. PBI ini didelegasikan ke **Noval Ariadi** untuk pemerataan beban tim (dari total 3 PBI menjadi 4 PBI) serta selaras dengan kepemilikan Master Data & manajemen berkas privat di Modul 2. Nomor tiket Jira berstatus `TBD` hingga dibuat resmi oleh PM (jangan mengarang nomor KE).

Sebagai Admin dan Freelancer, sistem menyediakan pengelolaan master *skill tags* (serta pemilihan multi-skill pada profil Freelancer) dan pengelolaan berkas **CV PDF** privat milik Freelancer agar kualifikasi talenta dapat dicari secara akurat oleh Klien dan siap dilampirkan pada lamaran Mode Karier.

Status: Full CRUD (pada daftar skill profil & berkas CV PDF privat)

- Create: Admin menambah master `keahlian` (skill tag); Freelancer menambahkan skill tag ke profilnya dan mengunggah berkas CV berformat PDF (maks. 5 MB) ke disk privat.
- Read: melihat daftar skill tag pada profil edit, profil publik (`/profil/freelancer/{user}`), dan halaman Cari Talenta (`PBI-M3-04`); mengunduh/melihat CV PDF lewat controller ber-Policy.
- Update: mengganti berkas CV PDF (wajib menghapus berkas fisik lama di disk); memperbarui daftar skill tag di profil; Admin mengubah/menonaktifkan master skill.
- Delete: menghapus skill tag dari profil Freelancer; menghapus berkas CV PDF beserta **berkas fisiknya di disk** (Aturan Keras #7); Admin menghapus master skill yang belum dipakai.

---

## PBI-M2-01 Pengajuan Verifikasi (UC-08) - Aktor: Freelancer
- **Prakondisi**: belum terverifikasi, atau pengajuan sebelumnya ditolak/dibatalkan.
- **Alur**: Buka menu verifikasi -> pilih jalur:
  - *Akademik*: minimal satu KTM/SKL/ijazah dari kelompok `akademik_identitas` (keputusan PM).
  - *Profesional mandiri*: minimal satu sertifikat bootcamp/portofolio awal dari kelompok `profesional_bukti` (keputusan PM).
  -> sistem menampilkan dokumen yang dipersyaratkan -> unggah dokumen -> validasi format dan ukuran -> simpan berstatus `Pending` -> pantau status.
- **5a Sudah ada pengajuan aktif**: tolak pengajuan baru (aturan ketat: 1 pengajuan aktif per Freelancer).
- **6a Format/ukuran tidak sesuai**: pesan galat, unggah ulang.
- **8a Ditolak (Rejected)**: Freelancer melihat alasan penolakan dan dapat mengunggah ulang pengajuan baru.
- **8b Batalkan pengajuan Pending**: sistem meminta konfirmasi dialog -> status diubah menjadi `Dibatalkan` (tanpa hapus fisik berkas) -> Freelancer diperbolehkan mengajukan ulang.
- **CRUD**:
  - *Create*: pengajuan + dokumen
  - *Read*: status pengajuan
  - *Update*: mengirim ulang dokumen setelah ditolak.
  - *Delete*: membatalkan pengajuan Pending (status `Dibatalkan`, tanpa hapus fisik).
- **Daftar Status**: `Pending`, `Approved`, `Rejected`, `Dibatalkan`

**Implementasi (KE-12)**: route `verifikasi.index|store|batal` di `routes/modul2.php` (middleware `auth` + `role:Freelancer`), controller `App\Modules\Verifikasi\Controllers\PengajuanVerifikasiController`, form request `AjukanVerifikasiRequest` (jenis dokumen diambil dari `ConfigurationService`, maks. 5 MB, PDF/JPG/PNG), service `VerifikasiService` (satu pengajuan Pending per profil, berkas ke disk `local` privat, aksi dicatat ke `log_aktivitas`), policy `PengajuanVerifikasiPolicy`, halaman Inertia `resources/js/pages/verifikasi/index.tsx`, dan menu "Verifikasi Akun" di `resources/js/config/navigation/modul2.ts`.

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

#### Parameter Non-Tingkat S1

> Nilai dan perilaku pada tabel ini adalah **keputusan PM, bukan proposal**. Nama key adalah **asumsi tim**.

| Key | Nilai awal | Satuan dan aturan |
|---|---:|---|
| `biaya_layanan_klien_persen` | 5.00 | Persen. M2-03 hanya menyimpan nilai; rumus tagihan milik Modul 6. |
| `biaya_layanan_freelancer_persen` | 5.00 | Persen. M2-03 hanya menyimpan nilai; rumus pelepasan dana milik Modul 6. |
| `batas_setoran_escrow_hari` | 2 | Hari kalender / 48 jam sejak tagihan terbit; tenggat dihitung Modul 6. |
| `batas_konfirmasi_lamaran_hari` | 2 | Hari kalender / 48 jam sejak lamaran berstatus `Accepted`; tenggat dihitung Modul 4. |
| `retensi_dokumen_hari` | 180 | Hari sejak keputusan verifikasi terakhir; menjadi dasar penandaan untuk ditinjau/dihapus Admin, bukan penghapusan otomatis. Penandaan berada pada M2-02. |

Validasi S1: persentase desimal 0–100; parameter hari bilangan bulat minimal 1 (**asumsi tim**). Nilai persentase tidak dihitung di M2-03.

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

## PBI-M2-05 Pengelolaan Skill Tags dan Berkas CV Freelancer - Aktor: Admin & Freelancer *(Perluasan Sprint 2)*

### 1. Master & Pemilihan Skill Tags (`keahlian` & `freelancer_keahlian`):
- Admin dapat mengelola master daftar `keahlian` (nama unik, status `aktif`) di halaman konfigurasi master data (sejajar dengan `kategori_keahlian` di `PBI-M2-03`; yang sudah dipakai hanya boleh dinonaktifkan).
- Freelancer dapat memilih, menambah, dan menghapus beberapa *skill tags* (maks. 15 skill per profil, dipilih dari master aktif atau sesuai validasi `FormRequest`) pada halaman profilnya.
- Daftar skill tag otomatis tersedia untuk dibaca oleh:
  - Profil Publik Freelancer (`/profil/freelancer/{user}`),
  - Filter pencarian talenta pada `PBI-M3-04` (Modul 3 — Dawai).

### 2. Pengelolaan Berkas CV PDF Privat (`cv_path` pada `freelancer_profiles`):
- Freelancer dapat mengunggah berkas **CV** dengan validasi ketat: format **PDF saja** (`mimes:pdf`), ukuran maksimal **5 MB**.
- Berkas wajib disimpan di **disk `local` privat Laravel** (mis. `cv/{user_id}/...`), hanya menyimpan jalur berkas pada kolom `cv_path` (Aturan Keras #7).
- **Ganti CV (Update)**: saat Freelancer mengunggah CV baru, **berkas fisik lama wajib dihapus** dari disk privat.
- **Hapus CV (Delete)**: wajib meminta dialog konfirmasi, mengosongkan `cv_path`, dan **menghapus berkas fisik dari disk privat**.
- **Hak Akses Unduh CV (Controller + Policy)**: CV hanya boleh diakses oleh (1) Freelancer pemilik sendiri, (2) Admin, atau (3) Klien pemilik lowongan yang pernah dilamar oleh Freelancer tersebut. Pengguna lain mendapat `403 Forbidden`.
- **Audit Log**: Perubahan master skill serta unggah/ganti/hapus CV dicatat di `log_aktivitas` (data lama & baru berupa metadata/jalur, tanpa isi berkas).
- **Standar UI & Performa**: Komponen antarmuka Freelancer mengikuti palet Closewise (`DESIGN.md`) dan `JobMateProyekShell`; seluruh FK pada tabel pivot wajib diberi index di migrasi PostgreSQL.

---

## Skema Data Modul 2
| Tabel | Keterangan Kolom |
|---|---|
| `pengajuan_verifikasi` | id, freelancer_profile_id (FK), jalur (akademik/profesional), status (Pending/Approved/Rejected/Dibatalkan), alasan_penolakan, reviewed_by (FK users), waktu_tinjau, timestamps |
| `dokumen_verifikasi` | id, pengajuan_verifikasi_id (FK), jenis_dokumen_id (FK), file_path, kedaluwarsa, timestamps |
| `jenis_dokumen` | id, nama, jalur, wajib (boolean), kelompok_alternatif (nullable; migrasi baru KE-6), aktif (boolean), timestamps |
| `laporan_tersimpan` | id, admin_id (FK users), nama, filter (JSON), periode, timestamps |
| `pengaturan_sistem` | id, kunci (unik), nilai, tipe, deskripsi, timestamps |
| `log_aktivitas` | id, user_id (FK nullable), aksi, entitas_tipe, entitas_id, data_lama (JSONB nullable), data_baru (JSONB nullable), timestamps |
| `tingkat_pengalaman` | id, nama, rentang_bulan_min, rentang_bulan_max, kuota_lamaran_harian, kuota_berikutnya (nullable), berlaku_mulai (nullable; dua kolom rencana migrasi KE-6), timestamps |
| `keahlian` | id, nama (unik), aktif (boolean), timestamps *(baru — PBI-M2-05)* |
| `freelancer_keahlian` | id, freelancer_profile_id (FK, indexed), keahlian_id (FK, indexed), timestamps; `UNIQUE(freelancer_profile_id, keahlian_id)` *(baru — PBI-M2-05)* |
| `freelancer_profiles` *(tambahan kolom)* | `cv_path` (string nullable), `cv_nama_asli` (string nullable) *(baru — PBI-M2-05)* |

> **Keputusan PM (bukan proposal, 2026-11-04)**: skema implementasi `log_aktivitas` memakai `entitas_tipe` dan `entitas_id`, kolom `data_lama`/`data_baru` bertipe JSONB, serta tidak memakai `ip_address` untuk scope saat ini. Migrasi dan kontrak service audit yang ada dipertahankan.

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

## Catatan PM untuk PIC (4 November 2026)

Standar seluruh anggota: **Laravel 12, PHP 8.4.x minimal 8.4.1, Node.js 22.x, PostgreSQL 16+**. Gunakan `composer install` dan `npm ci`; jangan mengubah lockfile atau dependensi untuk mengatasi beda versi lokal. Detail, alasan, dan status penerapan ada pada [keputusan PM bersama](00-keputusan-pm.md).

**Noval + Rafsan**: KE-6 menyediakan konfigurasi, migrasi kelompok_alternatif dan kuota efektif, serta kontrak baca; KE-12 memakai kontrak itu untuk validasi pengajuan. Usulan profesional disetujui minimal satu, bukan wajib keduanya. Master wajib individual/kelompok/opsional tidak boleh ambigu. Backend dan halaman konfigurasi harus siap pada PR yang sama. Jangan mengubah domain Profil/Lamaran tanpa kesepakatan PIC. Penambahan seeder ke DatabaseSeeder ditangani PM setelah siap.

Uji KE-6: kombinasi wajib individual dengan kelompok harus ditolak; perubahan yang membuat jalur tanpa persyaratan aktif ditolak; master terpakai tidak boleh dihapus fisik; seeder ulang tidak menimpa konfigurasi Admin; kuota efektif diuji di batas 00.00 WIB. Uji pengajuan kelompok alternatif berada pada KE-12 bersama Rafsan, bukan menambah endpoint pengajuan ke KE-6.

Keputusan di atas menambah klarifikasi terhadap proposal, bukan klaim implementasi/tes telah selesai. Laporan SQLite dari PIC tidak menggantikan bukti PostgreSQL. Nomor tiket teknis session belum tersedia; jangan mengarang KE.

## Kontrak Integrasi Modul 2

Lihat [spesifikasi integrasi teknis](00-integrasi.md): matriks PBI, data bersama K01-K08, interface aktual, dan daftar kontrak usulan untuk review PIC. Bagian ketergantungan dan catatan PM pada modul ini tetap berlaku.

| Peran | Kontrak konkret | PIC pasangan |
|---|---|---|
| Menyediakan | K01/K02: konfigurasi, master, keputusan verifikasi | Rafsan, Dimas, Dawai, Satriya, Galih |
| Memakai | K02: pengalaman Profil; K06 audit; data agregat untuk analitik | Rafsan, semua pemilik domain |
| Uji bersama | Dokumen alternatif, konfigurasi H+1, seeder idempoten | Rafsan, Dimas |

Status dan signature mengikuti dokumen induk; hubungan di tabel bukan bukti persetujuan atau tes bersama.
