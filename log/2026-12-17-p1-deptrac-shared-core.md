# KE-38 / P1 - Aturan Deptrac SharedCore

## 1. Prompt, Konteks, dan Interaksi

Galih meminta pemeriksaan batas Shared setelah pemindahan Dashboard KE-37. Baseline checkout terpisah: `origin/develop` `3a0c68b`.

## 2. Konteks dan Kriteria Penerimaan

SharedCore tidak boleh bergantung pada modul fitur. Uji harus menunjukkan aturan lulus pada baseline sempit, mendeteksi contoh dependensi terlarang, dan menyebutkan batas cakupannya.

## 3. Ringkasan

Tambahkan aturan Deptrac lokal untuk `Shared/{Services,Models,Enums}`. Tidak ada daftar pengecualian, baseline pelanggaran, gate CI, atau perubahan dependensi aplikasi.

## 4. Berkas & Tabel yang Berubah

Konfigurasi `deptrac.shared.yaml`, panduan `docs/deptrac-shared-core.md`, pemetaan tiket teknis, dan log ini. Tidak ada perubahan kode runtime, skema, atau data.

## 5. Cara Uji Manual

Ikuti panduan dari akar checkout. Gunakan `debug:layer SharedCore` untuk memeriksa token lapisan dan `--report-uncovered` untuk melihat dependensi di luar aturan. Jalankan kontrol negatif hanya pada checkout QA terpisah.

## 6. Hasil Uji dan Bukti Validasi

- Deptrac `4.7.3`, PHP `8.4.19`: SharedCore berisi 8 token. Baseline keluar `0`: 0 pelanggaran, 0 dilewati, 80 diizinkan, 1.338 uncovered, 0 warning dan 0 error analyzer.
- Fixture `DeptracBoundaryProbe` di SharedCore yang bergantung pada `DashboardService` keluar `1`, tepat 1 pelanggaran. Fixture dihapus; analisis ulang kembali ke 0.
- Diagnostik seluruh `Shared` keluar `1` dengan 2 pelanggaran nyata, keduanya dari `PengumumanPolicy` menuju enum modul Pengumuman. Konfigurasi diagnostik tidak ikut paket.

## 7. Catatan Sisa / Ketergantungan ke Modul Lain

Task teknis `KE-38`. Perlu review Rafsan untuk batas Dashboard dan Satriya bila cakupan diperluas ke policy Pengumuman.

## 8. Batasan dan Tindak Lanjut

Hasil ini bukan bukti bahwa semua coupling lintas modul hilang. Tes aplikasi tidak diulang karena paket hanya konfigurasi analyzer dan dokumentasi. Worktree dan database harian tidak disentuh.
