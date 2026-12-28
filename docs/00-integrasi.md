# Kontrak Integrasi Teknis JobMate

Draf review PIC, 4 November 2026. Acuan awal: Proposal V01; acuan terkini: Proposal V02, docs/00-keputusan-pm.md, migrasi dan service pada develop serta perubahan dokumentasi lokal. Bukan persetujuan PIC atau bukti integrasi selesai. Status **aktual** berarti ditemukan di kode, bukan sudah diuji bersama; **usulan** memerlukan review penyedia/pemakai. Tidak menambah PBI di luar pemetaan resmi.

Pembaruan terbatas 11 Desember 2026: fakta dan tiket Modul 2 diselaraskan dengan implementasi serta dokumentasi saat ini. Status modul lain tetap mengikuti snapshot sebelumnya dan belum divalidasi ulang.

Pembaruan 27 Desember 2026: diagram, peta PBI, dan status K01, K04, serta K07 dicocokkan dengan kode pada `develop`. "Aktual" tetap berarti ada di kode, bukan persetujuan PIC.

## 1. Peta Seluruh PBI

| PBI | Jira | PIC | Sprint | Ketergantungan / hasil lintas modul |
|---|---|---|---|---|
| PBI-M1-01 | KE-10 | M. Rafsanzani | 1 | Profil/tingkat untuk verifikasi, kuota, profil publik; rating dari M6 |
| PBI-M1-02 | KE-13 | M. Rafsanzani | 1 | Profil/tingkat untuk verifikasi, kuota, profil publik; rating dari M6 |
| PBI-M1-03 | KE-14 | M. Rafsanzani | 2 | Profil/tingkat untuk verifikasi, kuota, profil publik; rating dari M6 |
| PBI-M2-01 | KE-12 | M. Rafsanzani | 1 | Master dan konfigurasi bagi seluruh modul; verifikasi untuk M4 |
| PBI-M2-02 | KE-15 | Noval Ariadi | 1 | Master dan konfigurasi bagi seluruh modul; verifikasi untuk M4 |
| PBI-M2-03 | KE-6 | Noval Ariadi | 1 | Master dan konfigurasi bagi seluruh modul; verifikasi untuk M4 |
| PBI-M2-04 | KE-25 | Noval Ariadi | 2 | Master dan konfigurasi bagi seluruh modul; verifikasi untuk M4 |
| PBI-M2-05 | KE-29 | Noval Ariadi | 2 | Master skill dan CV privat untuk profil Freelancer; data skill dipakai pencarian talenta M3 |
| PBI-M3-01 | KE-8 | Ardhyarino Dawai Farabi | 1 | Master kategori dari M2; lowongan untuk M4; proyek membatasi penghapusan |
| PBI-M3-03 | KE-17 | Ardhyarino Dawai Farabi | 1 | Master kategori dari M2; lowongan untuk M4; proyek membatasi penghapusan |
| PBI-M3-02 | KE-16 | Ardhyarino Dawai Farabi | 2 | Master kategori dari M2; lowongan untuk M4; proyek membatasi penghapusan |
| PBI-M3-04 | KE-30 | Ardhyarino Dawai Farabi | 2 | Skill dari M2; profil dan rating dari M1/M6; tautan undangan ke M4 |
| PBI-M4-01 | KE-7 | Dimas Chairul Anam | 1 | Profil/verifikasi/kuota dari M1/M2; lowongan M3; konfirmasi memanggil M5/M6 |
| PBI-M4-03 | KE-18 | Dimas Chairul Anam | 1 | Profil/verifikasi/kuota dari M1/M2; lowongan M3; konfirmasi memanggil M5/M6 |
| PBI-M4-02 | KE-31 | Dimas Chairul Anam | 2 | Lowongan dan talenta dari M3; terima undangan mengarah ke formulir lamaran M4-01 |
| PBI-M4-04 | KE-19 | Dimas Chairul Anam | 2 | Profil/verifikasi/kuota dari M1/M2; lowongan M3; konfirmasi memanggil M5/M6 |
| PBI-M5-01 | KE-11 | Galih Hirpana | 1 | Proyek dari M4; pendanaan M6; penyelesaian memanggil pelepasan M6 |
| PBI-M5-03 | KE-21 | Galih Hirpana | 1 | Proyek dari M4; pendanaan M6; penyelesaian memanggil pelepasan M6 |
| PBI-M5-02 | KE-20 | Galih Hirpana | 2 | Proyek dari M4; pendanaan M6; penyelesaian memanggil pelepasan M6 |
| PBI-M5-04 | KE-32 | Galih Hirpana | Perluasan | Usulan Freelancer yang disetujui Klien membentuk milestone M5-01 |
| PBI-M5-05 | Belum terdaftar | Galih Hirpana | Perluasan | Penerimaan bukti menjadi syarat konfirmasi selesai M5-02 |
| PBI-M6-01 | KE-9 | I Gede Satriya Pradnya Wiguna | 1 | Proyek M5; konfigurasi M2; dashboard/profil M1; kendala oleh Satriya |
| PBI-M6-02 | KE-22 | I Gede Satriya Pradnya Wiguna | 1 | Proyek M5; konfigurasi M2; dashboard/profil M1; kendala oleh Satriya |
| PBI-M6-03 | KE-23 | I Gede Satriya Pradnya Wiguna | 1 | Proyek M5; konfigurasi M2; dashboard/profil M1; kendala oleh Satriya |
| PBI-M6-04 | KE-27 | I Gede Satriya Pradnya Wiguna | 2 | Proyek M5; konfigurasi M2; dashboard/profil M1; kendala oleh Satriya |
| PBI-M6-05 | KE-28 | I Gede Satriya Pradnya Wiguna | 2 | Proyek M5; konfigurasi M2; dashboard/profil M1; kendala oleh Satriya |

