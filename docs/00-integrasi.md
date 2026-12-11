# Kontrak Integrasi Teknis JobMate

Draf review PIC, 4 November 2026. Acuan awal: Proposal V01; acuan terkini: Proposal V02, docs/00-keputusan-pm.md, migrasi dan service pada develop serta perubahan dokumentasi lokal. Bukan persetujuan PIC atau bukti integrasi selesai. Status **aktual** berarti ditemukan di kode, bukan sudah diuji bersama; **usulan** memerlukan review penyedia/pemakai. Tidak menambah PBI di luar pemetaan resmi.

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
| PBI-M3-01 | KE-8 | Ardhyarino Dawai Farabi | 1 | Master kategori dari M2; lowongan untuk M4; proyek membatasi penghapusan |
| PBI-M3-03 | KE-17 | Ardhyarino Dawai Farabi | 1 | Master kategori dari M2; lowongan untuk M4; proyek membatasi penghapusan |
| PBI-M3-02 | KE-16 | Ardhyarino Dawai Farabi | 2 | Master kategori dari M2; lowongan untuk M4; proyek membatasi penghapusan |
| PBI-M4-01 | KE-7 | Dimas Chairul Anam | 1 | Profil/verifikasi/kuota dari M1/M2; lowongan M3; konfirmasi memanggil M5/M6 |
| PBI-M4-03 | KE-18 | Dimas Chairul Anam | 1 | Profil/verifikasi/kuota dari M1/M2; lowongan M3; konfirmasi memanggil M5/M6 |
| PBI-M4-04 | KE-19 | Dimas Chairul Anam | 2 | Profil/verifikasi/kuota dari M1/M2; lowongan M3; konfirmasi memanggil M5/M6 |
| PBI-M5-01 | KE-11 | Galih Hirpana | 1 | Proyek dari M4; pendanaan M6; penyelesaian memanggil pelepasan M6 |
| PBI-M5-03 | KE-21 | Galih Hirpana | 1 | Proyek dari M4; pendanaan M6; penyelesaian memanggil pelepasan M6 |
| PBI-M5-02 | KE-20 | Galih Hirpana | 2 | Proyek dari M4; pendanaan M6; penyelesaian memanggil pelepasan M6 |
| PBI-M6-01 | KE-9 | I Gede Satriya Pradnya Wiguna | 1 | Proyek M5; konfigurasi M2; dashboard/profil M1; kendala oleh Satriya |
| PBI-M6-02 | KE-22 | I Gede Satriya Pradnya Wiguna | 1 | Proyek M5; konfigurasi M2; dashboard/profil M1; kendala oleh Satriya |
| PBI-M6-03 | KE-23 | I Gede Satriya Pradnya Wiguna | 1 | Proyek M5; konfigurasi M2; dashboard/profil M1; kendala oleh Satriya |
| PBI-M6-04 | KE-27 | I Gede Satriya Pradnya Wiguna | 2 | Proyek M5; konfigurasi M2; dashboard/profil M1; kendala oleh Satriya |
| PBI-M6-05 | KE-28 | I Gede Satriya Pradnya Wiguna | 2 | Proyek M5; konfigurasi M2; dashboard/profil M1; kendala oleh Satriya |

Autentikasi/dashboard milik Rafsan adalah fondasi, bukan PBI. Dependensi penggunaan tidak selalu menghambat pengembangan: ulasan dapat diuji dengan fixture proyek Selesai yang valid.

```mermaid
flowchart LR
 M2[Konfigurasi dan verifikasi] --> M1[Profil dan tingkat]
 M1 --> M4[Lamaran dan konfirmasi]
 M2 --> M4
 M3[Lowongan] --> M4
 M4 --> M5[Proyek dan workspace]
 M4 --> M6[Tagihan dan escrow]
 M6 --> M5
 M5 --> M6
 M6 --> R[Rating dan profil publik]
```

Panah menunjukkan pemakaian kontrak saat aplikasi berjalan; bukan urutan migrasi atau kewajiban menunggu seluruh modul selesai.

