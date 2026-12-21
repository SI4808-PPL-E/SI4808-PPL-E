# Revisi Aturan Bisnis UAT: Satu Lowongan Satu Freelancer, Bukti Harus Diterima, Batal Hanya Sistem

- **Tanggal**: 2026-12-20
- **Penulis (PIC)**: Galih
- **Kode PBI / UC**: PBI-M4-03 / PBI-M4-04 (UC-18, UC-19), PBI-M5-02 (UC-23), PBI-M6-03 (UC-28, UC-29), Analitik Admin
- **Branch**: `feat/galih`

---

## 1. Prompt, Konteks, dan Interaksi

| Waktu | Pihak | Prompt / Permintaan | Konteks yang Diberikan | Respons / Keputusan | Tindakan / Bukti |
|---|---|---|---|---|---|
| 2026-12-20, sesi ini | Pengguna (lewat agen induk) | Dokumentasikan tiga aturan bisnis yang baru diterapkan di kode: satu lowongan satu hire, bukti harus diterima sebelum proyek selesai, dan pembatalan tagihan lewat jatuh tempo hanya oleh sistem; tambahkan juga bahwa perputaran escrow Admin kini dihitung dari tagihan yang dibayar. | Titik kode: `SeleksiPelamarService::ubahStatus`, `KonfirmasiLamaranService::konfirmasi`, `PenyelesaianProyekService::penghalangProyek`, `TagihanEscrowService::batalkanOlehKlien`, dan analitik escrow Admin. Batas berkas: hanya `docs/modul-4.md`, `docs/modul-5.md`, `docs/modul-6.md`, dan satu log baru. | Perubahan dicatat sebagai catatan revisi bertanggal 20 Desember 2026 pada dokumen modul terkait, tanpa mengubah kode/uji. | Diff `docs/modul-4.md`, `docs/modul-5.md`, `docs/modul-6.md`, dan log ini. |
| 2026-12-20, sesi ini | AI | Verifikasi klaim aturan terhadap kode sebelum menulis dokumen. | `git diff` pada `app/Modules/Lamaran/Services/*`, `app/Modules/Proyek/Services/PenyelesaianProyekService.php`, `app/Modules/Pembayaran/Services/TagihanEscrowService.php`, `app/Modules/Analitik/Services/AnalitikService.php`, `app/Modules/Pembayaran/Controllers/TagihanController.php`, dan halaman `resources/js/pages/tagihan/show.tsx`, `resources/js/pages/admin/analitik/index.tsx`. | Pesan penolakan, nama kolom, dan status yang dihitung dikutip langsung dari kode agar dokumen tidak melebih-lebihkan perilaku. | Kutipan pesan penolakan dan status invoice di bagian 3. |

Sesi ini tidak memiliki transkrip UAT langsung (percakapan anggota tim di luar agen tidak tersedia); detail temuan UAT per kasus **tidak terdokumentasi** di sini dan hanya dirujuk lewat aturan yang sudah diterapkan di kode.

## 2. Konteks dan Kriteria Penerimaan

- **Masalah / tujuan bisnis**: UAT menemukan tiga celah aturan bisnis, yaitu satu lowongan dapat menerima lebih dari satu kandidat `Accepted`, proyek dapat diselesaikan hanya karena bukti sudah diunggah tanpa pernah diterima Klien, dan Klien masih dapat membatalkan tagihan setelah batas setoran lewat. Selain itu, kartu perputaran escrow di analitik Admin masih menampilkan pesan "belum terintegrasi".
- **Dokumen acuan**: `docs/modul-4.md` (UC-18, UC-19), `docs/modul-5.md` (UC-22, UC-23, PBI-M5-05), `docs/modul-6.md` (UC-28, UC-29, Aturan Transaksi Keuangan), `docs/00-spesifikasi.md`, `docs/00-keputusan-pm.md`, `AGENTS.md` (Aturan Keras 1, 4, 5, 6, 8).
- **Kriteria penerimaan**:
  1. Menetapkan `Accepted` pada lamaran kedua di lowongan yang sama ditolak sistem; konfirmasi lamaran ditolak bila lowongan tidak lagi `aktif`/terhapus atau sudah memiliki proyek.
  2. Konfirmasi penyelesaian proyek ditolak selama kiriman terbaru suatu milestone belum memiliki `diterima_klien_pada`.
  3. Pembatalan tagihan `Belum Dibayar` oleh Klien ditolak setelah `jatuh_tempo` lewat; tombol batal disembunyikan; scheduler yang membatalkan.
  4. Perputaran escrow pada analitik Admin menampilkan nominal hasil hitung tagihan yang benar-benar disetor pada periode, bukan pesan "belum terintegrasi".

## 3. Ringkasan