Baris M3-04, M4-02, M5-04, dan M5-05 ditambahkan pada 27 Desember 2026 berdasarkan kode. PIC masing-masing tetap perlu meninjaunya.

Autentikasi/dashboard milik Rafsan adalah fondasi, bukan PBI. Dependensi penggunaan tidak selalu menghambat pengembangan: ulasan dapat diuji dengan fixture proyek Selesai yang valid.

```mermaid
flowchart LR
 M2[M2 Konfigurasi, verifikasi, dan skill] -->|tingkat dan status verifikasi| M1[M1 Profil]
 M2 -->|kategori dan skill| M3[M3 Lowongan dan talenta]
 M2 -->|kuota dan batas konfirmasi| M4[M4 Lamaran dan undangan]
 M2 -->|biaya layanan dan batas setor| M6[M6 Tagihan, dompet, dan kendala]
 M1 -->|durasi pengalaman| M2
 M1 -->|profil talenta| M3
 M1 -->|profil pelamar| M4
 M3 -->|lowongan dan pemicu undangan| M4
 M4 -->|proyek baru| M5[M5 Proyek dan workspace]
 M4 -->|tagihan baru| M6
 M6 -->|setoran mengaktifkan, keputusan kendala menghentikan| M5
 M5 -->|konfirmasi selesai melepas dana| M6
 M6 -->|rata-rata rating| M1
```

Panah menunjukkan pemakaian kontrak saat aplikasi berjalan; bukan urutan migrasi atau kewajiban menunggu seluruh modul selesai.

## 2. Data Bersama dan Pemilik

