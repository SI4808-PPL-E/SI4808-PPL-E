# Pintasan Tagihan Klien

- **Tanggal**: 2026-12-20
- **Penulis**: Galih
- **Kode PBI / UC**: KE-23 / PBI-M6-03 / UC-28
- **Branch**: `feat/galih`

## 1. Prompt, Konteks, dan Interaksi

Setelah pintasan Dompet ditambahkan untuk Freelancer, pengguna meminta akses yang setara di sisi Klien.
Pada UAT berikutnya, pengguna meminta tombol **Simulasi Pembayaran** terlihat langsung di daftar Tagihan.
Pengguna juga meminta riwayat/filter pada daftar Tagihan karena halaman hanya menampilkan satu tabel tanpa penyaringan.

## 2. Konteks dan Kriteria Penerimaan

Klien menggunakan Tagihan untuk setoran escrow, bukan Dompet Freelancer. Pintasan Tagihan tampak pada akun Klien sendiri dan menu cepat Klien, tanpa muncul ketika orang lain membuka profil organisasinya.

## 3. Ringkasan

Tambahkan tautan ke `/tagihan` di Informasi Akun, Profil Organisasi milik sendiri, dan kelompok Proyek pada menu cepat Klien.
Untuk tagihan yang masih dapat disetor, tombol **Simulasi Pembayaran** membuka dialog konfirmasi di rincian. Membuka dialog tidak mengubah status tagihan; setoran tetap memakai aksi yang sudah ada.
Daftar Tagihan kini punya filter status (Semua dan setiap status invoice), jumlah hasil, serta keadaan kosong yang menjelaskan filter aktif. Filter hanya menyaring data milik pengguna sendiri.

## 4. Berkas & Tabel yang Berubah

- `resources/js/pages/settings/profile.tsx`
- `resources/js/pages/profil/klien/show.tsx`
- `resources/js/components/dynamic-island-nav.tsx`
- `resources/js/pages/tagihan/{index,show}.tsx`, `TagihanController.php`, dan `TagihanEscrowTest.php`
- Payload rincian dan daftar mendapat penanda untuk pintasan simulasi. Database, aturan setoran, dan izin akses tidak berubah.

## 5. Cara Uji Manual

1. Login sebagai Klien. Buka Informasi Akun, pilih **Tagihan**, dan periksa daftar tagihan sendiri.
2. Ulangi lewat Profil Organisasi sendiri dan **JM > Proyek > Tagihan**.
3. Buka profil organisasi itu sebagai pengguna lain. Pastikan tombol Tagihan pribadi tidak muncul.
4. Pilih **Simulasi Pembayaran** pada tagihan yang belum dibayar dan belum jatuh tempo. Pastikan dialog membuka total setoran virtual. Konfirmasi pada data UAT dan cek status tagihan **Dana Ditahan** serta proyek **Berjalan**.

## 6. Hasil Uji dan Bukti Validasi

- `php artisan test --filter='TagihanEscrowTest|ArsipTagihanTest|Klien.*ProfileTest|ProfileTest'`: 87 lulus, 956 asersi.
- Build Node 22, ESLint berkas yang diubah, dan `git diff --check` lulus.
- Pemeriksaan visual lewat sesi Klien diserahkan ke UAT.
- Regresi tindakan simulasi, arsip, dan dompet: 78 lulus, 733 asersi. Pint untuk PHP terkait lulus.
- Filter status daftar tagihan: `TagihanEscrowTest` 30 lulus, 372 asersi, termasuk penyaringan status dan penolakan filter tidak valid.

## 7. Catatan Sisa / Ketergantungan ke Modul Lain

Pintasan memakai rute Tagihan Modul 6 yang sudah ada dan tidak membuka akses tagihan pengguna lain.

## 8. Batasan dan Tindak Lanjut

Perubahan lokal; belum di-commit atau dipush.
