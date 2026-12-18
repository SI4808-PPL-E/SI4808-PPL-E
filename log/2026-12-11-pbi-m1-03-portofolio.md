# Log Perubahan PBI

- **Tanggal**: 2026-12-11
- **Penulis (PIC)**: M. Rafsanzani
- **Kode PBI / UC**: PBI-M1-03 / UC-07 (Sprint 2)
- **Branch**: feat/rafsan

---

## 1. Prompt, Konteks, dan Interaksi

| Waktu | Pihak | Prompt / Permintaan | Konteks yang Diberikan | Respons / Keputusan | Tindakan / Bukti |
|---|---|---|---|---|---|
| 2026-10-31 | PIC | Implementasi backend & CRUD `PBI-M1-03` | Transkrip prompt sesi awal: Tidak terdokumentasi karena sesi lama sudah tidak tersimpan | Implementasi model, service, controller, request, policy, dan feature test `Portofolio` | Commit `66f3371`, `1b45f83` di `develop` |
| 2026-11-20 | PIC | Penambahan halaman UI `portofolio.tsx` | Halaman khusus portofolio di `/profil/freelancer/portofolio` | Penambahan halaman Inertia `portofolio.tsx` & integrasi menu | Commit `7b335bd` di `develop` |
| 2026-12-11 | Pengguna & AI | Audit & penuntasan DoD Sprint 2 Modul 1 | Verifikasi seluruh fungsi, penghapusan berkas fisik, otorisasi, dan log PBI | Verifikasi suite `PortofolioTest`, lint, build, dan penyusunan log ini | Catatan ini ditambahkan ke `log/` |
| 2026-12-11 | Pengguna | UI harus mengikuti signin/home dan pekerjaan dituntaskan; jangan push; reviewer/UAT Galih; PostgreSQL boleh dilewati sesuai arahan PM | Acuan tampilan `DESIGN.md`, scope PBI Rafsan, hasil verifikasi suite bersama | Halaman portofolio diselaraskan dengan shell profil; hasil verifikasi akhir dicatat | Branch tetap lokal; hasil perintah pada bagian 6 |

| 2026-12-16 | Pengguna & AI | Terapkan gaya Arctic Blue/Graphite dari screenshot pada seluruh PBI Rafsanzani | Empat alur PBI; token dan komponen Admin tersedia | Menyamakan halaman terkait melalui token lokal dan mendokumentasikan cakupan di DESIGN.md | Halaman PBI, `resources/css/freelancer-pbi.css`, `DESIGN.md` |
| 2026-12-16 | Pengguna & AI | Perbaiki teks dan ikon yang tampak samar pada mode Graphite | Screenshot edit profil menunjukkan label verifikasi dan aksen biru berkontras rendah | Tambahkan token link/fokus cyan terang khusus tema gelap; pertahankan tombol dan status semantik | `resources/css/freelancer-pbi.css`, halaman PBI, subnav |

Catatan: tidak ada kredensial atau data sensitif yang dicatat (`[REDACTED]`).

## 2. Konteks dan Kriteria Penerimaan

- **Masalah / tujuan bisnis**: Freelancer dapat mendokumentasikan karya portofolio (judul, deskripsi, tautan URL, dan/atau berkas PDF/JPG/PNG maks. 5 MB) yang ditampilkan pada profil publik, dengan akses berkas melalui controller privat dan penghapusan berkas fisik saat item dihapus/diganti. Portofolio ini terpisah dari berkas pengajuan verifikasi `PBI-M2-01`.
- **Dokumen acuan**: `docs/modul-1.md` (`PBI-M1-03`, `UC-07`), `docs/00-aturan-pengembangan.md` (`KE-14`), `AGENTS.md` Aturan Keras #7.
- **Kriteria penerimaan**: CRUD penuh portofolio; berkas disimpan di disk `local` (`storage/app/private/portofolio`); format selain PDF/JPG/PNG atau > 5 MB ditolak; ganti berkas atau hapus item turut menghapus berkas fisik dari disk; akses berkas diperiksa via Policy (`PortofolioPolicy`); aksi hapus di UI memakai dialog konfirmasi.

## 3. Ringkasan

**Pembaruan UI 2026-12-16:** M1-03: halaman kelola portofolio, pratinjau publik, dan dialog CRUD memakai token Arctic Blue/Graphite; warna status semantik dipertahankan. Token visual dibatasi pada halaman dan dialog terkait; perilaku bisnis serta aturan akses tetap.

Menyediakan pengelolaan portofolio lengkap melalui `PortofolioController`, `PortofolioService`, `StorePortofolioRequest`, `UpdatePortofolioRequest`, `PortofolioPolicy`, halaman Inertia `portofolio.tsx`, serta tampilan portofolio pada profil publik `show.tsx`. Setiap perubahan dicatat ke `log_aktivitas`.

