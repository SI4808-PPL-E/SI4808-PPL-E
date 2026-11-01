# Log Perubahan PBI

- **Tanggal**: 2026-11-01
- **Penulis (PIC)**: Galih Hirpana (GH)
- **Kode PBI / UC**: PBI-M5-03 / UC-25
- **Branch**: feat/galih

---

## 1. Prompt, Konteks, dan Interaksi

| Waktu | Pihak | Prompt / Permintaan | Konteks yang Diberikan | Respons / Keputusan | Tindakan / Bukti |
|---|---|---|---|---|---|
| 2026-11-01 (sesi 1, jam tidak dicatat) | Pengguna (PM) | Brief pengerjaan PBI-M5-03 (KE-21): diskusi proyek berulir; LANGKAH 0 verifikasi repo dulu, rencana 5 poin lalu tunggu persetujuan | AGENTS.md, docs/modul-5.md, keputusan tim final (kolom `pesan`, balasan 1 tingkat, soft delete + placeholder, tanpa notifikasi) | Agen memeriksa git status, route:list, LogAktivitasService, ProyekPolicy, props Inertia show; menemukan perbedaan `pesan` vs `isi` di docs — diperlakukan sesuai keputusan final, docs dikoreksi terpisah | Laporan LANGKAH 0 + draf rencana 5 poin di percakapan |
| 2026-11-01 (sesi 1, jam tidak dicatat) | Pengguna (PM) | Jawaban atas 5 pertanyaan penghenti: git dirty boleh lanjut HANYA untuk `.gitignore`/`Proposal_Jobmate/`; pekerjaan BACKEND SAJA (langsung UI pada tahap berikutnya oleh PM); penanda "diubah" dari `updated_at > created_at`; placeholder tampil untuk SEMUA pesan terhapus; `user_id` FK ke users dengan onDelete restrict | — | Rencana final dikunci; pekerjaan frontend digeser ke PM, agen bekerja backend + laporan kontrak props | Konfirmasi tertulis di percakapan |
| 2026-11-01 (sesi 2, jam tidak dicatat) | Pengguna (PM) | Rencana disetujui dengan 3 koreksi: (1) serialisasi eksplisit array, pesan terhapus tanpa kunci `pesan`; (2) balasan dimuat `withTrashed()`; (3) binding `{pesan}` terscope ke proyek (404); controller tipis; lapor nama param paginasi; jangan sentuh DatabaseSeeder | — | Koreksi diterapkan sebelum menulis kode; urutan kerja: migration+model → service+policy+request → controller+rute → test → log | Commit pecah `KE-21 ...` (lihat bagian 6) |
| 2026-11-01 (sesi 2, jam tidak dicatat) | Pengguna (PM) | "Lanjut dari UpdateDiskusiProyekRequest... laporkan hasil mentah git status/diff" | Verifikasi keberadaan berkas yang diklaim | Hasil mentah dilaporkan: `.gitignore` (Aider, dibiarkan), `Proyek.php` modified, 5 berkas untracked baru; semuanya ada, tidak ada berkas diklaim lalu hilang | Output shell mentah di percakapan |
| 2026-11-01 (sesi 2, jam tidak dicatat) | AI → hasil test | Test pertama: 8 gagal — `Gate::forUser()` dipanggil secara statis pada kelas konkret | — | Perbaikan: import facade `Illuminate\Support\Facades\Gate`; plus bug test milik agen (owner pesan salah) | Iterasi kedua: 10/14 lulus; iterasi ketiga: 14/14 lulus |
| 2026-11-01 (sesi 2, jam tidak dicatat) | AI → hasil test | Test ke-2: 4 gagal — (a) `Undefined array key 0` (top-level terhapus tidak ikut dimuat), (b) kunci `replies` tidak pernah diserialisasi | — | Perbaikan: `withTrashed()` pada query top-level; `replies` diserialisasi dari koleksi yang sudah di-eager load | Iterasi ketiga: 14/14 lulus; 99 test lintas repositori lulus |
| 2026-11-01 (sesi 2, jam tidak dicatat) | AI → hasil test | Test ke-3: 2 gagal — jumlah query 29 > 20; marker isi balasan AKTIF muncul di props | Dump query menunjukkan 15 query `$pesan->replies` per balasan (lazy) karena `replies` hanya di-eager load untuk top-level | Perbaikan kode: serialisasi balasan hanya jika `relationLoaded('replies')`; perbaikan test: marker dipindah ke balasan TERHAPUS (ekspektasi yang benar) | Iterasi keempat: 99 test lulus; pint lulus setelah autofix |

