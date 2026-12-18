# Rekonsiliasi Utang Teknis JobMate - Pekan 1

Baseline: `origin/develop` `b949f8d` dan `origin/main` `6d73c95` memiliki tree yang sama saat diperiksa. Daftar ini untuk koordinasi PR, bukan persetujuan rilis.

## Hasil pembandingan worktree

Ada 317 path yang diperiksa: 157 perubahan pada path terlacak terhadap `HEAD` lokal dan 160 file tak terlacak. Angka ini tidak sama dengan jumlah baris `git status --untracked-files=normal`, yang mengelompokkan direktori. Isi pembanding adalah `origin/develop`.

- **22 identik dengan remote** (normalisasi CRLF untuk teks): antara lain migrasi KE-32, beberapa kelas Rencana Kerja dan KE-20, seeder demo, konfigurasi Gitleaks, dan pengaman target PostgreSQL. Jangan kirim ulang.
- **30 berbeda di kedua sisi:** di antaranya stylesheet aplikasi, workflow, lockfile, profil, verifikasi, escrow, dan workspace proyek. Bandingkan per hunk bersama PIC sebelum mengambil paket.
- **263 perubahan belum teridentifikasi sebagai duplikat atau perubahan dua sisi:** termasuk penambahan lokal, audit, prototipe, dan pekerjaan lain. Angka ini bukan jumlah tiket atau file yang harus dikirim.
- **2 penghapusan lokal, file masih ada di remote:** skill desain lokal dan `DashboardService` pada Shared. Jangan menerapkan penghapusan dari inventaris.

Ulangi dengan `git fetch origin`, `git diff --name-only HEAD`, `git ls-files --others --exclude-standard`, dan `git diff --name-only HEAD origin/develop`. Bandingkan file tak terlacak yang path-nya ada di remote juga, termasuk migrasi. Jangan mengunggah inventaris mentah yang bisa memuat artefak lokal atau data QA.

## Paket yang sudah masuk

- **P1/P2:** dokumentasi baseline P2 dan Renovate nonaktif (#61, #62); patch lockfile (#64, #69, #70); guard seeder, header unduhan privat, dan pin Actions (#71); gate PostgreSQL 16 (#72); penyelesaian KE-20 dan tes escrow lintas modul (#74, #75).
- **M5 di luar paket utang ini:** Rencana Kerja KE-32 (#76, #77). Versi lokal dari file yang sama tidak otomatis identik; ambil perubahan lanjutan hanya bila ada scope baru yang disetujui.
- Runbook dan log k6, Pulse, serta Lighthouse sudah tersedia. Itu bukti audit lokal, bukan bukti bahwa runner, pilot, atau patch aplikasi sudah terkirim. Dokumen P2 juga mencatat angka advisori historis; periksa lockfile commit kandidat untuk status terkini.

## Antrean paket dan pemilik usulan

- **Dokumentasi rekonsiliasi (pekan 1, [KE-33](https://satriyapradnya.atlassian.net/browse/KE-33)):** Galih; reviewer lintas modul. Scope inventaris, pemetaan tiket, dan log; jangan kirim dokumen P0/P1 lama sebagai klaim implementasi.
- **P0 ikon publik (pekan 1, [KE-34](https://satriyapradnya.atlassian.net/browse/KE-34)):** Galih; reviewer UI/PM. Kandidat dari `b949f8d` hanya mengambil aturan font dan scope Beranda, Masuk, Daftar. Tidak mengambil perombakan stylesheet, perbaikan kontras/navigasi, preload Admin, atau metadata Beranda.
- **P0 indeks + query (pekan 2):** Dimas/Dawai untuk Lamaran/Lowongan, Satriya untuk Kendala. Tinjau indeks ekuivalen dan deployment sebelum memisahkan migrasi dari perubahan query. Petakan dengan PIC; jangan tempelkan tiket fitur lama tanpa persetujuan.
- **P1 K04 Proyek-Lamaran (pekan 2):** Dimas + Galih, terkait kontrak KE-19. Preflight data dan pertahankan `NULL`; konfirmasi dengan PIC apakah KE-19 atau tiket perbaikan baru. **K05 induk-balasan Diskusi:** Galih, terkait KE-21; PR terpisah dengan uji referensi lintas proyek, upgrade, dan rollback.
- **P1 Dashboard/Deptrac dan cleanup privat:** Galih + Noval untuk scope Dashboard; Rafsan, Noval, dan Satriya untuk jalur file domain masing-masing. Isolasi kontrak per modul, lalu cocokkan dengan perilaku remote. Perubahan Deptrac/Larastan belum menjadi gate wajib. Nomor teknis belum dikonfirmasi.
- **P0 harness dan P2 operasional (pekan 3-4):** Galih + penanggung jawab staging yang ditetapkan PM. Port k6/browser terpisah, audit lockfile kandidat, uji HTTPS/private download, restore, eksekusi Scheduler, dan UAT. Pulse opsional; ajukan terpisah setelah konfirmasi dependensi. Implementasi produksi/aktivasi Renovate bukan bagian pekan 1.

## Handoff

Ajukan dokumentasi dan ikon sebagai dua PR berurutan dari checkout bersih, masing-masing dengan tiket resmi, scope, dan satu approval tercatat. Jangan dorong kandidat kedua ke branch anggota saat PR pertama masih terbuka. Ketika satu PR selesai, cek ulang diff terhadap `origin/develop`; worktree harian tidak perlu di-pull, di-reset, atau di-stash massal. Review/UAT dan CI kandidat masih menunggu PR.
