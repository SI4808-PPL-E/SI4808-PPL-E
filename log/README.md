# Catatan Perubahan, Prompt, dan Interaksi

Folder ini digunakan oleh setiap anggota tim untuk mencatat perubahan kode dan
proses pengembangannya sebelum melakukan merge Pull Request ke branch `develop`.
Log ini menjadi sumber bukti untuk evaluasi sprint dan penyusunan laporan akhir.

## Aturan Pengisian Log
1. Setiap pengerjaan PBI wajib membuat satu berkas log baru di folder ini.
2. Format penamaan berkas: `YYYY-MM-DD-<kode-pbi>-<nama-singkat>.md`  
   Contoh: `2026-10-31-pbi-m1-01-profil.md`
3. Salin isi template dari `log/TEMPLATE.md` ke berkas log Anda.
4. Berkas log ini wajib disertakan dalam commit dan Pull Request PBI terkait.
5. Reviewer PR wajib memverifikasi bahwa berkas log sudah terisi dengan benar sebelum memberikan *Approval*.
6. Untuk pekerjaan yang dibantu AI, isi bagian **Prompt, Konteks, dan Interaksi**
   secara berurutan. Catat prompt substantif, konteks yang diberikan, hasil atau
   keputusan penting, tindakan yang dilakukan, dan bukti validasinya.
7. Jangan mencatat password, token, API key, data pribadi, atau rahasia proyek.
   Jika prompt memuat data sensitif, tulis `[REDACTED]` dan jelaskan jenis data
   yang disamarkan.
8. Jangan mengarang isi interaksi yang tidak tersedia. Jika log dibuat setelah
   pekerjaan selesai, tandai bagian tersebut sebagai `Tidak terdokumentasi`
   dan jelaskan keterbatasannya.

## Cakupan Log

Setiap entri minimal menjawab:

- **Mengapa** perubahan diperlukan (PBI, konteks, dan kriteria penerimaan).
- **Apa** yang diminta dan diputuskan (prompt, klarifikasi, serta keputusan teknis).
- **Bagaimana** perubahan diterapkan (berkas, migrasi, dan alur yang berubah).
- **Bagaimana** perubahan diverifikasi (uji normal, uji gagal, dan hasil perintah).

Bagian prompt dan interaksi boleh ditulis ringkas, tetapi urutannya harus
dipertahankan. Jika transkrip lengkap disimpan di tempat lain, cantumkan lokasi
atau tautannya pada log PBI.

## Acuan PBI Saat Ini

Pembagian PIC, modul, scope, dan sprint mengikuti [Proposal JobMate V02](../Proposal_Jobmate/Kelompok%20B_B%20Proposal%20PPL_V02.md); nomor Jira terbaru ada di [aturan pengembangan](../docs/00-aturan-pengembangan.md). Hanya ada 2 sprint pengembangan; Sprint 0 adalah persiapan. Log lama adalah bukti historis implementasi, bukan sumber pemetaan PBI terbaru. Nomor lama KE-24 pada log M6-02 merujuk PBI yang kini memakai KE-22.