**Pembaruan kontras 2026-12-16:** teks tautan dan ikon aksen mode gelap memakai cyan terang agar lebih terbaca pada permukaan Graphite.

## 4. Berkas & Tabel yang Berubah

### Tabel Database (Migrations / Seeders)
- `portofolio` (`2026_10_30_170003_create_portofolio_table.php`)

### Backend (Models, Services, Controllers, Form Requests, Policies)
- `app/Modules/Profil/Controllers/PortofolioController.php` (`index`, `store`, `update`, `destroy`, `file`)
- `app/Modules/Profil/Services/PortofolioService.php` (`create`, `update`, `delete`, `getFileResponse`, `serializeItem`)
- `app/Modules/Profil/Models/Portofolio.php`
- `app/Modules/Profil/Requests/StorePortofolioRequest.php` & `UpdatePortofolioRequest.php`: wajib menyertakan minimal satu `tautan` (`http,https`) atau `berkas`.
- `app/Modules/Profil/Policies/PortofolioPolicy.php`
- `routes/modul1.php`

### Frontend (Pages, Components, Types)
- `resources/js/pages/profil/freelancer/portofolio.tsx`: diselaraskan ke `JobMateProyekShell`, `ProfilSubnav`, dan `DESIGN.md`; kartu dummy, URL eksternal rusak, dan kontrol form mati dihapus; ditambah pratinjau visual gambar.
- `resources/js/pages/profil/freelancer/show.tsx`: menampilkan pratinjau gambar portofolio dan badge tipe berkas.

### Lainnya
- `tests/Feature/Profil/PortofolioTest.php`

## 5. Cara Uji Manual

### Alur Normal (Happy Path)
1. Login sebagai Freelancer → buka `/profil/freelancer/portofolio`.
2. Tambah item portofolio dengan judul, deskripsi, tautan URL, dan berkas PDF/JPG/PNG ≤ 5 MB → item tampil dan berkas dapat diunduh melalui `/portofolio/{id}/berkas`.
3. Perbarui item dan ganti berkas → berkas lama terhapus dari `storage/app/private/portofolio`.
4. Hapus item portofolio melalui dialog konfirmasi → record database dan berkas fisik di disk terhapus; cek profil publik `/profil/freelancer/{user}` ikut terbarui.

### Alur Gagal (Sad/Edge Path)
1. Unggah berkas > 5 MB atau format `.zip`/selain PDF/JPG/PNG → ditolak oleh validasi `berkas`.
2. Coba ubah atau hapus portofolio milik Freelancer lain → ditolak (`403 Forbidden`).

## 6. Hasil Uji dan Bukti Validasi

- `./vendor/bin/pint --test`: **Lolos**, `{"tool":"pint","result":"passed"}`, exit `0`.
- `php artisan test` seluruh suite dengan GD dari `PHP_INI_SCAN_DIR` sementara: **270 passed (1674 assertions), 26.64s, exit `0`**. PHP `8.4.27` mencetak peringatan OpenSSL dimuat dua kali.
- `npm run lint`: **Lolos**, exit `0`, Node `v22.24.0`.
- `npm run build`: **Berhasil**, `✓ 2046 modules transformed`, `✓ built in 12.85s`, exit `0`.
- `git diff --check`: **Lolos**.
- `php artisan migrate:fresh --seed` pada PostgreSQL: **Dilewati sesuai izin PM yang disampaikan PIC**; kompatibilitas PostgreSQL belum diverifikasi.

- `npm run build` setelah pembaruan Arctic Blue: berhasil, `✓ 2074 modules transformed`, `✓ built in 7.29s`, exit `0` (Node memberi peringatan deprecasi `DEP0205`).
- `git diff --check`: lolos. Tes backend tidak dijalankan karena perubahan hanya menyentuh presentasi UI.

## 7. Catatan Sisa / Ketergantungan ke Modul Lain

- Tidak ada ketergantungan pemblokir dengan modul lain; portofolio publik tetap terpisah dari portofolio awal verifikasi di `KE-12` (`PBI-M2-01`).

## 8. Batasan dan Tindak Lanjut

- **Batasan yang diketahui**: tes unggah gambar memerlukan GD; suite lulus saat GD dimuat sementara. Migrasi PostgreSQL dilewati sesuai arahan PM. UAT/review anggota lain belum dilakukan.
- **Tindak lanjut / PIC / target**: Galih melakukan UAT dan review sebelum PR; PIC terkait dapat melakukan validasi PostgreSQL kemudian.

### Rekonsiliasi 18 Desember 2026

Unggahan baru dibersihkan saat gagal. Berkas lama diproses setelah commit. Hasil uji ada di [log rekonsiliasi](2026-12-18-rekonsiliasi-lokal-galih.md).
