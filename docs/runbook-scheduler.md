# Runbook Laravel Scheduler

`composer run dev` menjalankan server web, worker queue, logger, dan Vite. Worker queue bukan scheduler. Jika perlu menguji otomatisasi lokal, jalankan `php artisan schedule:work` di terminal terpisah yang menggunakan lingkungan dan database QA, bukan database harian.

Pada staging atau produksi, konfigurasikan satu runner untuk menjalankan `php artisan schedule:run` setiap menit dari direktori rilis aktif, dengan PHP dan konfigurasi yang sama dengan aplikasi web. Jika platform sudah mengelola scheduler, jangan tambahkan cron kedua. `withoutOverlapping()` membantu mencegah run bertumpuk; jangan mengandalkannya untuk runner ganda yang memakai cache terpisah.

## Verifikasi staging

1. Jalankan `php artisan schedule:list` untuk memeriksa pendaftaran dan waktu berikutnya. Perintah ini tidak menjalankan tugas.
2. Gunakan fixture staging yang disiapkan untuk pengujian: Lamaran `Accepted` lewat batas konfirmasi, Tagihan menunggu setoran yang lewat jatuh tempo, dokumen yang perlu ditandai, dan satu entri cleanup untuk file privat sintetis.
3. Biarkan scheduler platform menjalankan jadwalnya. Simpan bukti waktu dan hasil tiap tugas. Verifikasi Lamaran ditutup, Tagihan dan Proyek dibatalkan sesuai aturan, dokumen ditandai tanpa dihapus, dan file QA beserta entri cleanup hilang.
4. Jika status tidak berubah, periksa log, lingkungan runner, koneksi database/cache, dan akses ke disk privat. Scheduler yang muncul di daftar saja belum membuktikan runner berfungsi.

Sumber jadwal: `routes/console.php`. Lamaran dan Tagihan diperiksa per menit; penandaan dokumen dan cleanup file privat setiap lima menit.
