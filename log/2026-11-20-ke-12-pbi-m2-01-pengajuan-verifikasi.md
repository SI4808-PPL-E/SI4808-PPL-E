# Log Perubahan PBI

- **Tanggal**: 2026-11-20
- **Penulis (PIC)**: M. Rafsanzani (dikerjakan melalui agen AI Devin)
- **Kode PBI / UC**: PBI-M2-01 / UC-08
- **Branch**: feat/pbi-m1-01-profil

---

## 1. Prompt, Konteks, dan Interaksi

| Waktu | Pihak | Prompt / Permintaan | Konteks yang Diberikan | Respons / Keputusan | Tindakan / Bukti |
|---|---|---|---|---|---|
| 2026-11-20 | Pengguna | Menyelesaikan checklist Sprint 1 sampai PR merge, termasuk implementasi KE-12 (PBI-M2-01) | Checklist 15 butir dari sesi sebelumnya; aturan proyek AGENTS.md/CLAUDE.md | Agen mengerjakan resolve konflik, commit, implementasi backend+frontend+test KE-12 | Commit KE-12; `php artisan test --filter=AjukanVerifikasiTest` 8 passed |
| 2026-11-20 | Pengguna | "maka kerjakan dan selesaikan sampai selesai dan pr merge" | Status repo: konflik `app.css` belum selesai, 87 commit belum push, KE-12 belum ada | Push/PR tidak dapat dilakukan agen (aturan butir 6: push wewenang anggota tim); semua pekerjaan lokal diselesaikan | Laporan akhir diserahkan ke anggota tim untuk push dan PR |
| 2026-12-11 | Pengguna | Tuntaskan pekerjaan PBI dan tes; izin melewati PostgreSQL; jangan push; reviewer/UAT Galih | Audit tambahan menemukan celah uji untuk persyaratan jalur profesional, kelompok dokumen alternatif, status master dokumen, dan batas ukuran | Menambah kasus uji untuk konfigurasi dokumen dinamis; PostgreSQL dilewati sesuai izin PM yang disampaikan PIC | `tests/Feature/Modul2/AjukanVerifikasiTest.php`; hasil terbaru pada bagian 6 |

| 2026-12-16 | Pengguna & AI | Terapkan gaya Arctic Blue/Graphite dari screenshot pada seluruh PBI Rafsanzani | Empat alur PBI; token dan komponen Admin tersedia | Menyamakan halaman terkait melalui token lokal dan mendokumentasikan cakupan di DESIGN.md | Halaman PBI, `resources/css/freelancer-pbi.css`, `DESIGN.md` |
| 2026-12-16 | Pengguna & AI | Perbaiki teks dan ikon yang tampak samar pada mode Graphite | Screenshot edit profil menunjukkan label verifikasi dan aksen biru berkontras rendah | Tambahkan token link/fokus cyan terang khusus tema gelap; pertahankan tombol dan status semantik | `resources/css/freelancer-pbi.css`, halaman PBI, subnav |

Catatan: tidak ada kredensial atau data sensitif yang dicatat.

## 2. Konteks dan Kriteria Penerimaan

- **Masalah / tujuan bisnis**: Freelancer perlu mengajukan verifikasi dokumen (jalur akademik/profesional) dan membatalkan pengajuan Pending, sebagai prasyarat status terverifikasi yang dipakai Modul 4 untuk kuota lamaran.
- **Dokumen acuan**: `docs/modul-2.md` (PBI-M2-01, UC-08), `docs/00-aturan-pengembangan.md` (KE-12 → Rafsanzani, Sprint 1), `docs/00-keputusan-pm.md`.
- **Kriteria penerimaan**: satu pengajuan aktif per Freelancer; dokumen wajib mengikuti master `jenis_dokumen` per jalur (PDF/JPG/PNG maks. 5 MB, minimal satu per kelompok alternatif); berkas di disk privat; pembatalan hanya saat Pending tanpa hapus fisik; status Pending/Approved/Rejected/Dibatalkan tampil beserta alasan penolakan; aksi dicatat di `log_aktivitas`.