## 2. Data Bersama dan Pemilik

| Kontrak | Data dan ketentuan | Penyedia / pemakai | Status |
|---|---|---|---|
| K01 Konfigurasi | tingkat_pengalaman: id, rentang_bulan_min/max, kuota_lamaran_harian; `kuota_berikutnya` dan `berlaku_mulai` nullable dibutuhkan untuk perubahan efektif H+1. Pengaturan lain di pengaturan_sistem, bukan memindah kuota. | Noval / semua PIC; accessor Profil Rafsan, pemakai Dimas | Migration/accessor belum ditemukan; usulan signature konsumen M4 di bawah menunggu review Noval/Rafsan |
| K02 Verifikasi | jenis_dokumen: jalur, wajib boolean, aktif boolean, kelompok_alternatif nullable (baru). Akademik dan profesional masing-masing minimal satu kelompok awal; lihat keputusan PM. freelancer_profiles.status_verifikasi dan kolom fisik tingkat_id dipakai M4; tingkat_pengalaman_id hanya accessor baca kompatibilitas. | Noval + Rafsan / Dimas | Kolom kelompok dan validator perlu implementasi; nilai enum verifikasi harus disepakati sebelum adapter M4 |
| K03 Lowongan | lowongan.id bigint; klien_profile_id FK; kategori_id FK; mode Freelance/Karier; status draf/aktif/ditutup/dibatalkan; deleted_at nullable. lamaran.lowongan_id FK restrict. | Dawai / Dimas | Tabel dan FK tersedia |
| K04 Proyek | proyek.lamaran_id bigint unik; target NOT NULL + FK lamaran.id. Saat ini nullable tanpa FK. klien_profile_id/freelancer_profile_id adalah ID profil, bukan users.id. harga_disepakati NUMERIC(15,2). | Galih / Dimas + Satriya | `ProyekService::bentukDariLamaran()` aktual; migration FK dan penanganan data lama belum selesai |
| K05 Diskusi | diskusi_proyek.pesan text; proyek_id FK, user_id FK users.id restrict, parent_id nullable FK diskusi_proyek; deleted_at nullable. Isi terhapus tidak boleh masuk payload. | Galih / workspace dan tinjauan kendala | Kode tersedia; pengujian bersama perlu bukti |
| K06 Audit | log_aktivitas: user_id nullable FK, aksi, entitas_tipe, entitas_id, data_lama/data_baru JSONB nullable, timestamps. Tanpa ip_address. | Shared / seluruh PIC | Aktual |
| K07 Keuangan | invoice/dompet/mutasi_dompet mengikuti kamus data M6; semua nominal NUMERIC(15,2). Nama tabel/kolom final harus dicocokkan migrasi penyedia sebelum kontrak diaktifkan. | Satriya / Galih + Dimas + Rafsan | Provider belum tersedia; signature konsumen M4 di bawah adalah usulan Dimas, belum disepakati |

Migrasi lama tidak ditulis ulang. Migrasi baru K04 harus memeriksa NULL/referensi yatim dan berhenti dengan diagnosis, bukan menghapus atau menebak pasangan. Dua proyek lokal belum memiliki lamaran; data lama, seeder dan fixture harus dibereskan bersama Galih/Dimas sebelum NOT NULL diterapkan. Aturan hapus FK baru belum disepakati; usulan RESTRICT untuk menjaga jejak transaksi, menunggu review kedua PIC.

## 3. Interface Aktual dan Target Integrasi

Namespace aktual:
- App\Modules\Proyek\Services\ProyekService
- App\Modules\Lamaran\Services\LamaranService
- App\Modules\Ulasan\Services\UlasanService
- App\Modules\Shared\Services\LogAktivitasService (wrapper AuditLogService)

