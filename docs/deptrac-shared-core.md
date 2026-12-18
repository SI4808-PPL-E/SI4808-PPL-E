# Pemeriksaan Deptrac untuk SharedCore

`deptrac.shared.yaml` adalah pemeriksaan lokal, bukan gate CI. Deptrac menganalisis referensi PHP statis pada `app`. Pemeriksaan ini menolak dependensi dari `app/Modules/Shared/{Services,Models,Enums}` ke modul fitur di `app/Modules`, tetapi tetap membolehkan modul fitur memakai SharedCore. Arah antar modul fitur tidak diperiksa karena semuanya berada di satu lapisan.

## Menjalankan pemeriksaan

Gunakan PHP 8.4 dan Deptrac 4.7.3. Pasang analyzer dalam direktori terpisah agar manifest dan lockfile aplikasi tidak berubah. Contoh Bash, dari akar JobMate:

```bash
tool_dir="$(mktemp -d)"
composer --working-dir="$tool_dir" require deptrac/deptrac:4.7.3
php "$tool_dir/vendor/bin/deptrac" --config-file deptrac.shared.yaml --no-cache analyse --no-progress
```

Jalankan analisis dari akar checkout yang hendak diperiksa. Tambahkan `--report-uncovered` untuk menyelidiki dependensi di luar lapisan. Hitungan *uncovered* bukan hitungan pelanggaran dan tidak digunakan untuk menggagalkan pemeriksaan ini.

## Cakupan dan batas

- `Shared/Policies` berada di luar cakupan. Saat cakupan uji diperluas ke seluruh `Shared`, `PengumumanPolicy` menghasilkan dua temuan: dependensi pada `StatusPengumuman` dan `TargetPengumuman` dari modul Pengumuman. Bahas penempatan policy dengan PIC sebelum memperluas aturan; jangan ubah lokasi tanpa memverifikasi discovery Laravel.
- Controller di luar `app/Modules`, model di `app/Models`, serta simbol Laravel dan vendor tidak dipetakan sebagai lapisan. Dependensi runtime, SQL mentah, routing, dan frontend bukan bagian pemeriksaan ini.
- Untuk memeriksa bahwa aturan bekerja, gunakan checkout QA terpisah. Tambahkan kelas sementara di `app/Modules/Shared/Services` dengan parameter konstruktor bertipe `DashboardService` dari modul `Dashboard`. Analisis harus keluar dengan status `1` dan menunjuk dependensi tersebut. Hapus fixture buatan QA dan jalankan ulang; baseline `3a0c68b` kembali ke status `0`.