| Kontrak | Data dan ketentuan | Penyedia / pemakai | Status |
|---|---|---|---|
| K01 Konfigurasi | tingkat_pengalaman: id, rentang_bulan_min/max, kuota_lamaran_harian; `kuota_berikutnya` dan `berlaku_mulai` nullable untuk perubahan efektif H+1 WIB. Pengaturan lain di pengaturan_sistem, bukan memindah kuota. | Noval / semua PIC; accessor Profil Rafsan, pemakai Dimas | Migrasi dan pembaca kuota efektif tersedia; Modul 4 memakai pembaca yang sama untuk ringkasan dan pengiriman lamaran |
| K02 Verifikasi | jenis_dokumen: jalur, wajib boolean, aktif boolean, kelompok_alternatif nullable. Akademik dan profesional masing-masing minimal satu kelompok awal; lihat keputusan PM. freelancer_profiles.status_verifikasi dan kolom fisik tingkat_id dipakai M4; tingkat_pengalaman_id hanya accessor baca kompatibilitas. | Noval + Rafsan / Dimas | Field kelompok dan validasi dokumen alternatif sudah ada di M2; kesesuaian nilai status dengan M4 tetap memerlukan uji integrasi PIC |
| K03 Lowongan | lowongan.id bigint; klien_profile_id FK; kategori_id FK; mode Freelance/Karier; status draf/aktif/ditutup/dibatalkan; deleted_at nullable. lamaran.lowongan_id FK restrict. | Dawai / Dimas | Tabel dan FK tersedia |
| K04 Proyek | proyek.lamaran_id bigint unik, nullable, FK ke lamaran.id dengan `ON DELETE RESTRICT`. Target akhir tetap NOT NULL. klien_profile_id/freelancer_profile_id adalah ID profil, bukan users.id. harga_disepakati NUMERIC(15,2). | Galih / Dimas + Satriya | `ProyekService::bentukDariLamaran()` aktual; FK tahap pertama tidak menebak relasi proyek lama |
| K05 Diskusi | diskusi_proyek.pesan text; proyek_id FK, user_id FK users.id restrict, FK komposit `(proyek_id, parent_id)` ke `(proyek_id, id)` pada tabel yang sama. Pesan utama memiliki `parent_id = NULL`; penghapusan fisik induk tetap cascade. Isi pesan soft-deleted tidak boleh masuk payload. | Galih / workspace dan tinjauan kendala | Migrasi menolak balasan lintas proyek atau induk yang hilang tanpa mengubah data |
| K06 Audit | log_aktivitas: user_id nullable FK, aksi, entitas_tipe, entitas_id, data_lama/data_baru JSONB nullable, timestamps. Tanpa ip_address. | Shared / seluruh PIC | Aktual |
| K07 Keuangan | invoice/dompet/mutasi_dompet mengikuti kamus data M6; semua nominal NUMERIC(15,2). | Satriya / Galih + Dimas + Rafsan | Provider M6 tersedia; adapter M4 menerbitkan tagihan dalam transaksi konfirmasi Freelance |

Migrasi lama tidak ditulis ulang. FK tahap pertama menolak referensi yatim dengan diagnosis, mempertahankan `NULL` dan indeks unik yang sudah ada, serta menolak penghapusan lamaran yang masih dirujuk agar jejak transaksi tetap utuh. `NOT NULL` wajib lewat perubahan terpisah setelah Galih dan Dimas menyelesaikan data lama, seeder, dan fixture tanpa menghapus atau menebak pasangan. Review Dimas dan Satriya diperlukan sebelum penerapan lintas modul.

## 3. Interface Aktual dan Target Integrasi

Namespace aktual:
- App\Modules\Proyek\Services\ProyekService
- App\Modules\Lamaran\Services\LamaranService
- App\Modules\Ulasan\Services\UlasanService
- App\Modules\Shared\Services\LogAktivitasService (wrapper AuditLogService)

| ID | Interface | Hasil / kegagalan dan pemakaian |
|---|---|---|
| K04 | bentukDariLamaran(int $lamaranId, int $klienProfileId, int $freelancerProfileId, string $hargaDisepakati): Proyek | Aktual; dipanggil konfirmasi Freelance M4 untuk membuat proyek Menunggu Pendanaan. ID lamaran harus valid. |
| K04 | aktifkan(Proyek): Proyek; batalkan(Proyek, string $alasan): Proyek; hentikan(Proyek): Proyek | Aktual; Menunggu Pendanaan -> Berjalan/Dibatalkan; Berjalan -> Dihentikan. Transisi tidak valid menghasilkan ValidationException. Dipanggil service escrow/kendala, bukan ubah status langsung. |
| K04/K07 | PenyelesaianProyekService::konfirmasiSelesai(User $klien, Proyek $proyek): Proyek | Aktual; Berjalan -> Selesai dan pelepasan dana dalam satu transaksi. Ditolak bila ada kendala aktif, milestone belum Done, atau bukti terbaru belum diterima Klien. |
| K07 | TagihanEscrowService: terbitkanUntukProyek(), setor(), batalkanOlehKlien(), lepasDana(), kembalikanDana(), bagiDana() | Aktual; nominal dihitung server memakai snapshot persentase pada invoice. |
| K03 | kirim(?FreelancerProfile $profile, int $userId, array $data): Lamaran; tarik(Lamaran, int $userId): Lamaran | Aktual LamaranService; data kirim mengikuti Form Request aktual. Validasi akses tetap pada Policy/middleware; jangan menganggap service menerima setiap ID yang dikirim browser. |
| K01 | ringkasanKuota(?FreelancerProfile $profile): array | Aktual LamaranService; hasil UI tetap `{terpakai:int,batas:?int,tersisa:?int,tingkat:?string}`. Batas dibaca lewat `ConfigurationService::kuotaLamaranHarianEfektif()`, termasuk perubahan H+1. Jangan mengganti payload UI tanpa review Dimas. |
| K06 | catat(?int $userId, string $aksi, Model $entitas, ?array $dataLama = null, ?array $dataBaru = null): void | Aktual; tipe dan ID entitas berasal Model. Jangan menulis format audit berbeda di modul lain. |
| K08 | rataRata(int $userId): array | Aktual UlasanService; hasil rata_rata nullable dan jumlah. Dipakai profil; tidak membuat algoritma rata-rata kedua di M1. |

