# Audit P2 - Gitleaks JobMate

## Temuan

1. **Seeder demo masih memuat enam literal password.** Pemeriksaan khusus menemukan enam lokasi pada tiga seeder (Lowongan, Workspace, Escrow), dan 31 kecocokan historis. Jumlah itu menghitung lokasi/kemunculan, bukan jumlah password unik atau kredensial produksi. Guard lingkungan dari P2 membatasi seeder ke `local`/`testing`, tetapi tidak mengeluarkan literal dari source. Gunakan fixture yang tidak bergantung pada password bersama di source; bila ada bukti akun demo pernah dibuat di lingkungan yang bisa diakses pihak lain, tinjau akun tersebut dan cabut atau rotasi aksesnya. Audit tidak terhubung ke lingkungan itu.
2. **Pola ignore belum mencakup beberapa varian dotenv.** `git check-ignore` mengonfirmasi `.env`, `.env.backup`, dan `.env.production` diabaikan, tetapi `.env.local`, `.env.staging`, `.env.testing`, dan `.env.production.local` tidak. Berkas tersebut tidak ditemukan di worktree; hanya `.env.example` muncul dalam inventaris path dotenv historis. `APP_KEY` di template kosong. Rekomendasi: abaikan varian dotenv secara default, kecualikan template dan fixture yang ditinjau secara eksplisit, lalu uji dengan `git check-ignore`.
3. **Satu kecocokan standar di histori adalah false positive.** Rule `generic-api-key` menunjuk contoh opsi pada dokumentasi `.agents/skills/forms-inputs-checkout/references/principle-cards.md:574` di commit `3fb8da94`. Konteksnya contoh antarmuka, bukan konfigurasi rahasia. Tidak diperlukan perubahan histori atau allowlist global.

## Cakupan dan bukti

- Gitleaks 8.30.1 (WSL), SHA-256 arsip rilis cocok dengan checksum upstream. Default scan: **748 file** terlacak dan file baru yang tidak diabaikan Git dalam snapshot worktree; **0 kecocokan**. Scan histori menggunakan `--all --full-history -m` pada repo tidak shallow; Gitleaks melaporkan **244 commit dipindai** dan **1 kecocokan**. Inventaris Git saat audit memiliki 66 ref dan 313 commit terjangkau; hitungan inventaris bukan hitungan patch Gitleaks.
- Scan ulang memakai ruleset default dan dua aturan tambahan: literal `APP_KEY` Laravel dan literal `Hash::make()` di seeder. Hasil worktree **6 kecocokan**, histori **32 kecocokan** (31 seeder + 1 dokumentasi). Tidak ada kecocokan literal `APP_KEY`. Kedua aturan tambahan menangkap contoh sintetis pada uji kontrol.
- Scan memakai `--redact=100` dan laporan template yang hanya menyimpan rule, path, baris, dan commit. Artefak lokal: `.git/jobmate-design-upstreams/gitleaks-p2/`, termasuk `scan.py`, `jobmate.toml`, serta ringkasan metadata. Tidak ada nilai rahasia yang dicatat atau kredensial yang dicoba terhadap layanan.
- Scope tidak meliputi `.env` lokal yang diabaikan Git, secret GitHub Actions/staging/produksi, database, ref yang tidak tersedia lokal, isi arsip bertingkat, atau artefak build. Tidak ada indikasi kebocoran kredensial produksi yang terkonfirmasi **dalam cakupan ini**. Tidak ada perubahan kode, CI, database, atau histori Git.

## Urutan tindak lanjut

1. Rapikan batas `.gitignore` untuk varian dotenv dan pisahkan konfigurasi fixture dari kredensial operasional.
2. Usulkan scan Gitleaks pada PR dengan binary/Action terpin dan output metadata tersamar. Mulai dengan audit perubahan PR agar temuan historis yang sudah ditriase tidak menghalangi merge; jadwalkan pemindaian histori secara terpisah. Koordinasikan perubahan workflow dan required checks dengan PM.
3. Bila ditemukan secret operasional pada audit berikutnya, cabut atau rotasi dulu, lalu tinjau jejak penggunaan. Penulisan ulang histori bukan langkah default.

## Tindak lanjut implementasi

- `.gitignore` sekarang mengabaikan `.env` dan `.env.*`, dengan pengecualian `.env.example`. Delapan pemeriksaan `git check-ignore` lulus, termasuk varian di direktori bertingkat. Ignore tidak menghapus data yang telah masuk Git.
- Tiga seeder demo tidak lagi memiliki password literal. Akun baru mendapat password acak per akun secara default. Untuk login manual di QA terisolasi, `JOBMATE_DEMO_PASSWORD` bisa diberikan melalui konfigurasi lokal yang tidak dikomit. Guard `local`/`testing` dan perilaku `firstOrCreate` tetap berlaku; akun lama tidak dirotasi.
- `.gitleaks.toml` memperluas aturan bawaan dengan dua aturan JobMate tanpa allowlist baru. Untuk pemeriksaan sebelum commit: `gitleaks git --staged --redact=100 --config .gitleaks.toml .`. Scan ulang snapshot worktree: **752 file, 0 kecocokan**. Catatan histori di atas tetap berlaku; tidak ada rewrite atau suppress.
- PostgreSQL QA baru berhasil menjalankan migrasi dan seeder demo. Tes terarah: **6 lulus (21 asersi)**, termasuk password acak per akun, password QA yang dikonfigurasi, dan re-seed tanpa rotasi. Database harian tidak disentuh.
- SQLite penuh: **549 lulus, 7 dilewati (4.590 asersi)**. Pint, ESLint, dan build Vite lulus; peringatan chunk di atas 500 kB tetap ada.
- Belum ada workflow atau required check Gitleaks baru; konfigurasi lokal siap dipakai ulang.
