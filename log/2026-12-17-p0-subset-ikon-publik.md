# KE-34 - P0 Subset Ikon Halaman Publik

## 1. Prompt, Konteks, dan Interaksi

Galih meminta pelaksanaan pekan 1. Subset ikon dipilih sebagai PR pertama yang tidak mengubah domain. Audit Lighthouse sebelumnya melaporkan font ikon penuh pada kunjungan publik.

## 2. Konteks dan Kriteria Penerimaan

Beranda, Masuk, dan Daftar tidak menarik font ikon penuh saat membuka halaman. Ligature terlihat sebagai ikon, bukan teks mentah. Halaman di luar scope tetap memakai font default.

## 3. Ringkasan

Tambahkan font subset dan scope di root tiga halaman React. Tidak mengubah aturan akses, navigasi, tema, aset Admin, HTML global, atau dependensi.

## 4. Berkas & Tabel yang Berubah

`resources/css/app.css`, `resources/js/pages/welcome.tsx`, `resources/js/pages/auth/login.tsx`, `resources/js/pages/auth/register.tsx`, dan log ini. Tidak ada perubahan skema.

## 5. Cara Uji Manual

Build `origin/develop` dan kandidat dengan Node 22 secara terpisah. Dengan Chrome DevTools, nonaktifkan cache dan kunjungi `/`, `/login`, dan `/register` pada lebar 390/1440 px. Filter request font dari `fonts.gstatic.com`; bandingkan transfer dan pastikan ikon tidak tampil sebagai teks. Jika menambah ligature baru, regenerasi subset via `icon_names` dan ulangi pengukuran.

## 6. Hasil Uji dan Bukti Validasi

- CDP `encodedDataLength`, baseline vs kandidat: Beranda 1.148.200 ke 8.613-8.614 byte; Masuk dan Daftar 1.147.238 ke 8.614 byte. Enam kombinasi rute/lebar masing-masing HTTP 200 sebelum dan sesudah. Jumlah ikon terlihat sama, dan tidak ada ligature terlihat yang meluber melampaui ambang lebar pemeriksaan.
- `Tests: 7 skipped, 526 passed (4283 assertions)` di SQLite. `migrate --seed` lulus di PostgreSQL QA baru. Build Node 22 lulus, ESLint tanpa autofix keluar 0, `{"tool":"pint","result":"passed"}`.

## 7. Catatan Sisa / Ketergantungan ke Modul Lain

Tetap memakai CDN Google yang sudah dipakai aplikasi. Task teknis resminya `KE-34`; approval belum ada. Patch CSS dibatasi agar tidak mengambil perubahan lokal lain.

## 8. Batasan dan Tindak Lanjut

Pengukuran Chrome desktop dengan viewport sempit/lebar, bukan perangkat fisik atau WebKit dan bukan klaim LCP/CLS. Ajukan PR setelah PR dokumentasi `KE-33` selesai. CI menunggu PR.
