# Runbook k6 JobMate

Gunakan profil ini untuk membandingkan runtime lokal dan mendeteksi antrean. Ini bukan uji kapasitas produksi. Runner hanya mendengarkan `127.0.0.1`, membuat database PostgreSQL baru bernama `jobmate_k6_*_uji`, lalu mematikan server setelah run. Runner tidak menerima URL deployment dan tidak menjatuhkan database. Hapus database QA lama melalui prosedur DBA jika diperlukan.

## Jalankan di QA lokal

Prasyarat: Python 3, PHP 8.4, PostgreSQL lokal dengan role QA yang dapat membuat database, hasil `composer install`, manifest dari `npm run build`, serta k6 2.4.0 atau versi kompatibel. OPcache diperlukan untuk profil `on`. Runner memakai `DB_USERNAME`, `DB_PASSWORD`, dan `DB_PORT` dari environment atau `.env`; gunakan kredensial QA lokal dan jangan hubungkan runner ke database remote.

```bash
python tests/Load/run.py smoke
python tests/Load/run.py arrival --opcache off
python tests/Load/run.py arrival --opcache on
```

Gunakan `--k6` jika binary tidak ada di `PATH`, atau `--port` untuk empat port lokal yang berbeda. Jangan jalankan perbandingan kinerja secara bersamaan. Runner memastikan status OPcache benar pada semua proses PHP sebelum menembakkan beban. Password acak dipakai untuk login QA per VU dan tidak disimpan di artefak. Output `summary.json` dan log ada di direktori QA yang dicetak runner, di dalam metadata Git.

- `smoke`: tiga VU, enam halaman per VU. Uji gagal bila salah satu dari 15 kombinasi rute/peran tidak mendapat sampel atau halaman Inertia tidak sukses.
- `arrival`: target **6 request baca/detik selama 25 detik**, maksimal 24 VU. Login terjadi sebelum fase terukur. Tingkat drop dan p95 diuji masing-masing terhadap `0` dan `2.000 ms`. Ini batas diagnostik QA, bukan SLO. Exit k6 `99` berarti batas uji tidak tercapai, termasuk saat respons yang selesai semuanya 200 tetapi sebagian iterasi tidak bisa dimulai.
- Baca `dropped_iterations` bersama p95 `qa_http_ms`, `qa_app_ms`, `qa_sql_ms`, tingkat kegagalan baca, dan `route_samples` dari ringkasan. Profil `arrival` melaporkan distribusi rute yang benar-benar dijalankan; hanya `smoke` menjamin cakupan semua rute. Bandingkan latensi hanya jika jumlah drop dan distribusi rutenya sebanding. Durasi PHP dan SQL bukan pengukuran antrean yang presisi.

## Sebelum uji staging

Periksa OPcache di runtime yang menerima HTTP (misalnya PHP-FPM), bukan hanya output `php -i` CLI. Konfirmasi cache aktif, tidak penuh atau sering restart, serta proses memuat artefak rilis terbaru setelah deploy. Catat jumlah worker, antrean/backlog, CPU, memori, dan koneksi database. Bandingkan run berulang dengan fixture dan beban yang sama sebelum mengubah jumlah worker, indeks, atau konfigurasi cache.

Runner ini sengaja tidak menargetkan staging. Untuk uji staging gunakan konfigurasi terpisah yang ditinjau tim, data sintetis, batas lalu lintas yang disepakati, dan telemetri staging. Skenario baca tidak menguji konkurensi atau integritas transaksi escrow; jalankan pengujian PostgreSQL konkurensi terpisah.

Untuk mengukur navigasi dan tata letak di Chromium, gunakan [smoke browser](runbook-browser-smoke.md) yang memakai fixture QA yang sama.
