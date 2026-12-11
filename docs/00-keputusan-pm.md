# Keputusan PM dan Standar Bersama JobMate

Keputusan Galih Hirpana (PM) berdasarkan percakapan tanggal 4 November 2026. Dokumen ini mencatat klarifikasi awal terhadap Proposal JobMate V01; acuan terkini adalah Proposal JobMate V02. Dokumen ini bukan klaim bahwa semua perubahan telah diimplementasikan. Pemetaan tiket tetap mengikuti `00-aturan-pengembangan.md`; sumber scope utama tetap proposal.

## 1. Standar Lingkungan Seluruh Anggota

| Komponen | Standar tim |
|---|---|
| Backend | Laravel 12 |
| PHP lokal, pengujian, CI, dan deployment | PHP 8.4.x, minimal 8.4.1; gunakan patch terbaru yang tersedia pada seri 8.4 |
| Frontend | React 19, Inertia.js, TypeScript, Tailwind CSS 4; versi dependensi mengikuti lockfile repo |
| Node.js | 22.x untuk seluruh anggota dan CI |
| Database aplikasi dan bukti migrasi | PostgreSQL 16+ |
| Instalasi PHP | `composer install` dari composer.lock, lalu `composer check-platform-reqs` |
| Instalasi frontend | `npm ci` dari package-lock.json; menjalankan prepare/Husky; periksa hook aktif |

**Bukti repo**: composer.json masih memiliki batas luas `php: ^8.2`, tetapi paket terkunci symfony/clock, css-selector, event-dispatcher, string, translation, dan yaml membutuhkan `>=8.4.1`. Karena itu PHP 8.2/8.3 tidak menjadi lingkungan standar untuk lockfile saat ini. CI tes memilih PHP 8.4 dan Node 22. Pemeriksaan lokal menemukan PHP 8.4.19 memenuhi platform, sedangkan Node lokal v24.14.0 belum sesuai standar Node 22.

Standar ini menggantikan catatan lama PHP 8.2+ / rekomendasi 8.3+. Tidak ada upgrade Laravel. Jangan menjalankan composer update, mengubah lockfile, atau memakai --ignore-platform-reqs untuk mengatasi beda versi PHP. Pengetatan composer.json ke PHP 8.4 dan penyelarasan seluruh workflow dilakukan dalam perubahan lingkungan tersendiri yang dikoordinasikan PM; belum diterapkan oleh perubahan dokumentasi ini. Workflow lint saat diperiksa masih menggunakan npm install dan belum menetapkan Node 22 secara eksplisit.

CI SQLite hijau bukan bukti migrasi, locking, atau transaksi PostgreSQL aman. Jalankan fresh seed hanya pada database pengujian yang boleh dihapus. Jangan menghapus database berisi data pengguna untuk memenuhi checklist. Laporkan output dan keterbatasan setiap pemeriksaan.

## 2. Persyaratan Dokumen Verifikasi (Keputusan PM)

Proposal menyebut jenis dokumen per jalur; aturan alternatif berikut adalah keputusan PM, bukan aturan asli proposal.

| Jalur | Kelompok alternatif | Jenis awal | Syarat |
|---|---|---|---|
| Akademik | akademik_identitas | KTM, SKL, ijazah | Minimal satu; KTM untuk mahasiswa aktif, SKL/ijazah untuk lulusan |
| Profesional mandiri | profesional_bukti | Sertifikat bootcamp, portofolio awal | Minimal satu agar jalur otodidak tetap dapat mengajukan |

Semantik master `jenis_dokumen`:

- `wajib = true`, `kelompok_alternatif = NULL`: wajib individual.
- `wajib = false`, `kelompok_alternatif` terisi: minimal satu jenis aktif dalam kelompok pada jalur yang dipilih harus dipenuhi.
- `wajib = false`, `kelompok_alternatif = NULL`: opsional.
- `wajib = true` dengan kelompok terisi: kombinasi tidak valid, harus ditolak.
- Anggota kelompok awal pada tabel di atas memiliki `wajib = false`.
- Setiap kelompok persyaratan yang dikonfigurasi pada jalur harus dipenuhi; dokumen dari jalur lain tidak menggantikannya.
- Tolak konfigurasi yang membuat jalur tidak memiliki persyaratan dokumen aktif, termasuk perubahan yang menghilangkan seluruh persyaratan wajib/alternatifnya.

**Pembagian pekerjaan**: Noval (M2-03 / KE-6) menyediakan migrasi baru `kelompok_alternatif` nullable, master, seeder, dan kontrak baca ConfigurationService. Rafsan (M2-01 / KE-12) mengimplementasikan validasi pengajuan server berdasarkan konfigurasi tersebut. Opsi kolom kelompok tetap membutuhkan validator pengajuan; jangan hardcode daftar dokumen di Form Request atau service. Kesepakatan kontrak dan uji integrasi dicatat kedua PIC. Admin tetap meninjau kelayakan; memenuhi jumlah dokumen tidak berarti otomatis disetujui.

## 3. Konfigurasi, Kuota, dan Nilai Awal

