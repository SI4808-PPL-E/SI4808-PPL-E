# Pemeriksaan deployment PostgreSQL

Jalankan pemeriksaan berikut pada staging dengan konfigurasi dan jenis workload yang mendekati produksi. Audit lokal tidak mengonfirmasi role, TLS, batas koneksi, atau latensi produksi.

## Seeder dan konfigurasi web

- Jalankan migrasi deployment tanpa `--seed`. Jangan gunakan `migrate:fresh` pada database staging atau produksi. `DatabaseSeeder` masih memanggil seeder demo; seeder demo menolak lingkungan selain `local` dan `testing`, termasuk ketika `db:seed` dipanggil dengan `--force`. Jika deployment membutuhkan master data, tinjau dan jalankan seeder referensi yang spesifik secara terpisah. Jangan mengganti `APP_ENV` untuk melewati guard.
- Akun yang baru dibuat oleh seeder demo Lowongan, Workspace, dan Escrow mendapat password acak yang tidak dicetak. Untuk login manual di database QA yang terisolasi, tetapkan `JOBMATE_DEMO_PASSWORD` (16-72 byte) di `.env` lokal sebelum seeding. Jangan pakai password operasional atau simpan nilainya di Git. Seeder tidak mengganti password akun yang sudah ada; gunakan reset yang sah atau database QA baru jika perlu login ulang.
- Tetapkan `APP_ENV` sesuai lingkungan dan `APP_DEBUG=false` di staging/produksi. Jangan gunakan `.env.example` sebagai konfigurasi deployment tanpa penyesuaian. Perbarui cache konfigurasi sebagai bagian dari deploy.
- Untuk layanan HTTPS, tetapkan `SESSION_SECURE_COOKIE=true` dan `SESSION_HTTP_ONLY=true`. Verifikasi atribut `Secure` dan `HttpOnly` pada cookie sesi dari URL HTTPS yang digunakan pengguna, termasuk saat melewati reverse proxy. Periksa bahwa debug tidak ditampilkan dan bahwa unduhan CV serta dokumen verifikasi mempertahankan `Cache-Control: private, no-store` melalui proxy.

## Bukti staging di balik proxy

1. Gunakan hostname HTTPS staging yang dikonfirmasi dan catat commit yang terpasang. Periksa konfigurasi efektif `APP_DEBUG=false` tanpa mengekspor konfigurasi penuh. Cocokkan daftar proxy yang dipercaya dan header yang digunakan Laravel dengan topologi provider; jangan mempercayai semua sumber forwarding tanpa isolasi origin yang menjamin hanya proxy terkelola dapat menjangkaunya.
2. Masuk dengan akun QA melalui hostname tersebut. Pastikan redirect dan URL yang dihasilkan tetap HTTPS serta cookie **sesi** (bukan cookie CSRF) beratribut `Secure` dan `HttpOnly`.
3. Unduh CV dan dokumen verifikasi sintetis dengan akun yang berhak. Pastikan respons `200` berupa lampiran dan tetap memiliki `Cache-Control: private, no-store` serta `X-Content-Type-Options: nosniff` setelah melewati proxy/CDN. Dari sesi terpisah tanpa izin, pastikan rute yang sama menolak akses sesuai Policy.
4. Catat waktu, hostname, commit, skenario peran, status HTTP dan atribut/header yang relevan. Jangan menyimpan nilai cookie, token, atau isi berkas dalam bukti. Jika salah satu cek gagal atau belum dijalankan, jangan tandai verifikasi staging selesai.

## Role dan koneksi

- Gunakan login runtime terpisah dari role pemilik skema/migrator. Berikan `CONNECT`, `USAGE` pada skema aplikasi, hak baca/tulis yang diperlukan per tabel, dan `USAGE` pada sequence yang dipakai untuk insert. Jangan beri runtime kepemilikan skema/tabel, keanggotaan role pemilik, `SUPERUSER`, `CREATEDB`, `CREATEROLE`, atau `BYPASSRLS`. Review juga grants melalui `PUBLIC` dan role warisan. Berikan hak administratif hanya pada proses deployment berumur pendek.
- Untuk PostgreSQL remote, set `DB_SSLMODE=verify-full` dan `DB_SSLROOTCERT` ke berkas CA tepercaya jika dibutuhkan. Gunakan hostname yang cocok dengan sertifikat. Jika menggunakan `DB_URL`, periksa agar parameter URL tidak menimpa opsi TLS. `prefer` tetap default development dan tidak memverifikasi identitas server.
- Jalankan query berikut lewat koneksi yang sama dengan web dan worker. Periksa bahwa empat flag role bernilai `false`, tidak ada izin `CREATE` pada skema aplikasi, dan TLS aktif untuk koneksi remote langsung. Jika ada pooler, verifikasi TLS pada kedua hop secara terpisah.