| ID | Interface | Hasil / kegagalan dan pemakaian |
|---|---|---|
| K04 | bentukDariLamaran(int $lamaranId, int $klienProfileId, int $freelancerProfileId, string $hargaDisepakati): Proyek | Aktual; status Menunggu Pendanaan. Pemanggil konfirmasi Dimas belum tersedia. ID lamaran harus valid; belum ada kontrak kegagalan bisnis lamaran pada service ini. |
| K04 | aktifkan(Proyek): Proyek; batalkan(Proyek, string $alasan): Proyek; hentikan(Proyek): Proyek | Aktual; Menunggu Pendanaan -> Berjalan/Dibatalkan; Berjalan -> Dihentikan. Transisi tidak valid menghasilkan ValidationException. Dipanggil service escrow/kendala, bukan ubah status langsung. |
| K03 | kirim(?FreelancerProfile $profile, int $userId, array $data): Lamaran; tarik(Lamaran, int $userId): Lamaran | Aktual LamaranService; data kirim mengikuti Form Request aktual. Validasi akses tetap pada Policy/middleware; jangan menganggap service menerima setiap ID yang dikirim browser. |
| K01 | ringkasanKuota(?FreelancerProfile $profile): array | Aktual LamaranService; hasil UI tetap `{terpakai:int,batas:?int,tersisa:?int,tingkat:?string}`. Saat ini service membaca `tingkat_pengalaman.kuota_lamaran_harian` langsung. ConfigurationService belum menyediakan pembacaan kuota efektif H+1; jangan mengklaim integrasi selesai atau mengganti payload UI tanpa review Dimas. |
| K06 | catat(?int $userId, string $aksi, Model $entitas, ?array $dataLama = null, ?array $dataBaru = null): void | Aktual; tipe dan ID entitas berasal Model. Jangan menulis format audit berbeda di modul lain. |
| K08 | rataRata(int $userId): array | Aktual UlasanService; hasil rata_rata nullable dan jumlah. Dipakai profil; tidak membuat algoritma rata-rata kedua di M1. |

### Kontrak yang harus disepakati sebelum implementasi pemakai

`App\Modules\Konfigurasi\Services\ConfigurationService` tersedia. Kode aktual memiliki `baca()`/`bacaBanyak()` untuk kunci `pengaturan_sistem` yang didukung, `daftarTingkat()` untuk tingkat pengalaman, serta pembacaan master terkait; belum ada accessor kuota efektif H+1. `LamaranService` masih membaca kuota aktif langsung dari relasi tingkat dan migration untuk `kuota_berikutnya`/`berlaku_mulai` belum ditemukan. Noval perlu menyediakan migration dan kontrak typed untuk kuota efektif; Dimas lalu mengintegrasikan pemakainya tanpa mengubah payload UI dan menambahkan tes batas WIB. Jangan membaca kuota dari `pengaturan_sistem`, membuat default bisnis tersembunyi, atau mengklaim K01 selesai sebelum kontrak tersebut tersedia. Keluaran biaya tetap memakai desimal string; daftar dokumen membawa id, jalur, wajib, kelompok_alternatif dan status aktif.

Escrow: Satriya mengajukan interface penerbitan, setoran, pelepasan, pengembalian, dan pembentukan dompet. Usulan input berupa ID proyek/aktor serta nominal desimal yang dihitung server, hasil berupa identitas/status transaksi; nilai dari browser bukan otoritas nominal. Nama class/metode, field snapshot biaya, dan exception final perlu review PIC pemakai sebelum dicantumkan sebagai interface siap pakai.

### Usulan signature konsumen Modul 4 (11 Desember 2026; belum disetujui penyedia)

Tujuan usulan ini adalah memberi PIC lain kontrak konkret agar pekerjaan provider dapat berjalan paralel. Ini bukan interface yang sudah tersedia, persetujuan PM/PIC, atau izin bagi Dimas mengubah modul milik penyedia.

