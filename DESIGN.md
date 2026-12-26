# JobMate Liquid Glass

Login dan registrasi memakai satu formulir terpusat, logo jabat tangan dan gelombang biru transparan. Transisi masuk dan respons tekan mengikuti preferensi pengurangan gerak. Screenshot menjadi referensi awal untuk beranda Klien dan Freelancer, Kelola Lowongan, Penelusuran Talenta dan Lowongan Tersimpan. Pertahankan data Inertia, hak akses, aksi, dan status dari server.

Registrasi dimulai dengan pilihan Freelancer atau Klien. Formulir Klien menampilkan nama organisasi. Gunakan panel dan tombol yang sama sepanjang alur, dengan fokus keyboard pada judul saat berpindah langkah.

## Navigasi ruang kerja

Gunakan satu sidebar kaca 260 px yang dapat diringkas menjadi 76 px. Kelompokkan tujuan menurut tugas tiap peran. Buka grup halaman aktif, tampilkan konektor submenu dan pertahankan pilihan ringkas selama sesi. Pada layar sempit gunakan drawer dengan tombol tutup dan Escape.

## Rekrutmen

Kelola Lowongan mencakup buat dan ubah. Direktori mencakup hasil dan detail lowongan. Pelamar mencakup daftar lowongan, seleksi dan profil kandidat. Pertahankan grup aktif pada rute turunan. Gunakan navigasi kaca, bidang baca solid dan pemilih status yang tetap terbaca dalam tema gelap. Pada layar sempit, buka detail dalam alur baca dengan tautan kembali ke daftar.

## Talenta

Cari Talenta dan Talenta Tersimpan memakai kartu profil dengan nama lengkap, keahlian dan tindakan yang sejajar. Profil publik dari akun Klien berada di grup Talenta. Undangan mencakup formulir, daftar terkirim, filter, penyuntingan pesan dan konfirmasi pembatalan. Jaga isi pesan dan catatan tetap terbaca pada permukaan solid.

## Proyek, Keuangan, Peluang dan Pengaturan

Semua halaman Klien dan Freelancer memakai `JobMateProyekShell`. Bungkus isi halaman dengan `jm-home jm-page` dan tambahkan `jm-narrow` untuk halaman rincian. Ambil warna dari token `ws-*` di `resources/css/workspace.css` (misalnya `text-ws-ink`, `bg-ws-paper`, `border-ws-edge`) supaya mode gelap dan dialog ikut menyesuaikan. Tabel digeser di dalam kartunya pada layar sempit. Tema dari sidebar dan Pengaturan Tampilan disimpan lewat `resources/js/lib/workspace-theme.ts`. Halaman Admin memakai kerangka yang sama; aturan khususnya ada di bagian 6.

## Material dan hierarki

Panel login menggunakan kaca berwarna dengan tepi terang di atas lanskap senja. Tombol masuk tetap satu kapsul. Gelombang cahaya mengalir sesaat saat interaksi, lalu mereda. Ikon dan teks tetap tajam.

- Gunakan apple-web-design-science untuk komposisi. Latar biru es #DBEEF7 dengan cahaya sian, teks #142F40, aksi #105B80 dan panel kontras #103953. Gunakan kaca buram untuk navigasi dan panel login. Batasi pembiasan optik pada lensa sakelar tema. Tombol utama dan pemilih peran memantulkan cahaya tanpa mendistorsi tulisan. Saat transparansi dikurangi atau kontras ditingkatkan, gunakan permukaan solid dan matikan pembiasan. Bidang baca tetap hampir opak.
- Pada desktop, sisakan ruang untuk sidebar 260 px dengan inset 12 px. Konten utama mengalir dan kolom informasi 288 px turun ke bawah pada layar sempit. Sediakan navigasi ringkas untuk ponsel dan fokus yang terlihat.
- Gunakan emil-design-eng untuk transisi singkat, respons tekan dan preferensi pengurangan gerak. Pertahankan kontras tanpa backdrop-filter.
- Gunakan break-ui untuk memeriksa nama panjang, data kosong, angka besar, lebar 320 px dan pembesaran teks. Jangan kirim data uji ke produksi.

## Referensi lama untuk halaman yang belum dimigrasikan

## 2. Palet Warna (Terverifikasi WCAG AA ≥ 4.5:1)