- **Satu lowongan satu Freelancer** (`app/Modules/Lamaran/Services/SeleksiPelamarService.php`, `ubahStatus`): sebelum menyimpan status `Accepted`, service memeriksa lamaran lain pada `lowongan_id` yang sama. Bila sudah ada, permintaan ditolak dengan pesan "Lowongan ini sudah memiliki kandidat yang diterima. Satu lowongan hanya untuk satu Freelancer."
- **Konfirmasi dikunci ke lowongan yang masih sah** (`app/Modules/Lamaran/Services/KonfirmasiLamaranService.php`, `konfirmasi`): baris `lowongan` dibaca dengan `lockForUpdate()` dan `whereNull('deleted_at')`. Lowongan yang hilang atau berstatus selain `aktif` ditolak dengan pesan "Lowongan sudah tidak aktif. Konfirmasi penerimaan tidak dapat diproses." Bila lowongan sudah memiliki proyek dari lamaran lain, konfirmasi ditolak dengan pesan "Lowongan ini sudah memiliki proyek dari kandidat lain. Satu lowongan hanya untuk satu Freelancer."
- **Bukti harus diterima** (`app/Modules/Proyek/Services/PenyelesaianProyekService.php`, `penghalangProyek`): setiap milestone diperiksa berurutan, yaitu tidak ada `umpan_balik_klien` terbuka, status task `Done` dan punya kiriman, lalu kiriman terbaru wajib memiliki `diterima_klien_pada`. Bila belum diterima, konfirmasi ditolak dengan pesan "Terima bukti kerja terbaru setiap milestone sebelum mengonfirmasi penyelesaian."
- **Batal hanya sistem** (`app/Modules/Pembayaran/Services/TagihanEscrowService.php`, `batalkanOlehKlien`): tagihan `Belum Dibayar` yang sudah lewat `jatuh_tempo` tidak dapat dibatalkan Klien; service menolak dengan pesan "Batas setoran sudah lewat. Tagihan dibatalkan otomatis oleh sistem." `TagihanController::show` hanya mengirim `izin.batal = true` bila status `Belum Dibayar` dan belum lewat jatuh tempo, sehingga tombol batal tidak dirender. Pembatalan tetap dijalankan `batalkanKedaluwarsa()` lewat Laravel Scheduler.
- **Perputaran escrow Admin** (`app/Modules/Analitik/Services/AnalitikService.php`, `escrowRingkasan`): nominal dihitung dari tabel `invoice` dengan `waktu_bayar` di dalam periode dan status `Dana Ditahan`, `Dilepas`, atau `Dibagi`. Payload menjadi `escrow: { status: 'tersedia', jumlah, jumlah_tagihan, pesan }`; periode tanpa setoran mengirim pesan "Belum ada setoran escrow pada periode yang dipilih." Halaman analitik menampilkan total rupiah dan jumlah tagihan, bukan lagi teks "belum terintegrasi".

## 4. Berkas & Tabel yang Berubah

### Tabel Database (Migrations / Seeders)
- Tidak ada migrasi atau seeder baru pada revisi ini. Kolom `submission.diterima_klien_pada` yang dipakai syarat UC-23 sudah ada dari PBI-M5-05, dan kolom `invoice.waktu_bayar`/`invoice.status` sudah ada dari PBI-M6-03.

### Backend (Models, Services, Controllers, Form Requests, Policies)
- `app/Modules/Lamaran/Services/SeleksiPelamarService.php` (`ubahStatus`): tolak `Accepted` kedua pada lowongan yang sama, kunci baris lowongan, dan tolak penerimaan bila lowongan tidak `aktif`/terhapus.
- `app/Modules/Lamaran/Services/KonfirmasiLamaranService.php` (`konfirmasi`): kunci baris lowongan, tolak lowongan tidak `aktif`/terhapus, tolak bila lowongan sudah punya proyek aktif (proyek `Dibatalkan` tidak dihitung).
- `app/Modules/Lamaran/Services/UndanganLowonganService.php` (`kirim`, `respons`): undangan ditolak bila lowongan sudah punya kandidat diterima atau proyek aktif; payload pengundang menyertakan `user_id` untuk tautan profil.
- `app/Modules/Proyek/Services/PenyelesaianProyekService.php` (`penghalangProyek`): syarat `diterima_klien_pada` pada kiriman terbaru setiap milestone.
- `app/Modules/Proyek/Services/MilestoneService.php` (`pastikanTidakAdaUsulanMenunggu`): tolak task manual saat usulan milestone `Diajukan`/`Revisi`.
- `app/Modules/Proyek/Services/RencanaKerjaService.php` (`simpanDraf`): tolak draf bila proyek sudah memiliki milestone.
- `app/Modules/Proyek/Services/ProyekWorkspaceService.php`: flag `can.tambah_milestone` dan `can.setujui_rencana` yang menghormati usulan dan milestone yang sudah ada.
- `app/Modules/Pembayaran/Services/TagihanEscrowService.php` (`batalkanOlehKlien`): tolak pembatalan setelah jatuh tempo. Perubahan pendukung di berkas yang sama: `dapatDiarsipkan()`, filter status pada `daftarUntuk()`, dan penutupan lamaran saat proyek dibatalkan (`batalkan`).
- `app/Modules/Pembayaran/Controllers/TagihanController.php`: `izin.batal` menghormati jatuh tempo, `dapat_disetor`/`dapat_diarsipkan` per baris, serta filter `status` pada daftar tagihan (nilai di luar enum diabaikan).
- `app/Modules/Analitik/Services/AnalitikService.php` (`escrowRingkasan`): perputaran escrow dari tagihan yang disetor.