- **K01 kuota efektif** — selaras dengan usulan lintas PIC di `docs/usulan-kontrak-integrasi-ke6-ke15.md`: `ConfigurationService::kuotaLamaranEfektif(int $tingkatId, DateTimeInterface $pada): int`. `$pada` adalah instant eksplisit; semantik bisnisnya mengikuti `Asia/Jakarta`, dengan `berlaku_mulai` sebagai awal hari berikutnya (timestamp with time zone menurut usulan existing). Pembaca memilih `kuota_lamaran_harian` sebelum waktu efektif dan `kuota_berikutnya` pada/sesudahnya, tanpa bergantung scheduler. Tingkat tidak ditemukan atau konfigurasi invalid harus menghasilkan error eksplisit, bukan kuota nol/null. Migration dan implementasi provider merupakan tanggung jawab M2; M4 mengubah LamaranService setelah signature disetujui/tersedia. Cara mengganti perubahan pending dan perubahan rentang tingkat masih memerlukan keputusan PM/PIC.
- **K03 entry point undangan** — route M4 yang tersedia adalah `route('lamaran.undangan.buat', ['freelancer' => $userId])`; parameter `{freelancer}` di-bind sebagai `App\Models\User`, bukan ID profil. Props profil publik M4 saat ini memakai `freelancer.id = users.id`. Form M4 kemudian mengirim `freelancer_profile_id` (ID `freelancer_profiles`) bersama `lowongan_id` dan `pesan`. M3 dapat menautkan hasil shortlist ke route tersebut tanpa membuat ulang route; Dawai perlu memastikan payload shortlist menyediakan `user_id` atau ID user yang sama.
- **K04/K07 konfirmasi Freelance** — pemanggilan proyek aktual: `ProyekService::bentukDariLamaran(int $lamaranId, int $klienProfileId, int $freelancerProfileId, string $hargaDisepakati): Proyek`. Usulan provider M6 untuk ditinjau: `TagihanEscrowService::terbitkanUntukProyek(int $proyekId, int $aktorUserId): int`, mengembalikan ID invoice yang dibuat. Provider menghitung fee dari ConfigurationService dan harga proyek server-side; target tagihan mengikuti keputusan PM (harga proyek + fee Klien), sementara fee Freelancer dipotong saat pelepasan. Asumsi M4 untuk peninjauan: bila tidak ada negosiasi terpisah di sistem, `hargaDisepakati` adalah `lamaran.penawaran_harga` yang dipilih Accepted. Validasi status proyek/invoice, aturan duplikasi, error, dan nama DTO final wajib dicocokkan dengan Galih/Satriya sebelum adapter M4 dibuat. Gateway M4 sekarang default-nya tetap melempar 503; hanya tes yang menggantinya dengan mock untuk memverifikasi pembuatan proyek dan rollback. Mock tidak membuat record invoice dan bukan provider/konfigurasi produksi.
- **Batas transaksi dan data lama** — M4 mengunci lamaran lalu menjalankan pembentukan proyek dan penerbitan invoice pada transaksi DB yang sama; error provider harus membatalkan keduanya, request kedua tidak boleh menggandakan record, dan service lintas modul tidak boleh melakukan commit pada koneksi terpisah. Pemanggil M4 selalu mengirim lamaran valid; `proyek.lamaran_id` tetap nullable tanpa FK pada schema sekarang, sehingga Galih perlu menyepakati penanganan dua proyek lama sebelum migration NOT NULL/FK. Jangan mengubah migration historis atau menganggap provider invoice tersedia; endpoint M4 saat ini tetap menolak konfirmasi Freelance secara eksplisit.

## 4. Transaksi dan Payload

- Konfirmasi Freelance (Dimas) mengendalikan satu transaksi pembentukan proyek + penerbitan tagihan. Kegagalan salah satu harus membatalkan semuanya. Konfirmasi Karier tidak membuat keduanya.
- Setoran/pembatalan (Satriya) mengendalikan perubahan invoice + transisi proyek. Konfirmasi selesai (Galih) mengendalikan validasi semua task Done + status Selesai + pelepasan dana. Kendala (Galih) mengendalikan keputusan + penghentian + refund melalui service keuangan Satriya.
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