| Peran | Hex | Penggunaan | Kontras |
|---|---|---|---|
| **Surface Primary** | `#FFFFFF` | Kartu utama, latar halaman utama, navbar | — |
| **Surface Secondary** | `#F6F6F9` / `#FAFAFC` | Kanvas lembut, frame pratinjau, input dasar | — |
| **Surface Accent Soft** | `#F3EEFF` | Eyebrow pill, kartu highlight aktif, latar tint lembut | `#6D28D9` pada `#F3EEFF` = **6.25:1** |
| **Ink Primary** | `#0F1115` | Judul, teks utama, tombol sekunder kontras tinggi, kartu KPI utama | `#0F1115` pada `#FFFFFF` = **18.90:1** |
| **Ink Secondary** | `#52525B` | Deskripsi, subjudul, label meta | `#52525B` pada `#FFFFFF` = **7.73:1** |
| **Border Hairline** | `#E4E4E7` / `#D4D4D8` | Garis 1px antar kartu, input, pemisah section | — |
| **Accent Primary** | `#7C3AED` | CTA utama, penekanan frasa headline, ikon aktif | `#FFFFFF` pada `#7C3AED` = **5.70:1** |
| **Accent Hover / Text** | `#6D28D9` | State hover CTA, teks link aksen, badge teks | `#6D28D9` pada `#FFFFFF` = **7.10:1** |
| **Semantic Success** | `#166534` pada `#DCFCE7` | Status `Done`, `Accepted`, `Terverifikasi` | PASS AA |
| **Semantic Warning** | `#7C4A03` pada `#FEF3C7` | Status `Perlu Perbaikan`, `Menunggu Pendanaan`, `Under Review` | PASS AA |
| **Semantic Danger** | `#93000A` / `#B91C1C` pada `#FFDAD6` | Error validasi, tenggat terlewat, aksi hapus | PASS AA |

## 3. Tipografi & Hierarki
- **Font:** Sans-serif modern (`Instrument Sans` / `Inter` / system sans) + monospace untuk kode kontrak (`#PRJ-0001`), eyebrow badge, dan angka tabular.
- **Skala:**
  - Hero H1: `36px–60px` (`font-extrabold`, `tracking-tight`, `leading-[1.1]`), maksimal 1 frasa berwarna aksen `#7C3AED`.
  - Section H2: `30px–36px` (`font-extrabold`, `tracking-tight`).
  - Card Title: `16px–18px` (`font-bold`).
  - Body: `14px–16px` (`#52525B`, `leading-relaxed`).
  - Micro / Label: `11px–12px` (`font-semibold`).

## 4. Radius, Border, dan Elevasi
- **Card / Container:** `rounded-2xl` (16px) atau `rounded-3xl` (24px) dengan border `1px solid #E4E4E7`.
- **Input / Sub-panel:** `rounded-xl` (12px).
- **Primary CTA / Pill Switcher:** `rounded-full`.
- **Shadow:** Sangat hemat — hanya pada mockup hero, CTA banner utama, dan dropdown/modal aktif.

## 5. Pola UX Utama (Inspirasi Upwork untuk Job Site)
1. **Sinkronisasi Dual-Audience:** Toggle `Untuk Talenta` vs `Untuk Klien UMKM` di Hero langsung menyelaraskan pesan, CTA, dan alur Cara Kerja.
2. **Eksplorasi Kategori + Talenta Terpadu:** Tab kategori keahlian menampilkan spesialisasi dan kartu talenta relevan dalam satu section padat.
3. **Perbandingan Dual-Mode:** Dua kartu berdampingan memperjelas perbedaan **Mode Freelance (Milestone & Escrow)** vs **Mode Karier (Magang & Kerja Tetap)**.
4. **Aksesibilitas Wajib:** Target klik minimal `44px`, indikator `:focus-visible` jelas (`#6D28D9`), label eksplisit pada semua input, tidak ada em dash (`—`) pada teks UI.

## 6. Pilot Admin: Soft Spatial Glass

**Adaptasi Beranda publik.** Halaman `/` memakai palet Arctic Blue terang seperti dashboard Admin: kanvas biru es, panel putih dingin, dan aksen biru samudra. Token lokal ada di [welcome.css](resources/css/welcome.css). Refraksi SVG menggeser bidang biru di balik pratinjau tanpa mendistorsi teks; blur CSS menjadi fallback. Saat pratinjau pertama masuk layar, orb muncul, bidang kaca mengembang dari orb, lalu isi menyusul. Gerakan tidak berulang sendiri. Pemilih peran memakai radio biasa. Reduce Motion dan kontras paksa menampilkan panel langsung; kontras paksa dan transparansi rendah memakai permukaan solid. Masuk dan Daftar tetap memakai palet sebelumnya.