### Kontrak yang harus disepakati sebelum implementasi pemakai

`App\Modules\Konfigurasi\Services\ConfigurationService` menyediakan `baca()`/`bacaBanyak()`, `daftarTingkat()`, `validasiTingkat()`, dan pembacaan master dokumen serta keahlian. Keluaran biaya tetap desimal string; daftar dokumen membawa id, jalur, wajib, kelompok_alternatif, dan status aktif.

Escrow: interface penerbitan, setoran, pelepasan, pengembalian, dan pembagian dana sudah tersedia di `TagihanEscrowService` (lihat K07 di atas), sedangkan saldo ditangani `DompetService`. Nilai dari browser bukan otoritas nominal.

### Usulan signature konsumen Modul 4 (11 Desember 2026; belum disetujui penyedia)

Tujuan usulan ini adalah memberi PIC lain kontrak konkret agar pekerjaan provider dapat berjalan paralel. Ini bukan interface yang sudah tersedia, persetujuan PM/PIC, atau izin bagi Dimas mengubah modul milik penyedia.

- **K01 kuota efektif (implementasi aktual)** — `LamaranService` memakai `ConfigurationService::kuotaLamaranHarianEfektif(TingkatPengalaman $tingkat): int` untuk ringkasan dan validasi pengiriman. Provider membaca waktu aplikasi saat ini dan memilih `kuota_lamaran_harian` sebelum `berlaku_mulai`, lalu `kuota_berikutnya` pada/sesudahnya. Perubahan berlaku pada 00.00 WIB hari berikutnya tanpa scheduler. M4 tetap menolak pengiriman tanpa tingkat yang ditetapkan. Signature usulan dengan parameter waktu eksplisit bukan API yang dipakai.
- **K03 entry point undangan** — route M4 yang tersedia adalah `route('lamaran.undangan.buat', ['freelancer' => $userId])`; parameter `{freelancer}` di-bind sebagai `App\Models\User`, bukan ID profil. Props profil publik M4 saat ini memakai `freelancer.id = users.id`. Form M4 kemudian mengirim `freelancer_profile_id` (ID `freelancer_profiles`) bersama `lowongan_id` dan `pesan`. M3 dapat menautkan hasil shortlist ke route tersebut tanpa membuat ulang route; Dawai perlu memastikan payload shortlist menyediakan `user_id` atau ID user yang sama.
- **K04/K07 konfirmasi Freelance** — `ProyekService::bentukDariLamaran()` memakai `lamaran.penawaran_harga` yang dipilih Accepted. Adapter M4 meneruskan ke provider M6 `TagihanEscrowService::terbitkanUntukProyek(int $proyekId, int $aktorUserId): int`. Provider mengembalikan ID invoice, membaca fee dari `ConfigurationService`, dan menghitung total dari harga proyek di server. Konfirmasi, pembentukan proyek, dan penerbitan invoice tetap satu transaksi; Karier tidak melewati provider.
- **Batas transaksi dan data lama** — M4 mengunci lamaran lalu menjalankan pembentukan proyek dan penerbitan invoice pada transaksi DB yang sama; error provider harus membatalkan keduanya, request kedua tidak boleh menggandakan record, dan service lintas modul tidak boleh melakukan commit pada koneksi terpisah. Pemanggil M4 tetap mengirim lamaran valid. FK tahap pertama membolehkan `NULL` untuk data lama; `NOT NULL` menunggu penyelesaian data bersama PIC. Jangan mengubah migration historis.