Dua PIC menyepakati teknis; jika PIC sama, libatkan reviewer lain. PM memutuskan bisnis/scope/hotspot/perubahan kontrak yang sudah dipakai. Nama metode belum tersedia dan keputusan lock/FK di atas adalah daftar review konkret, bukan persetujuan tim. Tidak menambah tiket, mengirim pesan eksternal, atau mengubah implementasi melalui dokumen ini.

## 6. Detail Aktual yang Wajib Dipertahankan

### Profil dan kuota (K01/K02)

Keputusan PM pada kelanjutan review: gunakan kolom fisik `freelancer_profiles.tingkat_id`, nullable FK ke `tingkat_pengalaman.id`, dengan ON DELETE SET NULL sesuai migrasi aktual. Model Profil menyediakan accessor baca `tingkat_pengalaman_id`; accessor bukan kolom SQL. Query, join, validasi exists dan penulisan menggunakan tingkat_id. Tidak membuat dua kolom tingkat atau mengganti nama database demi penyamaan istilah. Perubahan kontrak berikutnya memerlukan review Rafsan/Noval/Dimas.

Kolom aktual tingkat_pengalaman: id bigint PK; nama varchar(50) NOT NULL; rentang_bulan_min integer NOT NULL default 0; rentang_bulan_max integer nullable (NULL berarti batas atas terbuka); kuota_lamaran_harian integer NOT NULL default 10; timestamps. Migrasi mendeklarasikan unsignedInteger; jangan menganggap PostgreSQL otomatis menegakkan nonnegatif tanpa CHECK/validasi. Kolom kuota_berikutnya/berlaku_mulai masih rancangan KE-6, bukan tersedia.

`LamaranService::ringkasanKuota()` menghasilkan `array{terpakai:int,batas:?int,tersisa:?int,tingkat:?string}`. Profil tidak tersedia menghasilkan 0/null/null/null. Adapter konfigurasi harus mempertahankan bentuk hasil ini, termasuk nilai null; jangan menggantinya dengan nol yang berarti kuota habis.

Kode LamaranService saat diperiksa menerima status verifikasi Approved, Verified, atau Terverifikasi. Ini toleransi implementasi aktual, bukan tiga status bisnis baru. Penyatuan nilai penyimpanan menunggu kontrak Noval/Rafsan dan audit data; jangan menghapus toleransi sebelum data serta pemakai dimigrasikan.

### Rating dan proyek (K08/K04)

`ulasan`: id bigint PK; proyek_id FK proyek.id CASCADE; pemberi_id dan penerima_id FK users.id CASCADE; rating integer (CHECK 1-5 pada PostgreSQL); komentar text; timestamps; deleted_at nullable. UNIQUE(proyek_id,pemberi_id) tetap berlaku pada ulasan yang dimoderasi. ID rating memakai users.id, bukan profile.id. Jangan mengganti kebijakan FK aktual melalui kontrak usulan.

Nilai enum StatusProyek aktual persis: Menunggu Pendanaan, Berjalan, Selesai, Dibatalkan, Dihentikan. Jangan memakai status mockup Dalam Proses. ProyekService belum menyediakan konfirmasiSelesai; itu pekerjaan M5-02, bukan fitur yang sudah ada.

### Daftar keputusan yang masih membutuhkan review PIC

| Pokok | PIC | Bukti yang diperlukan sebelum disebut disepakati |
|---|---|---|
| Metode ConfigurationService dan tipe hasil dokumen/parameter | Noval, Rafsan, Dimas | Signature provider, contoh payload, uji validator dan H+1 |
| Interface invoice/dompet serta snapshot biaya | Satriya, Galih, Dimas | Signature provider, migration, uji rollback dan request ganda |
| FK proyek-lamaran dan penanganan proyek lama | Galih, Dimas | Pemetaan data valid, persetujuan penanganan data, migrasi PostgreSQL |
| Urutan lock penyelesaian/refund | Galih, Satriya | Review transaksi dan tes konkurensi PostgreSQL |
| Penyatuan nilai verifikasi | Noval, Rafsan, Dimas | Daftar data aktual, enum target, strategi kompatibilitas |