```sql
SELECT r.rolsuper, r.rolcreatedb, r.rolcreaterole, r.rolbypassrls,
       has_schema_privilege(current_user, 'public', 'CREATE') AS can_create_in_app_schema,
       s.ssl, s.version
FROM pg_roles AS r
JOIN pg_stat_ssl AS s ON s.pid = pg_backend_pid()
WHERE r.rolname = current_user;
```

## Koneksi dan telemetri

- Catat puncak koneksi, latensi, dan tunggu lock selama load test staging. Sisakan kapasitas `max_connections` untuk operasi database; hitung seluruh proses web, worker, scheduler, dan koneksi migrasi. Pilih pool hanya bila data menunjukkan kebutuhan. Sebelum memakai transaction pooling, uji prepared statements PDO, state session, dan workflow transaksi; jalankan migrasi lewat koneksi langsung.
- Evaluasi `statement_timeout`, `lock_timeout`, dan `idle_in_transaction_session_timeout` untuk role runtime berdasarkan workload, bukan sebagai nilai global tebakan. Jangan mewariskan batas request singkat ke role migrator tanpa memeriksa durasi DDL.
- Jika diizinkan DBA/provider, aktifkan `pg_stat_statements` di staging (preload bila diperlukan, lalu extension). Simpan agregat per `queryid` seperti `calls`, `total_exec_time`, dan `shared_blks_read`; batasi akses dan jangan ekspor SQL/binding atau data pribadi. Gunakan query yang paling mahal untuk memprioritaskan uji pencarian substring dan antrean Kendala. Jangan aktifkan `pg_trgm`, RLS, atau ganti pagination tanpa bukti dan desain terpisah.

Gunakan [runbook k6](runbook-k6.md) untuk memperoleh baseline loopback yang dapat diulang. Sebelum uji staging, verifikasi OPcache pada runtime web dan catat antrean worker bersama latensi database.

## Migrasi indeks online

Dua migrasi indeks memakai `CREATE INDEX CONCURRENTLY` pada PostgreSQL. Jalankan melalui migrator langsung, di luar transaksi pembungkus eksternal. `CONCURRENTLY` tetap dapat menunggu transaksi lama dan menambah I/O. Jalankan satu migrator; cek `pg_index.indisvalid` dan `indisready` untuk kedua indeks setelah deploy.

Jika operasi terinterupsi, periksa katalog dan tabel `migrations` sebelum mengulang. PostgreSQL dapat menyisakan indeks invalid; DBA perlu merencanakan penghapusan indeks sisa secara concurrent dan menjalankan ulang migrasi setelah memverifikasi target. Jangan memakai `IF NOT EXISTS` untuk melewati indeks invalid. Rollback hanya menghapus indeks baru, bukan indeks unik parsial atau data.

## Verifikasi konkurensi escrow

Job PR `postgres-concurrency` memakai kontainer PostgreSQL 16 yang terpisah dari regresi SQLite. Untuk menjalankan skenario yang sama secara lokal, buat database PostgreSQL kosong khusus tes pada loopback. Nama contoh berikut harus menunjuk database kosong yang baru dibuat, bukan database QA yang sudah berisi fixture:

```bash
APP_ENV=testing DB_CONNECTION=pgsql DB_HOST=127.0.0.1 DB_URL= \
  DB_DATABASE=jobmate_concurrency_uji PG_KONKURENSI_DATABASE=jobmate_concurrency_uji \
  RUN_PG_KONKURENSI=1 php artisan test --filter=KonkurensiKeputusanKendalaTest
```

Runner menolak konfigurasi efektif yang tidak cocok, bukan sekadar memeriksa `DB_DATABASE`. Runner juga menolak database dengan tabel aplikasi yang sudah ada, hanya menjalankan migrasi maju, dan menyimpan fixture per kasus agar bisa dibaca proses PHP terpisah. Jangan menjalankan opsi konkurensi bersama suite `RefreshDatabase` pada database yang sama. Pakai database baru untuk pengulangan lokal; di CI, kontainer dibuang otomatis setelah job selesai.