Tidak ada interaksi AI/riwayat lain yang tersedia di luar sesi di atas.

## 2. Konteks dan Kriteria Penerimaan

- **Masalah / tujuan bisnis**: Klien dan Freelancer partisipan proyek berstatus `Berjalan` belum punya ruang berdiskusi berulir di workspace proyek (PBI-M5-03, UC-25).
- **Dokumen acuan**: AGENTS.md; docs/00-aturan-pengembangan.md; docs/modul-5.md (bagian PBI-M5-03 & Skema Data); keputusan final PM dalam percakapan 2026-11-01.
- **Kriteria penerimaan**:
  - Kirim/balas/sunting/hapus HANYA pesan milik sendiri — **dari proposal** (docs).
  - Pesan kosong ditolak via validasi form — **dari proposal** (UC-25 2a).
  - Proyek bukan `Berjalan` → diskusi read-only — **dari proposal** (UC-25 1a / aturan workspace).
  - Hanya partisipan proyek, selain itu 403 — **dari proposal** (docs/modul-5.md DoD).
  - Soft delete; pesan terhapus = placeholder, balasan dipertahankan; isi pesan terhapus TIDAK dikirim ke browser — placeholder berlaku untuk semua pesan terhapus: **asumsi tim**, disetujui PM.
  - Balasan SATU tingkat — **keputusan final PM**.
  - Batas 2000 karakter — **asumsi tim** (bukan dari proposal), satu konstanta.
  - Sunting tanpa batas waktu selama proyek `Berjalan` dengan penanda "diubah" dari `updated_at > created_at` — **asumsi tim**, disetujui PM.
  - Tidak ada notifikasi apa pun; umpan balik hanya toast UI — **dari proposal** (aturan keras AGENTS.md).

## 3. Ringkasan

PBI-M5-03 menambahkan modul diskusi proyek berulir di workspace proyek: tabel `diskusi_proyek` (soft delete, parent self-referencing satu tingkat), model, service bisnis (kirim/balas/sunting/hapus + daftar terpaginasi), Policy auto-discovery, Form Request, controller tipis, 4 rute baru di `routes/modul5.php` dengan **scoped route binding** (`->scopeBindings()`, relasi `Proyek::pesans()` sesuai hukum penamaan `Str::plural(Str::camel('{pesan}'))`), props `diskusi` di `proyek.show`, serta 14 test Pest. Controller `ProyekController::show` tetap tipis: memanggil `DiskusiProyekService::daftar()`.

## 4. Berkas & Tabel yang Berubah

### Tabel Database (Migrations / Seeders)
- `database/migrations/2026_11_01_000001_create_diskusi_proyek_table.php` (BARU): `id`; `proyek_id` FK → `proyek` cascade; `user_id` FK → `users` **restrict** (keputusan PM); `parent_id` FK nullable self-ref cascade; `pesan` text; timestamps + softDeletes; index `['proyek_id','parent_id']`.
- `DatabaseSeeder.php` TIDAK disentuh; data uji dibuat lewat model langsung di test.

