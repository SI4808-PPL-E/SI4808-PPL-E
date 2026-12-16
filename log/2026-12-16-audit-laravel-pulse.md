# Audit P2 - Observabilitas Laravel Pulse

## Ringkasan

Laravel Pulse dapat berjalan di salinan JobMate, tetapi jangan aktifkan konfigurasi bawaan pada staging/produksi sebelum kebijakan akses, minimisasi data, dan retensi disiapkan. Gunakan Pulse untuk melihat request/query lambat dan aktivitas queue; gunakan pemeriksaan terpisah untuk keberhasilan Scheduler, deployment, dan metrik browser.

## Temuan

1. **URL request keluar dapat membawa kredensial.** Pada request HTTP palsu dengan marker sintetis, Pulse menyimpan path dan query string; body tidak muncul di key telemetri. `SendSlackDailyReport` memanggil URL webhook dari konfigurasi, sehingga recorder request keluar berpotensi menyimpan URL tersebut jika ambang terlampaui. Tidak ada request Slack nyata atau nilai webhook yang dibaca. Matikan `PULSE_SLOW_OUTGOING_REQUESTS_ENABLED` saat pilot, atau gunakan pengecualian URL teruji sebelum mengaktifkannya. Pengecualian domain palsu pada uji QA mencegah marker tambahan masuk ke tabel Pulse.
2. **Dashboard harus dibatasi secara eksplisit.** Gate bawaan menolak akses di `testing`, tetapi mengizinkan guest di `local`. Gate Admin yang dicoba di QA memberi Admin HTTP 200 dan menolak guest, Klien, serta Freelancer dengan 403. `PULSE_ENABLED` mengendalikan perekaman, bukan penghapusan rute. Untuk rollout gunakan Gate eksplisit dan jaringan internal; uji juga request Livewire melalui proxy staging. Tidak ada perubahan Gate pada aplikasi utama.
3. **Telemetri menyimpan lebih dari angka agregat.** Uji sintetis mendapati key cache dan literal dalam SQL mentah dapat tersimpan; nilai binding SQL serta pesan exception sintetis tidak ditemukan dalam key yang diuji. Jangan menyimpulkan semua SQL sudah bebas data sensitif. Mulai dengan recorder minimal, evaluasi `UserRequests`/`UserJobs` dan lokasi source sesuai kebutuhan, lalu tetapkan kontrol akses, retensi, kuota penyimpanan dan pemantauan kegagalan ingest.
4. **Queue dan Scheduler perlu bukti yang berbeda.** Queue database dengan job sintetis menghasilkan `queued`, `processing`, dan `processed`. Recorder Queue Pulse mengabaikan koneksi `sync` berdasarkan kode upstream. Empat jadwal JobMate terdaftar; job sintetis ini tidak membuktikan tugas Scheduler berjalan. Lanjutkan bukti eksekusi, heartbeat, dan peringatan kegagalan di staging. Jika memakai ingest Redis, kelola worker `pulse:work`; bila memerlukan metrik server, kelola `pulse:check` dan uji di OS target. Keduanya belum diuji sebagai proses staging.
5. **Advisori dependensi yang sudah ada.** `composer audit --locked` mencatat **25 advisori pada enam paket Symfony** (7 high, 14 medium, 4 low) baik sebelum maupun sesudah memasang Pulse. Tidak ada advisori tambahan akibat instalasi dalam pembandingan ini. Triase dan perbarui lockfile melalui perubahan terpisah sebelum rilis; hasil ini tidak membuktikan advisori tersebut dapat dipicu pada konfigurasi JobMate.

## Bukti pengujian

