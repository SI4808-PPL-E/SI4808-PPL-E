# Draf Usulan Scope dan Kontrak Integrasi Modul 2 (KE-6 / KE-15)

- **Status**: DRAF - belum disetujui PM dan PIC pemakai
- **Tanggal**: 2026-11-20
- **PIC penyusun**: Noval Ariadi
- **Referensi PBI**: KE-6 / PBI-M2-03 dan KE-15 / PBI-M2-02

Dokumen ini mencatat usulan untuk review, bukan keputusan tim atau kontrak final.
Implementasi lintas modul dan perubahan scope yang memerlukan keputusan PM tidak
boleh dianggap disetujui hanya karena tercantum di sini.

## 1. Keputusan dan Ketergantungan yang Perlu Dikunci

Permintaan kerja saat ini adalah menyelesaikan seluruh PBI-M2-03 di Sprint 1,
termasuk UI, master data, kuota/rentang pengalaman, dan efektivitas H+1. Referensi
persetujuan PM untuk perluasan tersebut belum tercatat.

Catatan yang perlu diselaraskan:

- [Log KE-6](../log/2026-11-04-pbi-m2-03-konfigurasi.md) menyebut kontrak kuota
  efektif H+1 WIB belum disepakati dan S2/S3 belum disetujui.
- [Keputusan PM](./00-keputusan-pm.md) menetapkan Noval menyediakan migrasi
  `kelompok_alternatif`, master, seeder, dan kontrak baca `ConfigurationService`.
- [Dokumen integrasi](./00-integrasi.md) mensyaratkan kontrak bertipe disepakati
  sebelum dipakai modul konsumen; bentuk metode final sebelumnya belum tersedia.

### Persetujuan yang diminta

| Pemilik keputusan | Hal yang perlu dikonfirmasi | Status |
|---|---|---|
| Galih / PM | Apakah seluruh scope PBI-M2-03 di atas masuk Sprint 1, termasuk perilaku kuota H+1? | Menunggu referensi tertulis |
| Rafsan / KE-12 | Skema, namespace model, pemilik tulis pengajuan/dokumen, dan alur berkas privat | Menunggu persetujuan PIC |
| Dimas / KE-7 | Kontrak kuota efektif dan bentuk ringkasan yang dipakai Modul 4 | Menunggu persetujuan PIC |
| Dawai / Modul 3 | Penggunaan bersama `kategori_keahlian` yang model/tabelnya sudah dimiliki Modul Lowongan | Perlu konfirmasi pemilik data |

## 2. Kondisi Kode yang Ditemukan

Status di bawah adalah kondisi working tree pada 2026-11-20, bukan bukti commit
atau merge ke `develop`.

- `ConfigurationService` tersedia di perubahan lokal KE-6 untuk membaca dan
  memperbarui lima parameter non-tingkat. Metode yang ada meliputi `daftar`,
  `baca`, `bacaBanyak`, `validasiNilai`, dan `perbarui`.
- Belum ada metode `ConfigurationService` untuk kuota tingkat yang efektif,
  persyaratan dokumen, atau daftar master aktif.
- Tabel/model `kategori_keahlian` sudah ada di Modul Lowongan dengan kolom
  `nama` dan `aktif`; jangan membuat tabel kategori duplikat.
- Tabel `tingkat_pengalaman` saat ini memiliki `rentang_bulan_min`,
  `rentang_bulan_max`, dan `kuota_lamaran_harian`. Kolom
  `kuota_berikutnya`/`berlaku_mulai` belum ada.
- Kode/migrasi `JenisDokumen`, `PengajuanVerifikasi`, dan `DokumenVerifikasi`
  belum ditemukan pada working tree; skemanya baru tertulis di
  [spesifikasi Modul 2](./modul-2.md).
- `FreelancerProfile` memakai kolom fisik `tingkat_id`; `tingkat_pengalaman_id`
  hanya accessor. `total_bulan_pengalaman` tersedia pada profil.
- `LamaranService::ringkasanKuota()` sudah memiliki bentuk keluaran
  `terpakai`, `batas`, `tersisa`, dan `tingkat`. Perubahan adapter tidak boleh
  mengganti bentuk ini tanpa review Dimas.

## 3. Usulan Kontrak `ConfigurationService` (Belum Disetujui)

API key-value yang sudah ada tetap menjadi pintu baca parameter non-tingkat.
Usulan perluasan berikut menjaga tipe hasil agar konsumen tidak mengulang query
atau menyimpan aturan bisnis sendiri.

| Operasi usulan | Bentuk hasil | Semantik |
|---|---|---|
| `kuotaLamaranEfektif(int $tingkatId, DateTimeInterface $pada): int` | Integer kuota | Mengembalikan kuota yang berlaku pada waktu baca. Konfigurasi wajib yang hilang harus gagal secara eksplisit, bukan memakai default tersembunyi. |
| `persyaratanDokumenAktif(string $jalur): list<array{id:int,nama:string,jalur:string,wajib:bool,kelompok_alternatif:?string,aktif:bool}>` | Daftar dokumen aktif | Memenuhi aturan alternatif dalam keputusan PM; tidak mengirim `file_path` kepada konsumen. |
| `kategoriKeahlianAktif(): list<array{id:int,nama:string,aktif:bool}>` | Daftar kategori aktif | Membaca tabel/model kategori yang sudah ada; tidak membuat salinan tabel di Modul Konfigurasi. |
| `baca(string $kunci)` / `bacaBanyak(list<string> $kunci)` | Persentase berupa string desimal; hari/kuota berupa integer | Tetap menjadi API untuk parameter key-value. |