## 3. Ringkasan

**Pembaruan UI 2026-12-16:** M2-01: halaman pengajuan verifikasi dan dialog pembatalan memakai token Arctic Blue/Graphite; status dan warna gagal/menunggu tetap semantik. Token visual dibatasi pada halaman dan dialog terkait; perilaku bisnis serta aturan akses tetap.

Menambahkan alur pengajuan dan pembatalan verifikasi untuk Freelancer (PBI-M2-01): route `verifikasi.*`, controller, Form Request dengan aturan dokumen dinamis dari `ConfigurationService`, service dengan transaksi + `lockForUpdate`, policy kepemilikan, halaman Inertia `verifikasi/index`, item menu "Verifikasi Akun", tautan dashboard "Verifikasi Sekarang" → `/verifikasi`. Pada 2026-12-11 ditambahkan cakupan tes untuk jalur profesional, kelompok dokumen alternatif, dokumen tidak aktif/salah jalur, dokumen wajib selain kelompok alternatif, dan ukuran unggahan maksimum; total menjadi 12 feature test.

**Pembaruan kontras 2026-12-16:** teks tautan dan ikon aksen mode gelap memakai cyan terang agar lebih terbaca pada permukaan Graphite.

## 4. Berkas & Tabel yang Berubah

### Tabel Database (Migrations / Seeders)
- Tidak ada migrasi baru; memakai `pengajuan_verifikasi` dan `dokumen_verifikasi` dari migrasi KE-6 (`2026_11_20_000002`, `2026_11_20_000003`) serta master `jenis_dokumen` dari `JenisDokumenSeeder`.

### Backend (Models, Services, Controllers, Form Requests, Policies)
- `app/Modules/Verifikasi/Controllers/PengajuanVerifikasiController.php` (baru): `index`, `store`, `cancel`.
- `app/Modules/Verifikasi/Requests/AjukanVerifikasiRequest.php` (baru): validasi jalur enum, dokumen file PDF/JPG/PNG maks. 5 MB, aturan `required` per jenis dokumen wajib, cek kelompok alternatif dan larangan pengajuan Pending ganda.
- `app/Modules/Verifikasi/Services/VerifikasiService.php` (baru): `halaman`, `persyaratan`, `wajibDokumen`, `ajukan`, `pengajuanAktif`, `batalkan`; penyimpanan berkas ke disk `local` (`verifikasi/{id}`), update `jalur_verifikasi` profil, pencatatan `log_aktivitas` (`AJUKAN_VERIFIKASI`, `BATALKAN_PENGAJUAN_VERIFIKASI`).
- `app/Modules/Verifikasi/Policies/PengajuanVerifikasiPolicy.php` (baru): `create` (harus Freelancer), `cancel` (pemilik + status Pending).
- `routes/modul2.php`: grup route `verifikasi.*` untuk `role:Freelancer`.

### Frontend (Pages, Components, Types)
- `resources/js/pages/verifikasi/index.tsx` (baru): status profil, detail pengajuan terakhir, alasan penolakan, daftar dokumen, form jalur + unggah berkas, dialog konfirmasi batal.
- `resources/js/config/navigation/modul2.ts`: item menu "Verifikasi Akun" (`/verifikasi`, roles Freelancer).
- `resources/js/pages/dashboard.tsx`: tautan "Verifikasi Sekarang" diarahkan ke `/verifikasi`.

### Lainnya
- `docs/modul-2.md`: catatan implementasi KE-12 pada bagian UC-08.
- `tests/Feature/Modul2/AjukanVerifikasiTest.php`: 12 skenario uji, termasuk pengajuan profesional, dokumen wajib alternatif, penolakan dokumen tidak aktif/salah jalur, dan batas unggahan.

## 5. Cara Uji Manual