**Arah.** Admin bekerja dari daftar yang menunggu tindakan. Jadikan jumlah pengajuan dan jalur menuju antrean sebagai fokus dashboard, lalu kelompokkan ringkasan pengguna dan aktivitas sebagai konteks. Palet Arctic Blue menggunakan kanvas biru es, panel mendekati putih, dan aksen biru samudra pada tindakan serta fokus. Tema gelap memakai turunan biru yang redup. Dial: ENERGY 2 / RHYTHM 2 / MOTION 1.

**Fondasi.** Token lokal berada di [spatial-admin.css](resources/css/spatial-admin.css). Pakai token permukaan, teks, garis, fokus, dan aksen sesuai fungsi. Lima tingkat elevasi: kanvas, permukaan dasar, panel terangkat, kontrol mengambang, dan dialog modal. Panel data, filter, serta formulir memakai permukaan solid. Gunakan blur hanya pada panel ringkasan yang menonjol, dengan permukaan semiopak saat blur tidak tersedia. Hindari blur bertumpuk, animasi ambient, dan aset atau pustaka tambahan untuk pilot.

**Komponen.** Gunakan shell, panel KPI, tabel, dan status di [spatial-admin.tsx](resources/js/components/dashboard/spatial-admin.tsx). Pertahankan judul kolom dan metadata penting saat reflow ke ponsel. Status harus terbaca sebagai teks. Bedakan data kosong dari metrik yang belum tersedia, dan gunakan state memuat serta alert pada kontrol asinkron.

**Showcase.** Buka `/dashboard?showcase=spatial` sebagai Admin saat menjalankan Vite dalam mode pengembangan. [spatial-showcase.tsx](resources/js/components/dashboard/spatial-showcase.tsx) memberi antrean sintetis dengan filter, keadaan kosong/memuat/gagal, kontrol tanpa blur, dan dialog dengan alasan panjang. Contoh tidak menyimpan keputusan.

**Gerbang.** Periksa screenshot pada 1440 px dan sekitar 390 px; cek overflow, fokus terlihat, Tab/Enter/Escape, pemulihan fokus dari dialog, label, kontras, dan preferensi gerak. Gunakan data kosong dan konten panjang. Bandingkan output build dan lakukan pemeriksaan performa pada perangkat yang sama sebelum menambah efek atau dependensi. Budget pilot: tanpa dependensi runtime tambahan, tanpa permintaan gambar baru, satu bidang blur, dan CSS terbatas pada Admin.

**Kerangka bersama.** Semua halaman Admin memakai [app-layout.tsx](resources/js/layouts/app-layout.tsx), dan dashboard memakai [spatial-admin-shell.tsx](resources/js/layouts/spatial-admin-shell.tsx). Keduanya menumpang shell kaca yang sama dengan Klien dan Freelancer. Kaca hanya ada di sidebar, menu ponsel, dan panel sambutan dashboard. Tabel, angka, filter, dan formulir memakai `bg-ws-paper`. Warna memakai token `ws-*`; token `jm-surface`, `jm-panel`, dan turunannya tidak dipakai lagi di halaman Admin.

**Navigasi.** Menu dikelompokkan menurut pekerjaan: Tinjauan, Keuangan, Platform, Pengaturan. Pengelompokan dibaca dari URL di [glass-nav.tsx](resources/js/components/glass-nav.tsx); menu baru dari `config/navigation/modulN.ts` yang tidak cocok dengan pola masuk ke Platform. Halaman rincian menampilkan jejak lokasi, bukan tautan kembali terpisah.

**Aksi dan umpan balik.** Hasil aksi tampil sebagai toast karena halaman Admin mempertahankan posisi gulir. Tombol hapus di daftar memakai `tombolHapus` (garis, teks merah); merah penuh hanya di dialog konfirmasi. Jangan memakai `window.confirm`; gunakan [konfirmasi-dialog.tsx](resources/js/components/konfirmasi-dialog.tsx). Grafik tren mengisi hari tanpa data dengan nol.

**Pemulihan akun.** Lupa kata sandi, kata sandi baru, konfirmasi kata sandi, dan verifikasi email memakai `AuthGlass` dan `AuthField`, sama dengan halaman Masuk.