## 4. Transaksi dan Payload

- Konfirmasi Freelance (Dimas) mengendalikan satu transaksi pembentukan proyek + penerbitan tagihan. Kegagalan salah satu harus membatalkan semuanya. Konfirmasi Karier tidak membuat keduanya.
- Setoran/pembatalan (Satriya) mengendalikan perubahan invoice + transisi proyek. Konfirmasi selesai (Galih) mengendalikan validasi semua task Done + status Selesai + pelepasan dana. Kendala (Satriya) mengendalikan keputusan + penghentian + refund melalui service keuangan Satriya.
- Usulan urutan lock bersama: proyek -> invoice -> dompet -> baris anak yang diperlukan, urut ID bila lebih dari satu. Provider tidak mengambil lock dalam urutan terbalik; finalisasi melalui review Galih/Satriya/Dimas. Nested DB::transaction memakai koneksi yang sama; transaksi luar menentukan commit keseluruhan.
- Uji persaingan selesai/refund, setoran/pembatalan, serta pengulangan request. Satu tagihan tidak boleh dilepas/refund dua kali. Tidak menambah tabel idempotensi tanpa keputusan kebutuhan implementasi.
- Nominal dihitung desimal; kuota memakai hari kalender WIB dan waktu efektif, batas setoran/konfirmasi 48 jam. Tidak memakai float atau hari kerja.
- Form Request menentukan field input aktual; Policy memeriksa pemilik. Jangan mengirim model mentah sebagai payload lintas UI: gunakan allowlist field yang diperlukan. Catatan seleksi hanya untuk Klien pemilik; dokumen privat melalui controller; pesan terhapus hanya placeholder.
- Kontrak payload final yang belum tersedia harus dilengkapi dari controller/TypeScript pada PR penyedia. Jangan mengarang nama route atau DTO seolah sudah ada.

## 5. Urutan Kerja, Review, dan Bukti

Item berikut dapat dikerjakan paralel oleh PIC masing-masing; daftar ini bukan syarat agar satu modul menunggu seluruh modul lain selesai. Integrasi konsumen menunggu hanya kontrak/provider yang dipakai oleh alur tersebut. Pertimbangan: jika semua PIC menahan pekerjaan sampai modul dependensi selesai sepenuhnya, terbentuk antrean/deadlock koordinasi dan tidak ada pihak yang dapat memberi bukti interface untuk dipakai bersama.

1. Noval/Rafsan/Dimas mengunci K01/K02: konfigurasi -> accessor -> validator/kuota; lakukan tes WIB, dokumen alternatif dan master nonaktif.
2. Galih/Dimas menyelesaikan K04 data/FK/fixture; Satriya menyiapkan provider tagihan/dompet agar konfirmasi bisa diintegrasikan.
3. Galih/Satriya menyepakati K07 dan transaksi selesai/refund; implementasi konsumen setelah kontrak penyedia siap. Workspace, diskusi dan ulasan tetap bisa dikembangkan dengan fixture valid tanpa mengklaim alur penuh selesai.
4. Rafsan/Satriya menguji registrasi-dompet dan rating-profil; Rafsan/Satriya menguji pengumuman-dashboard; Noval menguji analitik hanya membaca data domain lain.

Setiap kontrak harus memiliki bukti commit/PR penyedia dan pemakai, skenario normal, validasi gagal, akses salah/403 yang relevan, payload privat, N+1 pada daftar, serta rollback/proses ganda. Migrasi dan konkurensi memakai PostgreSQL pengujian yang boleh dihapus; hasil SQLite tidak menggantikannya. Uji aplikasi yang belum dijalankan tidak diberi status lulus.