### Frontend (Pages, Components, Types)
- `resources/js/pages/tagihan/show.tsx`: tombol batal hanya dirender bila `izin.batal`.
- `resources/js/pages/tagihan/index.tsx`: kolom/penanda setor dan arsip per baris serta pil filter status.
- `resources/js/pages/admin/analitik/index.tsx`: kartu "Perputaran escrow simulasi" menampilkan total rupiah dan jumlah tagihan.
- `resources/js/pages/proyek/show.tsx`: tombol Tambah Milestone nonaktif saat usulan sedang ditinjau.
- `resources/js/components/dynamic-island-nav.tsx`: menu **Kendala** untuk Klien dan Freelancer, menu **Tagihan** untuk Freelancer, dan jarak wedge anak menyesuaikan jumlah menu.
- `resources/js/pages/lowongan/kelola.tsx`: jumlah pelamar menjadi tautan ke daftar pelamar lowongan.
- `resources/js/pages/lamaran/undangan/buat.tsx`: tautan kembali memakai `user_id`, dan galat `freelancer_profile_id` ditampilkan.
- `resources/js/pages/lamaran/undangan/masuk.tsx`: galat penerimaan undangan ditampilkan.
- `routes/modul5.php`: alias `proyek.rencana.terapkan` dihapus; persetujuan hanya lewat `proyek.rencana.setujui`.
- Tes baru: `tests/Feature/Modul4/SatuLowonganSatuHireTest.php`, `tests/Feature/Modul5/BuktiHarusDiterimaTest.php`, `tests/Feature/Modul6/BatalHanyaSistemTest.php`.

### Dokumentasi
- `docs/modul-4.md`: catatan revisi 20 Desember 2026 pada UC-18 (satu lowongan satu Freelancer, termasuk penolakan konfirmasi UC-19).
- `docs/modul-5.md`: butir penolakan UC-23 ditambah syarat bukti terbaru sudah diterima Klien, plus catatan revisi 20 Desember 2026.
- `docs/modul-6.md`: butir UC-28 dan `3c` tentang batal setelah jatuh tempo, plus catatan revisi 20 Desember 2026 untuk pembatalan sistem dan perputaran escrow Admin.
- `log/2026-12-20-revisi-aturan-bisnis-uat.md`: log ini.

## 5. Cara Uji Manual

### Alur Normal (Happy Path)
1. **Satu lowongan satu Freelancer**: sebagai Klien, buka `/pelamar` pada lowongan dengan dua pelamar, tetapkan pelamar A `Accepted`, lalu konfirmasi sebagai Freelancer A (mode Freelance). Pastikan proyek dan tagihan terbentuk satu kali.
2. **Bukti harus diterima**: pada proyek `Berjalan`, unggah bukti untuk setiap milestone, terima setiap kiriman terbaru lewat dialog tinjauan (PBI-M5-05) hingga `diterima_klien_pada` terisi, lalu tekan **Konfirmasi Penyelesaian**. Pastikan proyek berubah menjadi `Selesai` dan pelepasan dana berjalan satu kali.
3. **Batal hanya sistem**: buat tagihan baru, lalu sebagai Klien batalkan sebelum jatuh tempo. Pastikan status menjadi `Dibatalkan` dan proyek ikut `Dibatalkan`.
4. **Perputaran escrow Admin**: sebagai Admin, buka `/admin/analitik` dengan rentang tanggal yang memuat `waktu_bayar` sebuah tagihan. Pastikan nominal dan jumlah tagihan tampil, dan ekspor CSV memuat baris "Perputaran escrow".

