# Log Perubahan PBI

- **Tanggal**: 2026-12-11
- **Penulis (PIC)**: Dimas Chairul Anam
- **Kode PBI / UC**: PBI-M4-02 / UC-39 / KE-31
- **Branch**: feat/dimas

---

## 1. Prompt, Konteks, dan Interaksi

| Waktu | Pihak | Prompt / Permintaan | Konteks yang Diberikan | Respons / Keputusan | Tindakan / Bukti |
|---|---|---|---|---|---|
| Waktu spesifik tidak terdokumentasi karena riwayat sesi diringkas | Pengguna | Selesaikan DoD Sprint 2 secara iteratif dengan alur bisnis Upwork, catatan untuk PM, dan modul terkait. | PBI-M4-02 tercatat di `docs/modul-4.md`; saat itu nomor Jira belum ditetapkan. | Implementasi undangan menjaga pengiriman lamaran tetap lewat PBI-M4-01; tiket tidak dikarang saat belum tersedia. | Model, migration, service, policy, requests, controller, routes, dan tes backend ditambahkan. |
| Waktu spesifik tidak terdokumentasi karena riwayat sesi diringkas | Pengguna | Lanjutkan pengerjaan M4-02 secara pragmatis, termasuk UI. | Implementasi backend sudah tersedia; saat itu nomor Jira belum ditetapkan dan mode UI telah dipilih pada sesi sebelumnya. | Undangan adalah ajakan mengirim proposal, bukan tawaran kerja atau kontrak; penerimaan tetap mengarahkan ke alur M4-01. | Halaman Klien/Freelancer, entry point profil publik, navigasi, dan tes HTTP ditambahkan. |
| Waktu spesifik tidak terdokumentasi karena riwayat sesi diringkas | Pengguna / AI | Periksa pembaruan PM dan bukti validasi setelah pull. | Proposal V02 dan `docs/00-aturan-pengembangan.md` menetapkan KE-31 untuk M4-02; branch kini sejajar dengan `origin/develop`. | Pertahankan keputusan bahwa undangan tidak melewati lamaran/kuota; catat sisa integrasi M3 dan UAT, bukan menyatakan DoD selesai. | Setelah pull, suite `tests\Feature\Lamaran` tercatat 61 passed (523 assertions); PostgreSQL disposable migration/seed dan 11 indeks M4 diverifikasi. |
| 2026-12-11 19:01 WIB | Pengguna / AI | Lanjutkan penyelesaian Modul 4 tanpa menunggu seluruh modul lain dan siapkan kontrak lokal yang bisa dipakai PIC. | Entry point M4 dari profil publik sudah ada; halaman shortlist M3 belum tersedia pada checkout. | Reuse route `lamaran.undangan.buat`; rute menerima ID `users`, sedangkan form mengirim ID `freelancer_profiles`. Usulan belum dianggap persetujuan M3. | Detail parameter route/payload dicatat di `docs/00-integrasi.md` dan log ini; file milik M3 tidak diubah. |

## 2. Konteks dan Kriteria Penerimaan

- **Masalah / tujuan bisnis**: Klien mengundang Freelancer terverifikasi ke lowongan aktif; Freelancer dapat melihat, menerima, atau menolak undangan.
- **Dokumen acuan**: `docs/modul-4.md`, PBI-M4-02; `docs/00-integrasi.md`.
- **Kriteria penerimaan**: Hanya Klien pemilik lowongan aktif dapat mengundang akun Freelancer aktif dan terverifikasi; satu undangan Menunggu per pasangan lowongan-Freelancer; undangan yang punya lamaran selain Ditarik ditolak; pesan hanya dapat diubah saat Menunggu; Klien hanya dapat membatalkan saat Menunggu; Freelancer dapat menerima (dialihkan ke form lamaran) atau menolak; akses memakai Policy dan perubahan dicatat ke `log_aktivitas`.

## 3. Ringkasan

Backend dan UI Inertia untuk undangan lowongan telah dibuat, termasuk pengamanan status dan akses, audit, entry point dari profil Freelancer publik, serta tes service dan HTTP. Freelancer yang menerima undangan tetap harus mengirim lamaran lewat M4-01. Tiket resmi M4-02 adalah KE-31. Backend dan UI Career M4-04 tersedia; integrasi Freelance tetap menunggu provider invoice M6 serta keputusan FK/data lama M5. **DoD Modul 4 belum selesai**: pemicu shortlist M3, UAT lintas pengguna, integrasi K01 kuota efektif, dan konfirmasi Freelance masih terbuka. Jangan menganggap DoD atau persetujuan PM telah tercapai.

## 4. Berkas & Tabel yang Berubah

### Tabel Database (Migrations / Seeders)
- `database/migrations/2026_12_11_000002_create_undangan_lowongan_table.php`: tabel, FK/index, indeks unik parsial untuk undangan Menunggu.

### Backend (Models, Services, Controllers, Form Requests, Policies)
- `app/Modules/Lamaran/Enums/StatusUndanganLowongan.php`
- `app/Modules/Lamaran/Models/UndanganLowongan.php`
- `app/Modules/Lamaran/Services/UndanganLowonganService.php`
- `app/Modules/Lamaran/Controllers/UndanganLowonganController.php`
- `app/Modules/Lamaran/Requests/IndexUndanganLowonganRequest.php`
- `app/Modules/Lamaran/Requests/StoreUndanganLowonganRequest.php`
- `app/Modules/Lamaran/Requests/UpdateUndanganLowonganRequest.php`
- `app/Modules/Lamaran/Requests/RespondUndanganLowonganRequest.php`
- `app/Modules/Lamaran/Policies/UndanganLowonganPolicy.php`
- `routes/modul4.php`: route index, kirim, ubah, batal, terima, dan tolak.