### Backend (Models, Services, Controllers, Form Requests, Policies)
- `app/Modules/Proyek/Models/DiskusiProyek.php` (BARU) — SoftDeletes, relasi, `isDiubah()` (ASUMSI TIM).
- `app/Modules/Proyek/Models/Proyek.php` (EDIT) — relasi `pesans()` untuk scoped binding & daftar.
- `app/Modules/Proyek/Services/DiskusiProyekService.php` (BARU) — konstanta `PESAN_MAKS_KARAKTER = 2000` (ASUMSI TIM, sumber tunggal), `PESAN_PER_HALAMAN = 10`; `daftar()` (paginasi, eager load `user:id,name`, `proyek`, `replies` `withTrashed()`), `kirim()`, `balas()`, `sunting()`, `hapus()` (log `HAPUS_PESAN_DISKUSI`, dataLama terisi); serialisasi eksplisit — pesan terhapus TANPA kunci `pesan`.
- `app/Modules/Proyek/Policies/DiskusiProyekPolicy.php` (BARU) — `view` (admin/partisipan), `kirim` (partisipan + Berjalan), `sunting`/`hapus` (milik sendiri via `users.id` + Berjalan). Auto-discovery; AppServiceProvider TIDAK disentuh.
- `app/Modules/Proyek/Requests/StoreDiskusiProyekRequest.php` (BARU) & `UpdateDiskusiProyekRequest.php` (BARU) — `pesan` wajib, bukan kosong (trim), maks 2000 karakter dari konstanta service.
- `app/Modules/Proyek/Controllers/DiskusiProyekController.php` (BARU) — tipis; hapus dijaga `cannot('hapus')`.
- `app/Modules/Proyek/Controllers/ProyekController.php` (EDIT) — konstruktor service + props `diskusi` dari `daftar()`.
- `routes/modul5.php` (EDIT) — 4 rute: `proyek.diskusi.kirim/balas/sunting/hapus`, `->scopeBindings()`.

### Frontend (Pages, Components, Types)
- TIDAK ADA berkas .tsx yang dibuat/ubah (keputusan PM: UI disambung sendiri oleh PM). Kontrak props dan endpoint ada di bagian bawah log ini. Tipe TypeScript baru TIDAK ditambahkan ke `resources/js/types/index.ts` (hotspot).

## 5. Cara Uji Manual

### Alur Normal (Happy Path)
1. Login sebagai klien (bisa memakai akun hasil seeder PBI-M5-01, kredensialnya [REDACTED]), buka `proyek/{id}` proyek berstatus `Berjalan`.
2. Kirim pesan baru; kirim balasan pada pesan tingkat atas; sunting pesan sendiri (penanda "diubah" muncul versi UI); hapus pesan sendiri → tampil "Pesan ini telah dihapus" (placeholder) sementara balasannya tetap tampil.
3. Ulangi langkah 2 sebagai freelancer partisipan.

### Alur Gagal (Sad/Edge Path)
1. Kirim pesan kosong / hanya spasi → ditolak validasi.
2. Kirim 2001 karakter → ditolak ("maksimal 2000 karakter").
3. Balas sebuah balasan → ditolak (satu tingkat).
4. Peran salah: freelancer mencoba menyunting/menghapus pesan klien → 403; user non-partisipan mengakses proyek → 403.
5. Proyek bukan `Berjalan` → tombol tulis tidak tersedia; percobaan POST/PATCH/DELETE → 403, baca tetap 200.
6. Tab Network (DevTools): konten pesan yang telah dihapus TIDAK boleh muncul di props (`diskusi.data[].pesan` & `replies[].pesan`).

## 6. Hasil Uji dan Bukti Validasi