## 7. Alur Freelancer Rafsanzani: Arctic Blue

**Cakupan.** Gunakan bahasa visual Arctic Blue pada halaman edit profil, pendidikan dan pengalaman, portofolio, profil publik Freelancer, dan pengajuan verifikasi (PBI-M1-01, M1-02, M1-03, M2-01). Arah visual ini menyatukan alur profil/verifikasi yang dikerjakan Rafsanzani dengan dashboard Admin tanpa mengubah identitas halaman signin dan home.

**Palet dan alasan.** Kanvas biru es `#D8EDF7`, permukaan dasar `#EEF7FC`, panel `#F5FBFE`, teks `#183246`, teks sekunder `#456174`, garis `#CBDDEA`, dan aksen samudra `#145B84`. Kanvas tint mengelompokkan halaman kerja, panel solid menjaga keterbacaan formulir dan tabel, dan aksen samudra memberi fokus pada aksi utama. Status keberhasilan, peringatan, dan kesalahan tetap memakai warna semantik.

**Tipografi dan bentuk.** Gunakan Instrument Sans yang sudah dimuat aplikasi, body 15 px, metadata 13 px, kontrol minimal 44 px, panel sekitar 22 px, dan kontrol sekitar 12 px. Bayangan ringan hanya untuk memisahkan panel dari kanvas; blur hanya untuk satu panel ringkasan jika digunakan.

**Tema gelap dan perilaku.** Tema Graphite memakai turunan navy yang redup, dengan teks dan garis yang tetap kontras. Terapkan token secara lokal pada halaman PBI ini; jangan mengubah gaya umum shell Modul 6, signin, atau home. Pertahankan urutan informasi, validasi, izin akses, status, dan perilaku formulir yang ada. Dial: ENERGY 2 / RHYTHM 2 / MOTION 1.

### Inventaris skill untuk pilot

| Kelompok | Skill lokal | Keputusan |
|---|---|---|
| Fondasi dan komposisi | `design-systems-frontend-architecture`, `ui-visual-composition`, `build-design`, `better-ui`, `better-colors`, `better-layout`, `better-typography`, `better-motion` | Gunakan design-system sebagai acuan arsitektur dan pakai skill spesialis saat ada persoalan spesifik. |
| Filter visual dan kualitas | `antislop`, ekstensi `antislop-ui`, `antislop-human`, `antislop-layoutmobile`, `antislop-copywriting`, `antislop-code`, serta `better-interface` dan `interface-review` | Core mengatur mode. Skill tambahan memperinci pemeriksaan; gunakan satu jalur review agar temuan tidak berulang. |
| Perilaku dan akses | `accessibility-inclusive-design`, `better-accessibility`, `forms-inputs-checkout`, `interaction-patterns-components`, `ux-usability-foundations`, `information-architecture-navigation`, `better-writing`, `ux-writing-content-design`, `state-machine` | Pakai primitive dan alur yang sudah ada. Pilih skill sesuai izin, fokus, formulir, atau teks yang sedang diperiksa. |
| Eksplorasi dan riset | `ux-research-discovery-testing`, `explain-interface`, `variant` | Berguna untuk UAT, penjelasan, atau eksplorasi alternatif setelah ada kebutuhan yang nyata. |
| Di luar cakupan UI pilot | `afk`, `break`, `configure-nightwatch`, `deploying-to-cloud`, `starter-kit-upgrade`, `supabase-postgres-best-practices` | Tidak diperlukan untuk token atau dashboard Admin. |

**Tambahan eksternal.** [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) tumpang tindih dengan workflow token dan pedoman visual lokal. [Impeccable](https://github.com/pbakaus/impeccable) tumpang tindih dengan antislop dan review. [Awesome Design Skills](https://github.com/bergside/awesome-design-skills) berguna untuk penemuan, tetapi pilot sudah punya prinsip dan alat lokal. [EVEDensity](https://github.com/EVEDensity/Liquid-Glass-Skill) berfokus pada kontrol refraktif; [Playful Design](https://github.com/Playful-Design/liquid-glass-skill) pada shader GLSL. Efek tersebut tidak diperlukan untuk panel kerja Admin yang padat. Keputusan pilot: tanpa instalasi tambahan berdasarkan penilaian dokumentasi publik; skrip pihak ketiga tidak dijalankan.
