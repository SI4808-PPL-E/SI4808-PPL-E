# Smoke Browser JobMate

Runner ini menguji Dashboard Admin, Klien, dan Freelancer serta pembukaan formulir Registrasi lewat keyboard. Formulir tidak dikirim. Launcher memakai fixture sintetis PostgreSQL QA dan server loopback yang sama dengan [runner k6](runbook-k6.md). Ini bukan uji staging dan tidak dijalankan sebagai gate CI.

## Jalankan dari checkout QA

Prasyarat: Python 3, PHP 8.4, PostgreSQL lokal dengan role yang dapat membuat database QA, Node 22, `composer install`, `npm ci`, dan `npm run build`. Gunakan kredensial database QA lokal seperti pada runbook k6. Contoh Bash untuk memasang Playwright di luar dependensi aplikasi:

```bash
tool_dir="$(mktemp -d)"
npm install --prefix "$tool_dir" playwright@1.56.1
node "$tool_dir/node_modules/playwright/cli.js" install chromium
python tests/Load/run.py browser \
  --opcache on --port 19480 \
  --playwright-module "$tool_dir/node_modules/playwright"
```

Mode `browser` tidak membutuhkan k6. Launcher mencetak direktori `jobmate-load-*` di metadata Git; `summary.json` berisi versi, konfigurasi, dan sampel, bukan password, cookie, atau isi halaman. Server berhenti setelah run; database QA tidak dihapus otomatis.

## Cara membaca hasil

- Chromium headless, viewport **390 x 844 CSS px**, DPR 1, tema terang, tanpa throttling tambahan. Setiap sampel memakai konteks baru, HTTP cache dinonaktifkan, dan service worker diblokir. Dashboard login sebelum pengukuran navigasi Dashboard; Registrasi diukur sebagai tamu sebelum interaksi.
- Tiga sampel terpisah per rute/peran. Ambil LCP Dashboard dan CLS Registrasi setelah dokumen selesai dimuat, heading tampil, dan jendela observasi empat detik berlalu. CLS memakai jendela sesi terbesar dan mengabaikan pergeseran setelah input pengguna. Sampel CLS dapat bernilai nol.
- Pemeriksaan gagal bila halaman salah, peran Dashboard tidak sesuai, LCP tidak tercatat, atau formulir Registrasi tidak dapat dibuka dan diisi. Nilai LCP/CLS dilaporkan tanpa batas lulus performa.
- Bandingkan hanya pengukuran dengan runtime, versi browser, viewport, dan akses jaringan serupa. Aset eksternal yang diminta aplikasi tetap dapat dimuat. Hasil tidak setara dengan Lighthouse ber-throttling atau metrik pengguna produksi.