- `php artisan migrate:fresh --seed` (PostgreSQL lokal, belum dijalankan → dijalankan): **berhasil** — semua migrasi DONE termasuk `2026_11_01_000001_create_diskusi_proyek_table` (21.42 ms); seeder `PbiM501Seeder` DONE (1.012 ms).
- `php artisan test`: **99 passed, 443 assertions** (10.33–10.77 s; jalur SQLite in-memory). Termasuk 14 test baru `PbiM503DiskusiProyekTest`: kirim dua peran; balasan 1 tingkat; kosong/2000+; milik sendiri; log aktivitas + balasan dipertahankan; isi pesan terhapus tidak ada di props (marker string assert); balasan aktif di bawah induk terhapus; balasan terhapus placeholder; pesan proyek lain 404 (scoped binding); read-only non-`Berjalan`; non-partisipan 403; marker "diubah" true/false (Carbon::setTestNow); tanpa N+1 (≤ 20 query, aktual < 20 setelah perbaikan lazy `replies`); paginasi (11 pesan → last_page 2, param `page`).
- `npm run build`: **berhasil** (`✓ built in 10.11s`, 2020 modules).
- `npm run lint` (eslint --fix): **berhasil (tanpa error, tidak ada perubahan berkas)**.
- `./vendor/bin/pint --test`: awal **fail** pada `routes/modul5.php` & `tests/Feature/PbiM503DiskusiProyekTest.php` (`ordered_imports`, `fully_qualified_strict_types`, `statement_indentation`), diperbaiki dengan `./vendor/bin/pint` atas kedua berkas itu saja, kemudian **passed**.
- `php artisan route:list --path=proyek`: **10 rute** — termasuk `proyek.diskusi.kirim`, `proyek.diskusi.balas`, `proyek.diskusi.sunting`, `proyek.diskusi.hapus`.
- Commit pecah (hook commitlint lolos, tanpa `--no-verify`):
  - `KE-21 feat(workspace): add diskusi_proyek migration and model`
  - `KE-21 feat(workspace): add diskusi service, policy, and form requests`
  - `KE-21 feat(workspace): add diskusi controller and scoped routes`
  - `KE-21 test(workspace): cover project discussion rules and props contract`
  - `KE-21 style(workspace): apply pint fixes to routes and tests`
  - (commit log menyusul dalam PR yang sama)

## 7. Catatan Sisa / Ketergantungan Modul Lain

- **docs/modul-5.md masih menulis kolom `isi`** untuk tabel `diskusi_proyek` (baris skema data); implementasi memakai `pesan` sesuai keputusan tim. Perlu **koreksi docs terpisah** (di luar tugas ini).
- **UI belum tersambung**: sesi keputusan PM, pekerjaan frontend dilakukan PM. Kontrak yang disediakan backend:
  - Prop `diskusi` di halaman `proyek/show`: `{ data: [...], meta: {current_page, last_page, per_page, total}, can: {kirim: bool} }`.
  - Pesan aktif: `{ id, parent_id, is_deleted:false, pesan, diubah, user:{id,name}, created_at, can:{sunting,hapus}, replies:[...] }`.
  - Pesan terhapus (induk maupun balasan): `{ id, parent_id, is_deleted:true, user:{id,name}, created_at, can:{sunting:false,hapus:false}, replies:[...] }` — **kunci `pesan` tidak ada**.
  - Endpoint: `POST /proyek/{proyek}/diskusi` (kirim), `POST /proyek/{proyek}/diskusi/{pesan}/balas`, `PATCH /proyek/{proyek}/diskusi/{pesan}` (sunting), `DELETE /proyek/{proyek}/diskusi/{pesan}` (hapus). Param halaman: `page` (bawaan `paginate()`), 10 pesan/halaman.
- Relasi `Proyek::pesans()` harapannya untuk scoped binding `{pesan}` — hindari mengubah nama relasi tanpa ikut meninjau rute.
- Tidak ada dependensi ke modul lain; tidak ada fitur lintas PBI (tanpa reaksi/mention/lampiran/chat/notifikasi).

## 8. Batasan dan Tindak Lanjut

- **Batasan yang diketahui**:
  - Detail placeholder (teks, gaya) sepenuhnya menjadi tanggung jawab UI (server hanya mengirim penanda).
  - Batas 2000 karakter, penanda "diubah", dan aturan placeholder adalah **asumsi tim**, bukan spesifikasi proposal; bila proposal memberi acuan berbeda, konstanta/aturan perlu disesuaikan.
  - Penghapusan pesan dicatat untuk aksi `kirim/balas/sunting` tidak (per ketentuan PM hanya penghapusan yang wajib log); audit kirim/balas/sunting tidak dibuat.