### Alur Normal (Happy Path)
1. Login sebagai Freelancer → buka `/verifikasi` atau menu "Verifikasi Akun".
2. Pilih jalur Akademik/Profesional → unggah minimal satu dokumen per kelompok → Kirim Pengajuan.
3. Status berubah Pending; dokumen tampil pada halaman dan pada antrean Admin (`/admin/verifikasi`).

### Alur Gagal (Sad/Edge Path)
1. Unggah format selain PDF/JPG/PNG atau > 5 MB → pesan galat per berkas.
2. Tidak mengungguh dokumen dari suatu kelompok → pesan "Minimal satu dokumen dari kelompok ... wajib diunggah."
3. Mengajukan saat masih Pending → ditolak; batalkan dulu lewat tombol "Batalkan Pengajuan" + konfirmasi.
4. Setelah Rejected → formulir tampil kembali dengan alasan penolakan untuk diunggah ulang.

## 6. Hasil Uji dan Bukti Validasi

- `php artisan test --filter=AjukanVerifikasiTest`: **12 passed (81 assertions)**.
- `php artisan test` seluruh suite dengan GD dari `PHP_INI_SCAN_DIR` sementara: **270 passed (1674 assertions), 26.64s, exit `0`**. PHP `8.4.27` mencetak peringatan OpenSSL dimuat dua kali.
- `./vendor/bin/pint --test`: **Lolos**, `{"tool":"pint","result":"passed"}`, exit `0`.
- `npm run lint`: **Lolos**, exit `0`, Node `v22.24.0`.
- `npm run build`: **Berhasil**, `✓ 2046 modules transformed`, `✓ built in 12.85s`, exit `0`.
- `git diff --check`: **Lolos**.
- `php artisan migrate:fresh --seed` pada PostgreSQL: **Dilewati sesuai izin PM yang disampaikan PIC**; kompatibilitas PostgreSQL belum diverifikasi.
- `php artisan report:slack`: berhasil mengirim laporan daily ke Slack channel, output `✅ Laporan daily report berhasil dikirim ke Slack!`, exit `0`. PHP tetap menampilkan peringatan OpenSSL dimuat dua kali.

- `npm run build` setelah pembaruan Arctic Blue: berhasil, `✓ 2074 modules transformed`, `✓ built in 7.29s`, exit `0` (Node memberi peringatan deprecasi `DEP0205`).
- `git diff --check`: lolos. Tes backend tidak dijalankan karena perubahan hanya menyentuh presentasi UI.

## 7. Catatan Sisa / Ketergantungan ke Modul Lain

- Keputusan Setujui/Tolak dan penetapan tingkat tetap domain KE-15 (`TinjauVerifikasiService`, route `admin.verifikasi.*`) — tidak diubah.
- Status `status_verifikasi` profil baru ditulis Admin saat keputusan; pengajuan hanya mengisi `jalur_verifikasi`.
- Pengelolaan dokumen dan keputusan persetujuan/penolakan tetap menjadi scope `KE-15` (`TinjauVerifikasiService`, route `admin.verifikasi.*`); cakupan modul tersebut tidak diubah pada pembaruan tes ini.

## 8. Batasan dan Tindak Lanjut

- **Batasan yang diketahui**: PostgreSQL 16+ tidak diverifikasi sesuai izin PM; suite dijalankan dengan GD pada konfigurasi sementara. UAT/review anggota lain belum dilakukan.
- **Tindak lanjut / PIC / target**: Galih melakukan UAT/review; anggota tim melakukan push dan PR `[KE-12] PBI-M2-01: Pengajuan dan Pembatalan Verifikasi Dokumen` ke `develop`. PIC terkait dapat menjalankan migrasi PostgreSQL kemudian.

### Rekonsiliasi 18 Desember 2026

Tipe galat dokumen memuat indeks berkas yang ditolak. Hasil uji ada di [log rekonsiliasi](2026-12-18-rekonsiliasi-lokal-galih.md).