### Alur Gagal (Sad/Edge Path)
1. Tetapkan `Accepted` pada pelamar B di lowongan yang sudah punya pelamar A `Accepted`. Harapan: ditolak dengan pesan "Lowongan ini sudah memiliki kandidat yang diterima. Satu lowongan hanya untuk satu Freelancer." dan status pelamar B tidak berubah.
2. Tutup atau hapus lowongan, lalu konfirmasi lamaran `Accepted` yang tersisa. Harapan: ditolak dengan pesan "Lowongan sudah tidak aktif. Konfirmasi penerimaan tidak dapat diproses." Tidak ada proyek atau tagihan yang terbentuk sebagian.
3. Konfirmasi lamaran pada lowongan yang sudah punya proyek dari kandidat lain. Harapan: ditolak dengan pesan "Lowongan ini sudah memiliki proyek dari kandidat lain. Satu lowongan hanya untuk satu Freelancer."
4. Milestone `Done` dengan bukti yang belum diterima Klien, lalu tekan **Konfirmasi Penyelesaian**. Harapan: ditolak dengan pesan "Terima bukti kerja terbaru setiap milestone sebelum mengonfirmasi penyelesaian." Status proyek tetap `Berjalan`.
5. Biarkan tagihan `Belum Dibayar` melewati `jatuh_tempo`, lalu buka rincian sebagai Klien. Harapan: tombol batal tidak tampil; memanggil endpoint batal langsung ditolak dengan pesan "Batas setoran sudah lewat. Tagihan dibatalkan otomatis oleh sistem." Setelah scheduler berjalan, tagihan menjadi `Dibatalkan`.
6. Buka analitik Admin pada periode tanpa setoran. Harapan: muncul "Belum ada setoran escrow pada periode yang dipilih." dan bukan pesan integrasi lama.

## 6. Hasil Uji dan Bukti Validasi

- `php artisan test`: 644 lulus, 7 dilewati, 6.252 asersi.
- Tes baru: `SatuLowonganSatuHireTest` 6 lulus (40 asersi), `BuktiHarusDiterimaTest` 2 lulus (26 asersi), `BatalHanyaSistemTest` 3 lulus (48 asersi). `PenyelesaianProyekTest` 7 lulus, 1 dilewati.
- `npm run build` (Node 22): berhasil, 2.091 modul.
- `npm run lint` (ESLint) pada berkas yang diubah dan `./vendor/bin/pint --test`: lulus. Prettier juga lulus setelah format ulang `profil/freelancer/edit.tsx`.
- `php artisan migrate:fresh --seed` (PostgreSQL lokal): tidak dijalankan karena revisi ini tidak menambah migrasi dan database UAT tidak boleh dihapus; migrasi `catatan_revisi` dari revisi UC-20 sudah diterapkan sebelumnya.
- Perintah lain: penelusuran `git diff` atas berkas service/controller/halaman di bagian 4 untuk memastikan pesan penolakan dan status yang dihitung pada dokumen sama dengan kode.

## 7. Catatan Sisa / Ketergantungan ke Modul Lain

- **Modul 4 (Dimas)**: aturan satu lowongan satu Freelancer mengunci alur UC-18/UC-19. Bila nanti ada kebutuhan membatalkan penerimaan (`Accepted` → `Rejected`), perubahan status dan pembebasan lowongan perlu disepakati bersama PIC Modul 4 karena `proyek.lamaran_id` bersifat unik 1:1.
- **Modul 5 (Galih)**: syarat `diterima_klien_pada` bergantung pada dialog tinjauan PBI-M5-05. Proyek yang dibuat sebelum alur tinjauan dipakai harus menerima bukti terbarunya lebih dulu sebelum dapat diselesaikan.
- **Modul 6 (Satriya)**: pembatalan tagihan setelah jatuh tempo sepenuhnya bergantung pada scheduler `batalkanKedaluwarsa()`. Bila scheduler tidak berjalan, tagihan tetap `Belum Dibayar` dan tidak dapat dibatalkan siapa pun.
- **Analitik Admin**: nominal escrow memakai `invoice.total` (nominal proyek + biaya layanan Klien), sehingga angkanya bukan pendapatan platform. Pendapatan platform tetap dihitung dari komponen biaya layanan.

## 8. Batasan dan Tindak Lanjut

- **Batasan yang diketahui**: dokumen ini mencatat aturan yang sudah diterapkan di kode, bukan klaim bahwa seluruh rangkaian uji dan UAT selesai. Angka hasil uji tidak dicatat di sini dan dirujuk ke laporan induk. Analitik escrow belum memisahkan nominal proyek dari biaya layanan Klien, dan belum ada rekap pendapatan platform pada kartu tersebut.
- **Tindak lanjut / PIC / target**:
  - Dimas: konfirmasi apakah pembatalan `Accepted` perlu jalur resmi (target Sprint 2).
  - Satriya: pastikan scheduler pembatalan tagihan berjalan pada lingkungan demo UAT (target Sprint 2).
  - Galih: pertimbangkan pemisahan nominal proyek dan biaya layanan pada kartu perputaran escrow bila diminta PM (belum dijadwalkan).