- **Tindak lanjut / PIC / target**:
  - Koreksi `docs/modul-5.md` (`isi` → `pesan`) — PIC PM (Galih), target: sebelum merge PR.
  - Sambung UI di `proyek/show` sesuai kontrak props — PIC PM (Galih).
  - Uji fungsional oleh 1 anggota lain (kuota lamaran & transaksi dana tidak terdampak; uji otomatis tambahan tidak diperlukan untuk PBI ini) dan demo di Sprint Review.

  ## Addendum Frontend (U1-U4)

  ### 4. Berkas Frontend

  - `resources/js/components/proyek/diskusi-proyek.tsx`: komponen daftar thread, pagination, form kirim pesan, balasan satu tingkat, sunting inline, dan dialog hapus.
  - `resources/js/pages/proyek/show.tsx`: integrasi prop `diskusi` dan satu titik render di bawah blok papan milestone/overlay; tidak diubah pada U2-U4.
  - Tidak ada perubahan pada backend, routes, tipe global, layout, atau file hotspot.

  ### 5. Langkah Uji UI

  1. Buka halaman detail proyek dengan pengguna yang berhak.
  2. Pastikan thread, balasan satu tingkat, placeholder pesan terhapus, dan pagination tampil.
  3. Pada proyek Berjalan, kirim pesan baru dan pastikan textarea kosong setelah sukses.
  4. Klik `Balas` pada pesan tingkat atas aktif, kirim balasan, lalu pastikan form menutup.
  5. Klik `Sunting` pada pesan yang diizinkan, ubah isi, simpan, dan pastikan penanda `(diubah)` tampil.
  6. Klik `Hapus`, konfirmasi dialog, lalu pastikan pesan menjadi placeholder.
  7. Pada proyek bukan Berjalan, pastikan diskusi tetap terlihat sebagai hanya-baca tanpa form tulis.
  8. Pastikan tidak ada tombol `Balas`, `Sunting`, atau `Hapus` pada pesan terhapus dan tidak ada isi `undefined`.

  ### 6. Hasil Perintah Frontend

  - `npm run format`: berhasil; Prettier memformat komponen diskusi.
  - `npm run lint`: berhasil; ESLint selesai tanpa error.
  - `npm run build`: berhasil; Vite mentransformasi 2024 modul dan selesai dalam 9.75 detik.
  - `php artisan test`: berhasil; 122 test passed, 547 assertions, durasi 15.06 detik.
  - Commit fitur frontend: `KE-21 feat(workspace): add inline edit and delete for discussion`.
  - Commit catatan frontend: `KE-21 docs(log): add frontend notes for project discussion`.

  ### 7. Elemen Mockup yang Sengaja Tidak Diimplementasikan

  - Lencana peran pengirim; UI hanya menampilkan nama pengirim.
  - Penghitung karakter; UI tidak meng-hardcode batas 2000.
  - Toolbar format teks dan lampiran.
  - Dropdown pengaitan milestone.
  - Pencarian dan pengurutan diskusi.
  - Pelaporan pesan atau mediasi admin.
  - Pemberitahuan sistem; umpan balik aksi menggunakan toast umpan balik UI yang sudah tersedia.

  ### 8. Batasan Frontend dan Keputusan

  - Role pengirim tidak tersedia pada props pesan, sehingga nama tidak dicocokkan dengan `proyek.klien` atau `proyek.freelancer`.
  - Batas karakter tidak tersedia pada props `diskusi.meta`, sehingga validasi batas tetap berasal dari server dan error ditampilkan inline.
  - Pesan terhapus dirender dari penanda `is_deleted` tanpa membaca field `pesan`; teks UI tetap `Pesan ini telah dihapus`.
  - Balasan dibatasi satu tingkat dan form balasan memakai instance `useForm` terpisah per pesan.