### Frontend (Pages, Components, Types)
- `resources/js/pages/lamaran/undangan/buat.tsx`, `terkirim.tsx`, `masuk.tsx`: form kirim, daftar undangan Klien, dan daftar undangan Freelancer.
- `resources/js/components/lamaran/module-chrome.tsx` dan `resources/js/config/navigation/modul4.ts`: navigasi Modul 4.
- `resources/js/pages/profil/freelancer/show.tsx`: entry point undang ke lowongan dari profil Freelancer publik untuk Klien.

## 5. Cara Uji Manual

### Alur Normal (Happy Path)
1. Klien membuka profil publik Freelancer terverifikasi, memilih lowongan aktif miliknya, menulis pesan, lalu memantau undangan terkirim.
2. Freelancer membuka undangan masuk, menerima atau menolak; saat menerima, sistem mengarahkan ke form lamaran M4-01.
3. **UAT manual belum dilakukan**; langkah ini merupakan skenario UAT yang masih perlu dijalankan dengan akun uji Klien dan Freelancer.

### Alur Gagal (Sad/Edge Path)
1. Tes otomatis mencakup lowongan bukan milik Klien/tidak aktif, Freelancer tidak aktif/tidak terverifikasi, lamaran aktif, undangan duplikat, soft-delete, dan akses lintas pengguna.
2. UAT manual untuk pesan invalid, batal/edit setelah respons, serta tampilan lowongan tidak aktif **belum dilakukan**.

## 6. Hasil Uji dan Bukti Validasi

- `php artisan test tests\Feature\Lamaran`: `Tests: 52 passed (468 assertions)`; PHP menampilkan warning `Module "openssl" is already loaded`.
- `php artisan test tests\Feature\Lamaran\PbiM402UndanganLowonganServiceTest.php tests\Feature\Lamaran\PbiM402UndanganLowonganTest.php`: `Tests: 11 passed (83 assertions)`.
- Regresi terbaru `php artisan test tests\Feature\Lamaran`: `Tests: 60 passed (508 assertions)`.
- Setelah pull pembaruan PM, `php artisan test tests\Feature\Lamaran`: `Tests: 61 passed (523 assertions)`.
- `php artisan test`: `Tests: 10 failed, 272 passed (1692 assertions)`, exit code 2. Sepuluh tes unggah file gagal karena GD tidak aktif pada PHP standar.
- `php -d extension=C:\xampp\php\ext\php_gd.dll vendor\bin\phpunit`: `OK (281 tests, 1713 assertions)`, exit code 0.
- `npm run build`: berhasil; Vite mentransformasi 2049 modul.
- `npm run lint -- --no-fix`: berhasil, exit code 0.
- `npx tsc --noEmit`: gagal dengan 13 diagnostik di berkas lain; tidak ada diagnostik yang dilaporkan pada berkas TypeScript yang diubah.
- `.\vendor\bin\pint --test`: berhasil.
- `git diff --check`: berhasil; ada peringatan konversi CRLF pada log M4-01.
- PostgreSQL disposable, `php artisan migrate:fresh --seed`: berhasil pada PostgreSQL 18.6; seluruh 30 migration berstatus `Ran`. Query `pg_indexes` mengembalikan 11 indeks M4, termasuk partial unique indexes untuk lamaran aktif dan undangan `Menunggu`. Database disposable sudah dibersihkan.

## 7. Catatan Sisa / Ketergantungan ke Modul Lain

- M1: memakai `users.status`, `freelancer_profiles.status_verifikasi`, dan profil freelancer yang sudah ada.
- M3 (`PBI-M3-04`): entry point dari profil publik sudah ada; pemicu dari pencarian/shortlist belum diintegrasikan. Route M4 yang dapat dipakai adalah `route('lamaran.undangan.buat', ['freelancer' => $userId])`; `{freelancer}` di-bind sebagai `User`, sedangkan form M4 mengirim `freelancer_profile_id`. Payload profil publik M4 saat ini memakai `freelancer.id = users.id`; shortlist cukup menyediakan user ID itu untuk membuat link. Minta Dawai meninjau kontrak/payload ini; jangan menambah route duplikat di M3.
- M4-01: menerima undangan hanya mengubah status undangan dan mengarahkan ke form lamaran biasa; tidak membuat record lamaran atau melewati kuota.
- M4-04: `ProyekService::bentukDariLamaran()` Modul 5 tersedia; backend dan UI Career, penolakan, serta expiry sudah tersedia. Invoice/escrow provider M6 belum ditemukan dan relasi `proyek.lamaran_id` masih perlu dituntaskan bersama PIC M5, sehingga konfirmasi Freelance belum diaktifkan.
- KE-31 telah ditetapkan PM untuk PBI-M4-02. UAT dan integrasi entry point shortlist tetap memerlukan koordinasi dengan Dawai.

## 8. Batasan dan Tindak Lanjut

- **Batasan yang diketahui**: UAT manual dan integrasi shortlist M3 belum dilakukan. Migrasi/seed PostgreSQL disposable sudah lulus, tetapi uji transaksi/locking Freelance belum dapat dilakukan tanpa provider M6 dan FK/data lama M5. Tes standar memiliki 10 kegagalan lingkungan karena GD; full PHPUnit lulus ketika ekstensi GD dimuat eksplisit. Tidak ada commit atau PR.
- **Tindak lanjut / PIC / target**: Dimas—koordinasikan UAT dengan anggota lain dan integrasikan pemicu shortlist setelah kontrak Dawai tersedia; selesaikan M4-04 setelah provider invoice/escrow M6 tersedia dan FK/data lama proyek disepakati dengan Galih. PM—tinjau kebijakan reapply, kuota attempt, serta batas scope undangan sebelum merge.
