# Pilot Laravel Pulse

Pulse nonaktif secara default dan tidak didaftarkan di produksi, sekalipun `PULSE_ENABLED=true`. Pilot dibatasi ke `local`, `testing`, dan `staging`. Jangan gunakan data produksi selama pilot.

1. Di staging, batasi akses ke jaringan operasional internal, termasuk endpoint Livewire yang digunakan dashboard, dan pastikan environment memakai `APP_ENV=staging`. Jalankan migrasi Pulse secara terpisah pada database staging menggunakan role migrator:

   ```bash
   php artisan migrate --path=vendor/laravel/pulse/database/migrations --force
   ```

2. Tetapkan `PULSE_ENABLED=true`, bangun ulang cache konfigurasi dan rute, lalu restart proses web/queue yang berumur panjang. Buka `/pulse` dengan Admin aktif. Uji juga guest, Klien, Freelancer, dan Admin nonaktif: semuanya harus ditolak, termasuk ketika sesi tidak lagi berhak saat dashboard melakukan refresh Livewire. Uji melalui URL HTTPS staging; jangan menyimpan cookie atau snapshot Livewire dalam laporan.
3. Pilot merekam rute lambat (ambang awal `PULSE_SLOW_REQUESTS_THRESHOLD=1000` ms), kelas exception tanpa lokasi, dan aktivitas antrean non-`sync`. Recorder request keluar, SQL, key cache, dan metrik per pengguna tidak diaktifkan. Gunakan data sintetis dan periksa hasil sebelum memperluas cakupan. Jangan menyalin webhook atau data privat ke telemetri.
4. Bandingkan workload yang sama saat Pulse mati/hidup; catat latensi dan ukuran tabel Pulse. Pilot memakai ingest database bawaan dan retensi bawaan tujuh hari; pantau pertumbuhan dan pemangkasan. Verifikasi Scheduler melalui [runbook terpisah](runbook-scheduler.md).

Untuk menghentikan pilot, tetapkan `PULSE_ENABLED=false`, bangun ulang cache konfigurasi dan rute, lalu restart proses terkait. Pastikan `/pulse` tidak tersedia lagi. Menonaktifkan pilot tidak menghapus tabel atau rekaman; tangani retensi atau penghapusan melalui prosedur DBA terpisah.