- `ConfigurationService` adalah satu pintu baca untuk `tingkat_pengalaman`, `pengaturan_sistem`, dan master data. Kuota/rentang bulan tetap pada `tingkat_pengalaman` sesuai ERD; jangan dipindah ke pengaturan_sistem.
- Nilai awal berdasarkan keputusan PM: Pemula 0-12 bulan / 10 lamaran; Menengah 13-24 bulan / 5 lamaran; Lanjutan mulai 25 bulan / 2 lamaran. Perhitungan memakai total bulan penuh. Nilai tetap dapat diubah melalui konfigurasi.
- Kuota berlaku pada kedua mode, hari kalender WIB; lamaran ditarik tetap dihitung. Jangan membuat kuota terpisah per mode tanpa keputusan.
- Perubahan kuota efektif pukul 00.00 WIB hari berikutnya. Disetujui migrasi baru `kuota_berikutnya` dan `berlaku_mulai` pada tingkat_pengalaman. Pembaca harus menghormati waktu efektif walaupun scheduler terlambat. Koordinasikan accessor Profil dengan Rafsan dan pemakaian LamaranService dengan Dimas; uji pergantian hari dan perubahan berulang sebelum efektif.
- Biaya awal Klien 5% dan Freelancer 5% (keputusan PM). Tagihan = nominal proyek + biaya Klien; biaya Freelancer dipotong dari nominal proyek saat pelepasan.
- Retensi awal dokumen 180 hari sejak keputusan verifikasi terakhir pada pengajuan. Menjadi dasar penandaan/tinjauan penghapusan oleh Admin, bukan penghapusan otomatis.
- Batas setoran escrow dan konfirmasi lamaran masing-masing 48 jam (2 hari kalender), sebagai dua parameter terpisah. Hitung sejak penerbitan tagihan atau perubahan status Accepted, bukan hari kerja.
- Master belum pernah dipakai boleh dihapus fisik; yang pernah dipakai hanya dinonaktifkan. Label Soft Delete pada backlog M2-03 tidak mewajibkan kolom deleted_at untuk seluruh master. Audit penghapusan/penonaktifan tetap wajib.
- Backend dan halaman React konfigurasi termasuk satu PR KE-6; jangan gabungkan rute aktif yang merujuk halaman belum tersedia.

## 4. Seeder, Audit, dan Pekerjaan Terpisah

- Seeder M2: TingkatPengalamanSeeder, PengaturanSistemSeeder, JenisDokumenSeeder. KategoriKeahlianSeeder sudah dilaporkan tersedia. Menurut laporan PIC tidak ada dependensi antar-seeder, selain migrasi selesai; kesiapan final tetap diperiksa pada kode.
- Seeder harus idempoten, mengisi nilai awal yang belum ada tanpa menimpa pengaturan Admin. JenisDokumenSeeder menunggu kesiapan pekerjaan S3 menurut laporan Noval; jangan menyatakan sudah selesai tanpa bukti.
- PM mendaftarkan seeder siap pakai di DatabaseSeeder setelah PIC mengirim konfirmasi kesiapan. Jangan mengubah hotspot itu sepihak.
- Skema audit dipertahankan sesuai migrasi/service: id, user_id nullable, aksi, entitas_tipe, entitas_id, data_lama JSONB nullable, data_baru JSONB nullable, timestamps. Service memperoleh tipe dan ID dari Model. Tidak menambah ip_address untuk scope saat ini. Samakan kamus data proposal dan dokumen modul, bukan mengubah skema bersama.
- Session 30 menit tetap kewajiban NFR-03. Pembaruan arahan PM pada 11 Desember 2026, sebagaimana diteruskan PIC, menetapkan koreksi sesi digabung ke pekerjaan Auth/Dashboard wajib milik Rafsan, tanpa membuat atau mengarang nomor KE baru. Catat penggabungan ini pada log perubahan Auth/Dashboard. Pembaruan ini menggantikan arahan 4 November yang menyebut tiket teknis terpisah.
- Recharts dikoordinasikan saat M2-04 / KE-25; perubahan package.json/lockfile memerlukan instruksi PM dan tidak disisipkan ke KE-6.

## 5. Status dan Batas Penerapan

Catatan ini menetapkan kontrak dan standar, bukan laporan implementasi Noval/Rafsan/Dimas. Kolom baru, seeder, session, pengetatan manifest PHP, serta penyelarasan workflow belum dibuktikan tersedia oleh perubahan dokumentasi ini. Dua sprint pengembangan, pembagian 24 PBI, branch tetap, dan aturan commit/PR tetap berlaku. Agen hanya boleh push ke branch tetap anggota dengan izin eksplisit anggota tim.

## Klarifikasi Nama Kolom Profil

Keputusan PM pada review integrasi: tingkat_id adalah kolom fisik FK ke tingkat_pengalaman; tingkat_pengalaman_id hanya accessor baca kompatibilitas. Tidak membuat kolom ganda atau migrasi rename. Query dan penulisan memakai tingkat_id. Lihat kontrak K01/K02 pada [integrasi teknis](00-integrasi.md).