Dua PIC menyepakati teknis; jika PIC sama, libatkan reviewer lain. PM memutuskan bisnis/scope/hotspot/perubahan kontrak yang sudah dipakai. API provider M2 tersedia, sedangkan adapter konsumen dan keputusan lock/FK di atas tetap memerlukan review. Daftar ini bukan persetujuan tim. Tidak menambah tiket, mengirim pesan eksternal, atau mengubah implementasi melalui dokumen ini.

## 6. Detail Aktual yang Wajib Dipertahankan

### Profil dan kuota (K01/K02)

Keputusan PM pada kelanjutan review: gunakan kolom fisik `freelancer_profiles.tingkat_id`, nullable FK ke `tingkat_pengalaman.id`, dengan ON DELETE SET NULL sesuai migrasi aktual. Model Profil menyediakan accessor baca `tingkat_pengalaman_id`; accessor bukan kolom SQL. Query, join, validasi exists dan penulisan menggunakan tingkat_id. Tidak membuat dua kolom tingkat atau mengganti nama database demi penyamaan istilah. Perubahan kontrak berikutnya memerlukan review Rafsan/Noval/Dimas.

Kolom aktual tingkat_pengalaman: id bigint PK; nama varchar(50) NOT NULL; rentang_bulan_min integer NOT NULL default 0; rentang_bulan_max integer nullable (NULL berarti batas atas terbuka); kuota_lamaran_harian integer NOT NULL default 10; kuota_berikutnya integer nullable; berlaku_mulai timestamp dengan zona waktu nullable; timestamps. Migrasi mendeklarasikan unsignedInteger; jangan menganggap PostgreSQL otomatis menegakkan nonnegatif tanpa CHECK/validasi.

`LamaranService::ringkasanKuota()` menghasilkan `array{terpakai:int,batas:?int,tersisa:?int,tingkat:?string}`. Profil tidak tersedia menghasilkan 0/null/null/null. Adapter konfigurasi harus mempertahankan bentuk hasil ini, termasuk nilai null; jangan menggantinya dengan nol yang berarti kuota habis.

Kode LamaranService saat diperiksa menerima status verifikasi Approved, Verified, atau Terverifikasi. Ini toleransi implementasi aktual, bukan tiga status bisnis baru. Penyatuan nilai penyimpanan menunggu kontrak Noval/Rafsan dan audit data; jangan menghapus toleransi sebelum data serta pemakai dimigrasikan.

### Rating dan proyek (K08/K04)

`ulasan`: id bigint PK; proyek_id FK proyek.id CASCADE; pemberi_id dan penerima_id FK users.id CASCADE; rating integer (CHECK 1-5 pada PostgreSQL); komentar text; timestamps; deleted_at nullable. UNIQUE(proyek_id,pemberi_id) tetap berlaku pada ulasan yang dimoderasi. ID rating memakai users.id, bukan profile.id. Jangan mengganti kebijakan FK aktual melalui kontrak usulan.

Nilai enum StatusProyek aktual persis: Menunggu Pendanaan, Berjalan, Selesai, Dibatalkan, Dihentikan. Jangan memakai status mockup Dalam Proses. Konfirmasi selesai berada di PenyelesaianProyekService, bukan ProyekService.

### Daftar keputusan yang masih membutuhkan review PIC

| Pokok | PIC | Bukti yang diperlukan sebelum disebut disepakati |
|---|---|---|
| Adapter K01/K02 ke konsumen dan kuota efektif H+1 (sudah ada di kode) | Noval, Rafsan, Dimas | Uji adapter, validasi dokumen dan WIB; migrasi serta uji efektif H+1 |
| Interface invoice/dompet serta snapshot biaya (sudah ada di kode) | Satriya, Galih, Dimas | Signature provider, migration, uji rollback dan request ganda |
| FK proyek-lamaran dan penanganan proyek lama | Galih, Dimas | Pemetaan data valid, persetujuan penanganan data, migrasi PostgreSQL |
| Urutan lock penyelesaian/refund | Galih, Satriya | Review transaksi dan tes konkurensi PostgreSQL |
| Penyatuan nilai verifikasi | Noval, Rafsan, Dimas | Daftar data aktual, enum target, strategi kompatibilitas |
