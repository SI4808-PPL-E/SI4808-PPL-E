# Runbook pilot Renovate

Konfigurasi di [`renovate.json`](../renovate.json) **nonaktif secara default**. Tidak perlu menginstal GitHub App atau mengubah workflow untuk melakukan evaluasi lokal. Bukti audit awal ada di [log Renovate](../log/2026-12-16-audit-renovate.md).

## Pemeriksaan lokal

Gunakan Renovate 45.38.0 dan runtime yang didukung tool (misalnya Node 24.22.3). Runtime tersebut terpisah dari Node 22 JobMate. Dari root repo, dengan executable Renovate pada `PATH`:

```bash
renovate-config-validator --strict renovate.json
RENOVATE_CONFIG_FILE=renovate.json RENOVATE_ENABLED=true \
  RENOVATE_ALLOW_SCRIPTS=false renovate --platform=local --dry-run=lookup --onboarding=false
```

Override `RENOVATE_ENABLED=true` hanya untuk lookup lokal, bukan untuk worker GitHub. Tanpa token GitHub, lookup tidak mencakup semua Action dan runtime, tetapi ekstraksi, aturan image PostgreSQL, dan deteksi URL Lottie dapat diperiksa. Lookup tidak menjalankan resolver atau membuktikan kandidat bisa diinstal. Jangan menaruh token di config atau log.

## Sebelum aktivasi

1. PM menetapkan jalur Jira, format judul/commit, dan izin branch bot yang sesuai dengan [aturan proyek](00-aturan-pengembangan.md). Jangan membuka PR Renovate dengan judul default sampai aturan tersebut terpenuhi. Pastikan konfigurasi dibaca dari branch default; target PR tetap `develop`.
2. Pilih GitHub App atau worker yang dikelola tim dan review aksesnya hanya untuk repositori yang dibutuhkan. Pertahankan branch protection dan required checks. Jika repositori sudah menjalankan bot dependensi lain, koordinasikan agar tidak membuka PR yang sama.
3. Ubah `enabled` setelah keputusan tersebut. Jangan aktifkan automerge. Persetujuan dari Dependency Dashboard berlaku untuk kandidat rutin dan dikonfigurasi juga untuk alert kerentanan. PR reguler dibatasi tiga terbuka dan satu per jam; alert kerentanan GitHub dapat diproses di luar batas reguler, jadi tetap tinjau dashboard dan pengaturan alert.

## Review kandidat

- Mulai dari satu kelompok update. PR mayor harus ditinjau terpisah; patch/minor untuk React, Inertia, Vite, dan Three.js dikelompokkan bersama paket terkait. Periksa changelog untuk Three.js atau paket `0.x`, karena kenaikan minor dapat mematahkan kompatibilitas.
- Pastikan perubahan Action tetap memakai SHA, image PostgreSQL tetap seri 16, dan Node CI tetap seri 22. PHP ditangani terpisah; standar runtime PHP 8.4.1+ tidak berubah. Jangan mengganti digest atau versi runtime di workflow tanpa proses review PM.
- Jalankan `composer install`, `composer check-platform-reqs`, `npm ci` pada Node 22, lint/build, regresi SQLite, dan job PostgreSQL 16. Jalankan smoke browser untuk update UI. Untuk Lottie, periksa bahwa file yang disediakan CDN tersedia dan animasi serta kontrolnya masih bekerja; custom manager hanya melacak versi.
- Untuk menghentikan pilot, kembalikan `enabled` ke `false` melalui PR terpisah dan tinjau PR bot yang sudah ada. Jangan mengubah workflow atau branch protection untuk melewati pemeriksaan.
