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

Catatan: tidak ada kredensial atau data sensitif yang dicatat.

## 2. Konteks dan Kriteria Penerimaan

- **Masalah / tujuan bisnis**: Freelancer perlu mengajukan verifikasi dokumen (jalur akademik/profesional) dan membatalkan pengajuan Pending, sebagai prasyarat status terverifikasi yang dipakai Modul 4 untuk kuota lamaran.
- **Dokumen acuan**: `docs/modul-2.md` (PBI-M2-01, UC-08), `docs/00-aturan-pengembangan.md` (KE-12 → Rafsanzani, Sprint 1), `docs/00-keputusan-pm.md`.
- **Kriteria penerimaan**: satu pengajuan aktif per Freelancer; dokumen wajib mengikuti master `jenis_dokumen` per jalur (PDF/JPG/PNG maks. 5 MB, minimal satu per kelompok alternatif); berkas di disk privat; pembatalan hanya saat Pending tanpa hapus fisik; status Pending/Approved/Rejected/Dibatalkan tampil beserta alasan penolakan; aksi dicatat di `log_aktivitas`.

## 3. Ringkasan

Menambahkan alur pengajuan dan pembatalan verifikasi untuk Freelancer (PBI-M2-01): route `verifikasi.*`, controller, Form Request dengan aturan dokumen dinamis dari `ConfigurationService`, service dengan transaksi + `lockForUpdate`, policy kepemilikan, halaman Inertia `verifikasi/index`, item menu "Verifikasi Akun", tautan dashboard "Verifikasi Sekarang" → `/verifikasi`, dan 8 feature test.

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
- `tests/Feature/Modul2/AjukanVerifikasiTest.php` (baru): 8 skenario uji.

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

- `php artisan test --filter=AjukanVerifikasiTest`: **Lolos** — 8 tests, 62 assertions.
- `php artisan test` (seluruh suite): 220 passed, 10 failed — seluruh kegagalan `LogicException: GD extension is not installed` (tes `UploadedFile::image()` pada modul lain; keterbatasan environment lokal, bukan regresi perubahan ini).
- `npm run lint`: Lolos (exit 0). `npm run build`: Berhasil (vite build 14.85s).
- `./vendor/bin/pint --test`: Lolos setelah `pint` memperbaiki 5 file baru.
- `php artisan migrate:fresh --seed` di PostgreSQL lokal: **Tidak dijalankan** — `.env` lokal memakai SQLite, PostgreSQL tidak tersedia di mesin ini.
- `php artisan report:slack`: Tidak dijalankan (wewenang anggota tim; `SLACK_WEBHOOK_URL` belum diverifikasi).

## 7. Catatan Sisa / Ketergantungan ke Modul Lain

- Keputusan Setujui/Tolak dan penetapan tingkat tetap domain KE-15 (`TinjauVerifikasiService`, route `admin.verifikasi.*`) — tidak diubah.
- Status `status_verifikasi` profil baru ditulis Admin saat keputusan; pengajuan hanya mengisi `jalur_verifikasi`.
- Perubahan `routes/web.php` (redirect `/` → dashboard) masih tersimpan di working tree belum di-commit karena file hotspot — menunggu koordinasi PM.

## 8. Batasan dan Tindak Lanjut

- **Batasan yang diketahui**: uji PostgreSQL `migrate:fresh --seed` belum bisa dibuktikan lokal (SQLite); 10 tes gagal karena GD extension tidak terpasang (bukan akibat perubahan ini).
- **Tindak lanjut / PIC / target**: anggota tim push branch, buka PR `[KE-12] PBI-M2-01: Pengajuan dan Pembatalan Verifikasi Dokumen` ke `develop`, minta review minimal 1 anggota, konfirmasi perubahan `routes/web.php` ke PM Galih, dan jalankan `php artisan report:slack`.
