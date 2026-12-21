# Pintasan Dompet Freelancer

- **Tanggal**: 2026-12-20
- **Penulis (PIC)**: Galih
- **Kode PBI / UC**: KE-27 / PBI-M6-04 / UC-30
- **Branch**: `feat/galih`

## 1. Prompt, Konteks, dan Interaksi

- Pengguna melihat halaman Edit Profil saat UAT dan menanyakan Dompet.
- Setelah rute yang sudah ada ditemukan, pengguna menyetujui penambahan pintasan menu cepat.
- Pengguna kemudian meminta tombol Dompet terlihat langsung di Edit Profil, tanpa membuka menu cepat.

## 2. Konteks dan Kriteria Penerimaan

- Dompet virtual sudah terdaftar di `/dompet`, tetapi menu cepat Freelancer tidak menyertakannya.
- Acuan: `docs/modul-6.md`, UC-30.
- Freelancer dapat membuka Dompet dari menu cepat. Peran lain tidak mendapat pintasan Dompet Freelancer.

## 3. Ringkasan

Tambahkan **Dompet** di kelompok **Proyek** pada menu cepat Freelancer dan di deretan aksi Edit Profil.

## 4. Berkas & Tabel yang Berubah

- Frontend: `resources/js/components/dynamic-island-nav.tsx` dan `resources/js/pages/profil/freelancer/edit.tsx`.
- Backend, rute, izin akses, dan database tidak berubah.

## 5. Cara Uji Manual

1. Login sebagai Freelancer, buka Edit Profil, lalu pilih **Dompet** di samping **Pengaturan Akun**. Ulangi lewat **JM > Proyek > Dompet**.
2. Pastikan `/dompet` menampilkan saldo dan riwayat; akun tanpa transaksi menampilkan saldo nol.
3. Sebagai Klien, buka kelompok Proyek dan pastikan pintasan Dompet tidak muncul.

## 6. Hasil Uji dan Bukti Validasi

- `php artisan test --filter='DompetTest|FreelancerProfileTest'`: 70 lulus, 597 asersi.
- `npm run build` pada Node 22 dan ESLint terarah lulus. Prettier menemukan selisih format bawaan pada Edit Profil di luar blok aksi yang ditambahkan.
- UAT menu menggunakan sesi akun berhak belum diverifikasi.

## 7. Catatan Sisa / Ketergantungan ke Modul Lain

Menggunakan rute dan otorisasi Modul 6 yang sudah ada. Pelepasan dana tidak diubah.

## 8. Batasan dan Tindak Lanjut

Perubahan lokal; belum di-commit atau dipush.