`LamaranService::ringkasanKuota()` tetap menjadi kontrak yang dipakai UI Modul 4.
Implementasi Modul 4 dapat meminta kuota efektif dari `ConfigurationService`,
tetapi struktur ringkasan yang ada dipertahankan. Nama metode, tipe waktu, dan
exception final perlu review Noval/Dimas sebelum implementasi konsumen.

### Usulan perilaku kuota H+1

Usulan teknis untuk dibahas, bukan keputusan final:

1. Tambahkan kolom nullable `kuota_berikutnya` dan `berlaku_mulai` melalui
   migrasi baru; jangan mengubah migrasi lama.
2. `berlaku_mulai` merepresentasikan awal hari berikutnya pukul 00:00
   `Asia/Jakarta`. Usulan tipe penyimpanan adalah timestamp with time zone.
3. Sebelum waktu efektif, pembaca mendapatkan `kuota_lamaran_harian` lama;
   mulai waktu efektif, pembaca mendapatkan kuota baru.
4. PM/PIC perlu menentukan apakah perubahan kuota berikutnya menggantikan
   perubahan pending sebelumnya, dan apakah perubahan rentang bulan berlaku
   langsung atau mengikuti jadwal H+1.

## 4. Usulan Kontrak Data KE-12 ke KE-15

Skema berikut mengikuti dokumen Modul 2. KE-12 (Rafsan) menjadi pemilik alur
pengajuan, pembatalan, pengiriman ulang, dan unggah dokumen. KE-15 (Noval)
mengonsumsi pengajuan untuk antrean/detail Admin dan memiliki keputusan tinjau,
pengelolaan akun, serta penghapusan dokumen dalam scope PBI-M2-02. Kedua PBI
menggunakan entitas yang sama; jangan membuat tabel pengajuan atau dokumen kedua.

| Entitas | Field kontrak | Pemakaian |
|---|---|---|
| `pengajuan_verifikasi` | `id`, `freelancer_profile_id`, `jalur`, `status`, `alasan_penolakan`, `reviewed_by`, `waktu_tinjau`, timestamps | KE-12 membuat/membatalkan; KE-15 membaca dan menyimpan keputusan. |
| `dokumen_verifikasi` | `id`, `pengajuan_verifikasi_id`, `jenis_dokumen_id`, `file_path`, `kedaluwarsa`, timestamps | KE-12 menyimpan file privat; KE-15 meninjau dan menghapus dokumen invalid/kedaluwarsa. |
| `jenis_dokumen` | `id`, `nama`, `jalur`, `wajib`, `kelompok_alternatif` nullable, `aktif` | KE-6 mengelola master; KE-12 memvalidasi berkas berdasar konfigurasi. |

### Operasi dan aturan yang diusulkan

- Antrean KE-15 hanya memuat pengajuan berstatus `Pending`; detail menyertakan
  total bulan pengalaman dari Modul Profil dan metadata dokumen yang diperlukan.
- Payload browser tidak memuat `file_path`. Akses/unduh dokumen dilakukan lewat
  controller privat yang memeriksa hak Admin.
- Keputusan hanya dapat dilakukan pada pengajuan `Pending`. Penolakan wajib
  menyimpan alasan; persetujuan wajib menyertakan tingkat yang valid terhadap
  rentang bulan dari `ConfigurationService`.
- `reviewed_by` berasal dari pengguna terautentikasi, bukan input browser.
  `waktu_tinjau` ditetapkan server.
- Saat disetujui, gunakan kolom `freelancer_profiles.tingkat_id` dan status
  profil kanonis yang disepakati Modul 2/4. `LamaranService` saat ini menerima
  beberapa variasi status verifikasi sementara; Dimas perlu menyetujui satu
  status kanonis sebelum fallback tersebut dihapus.
- Perubahan penting memakai `LogAktivitasService::catat(...)` dengan data lama
  dan baru. Jangan menambah tabel riwayat/format audit kedua tanpa keputusan PM.
- Penghapusan dokumen harus menghapus record serta berkas fisik pada disk privat.
  Operasi harus memiliki penanganan kegagalan eksplisit dan tes untuk file yang
  hilang/tidak dapat dihapus.
- Penonaktifan akun harus mencatat alasan, menolak penonaktifan diri sendiri
  atau Admin terakhir, dan menghapus sesi database pengguna sesuai PBI.
- Sistem tidak mengirim notifikasi.

Nama class, namespace, route, dan signature service KE-12/KE-15 belum ditetapkan
di sini. Rafsan dan Noval perlu menyetujui batas pemilik operasi sebelum nama
tersebut dipromosikan menjadi kontrak implementasi.

## 5. Kriteria Persetujuan dan Langkah Berikutnya

- [ ] PM menyetujui tertulis scope lengkap KE-6 untuk Sprint 1 dan keputusan H+1.
- [ ] Noval/Dimas menyetujui signature kuota dan mempertahankan bentuk
  `ringkasanKuota()`.
- [ ] Noval/Rafsan menyetujui model, status, kepemilikan operasi, dan akses berkas
  KE-12/KE-15.
- [ ] Noval/Dawai menyepakati penggunaan dan pengelolaan `kategori_keahlian`
  yang sudah ada.
- [ ] Setelah persetujuan, finalisasi kontrak pada `docs/00-integrasi.md`, lalu
  implementasikan migrasi baru, service, UI, dan tes PostgreSQL sesuai scope.

Sampai kotak persetujuan terkait dicentang oleh pemiliknya dan referensinya
dicatat, dokumen ini hanya usulan untuk dibawa ke review; bukan bukti bahwa
PM/PIC telah menyetujui atau bahwa PBI selesai.