- Pulse **1.12.0**, Laravel **12.x**, PHP **8.4.19**; Composer menambahkan Pulse, Livewire, Sentinel, dan SQL Formatter pada salinan, tanpa mengubah versi paket lama. Migrasi dan telemetri berhasil di PostgreSQL lokal QA dan SQLite in-memory. Dependensi proyek utama, CI, dan database harian tidak diubah.
- Cakupan runtime: 13 kombinasi rute/peran, masing-masing tiga GET. Sampel mencakup Profil, Verifikasi, Lowongan, Lamaran, Proyek, Tagihan/Dompet/Kendala, dan Dashboard Admin/Klien/Freelancer. **39/39 HTTP 200** pada PostgreSQL QA untuk setiap konfigurasi ambang yang diuji.
- PostgreSQL QA, ambang **1.000 ms**: 39 user-request, **0** entri slow request dan **0** entri slow query dalam sampel rute. Ambang **0 ms** khusus QA: 39 entri slow request dalam 11 bentuk rute, 313 entri slow query. Rekaman dengan ambang 0 bukan 313 bottleneck dan bukan baseline latensi produksi.
- Skenario PostgreSQL dengan marker, akses dashboard, queue dan jadwal lulus **52 asersi**. Skenario PostgreSQL ambang bawaan lulus **45 asersi**. SQLite juga merekam telemetri; perbedaan jumlah query antar engine tidak dijadikan penilaian regresi.
- Harness dan bukti lokal berada di `.git/jobmate-design-upstreams/pulse-p2/`. Ambang default tidak divalidasi pada trafik atau data produksi. Audit tidak mengukur overhead, p95 staging, kondisi multi-replika, Redis, atau seluruh kombinasi status.

## Urutan pilot

1. Tinjau advisori Composer; sepakati pemilik dashboard, Gate akses, dan jaringan internal.
2. Mulai di staging dengan request/query yang disaring, matikan recorder outbound dan recorder lain yang tidak diperlukan. Gunakan data sintetis untuk memastikan URL, key, binding, serta payload sensitif tidak masuk ke penyimpanan.
3. Jalankan pembandingan Pulse mati/hidup dengan workload yang sama; ukur latensi dan pertumbuhan tabel. Tetapkan ambang, sampling dan retensi dari hasilnya. Verifikasi Scheduler lewat [runbook](../docs/runbook-scheduler.md), terpisah dari Pulse.

## Tindak lanjut implementasi

- Pulse 1.12.0 sekarang tersedia sebagai pilot opt-in. Saat flag mati atau di `production`, provider Pulse, Sentinel, dan Livewire tidak didaftarkan. Saat pilot aktif, Gate dashboard mensyaratkan Admin aktif. Dashboard hanya menampilkan request lambat, exception, dan aktivitas queue.
- Recorder outbound, SQL, cache, dan penggunaan per pengguna tidak dipakai. Filter membuang `slow_user_request` dan request dashboard Livewire dengan path konkret; regresi memastikan rute aplikasi disimpan sebagai template, bukan nilai parameter atau query string.
- Enam paket Symfony yang dilaporkan Composer Audit diperbarui ke 7.4.27 tanpa perubahan versi Laravel. `composer audit --locked` berubah dari **25 advisori** menjadi **0** pada waktu verifikasi; `composer validate` lulus.
- PostgreSQL QA terarah **4 lulus (18 asersi)**. Pada database QA terpisah, migrasi/seeding aplikasi dan migrasi Pulse eksplisit berhasil. Pemeriksaan CLI mendaftarkan endpoint Pulse/Livewire pada `staging` dengan flag aktif, bukan pada `staging` dengan flag mati atau `production` dengan flag aktif. Route cache lokal berhasil dibangun. Pint, ESLint, dan build Vite lulus; peringatan chunk lebih dari 500 kB tetap ada.
- Suite SQLite pada lockfile akhir: **553 lulus, 7 dilewati (4.608 asersi)**.
- Tidak ada aktivasi di staging/produksi. [Runbook pilot](../docs/runbook-pulse.md) mencatat pemeriksaan jaringan, refresh Livewire, overhead, retensi, dan cara menonaktifkan pilot. Database harian, workflow, dan `AppServiceProvider.php` tidak diubah.
