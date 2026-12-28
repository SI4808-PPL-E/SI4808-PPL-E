# *Proposal Pengembangan Produk*

**JobMate: Platform Lowongan & Pekerjaan Layak**

**Disusun oleh**

**\<102022400173 - I Gede Satriya Pradnya Wiguna>**

**\<102022400198 - Ardhyarino Dawai Farabi>**

**\<102022400068 - Galih Hirpana>**

**\<102022400256 - Dimas Chairul Anam>**

**\<102022400271 - Noval Ariadi>**

**\<102022400128 - Muhammad Rafsanzani>**

**9 Oktober 2026**

**Pembaruan V02: 30 November 2026**

# DAFTAR ISI

- [BAB 1 PENDAHULUAN](#bab-1-pendahuluan)
  - [1.1 Latar Belakang](#11-latar-belakang)
  - [1.2 Tujuan](#12-tujuan)
    - [1.2.1 Tujuan Umum](#121-tujuan-umum)
    - [1.2.2 Tujuan Khusus](#122-tujuan-khusus)
  - [1.3 Output](#13-output)
    - [1.3.1 Batasan Pengembangan (Scope & Limitations)](#131-batasan-pengembangan-scope--limitations)
- [BAB 2 DESKRIPSI PRODUK](#bab-2-deskripsi-produk)
  - [2.1 Usulan Solusi](#21-usulan-solusi)
  - [2.2 Deskripsi Produk](#22-deskripsi-produk)
  - [2.3 Proses Bisnis](#23-proses-bisnis)
    - [2.3.1 Proses Bisnis Existing (Sebelum Ada Sistem)](#231-proses-bisnis-existing-sebelum-ada-sistem)
    - [2.3.2 Proses Bisnis Usulan (Dengan Sistem JobMate)](#232-proses-bisnis-usulan-dengan-sistem-jobmate)
- [BAB 3 KEBUTUHAN SISTEM](#bab-3-kebutuhan-sistem)
  - [3.1 Kebutuhan Fungsional](#31-kebutuhan-fungsional)
  - [3.2 Karakteristik Pengguna](#32-karakteristik-pengguna)
  - [3.3 Kebutuhan Nonfungsional](#33-kebutuhan-nonfungsional)
  - [3.4 Kebutuhan Teknis](#34-kebutuhan-teknis)
- [BAB 4 RANCANGAN SISTEM](#bab-4-rancangan-sistem)
  - [4.1 Use Case Diagram](#41-use-case-diagram)
  - [4.2 Use Case Scenario](#42-use-case-scenario)
    - [4.2.1 Pemetaan UC ke PBI](#421-pemetaan-uc-ke-pbi)
  - [4.3 Arsitektur Sistem](#43-arsitektur-sistem)
    - [4.3.1 Gambaran Umum](#431-gambaran-umum)
    - [4.3.2 Komponen dan Perannya](#432-komponen-dan-perannya)
    - [4.3.3 Alur Pemrosesan Permintaan](#433-alur-pemrosesan-permintaan)
  - [4.4 Rancangan ERD](#44-rancangan-erd)
    - [4.4.1 Gambaran Umum](#441-gambaran-umum)
    - [4.4.2 Deskripsi Entitas per Modul](#442-deskripsi-entitas-per-modul)
    - [4.4.3 Relasi Antarentitas](#443-relasi-antarentitas)
    - [4.4.4 Keputusan Perancangan](#444-keputusan-perancangan)
  - [4.5 Class Diagram](#45-class-diagram)
    - [4.5.1 Gambaran Umum](#451-gambaran-umum)
    - [4.5.2 Deskripsi Kelas per Modul](#452-deskripsi-kelas-per-modul)
    - [4.5.3 Relasi Antarkelas](#453-relasi-antarkelas)
    - [4.5.4 Keputusan Perancangan](#454-keputusan-perancangan)
  - [4.6 Mockup](#46-mockup)
    - [4.6.1 Gambaran Umum](#461-gambaran-umum)
    - [4.6.2 Pemilihan Warna](#462-pemilihan-warna)
    - [4.6.3 Pemilihan Tipografi](#463-pemilihan-tipografi)
    - [4.6.4 Bentuk dan Tata Letak](#464-bentuk-dan-tata-letak)
    - [4.6.5 Responsivitas](#465-responsivitas)
    - [4.6.6 Prinsip Desain yang Diterapkan](#466-prinsip-desain-yang-diterapkan)
- [BAB 5 METODE PENGEMBANGAN](#bab-5-metode-pengembangan)
  - [5.1 Jadwal Pengembangan](#51-jadwal-pengembangan)
  - [5.2 Tim Pengembang](#52-tim-pengembang)

# DAFTAR TABEL

- Tabel 2.1 Klasifikasi Tingkat Pengalaman dan Kuota Lamaran
- Tabel 2.2 Keunggulan Produk JobMate
- Tabel 2.3 Analisis Masalah Proses Bisnis Existing
- Tabel 2.4 Pemetaan Aktivitas ke Sistem Informasi dan Analisisnya
- Tabel 3.1 Kebutuhan Fungsional
- Tabel 3.2 Karakteristik dan Hak Akses Pengguna
- Tabel 3.3 Kebutuhan Nonfungsional
- Tabel 3.4 Kebutuhan Teknis
- Tabel 4.1 Daftar Use Case JobMate
- Tabel 4.2 Skenario UC-01 Registrasi
- Tabel 4.3 Skenario UC-02 Login
- Tabel 4.4 Skenario UC-03 Logout
- Tabel 4.5 Skenario UC-04 Melihat Dashboard
- Tabel 4.6 Skenario UC-05 Kelola Profil
- Tabel 4.7 Skenario UC-06 Kelola Pendidikan dan Pengalaman
- Tabel 4.8 Skenario UC-07 Kelola Portofolio
- Tabel 4.9 Skenario UC-08 Ajukan Verifikasi Dokumen
- Tabel 4.10 Skenario UC-09 Tinjau dan Klasifikasi Freelancer
- Tabel 4.11 Skenario UC-10 Kelola Akun dan Data Tidak Valid
- Tabel 4.12 Skenario UC-11 Buat Lowongan dan Draf
- Tabel 4.13 Skenario UC-12 Kelola Lowongan
- Tabel 4.14 Skenario UC-13 Telusuri Lowongan
- Tabel 4.15 Skenario UC-14 Kelola Bookmark Lowongan
- Tabel 4.16 Skenario UC-15 Kirim Lamaran
- Tabel 4.17 Skenario UC-16 Periksa Kuota Harian
- Tabel 4.18 Skenario UC-17 Pantau dan Tarik Lamaran
- Tabel 4.19 Skenario UC-18 Kelola Pelamar
- Tabel 4.20 Skenario UC-19 Konfirmasi Lamaran Diterima
- Tabel 4.21 Skenario UC-20 Kelola Milestone dan Task
- Tabel 4.22 Skenario UC-21 Tandai Task Selesai
- Tabel 4.23 Skenario UC-22 Kirim Bukti Kerja
- Tabel 4.24 Skenario UC-23 Tinjau Bukti dan Konfirmasi Penyelesaian
- Tabel 4.25 Skenario UC-24 Lepas Dana ke Dompet
- Tabel 4.26 Skenario UC-25 Diskusi Proyek
- Tabel 4.27 Skenario UC-26 Kelola Pengumuman
- Tabel 4.28 Skenario UC-27 Kelola Ulasan dan Rating
- Tabel 4.29 Skenario UC-28 Kelola Tagihan Escrow
- Tabel 4.30 Skenario UC-29 Setor Dana (Simulasi)
- Tabel 4.31 Skenario UC-30 Kelola Dompet dan Tarik Saldo (Simulasi)
- Tabel 4.32 Skenario UC-31 Laporkan Kendala
- Tabel 4.33 Skenario UC-32 Tangani Laporan Kendala
- Tabel 4.34 Skenario UC-33 Kelola Konfigurasi Platform
- Tabel 4.35 Skenario UC-34 Lihat Analitik dan Kelola Laporan Tersimpan
- Tabel 4.36 Skenario UC-35 Kelola Catatan Seleksi Pelamar
- Tabel 4.37 Skenario UC-36 Gandakan Lowongan
- Tabel 4.38 Skenario UC-37 Kelola Skill Tags dan CV Freelancer
- Tabel 4.39 Skenario UC-38 Telusuri dan Simpan Talenta
- Tabel 4.40 Skenario UC-39 Kelola Undangan Lowongan
- Tabel 4.41 Pemetaan Use Case ke PBI
- Tabel 4.42 Komponen dan Peran Arsitektur Sistem
- Tabel 4.43 Deskripsi Entitas per Modul
- Tabel 4.44 Deskripsi Kelas Autentikasi dan Profil
- Tabel 4.45 Deskripsi Kelas Verifikasi dan Tata Kelola Admin
- Tabel 4.46 Deskripsi Kelas Manajemen Lowongan
- Tabel 4.47 Deskripsi Kelas Lamaran
- Tabel 4.48 Deskripsi Kelas Workspace dan Komunikasi Proyek
- Tabel 4.49 Deskripsi Kelas Pengumuman, Reputasi, dan Transaksi Virtual
- Tabel 4.50 Deskripsi Kelas Pendukung Sistem
- Tabel 4.51 Prinsip Desain Antarmuka JobMate
- Tabel 5.1 Peran dalam Scrum
- Tabel 5.2 Seremoni dan Artefak Scrum
- Tabel 5.3 Jadwal Pengembangan JobMate
- Tabel 5.4 Product Backlog per Modul dan Sprint
- Tabel 5.5 Pembagian Tim Pengembang

# DAFTAR GAMBAR

- Gambar 2.1 Diagram BPMN Proses Bisnis Existing
- Gambar 2.2 BPMN Proses Bisnis Usulan Mode Karier
- Gambar 2.3 BPMN Proses Bisnis Usulan Mode Freelance
- Gambar 4.1 Diagram Use Case JobMate
- Gambar 4.2 ERD JobMate (34 Tabel)
- Gambar 4.3 Class Diagram JobMate
- Gambar 4.4 Mockup Pencarian Lowongan JobMate pada Desktop, Tablet, dan Ponsel
- Gambar 4.5 Mockup Registrasi dan Pelengkapan Profil JobMate

# BAB 1 PENDAHULUAN

## 1.1 Latar Belakang

Mahasiswa dan lulusan baru sering diminta menunjukkan contoh pekerjaan saat melamar. Karya dari tugas kuliah dapat memperlihatkan keterampilan mereka, tetapi calon pemberi kerja juga ingin mengetahui cara mereka memenuhi tenggat dan menanggapi masukan. Bagi lulusan *bootcamp* dan pembelajar otodidak, memperoleh kesempatan pertama untuk membuktikan kemampuan tersebut juga menjadi tantangan.

Pada Mei 2026, tingkat pengangguran terbuka di Indonesia mencapai 4,65% menurut [Badan Pusat Statistik (2026)](https://www.bps.go.id/id/pressrelease/2026/08/05/2606). Pada kelompok usia 15–24 tahun, angkanya mencapai 17,37% ([Ridwan, 2026](https://databoks.katadata.co.id/ketenagakerjaan/statistik/6a73e3db70127/angka-pengangguran-anak-muda-dan-lansia-meningkat-pada-mei-2026)). Salah satu kendala yang dapat diatasi melalui platform kerja adalah terbatasnya informasi tentang kemampuan pekerja pemula. Dalam eksperimen di pasar kerja daring, [Pallais (2014)](https://pubs.aeaweb.org/doi/10.1257/aer.104.11.3565) menemukan bahwa pengalaman kerja pertama dan penilaian yang terperinci meningkatkan peluang pekerja memperoleh pekerjaan berikutnya.

Pelaku usaha mikro, kecil, dan menengah (UMKM) juga memerlukan cara untuk menjelaskan kebutuhan dan menilai hasil kerja. Misalnya, pemilik usaha kuliner dapat meminta perancang menu digital memastikan nama dan harga setiap produk terbaca di layar ponsel. Dengan kriteria ini, pemilik usaha dapat menunjukkan bagian yang perlu diperbaiki dan perancang dapat membuktikan bahwa hasil revisinya memenuhi permintaan.

Kebutuhan tersebut sejalan dengan Tujuan Pembangunan Berkelanjutan ke-8 tentang pekerjaan layak dan pertumbuhan ekonomi. Perserikatan Bangsa-Bangsa melalui [sasaran 8.5 dan 8.6](https://sdgs.un.org/goals/goal8) menekankan akses kaum muda terhadap pekerjaan layak serta pengurangan proporsi pemuda yang tidak bekerja, tidak bersekolah, dan tidak mengikuti pelatihan.

JobMate dirancang untuk mempertemukan pekerja pemula dengan pemberi kerja melalui dua jalur. Pada Mode Karier, pelamar mengikuti seleksi hingga mengonfirmasi penerimaan. Pada Mode *Freelance*, Klien dan *Freelancer* menggunakan rencana kerja, bukti hasil, dan riwayat revisi untuk menilai kemajuan proyek. Ulasan setelah proyek selesai membantu keduanya membangun rekam jejak yang dapat dipertimbangkan dalam kerja sama berikutnya.

## 1.2 Tujuan

### 1.2.1 Tujuan Umum

Mengembangkan aplikasi web JobMate yang membantu pekerja pemula memperoleh kesempatan kerja dan membangun rekam jejak serta membantu Klien memilih kandidat dan menilai hasil kerja berdasarkan kriteria yang disepakati.

### 1.2.2 Tujuan Khusus

1. Membantu *Freelancer* menunjukkan kemampuan melalui profil, riwayat pengalaman, dan portofolio.
2. Memudahkan *Freelancer* membuktikan kualifikasi melalui jalur akademik atau profesional mandiri.
3. Memberi pemula lebih banyak kesempatan melamar melalui kuota harian berdasarkan tingkat pengalaman yang berlaku untuk kedua mode.
4. Membantu Klien menemukan kandidat yang sesuai dan *Freelancer* menemukan lowongan yang relevan dengan keahliannya.
5. Memudahkan kedua pihak menindaklanjuti undangan dan lamaran hingga konfirmasi penerimaan.
6. Membantu Klien dan *Freelancer* menyepakati tahapan proyek (*milestone*), memantau kemajuan, dan meninjau setiap kiriman berdasarkan kriteria penerimaan.
7. Menyimulasikan pengelolaan dana proyek melalui rekening bersama (*escrow*) serta membantu Admin menyelesaikan kendala berdasarkan bukti pekerjaan.
8. Memudahkan pengguna mengakses pengumuman dan membangun reputasi melalui penilaian serta ulasan dua arah.
9. Membantu Admin mengelola akun dan aturan layanan serta memantau aktivitas pengguna melalui laporan.

## 1.3 Output

JobMate berupa aplikasi web responsif dengan tiga peran pengguna, yaitu Admin, Klien, dan *Freelancer*. Aplikasi menyediakan pendaftaran, akses masuk dan keluar akun, serta dasbor sesuai peran. Fungsinya terbagi dalam enam modul.

1. Modul Profil *Freelancer*. Profil memuat foto, deskripsi diri, pendidikan, pelatihan, pengalaman kerja, dan portofolio. Sistem menghitung masa kerja yang tumpang tindih hanya sekali.
2. Modul Verifikasi dan Tata Kelola Admin. *Freelancer* dapat memilih keahlian, mengelola CV privat, dan memantau pengajuan verifikasi. Admin memeriksa dokumen, menetapkan tingkat pengalaman, mengelola akun, data induk, dan aturan layanan, serta menyimpan laporan analitik.
3. Modul Manajemen Lowongan. Klien mengelola lowongan dan menyimpan daftar pribadi berisi kandidat terverifikasi. *Freelancer* dapat menyimpan lowongan beserta catatan pribadi dan melihat sisa kuota lamaran.
4. Modul Lamaran dan Perekrutan. Undangan mengarahkan kandidat ke formulir lamaran dengan ketentuan verifikasi dan kuota yang sama. Klien dapat mencatat hasil seleksi secara privat. Pada Mode *Freelance*, konfirmasi penerimaan oleh kandidat menghasilkan proyek dan tagihan.
5. Modul Proyek dan *Milestone*. Freelancer dapat menyusun usulan rencana secara manual atau menggunakan templat *Website* atau Desain. Draf privat memuat bobot, tenggat, kriteria penerimaan, dan panduan bukti tiap tahap. Usulan menjadi tahap proyek setelah disetujui Klien. Klien dapat menerima kiriman terbaru atau meminta revisi disertai alasan. Ruang proyek menyimpan riwayat kiriman, hasil tinjauan, dan diskusi serta menampilkan kemajuan pekerjaan.
6. Modul Pengumuman, Reputasi, dan Transaksi Virtual. Modul ini menyediakan pengumuman, ulasan dua arah, tagihan, dan dompet virtual. Saat menangani laporan kendala, Admin dapat memilih Kembalikan Dana, Lanjutkan Proyek, atau Bagi Dana. Pada opsi Bagi Dana, bobot tahap yang selesai menentukan bagian *Freelancer*. Klien menerima kembali dana untuk bagian yang belum selesai beserta biaya layanan terkait.

### 1.3.1 Batasan Pengembangan (Scope & Limitations)

1. Pengguna mengakses JobMate melalui peramban pada komputer atau ponsel. Aplikasi seluler tersendiri berada di luar cakupan pengembangan.
2. Admin memeriksa dokumen secara manual. Klien bertanggung jawab menilai kesesuaian hasil pekerjaan dengan kriteria penerimaan.
3. Seluruh transaksi pada Mode *Freelance* merupakan simulasi. Setoran, penahanan dan pencairan dana, biaya layanan, serta penarikan saldo tidak melibatkan uang riil.
4. Diskusi hanya tersedia di ruang proyek. Pengguna memeriksa status pada halaman terkait karena JobMate tidak menyediakan notifikasi atau percakapan umum.
5. Mode Karier berakhir ketika pelamar mengonfirmasi penerimaan. Wawancara, penandatanganan kontrak, orientasi, dan penggajian berlangsung di luar aplikasi.
6. Penerimaan kiriman per tahap tidak mencairkan dana. Klien baru dapat mengonfirmasi penyelesaian proyek setelah semua tahap selesai dengan bukti kerja lengkap, seluruh revisi dipenuhi, dan laporan kendala ditutup.
7. Analisis hanya mencakup data internal JobMate. Admin dapat menyimpan laporan dan mengekspor data dalam format CSV.

# BAB 2 DESKRIPSI PRODUK

## 2.1 Usulan Solusi

Pekerja pemula memerlukan cara untuk menunjukkan kemampuan sebelum memiliki banyak ulasan. Di sisi lain, Klien perlu menilai kecocokan kandidat dan menyampaikan hasil yang diharapkan secara jelas. JobMate menghubungkan kedua kebutuhan ini melalui profil terverifikasi, seleksi yang tercatat, dan penilaian hasil proyek.

Klien memilih Mode Karier untuk merekrut pekerja atau Mode *Freelance* untuk memesan hasil pekerjaan tertentu. Kedua mode menggunakan profil dan kuota lamaran yang sama. Lima unsur berikut menjelaskan cara JobMate mendukung proses tersebut.

1. **Verifikasi Dokumen melalui Dua Jalur**

*Freelancer* dapat menggunakan kartu tanda mahasiswa, surat keterangan lulus, atau ijazah pada jalur akademik. Pada jalur profesional mandiri, bukti dapat berupa sertifikat pelatihan atau portofolio awal. Admin memeriksa dokumen secara manual. Jika pengajuan ditolak, *Freelancer* dapat melihat alasan penolakan dan mengajukan kembali dokumen yang sesuai.

2. **Tingkat Pengalaman dan Kuota Lamaran Harian**

Admin menetapkan tingkat pengalaman berdasarkan riwayat kerja. Sistem menghitung masa kerja yang tumpang tindih hanya sekali. Tabel 2.1 menunjukkan pengaturan awal untuk setiap tingkat.

Tabel 2.1 Klasifikasi Tingkat Pengalaman dan Kuota Lamaran

| Tingkat pengalaman | **Masa kerja** | **Kuota per hari** |
| --- | --- | --- |
| Pemula | 0–12 bulan | 10 lamaran |
| Menengah | 13–24 bulan | 5 lamaran |
| Lanjutan | 25 bulan atau lebih | 2 lamaran |

Admin dapat mengatur rentang pengalaman dan kuota. Dari sepuluh kesempatan, empat lamaran Mode Karier menyisakan enam untuk kedua mode hari itu. Penarikan lamaran tidak mengembalikan kuota.

3. **Pencarian dan Seleksi Kandidat**

Klien dapat menelusuri talenta terverifikasi, menyimpan kandidat pilihan, dan mengundang mereka untuk melamar. *Freelancer* dapat mencari lowongan secara mandiri atau menanggapi undangan. Kedua jalur tetap memerlukan lamaran resmi agar Klien dapat menilai proposal dan mencatat hasil seleksi.

4. **Rencana Kerja dan Tinjauan Kiriman**

Pada Mode *Freelance*, Freelancer menyusun usulan tahapan proyek (*milestone*) secara manual atau mengikuti panduan rencana kerja, lalu mengajukannya kepada Klien untuk disetujui. Klien juga dapat mengelola tahapan secara langsung. Misalnya, untuk proyek menu digital, Klien dapat meminta rancangan tata letak sebelum menerima berkas akhir. Setiap tahap memiliki bobot, tenggat, kriteria penerimaan, dan panduan bukti. Riwayat kiriman membantu kedua pihak memeriksa apakah revisi sudah menjawab masukan Klien.

5. **Rekening Bersama (*****Escrow*****) dan Penyelesaian Kendala**

Sistem menahan dana virtual selama proyek berlangsung. Penerimaan satu kiriman hanya mencatat hasil tinjauan. Pada alur normal, dana baru cair setelah Klien mengonfirmasi penyelesaian seluruh proyek. Jika pekerjaan terhenti, Admin meninjau laporan Klien, bukti kerja, dan diskusi sebelum memutuskan apakah proyek dilanjutkan, dana dikembalikan, atau dana dibagi.

## 2.2 Deskripsi Produk

JobMate merupakan aplikasi web responsif yang dapat diakses melalui peramban komputer dan ponsel. Mahasiswa, lulusan baru, lulusan *bootcamp*, dan pembelajar otodidak dapat menggunakan satu profil untuk mencari pekerjaan atau menawarkan jasa berbasis proyek.

1. **Pengguna dan Mode Layanan**

Setiap pengguna memiliki dasbor sesuai dengan perannya.

1. *Freelancer* menampilkan portofolio, melamar pekerjaan, menanggapi undangan, dan menyerahkan hasil proyek.
2. Klien menerbitkan lowongan, menyeleksi kandidat, menyetujui rencana kerja, dan meninjau hasil proyek.
3. Admin memverifikasi dokumen, menetapkan tingkat pengalaman, mengelola akun dan aturan layanan, menerbitkan pengumuman, memantau aktivitas, serta menangani laporan kendala.

Mode yang dipilih Klien saat membuat lowongan menentukan kelanjutan proses setelah kandidat mengonfirmasi penerimaan.

1. Pada Mode *Freelance*, konfirmasi kandidat menghasilkan proyek dan tagihan. Ruang proyek aktif setelah sistem menahan setoran virtual Klien.
2. Mode Karier berakhir pada konfirmasi penerimaan. Wawancara, kontrak kerja, orientasi, dan penggajian berlangsung di luar JobMate.

<!-- -->

2. **Fungsi Utama**

<!-- -->

1. Profil *Freelancer*. Pengguna dapat mendaftar, masuk, membuka dasbor, dan keluar dari akun. *Freelancer* melengkapi profil dengan foto, deskripsi diri, pendidikan, pelatihan, pengalaman kerja, dan portofolio.
2. Verifikasi dan Tata Kelola Admin. *Freelancer* memilih keahlian, mengelola CV privat, dan memantau verifikasi. Admin mengatur layanan dan data induk serta menyimpan dan mengekspor laporan.
3. Manajemen Lowongan. Klien dapat menyimpan draf, menerbitkan, menyunting, menutup, dan menggandakan lowongan. Klien dapat menyimpan kandidat pilihan, sedangkan *Freelancer* dapat menandai lowongan dan menambahkan catatan pribadi.
4. Lamaran dan Perekrutan. *Freelancer* dapat melamar, memantau status, menarik lamaran sebelum ditinjau, dan menanggapi tawaran. Catatan seleksi Klien bersifat privat.
5. Proyek dan *Milestone*. Freelancer dapat menyiapkan draf privat dari templat *Website* atau Desain dan memeriksa sisa anggaran sebelum mengajukannya kepada Klien. Papan kemajuan, daftar tugas, diskusi berutas, dan riwayat tinjauan membantu kedua pihak memantau pekerjaan.
6. Pengumuman, Reputasi, dan Transaksi Virtual. Admin mengelola pengumuman dan laporan kendala. *Freelancer* dapat menarik saldo virtual. Setelah proyek selesai, kedua pihak dapat saling memberi nilai dan ulasan.

<!-- -->

3. **Keunggulan Produk**

Tabel 2.2 Keunggulan Produk JobMate

| No. | **Keunggulan** | **Manfaat bagi pengguna** |
| --- | --- | --- |
| 1 | Dua jalur verifikasi | Bukti pendidikan, pelatihan, atau karya memungkinkan pelamar dengan latar belakang berbeda mengajukan verifikasi. |
| 2 | Kuota sesuai pengalaman | Pemula memperoleh kuota awal lebih besar untuk mencoba berbagai peluang kerja. |
| 3 | Dua mode layanan | Satu profil dapat digunakan untuk melamar pekerjaan dan proyek lepas. |
| 4 | Tinjauan per tahap | Klien dapat merujuk pada kriteria penerimaan saat meminta revisi. *Freelancer* dapat menelusuri masukan pada setiap versi. |
| 5 | Penyelesaian kendala | Bukti, bobot tahap, dan diskusi menjadi dasar keputusan Admin atas dana virtual yang ditahan. |

## 2.3 Proses Bisnis

### 2.3.1 Proses Bisnis *Existing* (Sebelum Ada Sistem)

Gambar 2.1 menggambarkan perekrutan melalui grup komunitas. Setelah membandingkan CV, contoh karya, dan penawaran, pemberi kerja memilih calon pekerja dan menyepakati biaya serta tenggat dengannya. Pekerja mengirim hasil melalui pesan pribadi. Jika hasil belum sesuai, pekerja memperbaiki dan mengirimkannya kembali. Pemberi kerja membayar setelah menerima hasil yang sesuai.

<img src="./media/vp-bpmn-1.png" alt="Proses perekrutan informal" style="width:6.65in;" />

Gambar 2.1 Diagram BPMN Proses Bisnis *Existing*

Tabel 2.3 merangkum kendala yang dapat muncul pada setiap tahap dalam skenario tersebut.

Tabel 2.3 Analisis Masalah Proses Bisnis *Existing*

| Tahap | **Kendala yang dapat terjadi** |
| --- | --- |
| Pencarian lowongan | Pelamar perlu memeriksa beberapa grup untuk mengetahui apakah lowongan masih terbuka. |
| Penyusunan profil | Format CV dan contoh karya yang berbeda menyulitkan Klien membandingkan pengalaman pelamar. |
| Pelamaran | Tanpa batas pengiriman, pelamar dapat mengirim banyak lamaran sekaligus sehingga Klien perlu menyaring lebih banyak proposal. |
| Seleksi | Keputusan dan alasan pemilihan kandidat sulit ditelusuri jika hanya disampaikan melalui pesan pribadi. |
| Pelaksanaan proyek | Berkas dan revisi tersebar di beberapa percakapan sehingga versi terakhir sulit dikenali. |
| Penyelesaian proyek | Tanpa catatan hasil per tahap, kedua pihak sulit menentukan nilai pekerjaan yang telah selesai jika proyek terhenti. |

Skenario ini disusun berdasarkan pengamatan tim dan terbatas pada perekrutan melalui saluran informal.

### 2.3.2 Proses Bisnis Usulan (Dengan Sistem JobMate)

Gambar 2.2 menunjukkan proses seleksi yang berlaku pada kedua mode hingga kandidat menanggapi tawaran Klien. Pada Mode *Freelance*, konfirmasi kandidat menjadi titik awal Gambar 2.3. Dua aktivitas bertanda tambah merujuk pada Gambar 2.3a dan 2.3b. Pasangan lingkaran berpanah dengan label yang sama menunjukkan tempat alur dilanjutkan saat suatu langkah perlu diulang.

<img src="./media/vp-bpmn-2.png" alt="Seleksi dan Mode Karier" style="width:6.65in;" />

Gambar 2.2 BPMN Proses Bisnis Usulan Mode Karier

<img src="./media/vp-bpmn-3.png" alt="Siklus proyek lepas" style="width:6.65in;" />

Gambar 2.3 BPMN Proses Bisnis Usulan Mode *Freelance*

<img src="./media/vp-bpmn-4.png" alt="Rencana kerja dan tinjauan kiriman" style="width:6.65in;" />

Gambar 2.3a Rencana Kerja dan Tinjauan Kiriman

<img src="./media/vp-bpmn-5.png" alt="Penyelesaian laporan kendala" style="width:6.65in;" />

Gambar 2.3b Penyelesaian Laporan Kendala

1. Penjelasan Alur

    1. Verifikasi dan penerbitan lowongan. Kedua kegiatan ini dapat berlangsung secara paralel. *Freelancer* melengkapi profil dan mengajukan dokumen. Jika Admin menolak pengajuan, *Freelancer* dapat memperbaiki dokumen dan mengikuti jalur “Ajukan ulang”. Jika pengajuan disetujui, Admin menetapkan tingkat pengalaman.
    2. Pemilihan kandidat. Klien dapat menerbitkan lowongan tanpa menunggu verifikasi seorang pelamar. Setelah lowongan aktif dan profil terverifikasi, Klien dapat mengundang kandidat. *Freelancer* juga dapat memilih lowongan secara mandiri.
    3. Undangan dan lamaran. *Freelancer* dapat menolak undangan atau membuka formulir lamaran. Pelamar dari kedua jalur tetap harus mengirim proposal.
        1. Sistem memeriksa sisa kuota gabungan kedua mode. Jika kuota habis, sistem menolak pengiriman. Jika masih tersedia, sistem menyimpan lamaran dan mengurangi sisa kuota hari itu.
    4. Seleksi dan konfirmasi. Klien meninjau proposal lalu menolak atau menerima lamaran. Kandidat yang diterima dapat mengonfirmasi kesediaan atau menolak tawaran. Simbol jam pada Gambar 2.2 menandai batas waktu tanggapan. Jika kandidat menolak atau tenggat terlewati tanpa konfirmasi, sistem menutup lamaran tanpa membuat proyek maupun tagihan.
    5. Tindak lanjut setelah konfirmasi penerimaan
        1. Mode Karier. Konfirmasi kandidat mengakhiri proses di JobMate. Klien dan kandidat mengatur tahap berikutnya di luar aplikasi.
        2. Mode *Freelance*. Sistem membuat proyek dan tagihan yang mencakup harga proyek serta biaya layanan Klien. Sebelum menyetor, Klien dapat membatalkan tagihan. Jika tenggat setoran terlewati, sistem membatalkannya secara otomatis. Dalam kedua kasus, proyek ikut dibatalkan. Jika Klien menyetor tepat waktu, sistem menahan dana virtual dan mengaktifkan ruang proyek.

Pada Gambar 2.3a, *Freelancer* menyusun usulan tahapan secara manual atau menggunakan templat. Jika rincian tahap atau total bobot belum sesuai, *Freelancer* menyesuaikan draf sebelum mengajukannya. Klien meninjau usulan tersebut. Jika disetujui, sistem menerapkan rencana sebagai tahapan proyek. Jika perlu diperbaiki, Klien menuliskan alasan revisi dan *Freelancer* mengajukan usulan kembali. Setelah tahapan tersedia, *Freelancer* mengirim berkas atau tautan untuk setiap tahap. Klien meninjau versi terbaru dan dapat meminta revisi disertai alasan. Jalur “Kirim ulang” membawa *Freelancer* kembali ke langkah pengiriman bukti. Penerimaan kiriman per tahap tidak mencairkan dana.

Selama proyek berjalan, Klien dapat melaporkan kendala melalui alur pada Gambar 2.3b. Laporan aktif menghalangi konfirmasi akhir. Admin meninjau bukti dan diskusi, lalu memilih Lanjutkan Proyek, Kembalikan Dana, atau Bagi Dana. Jika proyek dilanjutkan, kedua pihak kembali ke rencana yang sudah ada. Dua pilihan lainnya menghentikan proyek.

Admin dapat memilih Bagi Dana jika dana masih ditahan dan nilai tahap yang selesai lebih dari nol tetapi kurang dari harga proyek. Jika syarat tersebut belum terpenuhi, Admin harus memilih kembali. Bagian *Freelancer* dihitung dari jumlah bobot nominal tahap berstatus *Done* setelah dikurangi biaya layanan. Klien menerima kembali nilai pekerjaan yang belum selesai beserta biaya layanan atas bagian tersebut.

Pada alur penyelesaian normal, proyek harus berstatus berjalan dan dana masih ditahan. Sistem memeriksa bahwa proyek memiliki sedikitnya satu tahap, seluruh tahap selesai dengan bukti kerja, serta tidak ada revisi atau laporan kendala yang masih terbuka. Setelah Klien mengonfirmasi penyelesaian, sistem mengkreditkan dana bersih ke dompet *Freelancer* dan membuka akses ulasan dua arah.

1. **Pemetaan Aktivitas ke Sistem Informasi dan Analisisnya**

Tabel 2.4 Pemetaan Aktivitas ke Sistem Informasi dan Analisisnya

| **No.** | **Aktivitas** | **Dukungan** | **Modul** | **Analisis** |
| --- | --- | --- | --- | --- |
| 1 | Pendaftaran dan akses akun | Ya | Fitur dasar | Pengguna mengakses dasbor dan fungsi sesuai peran. |
| 2 | Profil dan portofolio | Ya | Profil *Freelancer* | Profil menyatukan contoh karya dan pengalaman kerja. Periode yang bertumpang tindih dihitung sekali. |
| 3 | Pengajuan verifikasi | Ya | Verifikasi dan Tata Kelola Admin | *Freelancer* dapat membatalkan pengajuan yang belum ditinjau dan mengajukan kembali dokumen setelah penolakan. |
| 4 | Penetapan tingkat | Ya | Verifikasi dan Tata Kelola Admin | Admin menetapkan tingkat pengalaman sebagai dasar penentuan kuota. |
| 5 | Pengelolaan lowongan | Ya | Manajemen Lowongan | Klien dapat menggandakan lowongan serupa dan menutup lowongan yang tidak lagi tersedia. |
| 6 | Pengiriman lamaran | Ya | Lamaran dan Perekrutan | Sistem memeriksa verifikasi dan menghitung pemakaian kuota gabungan pada kedua mode. |
| 7 | Seleksi dan konfirmasi | Ya | Lamaran dan Perekrutan | Catatan seleksi bersifat privat. Jika kandidat menolak tawaran atau tidak mengonfirmasi tepat waktu, sistem menutup lamaran tanpa membuat proyek. |
| 8 | Rencana kerja, tugas, dan tinjauan | Ya | Proyek dan *Milestone* | Freelancer mengusulkan tahap secara manual atau dengan templat, lalu Klien menyetujuinya. Setiap versi kiriman memiliki riwayat tinjauan yang dapat dirujuk saat revisi. |
| 9 | Tagihan, rekening bersama, dan dompet | Ya | Transaksi Virtual | Pembatalan tagihan sebelum setoran atau lewatnya tenggat setoran membatalkan proyek. Pada alur normal, dana bersih masuk ke dompet *Freelancer* setelah konfirmasi akhir. |
| 10 | Penyelesaian proyek dan ulasan | Ya | Proyek dan Reputasi | Konfirmasi akhir menutup proyek dan membuka kesempatan bagi kedua pihak untuk saling menilai. |
| 11 | Penanganan laporan kendala | Ya | Transaksi Virtual | Admin menilai bukti dan memilih Kembalikan Dana, Lanjutkan Proyek, atau Bagi Dana. Laporan aktif menghalangi konfirmasi akhir. |
| 12 | Pengumuman | Ya | Pengumuman | Admin menyampaikan informasi melalui dasbor pengguna. |
| 13 | Akun dan retensi dokumen | Ya | Verifikasi dan Tata Kelola Admin | Admin mengelola status akun serta menghapus dokumen yang tidak valid atau melewati masa simpan. |
| 14 | Pengaturan layanan dan data induk | Ya | Verifikasi dan Tata Kelola Admin | Admin dapat mengubah kuota, rentang pengalaman, biaya layanan, dan batas waktu tanpa mengubah kode aplikasi. |
| 15 | Analitik dan laporan | Ya | Verifikasi dan Tata Kelola Admin | Admin dapat memantau aktivitas pengguna dan transaksi virtual, menyimpan laporan, serta mengekspor data dalam format CSV. |
| 16 | Keahlian dan CV privat | Ya | Verifikasi dan Tata Kelola Admin | *Freelancer* memilih keahlian dari data induk. Akses ke CV berformat PDF dibatasi sesuai hak pengguna. |
| 17 | Pemeriksaan keaslian dokumen | Sebagian | Verifikasi dan Tata Kelola Admin | Aplikasi menampilkan berkas untuk diperiksa. Admin menilai keaslian dan mencatat keputusan. |
| 18 | Pencarian talenta | Ya | Manajemen Lowongan | Klien dapat menyaring talenta berdasarkan keahlian dan tingkat pengalaman serta menyimpan kandidat dalam daftar privat. |
| 19 | Percakapan umum | Tidak | – | Diskusi berutas hanya tersedia bagi pihak yang terlibat dalam proyek. |
| 20 | Undangan lowongan | Ya | Lamaran dan Perekrutan | Undangan membuka jalur ke formulir lamaran. Verifikasi dan kuota tetap berlaku saat proposal dikirim. |
| 21 | Pembayaran riil | Tidak | – | Setoran, penahanan, pelepasan, pengembalian, pembagian dana, dan penarikan saldo hanya disimulasikan. |
| 22 | Proses kerja setelah perekrutan | Tidak | – | Pada Mode Karier, wawancara, orientasi, kontrak, dan penggajian berlangsung di luar aplikasi. |
| 23 | Notifikasi | Tidak | – | Pengguna memeriksa status pada halaman terkait tanpa pemberitahuan otomatis. |

2. **Ringkasan Analisis**

<!-- -->

1. JobMate mendukung 18 aktivitas pada Tabel 2.4, yaitu nomor 1–16, 18, dan 20. Pada aktivitas 17, sistem menyediakan dokumen dan mencatat hasil pemeriksaan, sedangkan Admin menilai keasliannya secara manual.
2. Aktivitas 19, 21, 22, dan 23 berada di luar cakupan. Diskusi terbatas pada ruang proyek, seluruh transaksi bersifat simulasi, dan proses ketenagakerjaan setelah konfirmasi Mode Karier berlangsung di luar aplikasi. Pengguna memeriksa perubahan status pada halaman terkait.
3. Catatan seleksi membantu Klien membandingkan kandidat. Riwayat kiriman dan tinjauan memberi kedua pihak acuan untuk memeriksa hasil atau menyelesaikan kendala. Ulasan setelah proyek selesai membantu pekerja pemula menunjukkan rekam jejak kepada calon Klien berikutnya.

# BAB 3 KEBUTUHAN SISTEM

## 3.1 Kebutuhan Fungsional

Tabel 3.1 Kebutuhan Fungsional

| **ID** | **Kebutuhan** | **Deskripsi** |
| --- | --- | --- |
| **Fitur wajib (di luar PBI)** |  |  |
| FR-AUTH-01 | Pendaftaran dan akses akun | Pengguna mendaftar sebagai Klien atau *Freelancer*, masuk dengan alamat surel dan kata sandi, lalu keluar untuk mengakhiri sesi. Sistem menolak akses akun nonaktif dan membatasi fungsi sesuai peran. |
| FR-AUTH-02 | Dasbor pengguna | Dasbor menampilkan ringkasan aktivitas, pengumuman, dan menu sesuai peran. Pengguna memeriksa perubahan status pada halaman terkait. |
| **Modul 1. Profil** ***Freelancer*** |  |  |
| FR-M1-01 | Profil *Freelancer* | *Freelancer* dapat mengisi dan menyunting deskripsi diri serta mengunggah, mengganti, atau menghapus foto. Profil publik menampilkan tingkat pengalaman dan rata-rata penilaian. |
| FR-M1-02 | Pendidikan dan pengalaman kerja | *Freelancer* mengelola riwayat pendidikan, pelatihan, dan pekerjaan. Sistem menghitung masa kerja dalam bulan dan menghitung periode yang tumpang tindih hanya sekali. |
| FR-M1-03 | Portofolio | *Freelancer* menambah, melihat, menyunting, atau menghapus karya pada profil publik. Setiap karya memuat judul, deskripsi, dan berkas atau tautan. |
| **Modul 2. Verifikasi dan Tata Kelola Admin** |  |  |
| FR-M2-01 | Pengajuan verifikasi | *Freelancer* memilih jalur akademik dengan KTM, SKL, atau ijazah, atau jalur profesional mandiri dengan sertifikat pelatihan atau portofolio awal. *Freelancer* dapat memantau status, membatalkan pengajuan yang belum ditinjau, dan mengajukan kembali setelah penolakan. |
| FR-M2-02 | Pemeriksaan dan penetapan tingkat | Admin memeriksa dokumen dan riwayat kerja secara manual. Jika pengajuan disetujui, Admin menetapkan tingkat Pemula, Menengah, atau Lanjutan. Jika ditolak, Admin mencantumkan alasan. Sistem menyimpan riwayat keputusan dan peninjauan ulang tingkat. |
| FR-M2-03 | Akun dan retensi dokumen | Admin mencari dan menyaring akun, mengaktifkan atau menonaktifkan pengguna, serta menghapus dokumen tidak valid atau kedaluwarsa berikut berkas fisiknya. Penonaktifan akun mengakhiri sesi pengguna. |
| FR-M2-04 | Pengaturan layanan | Admin mengatur rentang pengalaman, kuota, biaya layanan, tenggat setoran dan konfirmasi lamaran, serta masa simpan dokumen. Admin mengelola jenis dokumen dan kategori keahlian. Data induk yang sudah digunakan hanya dapat dinonaktifkan. |
| FR-M2-05 | Analitik dan laporan | Admin menyaring data pendaftaran, verifikasi, lowongan, lamaran, proyek, dan transaksi virtual menurut periode. Admin dapat menyimpan, membuka, menyunting, dan menghapus pengaturan laporan serta mengekspor hasil ke CSV. |
| FR-M2-06 | Keahlian dan CV privat | Admin mengelola daftar keahlian. *Freelancer* dapat memilih hingga 15 keahlian aktif dan mengunggah, melihat, mengganti, atau menghapus CV berformat PDF berukuran maksimal 5 MB. |
| **Modul 3. Manajemen Lowongan** |  |  |
| FR-M3-01 | Pembuatan lowongan | Klien memilih Mode Karier atau Mode *Freelance*, mengisi judul, deskripsi, estimasi bayaran, dan tenggat, lalu menyimpan draf atau menerbitkan lowongan. Penerbitan dapat berlangsung bersamaan dengan verifikasi pelamar. |
| FR-M3-02 | Pengelolaan lowongan | Klien melihat lowongannya, menyunting detail sebelum ada pelamar, menutup atau membatalkan lowongan, serta menggandakannya menjadi draf baru. Lowongan yang sudah menghasilkan proyek tidak dapat dihapus. |
| FR-M3-03 | Pencarian dan penyimpanan lowongan | Pengguna mencari lowongan berdasarkan mode, kata kunci, dan kisaran bayaran. *Freelancer* dapat membuka detail, menyimpan lowongan, menyunting catatan pribadi, dan menghapus penanda. |
| FR-M3-04 | Pencarian talenta | Klien mencari *Freelancer* aktif dan terverifikasi berdasarkan kata kunci, keahlian, tingkat, dan penilaian. Klien dapat membuka profil publik, menyimpan kandidat dalam daftar privat, mengubah catatan, dan menghapus kandidat dari daftar. |
| **Modul 4. Lamaran dan Perekrutan** |  |  |
| FR-M4-01 | Pengiriman lamaran | *Freelancer* terverifikasi mengirim proposal pada lowongan aktif. Kuota harian awal untuk Pemula, Menengah, dan Lanjutan masing-masing 10, 5, dan 2 lamaran. Kedua mode menggunakan kuota yang sama per hari kalender WIB. Sistem menolak pengiriman jika kuota habis. |
| FR-M4-02 | Pemantauan dan penarikan | *Freelancer* melihat status dan sisa kuota. Lamaran dapat ditarik sebelum ditinjau Klien. Pengajuan ulang pada lowongan yang masih aktif tercatat sebagai lamaran baru. Penarikan tidak mengembalikan kuota. |
| FR-M4-03 | Seleksi dan konfirmasi | Klien meninjau profil dan proposal, membuat catatan privat, lalu menerima atau menolak lamaran. Jika kandidat menolak tawaran atau tidak menanggapi hingga tenggat, sistem menutup lamaran. Konfirmasi kandidat mengakhiri Mode Karier atau memulai pembentukan proyek dan tagihan pada Mode *Freelance*. |
| FR-M4-04 | Undangan lowongan | Klien mengundang *Freelancer* terverifikasi ke lowongan aktif miliknya dengan menyertakan pesan. Klien dapat memantau undangan serta menyunting atau membatalkannya selama berstatus Menunggu. Penerima dapat menolak atau membuka formulir lamaran. Pengiriman proposal tetap memerlukan verifikasi dan kuota. |
| **Modul 5. Proyek dan** ***Milestone*** |  |  |
| FR-M5-01 | Proyek dan tahapan kerja | Proyek mula-mula berstatus Menunggu Pendanaan. Setelah dana ditahan, status berubah menjadi Berjalan. Klien dapat mengelola tahapan secara manual. *Freelancer* memperbarui progres melalui papan kerja yang memuat status *To-Do*, *In Progress*, *In Review*, Perlu Perbaikan, dan *Done*. |
| FR-M5-02 | Bukti kerja dan konfirmasi akhir | *Freelancer* mengirim berkas atau tautan sebagai bukti yang tersimpan dalam riwayat dan tidak dapat dihapus pengguna. Klien dapat mengonfirmasi penyelesaian setelah syarat pada NFR-14 terpenuhi. Sistem kemudian menutup proyek, mencairkan dana bersih, dan membuka akses ulasan. |
| FR-M5-03 | Diskusi proyek | Klien dan *Freelancer* dapat menulis dan membalas pesan dalam utas proyek aktif serta menyunting atau menghapus pesan sendiri. Riwayat diskusi membantu kedua pihak menelusuri kesepakatan dan masukan. |
| FR-M5-04 | Panduan rencana kerja | *Freelancer* dapat memakai templat *Website* atau Desain dan menyimpan draf privat berisi hasil utama, batas pekerjaan, acuan, serta rincian tahap. Tiap tahap memuat bobot nominal, tenggat, kriteria penerimaan, dan panduan bukti. *Freelancer* mengajukan draf pada proyek yang belum memiliki tahap. Klien menyetujui usulan agar tahap dibuat atau meminta revisi disertai alasan. |
| FR-M5-05 | Tinjauan setiap kiriman | Klien membandingkan kiriman terbaru dengan kriteria penerimaan, lalu menerima hasil atau meminta revisi disertai alasan. Setiap versi hanya dapat ditinjau sekali. Jika revisi diminta, *Freelancer* harus mengirim bukti pengganti sebelum menandai tahap selesai. Penerimaan kiriman tidak mencairkan dana. |
| **Modul 6. Pengumuman, Reputasi, dan Transaksi Virtual** |  |  |
| FR-M6-01 | Pengumuman | Admin membuat, menyunting, menonaktifkan, atau menghapus pengumuman. Dasbor menampilkan judul, isi, dan gambar sesuai periode tayang serta sasaran pembaca yang dipilih Admin. |
| FR-M6-02 | Penilaian dan ulasan | Setelah proyek selesai, Klien dan *Freelancer* masing-masing dapat memberi nilai 1–5 dan komentar satu kali per proyek serta menyuntingnya dalam tujuh hari kalender. Rata-rata nilai tampil di profil *Freelancer* dan detail lowongan Klien. Admin dapat menghapus ulasan yang melanggar ketentuan. |
| FR-M6-03 | Rekening bersama dan dompet virtual | Tagihan mencakup harga proyek dan biaya layanan Klien. Pembatalan oleh Klien sebelum setoran atau lewatnya tenggat membatalkan tagihan dan proyek. Dana ditahan hingga penyelesaian. Pada alur normal, *Freelancer* menerima harga proyek setelah potongan biaya layanan sesuai FR-M2-04. *Freelancer* dapat memeriksa saldo dan mutasi serta menyimulasikan penarikan. |
| FR-M6-04 | Penyelesaian laporan kendala | Klien dapat membuka satu laporan aktif per proyek berjalan. Admin memeriksa bukti, diskusi, dan progres serta memberi tanggapan. Lanjutkan Proyek menutup laporan dengan dana tetap ditahan. Kembalikan Dana mengembalikan setoran penuh. Bagi Dana mengikuti NFR-15. Kedua keputusan terakhir menghentikan proyek. |

## 3.2 Karakteristik Pengguna

Tabel 3.2 Karakteristik dan Hak Akses Pengguna

| **Kategori** | **Deskripsi** | **Hak Akses** |
| --- | --- | --- |
| **Admin** | Memeriksa kualifikasi pengguna, mengelola layanan, dan menyelesaikan laporan kendala. | V antrean, dokumen, profil, CV sesuai izin, tagihan, bukti dan diskusi terkait laporan. I riwayat keputusan. U verifikasi, tingkat, akun, parameter, dan keputusan kendala. D dokumen kedaluwarsa atau tidak valid dan ulasan bermasalah. I/U/V/D data induk, pengumuman, dan laporan tersimpan. V analitik dan ekspor CSV. |
| **Klien** | Menerbitkan lowongan, memilih kandidat, mendanai proyek, dan menilai hasil kerja. | I/U/V/D lowongan, daftar kandidat, catatan seleksi, undangan, tahapan, dan pesan sendiri sesuai status. V profil, CV pelamar, bukti, tagihan, dan pengumuman. I/U/V ulasan. V usulan rencana kerja. U hasil seleksi, persetujuan atau revisi usulan rencana, tinjauan kiriman, konfirmasi akhir, dan pembatalan tagihan sebelum setoran. I setoran virtual dan laporan kendala. |
| ***Freelancer*** | Menawarkan keahlian, melamar pekerjaan, menyelesaikan tugas, dan menerima dana virtual. | U profil. I/U/V/D riwayat, portofolio, keahlian, CV, penanda lowongan, dan pesan sendiri. I/V pengajuan verifikasi, lamaran, serta bukti kerja. U pembatalan pengajuan, respons undangan, penarikan lamaran, konfirmasi atau penolakan tawaran, dan progres. I/U/V draf dan usulan rencana kerja. V lowongan, kuota, tinjauan, pengumuman, tagihan, saldo, dan mutasi. I penarikan saldo. I/U/V ulasan. |

I berarti menambah, V melihat, U mengubah, dan D menghapus. Hak akses mengikuti peran, kepemilikan data, dan status proses.

## 3.3 Kebutuhan Nonfungsional

Tabel 3.3 Kebutuhan Nonfungsional

| **ID** | **Kebutuhan** | **Deskripsi** |
| --- | --- | --- |
| NFR-01 | Kinerja | Pada beban normal, target waktu muat halaman utama dan daftar maksimal tiga detik. Operasi data umum ditargetkan selesai dalam dua detik dan analitik Admin dalam lima detik pada data uji. Sistem menggunakan paginasi, indeks, dan kueri agregat. |
| NFR-02 | Kapasitas | Sistem ditargetkan melayani sedikitnya 100 pengguna aktif secara bersamaan. Uji beban mengukur waktu respons terhadap target pada NFR-01. |
| NFR-03 | Keamanan akun | Sistem menyimpan kata sandi dalam bentuk *hash*, membatasi percobaan masuk yang gagal hingga lima kali per menit, serta mengakhiri sesi setelah 30 menit tanpa aktivitas atau saat akun dinonaktifkan. |
| NFR-04 | Kontrol akses | Sistem memeriksa peran dan hubungan pengguna dengan objek pada setiap permintaan. Draf rencana, daftar kandidat, dan catatan seleksi hanya dapat dibuka Klien pemiliknya. Admin dapat membaca bukti dan diskusi yang terkait dengan laporan untuk meninjau kasus. |
| NFR-05 | Keamanan web | Aplikasi menggunakan token CSRF, pengodean keluaran untuk mencegah XSS, serta kueri berparameter melalui Eloquent. Akses di lingkungan produksi menggunakan HTTPS. |
| NFR-06 | Privasi data | Dokumen verifikasi hanya dapat diakses pemilik dan Admin. CV tersedia bagi pemilik, Admin, dan Klien yang berwenang meninjau pelamar. Berkas disimpan secara privat, sedangkan saldo dan mutasi dicatat di basis data. Dokumen yang melewati masa retensi ditandai untuk dihapus Admin. Pengelolaan data mengacu pada UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi. |
| NFR-07 | Validasi berkas | Server memeriksa jenis dan ukuran setiap berkas. Foto dan gambar pengumuman menerima JPEG atau PNG hingga 2 MB. Dokumen verifikasi, portofolio, dan bukti kerja menerima PDF, JPEG, atau PNG hingga 5 MB. CV hanya menerima PDF hingga 5 MB. Tautan bukti menggunakan HTTP atau HTTPS. |
| NFR-08 | Ketersediaan | Target ketersediaan layanan sedikitnya 95% selama jam operasional. Pesan kegagalan menjelaskan tindakan yang dapat dilakukan pengguna tanpa menampilkan rincian internal sistem. |
| NFR-09 | Integritas dan pencadangan | Kunci asing, batasan unik, tipe numerik presisi, dan transaksi menjaga konsistensi data. Pencadangan harian ditetapkan sebagai kebutuhan operasional untuk pemulihan basis data. |
| NFR-10 | Kemudahan penggunaan | Setiap tindakan menampilkan hasil atau alasan kegagalan pada halaman terkait. Pesan validasi ditempatkan dekat isian yang perlu diperbaiki. Pengguna diminta mengonfirmasi penghapusan data. |
| NFR-11 | Kompatibilitas | Tampilan menyesuaikan lebar layar komputer dan perangkat seluler. Alur utama dapat digunakan pada versi terbaru Chrome, Firefox, Edge, dan Safari. |
| NFR-12 | Keterlacakan | Log aktivitas mencatat pelaku, waktu, objek, serta data lama dan baru yang relevan. Cakupannya meliputi verifikasi, akun, konfigurasi, CV, lamaran, undangan, penyimpanan dan penerapan rencana, pengiriman bukti, penerimaan atau revisi kiriman, keputusan kendala, dan transaksi virtual. |
| NFR-13 | Pemeliharaan | Setiap modul memisahkan validasi masukan, otorisasi, logika bisnis, dan penyajian data. Perubahan kode dan dokumentasi dapat ditelusuri melalui riwayat Git. |
| NFR-14 | Integritas proses | Setiap *Freelancer* hanya boleh memiliki satu pengajuan verifikasi aktif. Untuk pasangan pelamar dan lowongan yang sama, lamaran baru hanya dapat dikirim jika lamaran sebelumnya sudah ditarik. Undangan Menunggu tidak boleh rangkap. Konfirmasi akhir memerlukan proyek Berjalan, dana ditahan, sedikitnya satu tahap, seluruh tahap berstatus *Done* dengan bukti, serta tidak ada revisi atau laporan kendala aktif. |
| NFR-15 | Transaksi dana | Sistem mengunci baris dan memproses setiap transaksi secara utuh untuk mencegah pencatatan sebagian atau ganda. Bagi Dana mensyaratkan dana masih ditahan dan jumlah bobot nominal tahap *Done* lebih dari nol tetapi kurang dari harga proyek. *Freelancer* menerima jumlah tersebut setelah potongan biaya layanan. Klien menerima sisa harga proyek beserta biaya layanan atas bagian yang belum selesai. |
| NFR-16 | Pengaturan layanan | Admin mengelola parameter bisnis dan data induk melalui aplikasi. Sistem memvalidasi dan mencatat perubahan. Kuota baru berlaku pada awal hari berikutnya menurut WIB. |
| NFR-17 | Konsistensi rencana kerja | Bobot tiap tahap harus positif, totalnya tidak melebihi harga proyek, dan tenggat tersusun berurutan. Sistem menolak penerapan draf yang sudah berubah dan mencegah pembentukan tahap ganda saat permintaan yang sama dikirim ulang. |

## 3.4 Kebutuhan Teknis

Tabel 3.4 Kebutuhan Teknis

| **ID** | **Kebutuhan** | **Deskripsi** |
| --- | --- | --- |
| TR-01 | Platform | Pengguna mengakses aplikasi web responsif melalui peramban komputer atau perangkat seluler tanpa memasang aplikasi tersendiri. |
| TR-02 | Aplikasi server | PHP 8.4.x mulai versi 8.4.1 dan Laravel 12 menjalankan arsitektur MVC. Eloquent mengelola data, Form Request memvalidasi masukan, sedangkan *middleware* dan Policy memeriksa hak akses. Logika bisnis berada pada layanan masing-masing modul. |
| TR-03 | Antarmuka | React 19 dan TypeScript terhubung ke Laravel melalui Inertia.js. Antarmuka menggunakan Tailwind CSS 4 dan shadcn/ui. Recharts menyajikan grafik analitik Admin. |
| TR-04 | Pembangunan aset | Vite mengolah modul TypeScript, komponen React, dan lembar gaya menjadi aset aplikasi untuk pengembangan dan produksi. |
| TR-05 | Basis data | PostgreSQL 16 atau lebih baru menyimpan data relasional. Migrasi Laravel mengelola skema dan *seeder* mengisi data awal. Nominal dana dan bobot tahap menggunakan NUMERIC. Transaksi dan penguncian baris melindungi pembaruan proyek, tagihan, laporan kendala, dan dompet. |
| TR-06 | Autentikasi | Autentikasi Laravel menggunakan sesi berbasis basis data. Pembatasan percobaan masuk dan penghentian sesi saat akun dinonaktifkan mendukung NFR-03. |
| TR-07 | Berkas privat | Laravel menyimpan dokumen, CV, foto, gambar pengumuman, portofolio, dan bukti kerja pada penyimpanan privat. Basis data menyimpan jalur berkas. Pengendali memeriksa izin sebelum menyajikan berkas. Penggantian atau penghapusan yang diizinkan juga menghapus berkas lama. |
| TR-08 | Penjadwalan | Laravel Scheduler menutup lamaran yang melewati batas konfirmasi, membatalkan tagihan dan proyek yang melewati tenggat setoran, serta menandai dokumen kedaluwarsa. Tenggat berasal dari pengaturan layanan. Antrean tugas latar belakang menggunakan basis data. |
| TR-09 | Pengujian | Pest atau PHPUnit menguji kuota lintas mode, undangan, konfirmasi dan penolakan tawaran, penerapan rencana, revisi, serta pencairan dan pembagian dana. Uji konkurensi PostgreSQL memeriksa keputusan Admin yang bersamaan dengan konfirmasi akhir. Tim menjalankan uji penerimaan pengguna setiap *sprint*. |
| TR-10 | Konfigurasi dan analitik | Seluruh modul membaca parameter dan data induk melalui satu layanan pengaturan. Analitik menggunakan kueri agregat tanpa mengubah data sumber. Laporan CSV dikirim secara bertahap melalui respons Laravel. |
| TR-11 | Lingkungan pengembangan | Composer mengelola dependensi PHP. Node.js 22.x dan npm mengelola dependensi antarmuka. Tim menggunakan *composer install* dan *npm ci* agar versi yang dipasang mengikuti berkas pengunci dependensi. |
| TR-12 | Kolaborasi dan pemodelan | Tim menggunakan Git dan GitHub dengan cabang *main*, *develop*, dan satu cabang tetap per anggota. Jira mencatat pekerjaan *sprint*. Figma digunakan untuk rancangan antarmuka, sedangkan Visual Paradigm dan draw.io digunakan untuk BPMN, ERD, dan UML. |
| TR-13 | Server | Spesifikasi minimum yang direncanakan mencakup 2 vCPU, RAM 4 GB, penyimpanan SSD 50 GB, dan koneksi internet yang stabil. |
| TR-14 | Perangkat pengguna | Komputer atau perangkat seluler memerlukan koneksi internet dan peramban yang mendukung antarmuka responsif sesuai NFR-11. |

# BAB 4 RANCANGAN SISTEM

## 4.1 Use Case Diagram

<img src="./media/vp-use-case-01.png" alt="Use case hak akses pengguna" style="width:5.71in;" />

Gambar 4.1 Diagram Use Case JobMate

<img src="./media/vp-use-case-02.png" alt="Use case pendaftaran dan profil" style="width:5.71in;" />

Gambar 4.1a Pendaftaran dan Profil

<img src="./media/vp-use-case-03.png" alt="Use case verifikasi dan administrasi" style="width:5.71in;" />

Gambar 4.1b Verifikasi dan Administrasi

<img src="./media/vp-use-case-04.png" alt="Use case lowongan dan pencarian talenta" style="width:5.71in;" />

Gambar 4.1c Lowongan dan Pencarian Talenta

<img src="./media/vp-use-case-05.png" alt="Use case lamaran dan seleksi" style="width:5.71in;" />

Gambar 4.1d Lamaran dan Seleksi

<img src="./media/vp-use-case-06.png" alt="Use case rencana kerja dan kiriman" style="width:5.71in;" />

Gambar 4.1e Rencana Kerja dan Kiriman

<img src="./media/vp-use-case-07.png" alt="Use case pendanaan dan penyelesaian proyek" style="width:5.71in;" />

Gambar 4.1f Pendanaan dan Penyelesaian Proyek

<img src="./media/vp-use-case-08.png" alt="Use case penanganan kendala dan pengawasan" style="width:5.71in;" />

Gambar 4.1g Penanganan Kendala dan Pengawasan

<img src="./media/vp-use-case-09.png" alt="Use case pengumuman dan ulasan" style="width:5.71in;" />

Gambar 4.1h Pengumuman dan Ulasan

Gambar 4.1 menunjukkan hak akses dasar setiap peran, sedangkan Gambar 4.1a sampai Gambar 4.1h merinci use case menurut kelompok fungsinya. Freelancer mencari pekerjaan dan mengirim lamaran. Klien menerbitkan lowongan, mengundang kandidat, dan menyeleksi pelamar. Admin memverifikasi dokumen, mengatur layanan, dan menangani laporan kendala. Ketiga peran dapat masuk, keluar, dan melihat dasbor sesuai hak aksesnya.

Tabel 4.1 merinci 42 use case. Pada Mode Karier, proses di JobMate berakhir ketika kandidat mengonfirmasi penerimaan. Pada Mode Freelance, konfirmasi tersebut membentuk proyek dan tagihan. Setelah Klien menyetor dana virtual, kedua pihak dapat bekerja di ruang proyek.

Tabel 4.1 Daftar Use Case JobMate

| ID | **Use Case** | **Aktor** | **FR** | **Relasi** |
| --- | --- | --- | --- | --- |
| UC-01 | Registrasi | Freelancer, Klien | FR-AUTH-01 |  |
| UC-02 | Login | Semua | FR-AUTH-01 |  |
| UC-03 | Logout | Semua | FR-AUTH-01 |  |
| UC-04 | Melihat Dashboard | Semua | FR-AUTH-02 |  |
| UC-05 | Kelola Profil | Freelancer (kelola); Klien, Admin (lihat) | FR-M1-01 |  |
| UC-06 | Kelola Pendidikan dan Pengalaman | Freelancer | FR-M1-02 |  |
| UC-07 | Kelola Portofolio | Freelancer | FR-M1-03 |  |
| UC-08 | Ajukan Verifikasi Dokumen | Freelancer | FR-M2-01 |  |
| UC-09 | Tinjau dan Klasifikasi Freelancer | Admin | FR-M2-02 |  |
| UC-10 | Kelola Akun dan Data Tidak Valid | Admin | FR-M2-03 |  |
| UC-11 | Buat Lowongan dan Draf | Klien | FR-M3-01 |  |
| UC-12 | Kelola Lowongan | Klien | FR-M3-02 |  |
| UC-13 | Telusuri Lowongan | Freelancer, Klien | FR-M3-03 |  |
| UC-14 | Kelola Bookmark Lowongan | Freelancer | FR-M3-03 |  |
| UC-15 | Kirim Lamaran | Freelancer | FR-M4-01 | UC-15 «include» UC-16 |
| UC-16 | Periksa Kuota Harian | Sistem | FR-M4-01 | Bagian dari UC-15 |
| UC-17 | Pantau dan Tarik Lamaran | Freelancer | FR-M4-02 |  |
| UC-18 | Kelola Pelamar | Klien | FR-M4-03 |  |
| UC-19 | Tanggapi Tawaran Kerja | Freelancer | FR-M4-03 |  |
| UC-20 | Kelola Milestone dan Task | Klien (kelola), Freelancer (lihat) | FR-M5-01 |  |
| UC-21 | Tandai Task Selesai | Freelancer | FR-M5-01 |  |
| UC-22 | Kirim Bukti Kerja | Freelancer | FR-M5-02 |  |
| UC-23 | Tinjau Bukti dan Konfirmasi Penyelesaian | Klien | FR-M5-02 | UC-23 «include» UC-24 |
| UC-24 | Lepas Dana ke Dompet | Sistem | FR-M6-03 |  |
| UC-25 | Diskusi Proyek | Klien, Freelancer | FR-M5-03 |  |
| UC-26 | Kelola Pengumuman | Admin (kelola); Klien, Freelancer (lihat) | FR-M6-01 |  |
| UC-27 | Kelola Ulasan dan Rating | Klien, Freelancer, Admin | FR-M6-02 |  |
| UC-28 | Kelola Tagihan Escrow | Klien, Freelancer, Admin | FR-M6-03 |  |
| UC-29 | Setor Dana (Simulasi) | Klien | FR-M6-03 |  |
| UC-30 | Kelola Dompet dan Tarik Saldo (Simulasi) | Freelancer | FR-M6-03 |  |
| UC-31 | Laporkan Kendala | Klien | FR-M6-04 |  |
| UC-32 | Tangani Laporan Kendala | Admin | FR-M6-04 |  |
| UC-33 | Kelola Konfigurasi Platform | Admin | FR-M2-04 |  |
| UC-34 | Lihat Analitik dan Kelola Laporan Tersimpan | Admin | FR-M2-05 |  |
| UC-35 | Kelola Catatan Seleksi Pelamar | Klien | FR-M4-03 |  |
| UC-36 | Gandakan Lowongan | Klien | FR-M3-02 | UC-36 «extend» UC-12 |
| UC-37 | Kelola Skill Tags dan CV Freelancer | Admin, Freelancer | FR-M2-06 |  |
| UC-38 | Telusuri dan Simpan Talenta | Klien | FR-M3-04 | Pencarian menggunakan keahlian dari UC-37. |
| UC-39 | Kelola Undangan Lowongan | Klien, Freelancer | FR-M4-04 | Formulir UC-15 terbuka setelah undangan diterima. |
| UC-40 | Susun dan Setujui Rencana Kerja | Freelancer, Klien | FR-M5-04 | Dapat digunakan saat UC-20. |
| UC-41 | Tinjau Kiriman Terbaru | Klien | FR-M5-05 | Meninjau hasil UC-22. |
| UC-42 | Bagi Dana | Admin | FR-M6-04 | UC-42 «extend» UC-32 |

## 4.2 Use Case Scenario

Setiap skenario menjelaskan siapa yang bertindak, syarat yang harus dipenuhi, dan perubahan data setelah tindakan selesai. Pemeriksaan kuota (UC-16) selalu menjadi bagian dari pengiriman lamaran (UC-15). Sebaliknya, Bagi Dana (UC-42) hanya dijalankan jika Admin memilihnya saat menyelesaikan laporan kendala (UC-32).

**UC-01 Registrasi**

Tabel 4.2 Skenario UC-01 Registrasi

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Freelancer, Klien |
| Prakondisi | Pengguna belum memiliki akun. |
| Alur utama | 1. Pengguna membuka halaman registrasi.<br>2. Pengguna memilih peran (Klien atau Freelancer).<br>3. Pengguna mengisi nama, email, dan kata sandi (Klien juga mengisi nama organisasi).<br>4. Sistem memvalidasi isian.<br>5. Sistem membuat akun dan profil sesuai peran.<br>6. Sistem mengarahkan pengguna ke halaman login. |
| Alur alternatif | 4a. Email sudah terdaftar: sistem menolak dan menampilkan pesan.<br>4b. Isian tidak valid: sistem menampilkan pesan galat per kolom. |
| Pascakondisi | Akun aktif. Freelancer berstatus belum terverifikasi. |

**UC-02 Login**

Tabel 4.3 Skenario UC-02 Login

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Freelancer, Klien, Admin |
| Prakondisi | Pengguna memiliki akun aktif. |
| Alur utama | 1. Pengguna membuka halaman login.<br>2. Pengguna mengisi email dan kata sandi.<br>3. Sistem memverifikasi kredensial.<br>4. Sistem membuat sesi.<br>5. Sistem mengarahkan ke dashboard sesuai peran. |
| Alur alternatif | 3a. Kredensial salah: sistem menampilkan pesan galat. Setelah 5 percobaan gagal per menit, login dibatasi sementara.<br>3b. Akun nonaktif: sistem menolak dan menampilkan pemberitahuan. |
| Pascakondisi | Sesi aktif sesuai peran. |

**UC-03 Logout**

Tabel 4.4 Skenario UC-03 Logout

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Freelancer, Klien, Admin |
| Prakondisi | Pengguna sudah login. |
| Alur utama | 1. Pengguna memilih Logout.<br>2. Sistem mengakhiri sesi.<br>3. Sistem mengarahkan ke halaman login. |
| Alur alternatif | 1a. Sesi berakhir otomatis setelah 30 menit tidak aktif: sistem mengarahkan ke halaman login. |
| Pascakondisi | Sesi berakhir. |

**UC-04 Melihat Dashboard**

Tabel 4.5 Skenario UC-04 Melihat Dashboard

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Freelancer, Klien, Admin |
| Prakondisi | Pengguna sudah login. |
| Alur utama | 1. Pengguna masuk ke dashboard (otomatis setelah login).<br>2. Sistem menampilkan ringkasan aktivitas sesuai peran.<br>3. Sistem menampilkan pengumuman yang sesuai target dan periode tayang.<br>4. Sistem menampilkan menu utama. |
| Alur alternatif | 3a. Tidak ada pengumuman aktif: bagian pengumuman tidak ditampilkan. |
| Pascakondisi | Dashboard tampil sesuai peran. |

**UC-05 Kelola Profil**

Tabel 4.6 Skenario UC-05 Kelola Profil

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Freelancer (kelola), Klien dan Admin (lihat) |
| Prakondisi | Pengguna sudah login. |
| Alur utama | 1. Freelancer membuka halaman profil.<br>2. Freelancer mengisi atau mengubah deskripsi dan mengunggah foto.<br>3. Sistem memvalidasi format dan ukuran foto.<br>4. Sistem menyimpan dan menampilkan profil terbaru.<br>5. Klien atau Admin membuka profil publik Freelancer yang memuat tingkat, rata-rata rating, dan portofolio. |
| Alur alternatif | 3a. Format atau ukuran foto tidak sesuai: sistem menolak dan menampilkan pesan.<br>2a. Freelancer menghapus foto: sistem menampilkan foto bawaan. |
| Pascakondisi | Profil tersimpan dan tampil pada profil publik. |

**UC-06 Kelola Pendidikan dan Pengalaman**

Tabel 4.7 Skenario UC-06 Kelola Pendidikan dan Pengalaman

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Freelancer |
| Prakondisi | Freelancer sudah login. |
| Alur utama | 1. Freelancer membuka bagian pendidikan dan pengalaman.<br>2. Freelancer memilih tambah.<br>3. Freelancer mengisi data pendidikan atau bootcamp (institusi, jurusan, tahun lulus) atau pengalaman kerja (posisi, instansi, tanggal mulai dan selesai).<br>4. Sistem memvalidasi isian.<br>5. Sistem menyimpan data.<br>6. Sistem menghitung ulang total durasi pengalaman dan menampilkannya. |
| Alur alternatif | 4a. Tanggal selesai lebih awal dari tanggal mulai: sistem menolak.<br>2a. Freelancer mengubah atau menghapus data: sistem meminta konfirmasi (untuk hapus), menyimpan, lalu menghitung ulang durasi.<br>6a. Periode pengalaman yang tumpang tindih dihitung satu kali. |
| Pascakondisi | Data tersimpan dan total durasi pengalaman terbarui. |

**UC-07 Kelola Portofolio**

Tabel 4.8 Skenario UC-07 Kelola Portofolio

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Freelancer |
| Prakondisi | Freelancer sudah login. |
| Alur utama | 1. Freelancer membuka bagian portofolio.<br>2. Freelancer memilih tambah.<br>3. Freelancer mengisi judul, deskripsi, dan tautan atau berkas hasil karya.<br>4. Sistem memvalidasi isian dan berkas.<br>5. Sistem menyimpan item dan menampilkannya pada profil publik. |
| Alur alternatif | 4a. Berkas tidak valid: sistem menolak dan menampilkan pesan.<br>2a. Freelancer mengubah atau menghapus item: sistem meminta konfirmasi (untuk hapus) lalu menyimpan. |
| Pascakondisi | Portofolio tersimpan dan tampil pada profil publik. |

**UC-08 Ajukan dan Batalkan Verifikasi Dokumen**

Tabel 4.9 Skenario UC-08 Ajukan Verifikasi Dokumen

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Freelancer |
| Prakondisi | Freelancer sudah login dan statusnya belum terverifikasi, atau pengajuan sebelumnya ditolak atau dibatalkan. |
| Alur utama | 1. Freelancer memilih jalur akademik atau profesional mandiri.<br>2. Sistem menampilkan dokumen yang diperlukan sesuai jalur.<br>3. Freelancer mengunggah dokumen dan mengirim pengajuan.<br>4. Sistem memeriksa berkas dan mencatat pengajuan dalam antrean Admin. |
| Alur alternatif | 3a. Jika format atau ukuran tidak sesuai, Freelancer memperbaiki berkas.<br>4a. Freelancer dapat membatalkan pengajuan yang belum ditinjau. |
| Pascakondisi | Freelancer dapat memantau status pengajuan. Hanya satu pengajuan aktif yang diizinkan. |

**UC-09 Tinjau dan Klasifikasi Freelancer**

Tabel 4.10 Skenario UC-09 Tinjau dan Klasifikasi Freelancer

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Admin |
| Prakondisi | Admin telah masuk dan terdapat pengajuan yang menunggu tinjauan. |
| Alur utama | 1. Admin memeriksa dokumen dan riwayat pengalaman secara manual.<br>2. Admin menyetujui pengajuan dan menetapkan tingkat berdasarkan rentang pengalaman.<br>3. Sistem menyimpan hasil tinjauan dan menentukan kuota berdasarkan tingkat tersebut. |
| Alur alternatif | 2a. Jika dokumen belum sesuai, Admin menolak pengajuan disertai alasan. Freelancer dapat memperbaiki dokumen dan mengajukan kembali. |
| Pascakondisi | Hasil tinjauan tersedia pada halaman verifikasi Freelancer. |

**UC-10 Kelola Akun dan Dokumen Tidak Valid**

Tabel 4.11 Skenario UC-10 Kelola Akun dan Data Tidak Valid

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Admin |
| Prakondisi | Admin sudah login. |
| Alur utama | 1. Admin membuka daftar pengguna dan memakai pencarian atau filter bila perlu.<br>2. Sistem menampilkan pengguna beserta status akunnya.<br>3. Admin mengubah status akun (aktif atau nonaktif) dan mengisi alasan.<br>4. Admin membuka daftar dokumen verifikasi yang kedaluwarsa atau terindikasi tidak valid.<br>5. Admin menghapus dokumen tersebut.<br>6. Sistem meminta konfirmasi sebelum penghapusan.<br>7. Sistem menghapus data beserta berkas fisiknya, lalu mencatatnya di log. |
| Alur alternatif | 6a. Admin membatalkan konfirmasi: tidak ada perubahan.<br>3a. Akun dinonaktifkan: sesi pengguna dihentikan dan pengguna tidak dapat login.<br>3b. Admin menonaktifkan akunnya sendiri atau Admin terakhir: sistem menolak. |
| Pascakondisi | Status akun atau dokumen diperbarui dan tercatat di log. |

**UC-11 Buat Lowongan dan Draf**

Tabel 4.12 Skenario UC-11 Buat Lowongan dan Draf

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Klien |
| Prakondisi | Klien sudah login. |
| Alur utama | 1. Klien membuka menu buat lowongan.<br>2. Klien memilih mode (Freelance atau Karier) dan kategori.<br>3. Klien mengisi judul, deskripsi, rentang anggaran, dan tenggat.<br>4. Sistem memvalidasi isian.<br>5. Klien memilih Terbitkan.<br>6. Sistem menyimpan lowongan berstatus aktif dan menampilkannya pada daftar lowongan. |
| Alur alternatif | 5a. Klien memilih Simpan Draf: sistem menyimpan berstatus draf dan tidak menampilkannya ke publik.<br>4a. Isian tidak valid (termasuk tenggat yang sudah lewat): sistem menampilkan pesan galat.<br>5b. Klien membuka draf tersimpan, melengkapinya, lalu menerbitkan atau menghapusnya. |
| Pascakondisi | Lowongan tersimpan sebagai draf atau aktif. |

**UC-12 Kelola Lowongan**

Tabel 4.13 Skenario UC-12 Kelola Lowongan

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Klien |
| Prakondisi | Klien sudah login dan memiliki lowongan yang sudah terbit. |
| Alur utama | 1. Klien membuka daftar lowongan miliknya.<br>2. Klien memilih satu lowongan.<br>3. Klien mengubah detail lowongan.<br>4. Sistem memvalidasi dan menyimpan perubahan.<br>5. Klien dapat menutup, membatalkan, atau menghapus lowongan yang tidak relevan, dengan konfirmasi.<br>6. Klien dapat menggandakan lowongan (UC-36). |
| Alur alternatif | 3a. Lowongan sudah memiliki pelamar: sistem menolak perubahan detail.<br>5a. Lowongan ditutup: tidak menerima lamaran baru.<br>5b. Lowongan sudah menjadi proyek: sistem menolak penghapusan. |
| Pascakondisi | Detail atau status lowongan diperbarui. |

**UC-13 Telusuri Lowongan**

Tabel 4.14 Skenario UC-13 Telusuri Lowongan

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Freelancer, Klien |
| Prakondisi | Pengguna sudah login. |
| Alur utama | 1. Pengguna membuka beranda lowongan.<br>2. Pengguna memasukkan kata kunci dan memilih filter (mode, kisaran bayaran).<br>3. Sistem menampilkan daftar lowongan aktif yang sesuai dengan paginasi.<br>4. Pengguna membuka detail satu lowongan. |
| Alur alternatif | 3a. Tidak ada hasil: sistem menampilkan pesan bahwa lowongan tidak ditemukan. |
| Pascakondisi | Daftar atau detail lowongan tampil. |

**UC-14 Kelola Bookmark Lowongan**

Tabel 4.15 Skenario UC-14 Kelola Bookmark Lowongan

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Freelancer |
| Prakondisi | Freelancer sudah login. |
| Alur utama | 1. Freelancer membuka detail lowongan.<br>2. Freelancer memilih Simpan.<br>3. Sistem menyimpan lowongan ke daftar bookmark.<br>4. Freelancer membuka daftar bookmark, menambah atau mengubah catatan, dan menghapus lowongan dari daftar. |
| Alur alternatif | 2a. Lowongan sudah ada di daftar: sistem menampilkan pemberitahuan.<br>4a. Lowongan sudah ditutup: ditandai tidak aktif pada daftar. |
| Pascakondisi | Daftar bookmark diperbarui. |

**UC-15 Kirim Lamaran**

Tabel 4.16 Skenario UC-15 Kirim Lamaran

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Freelancer |
| Prakondisi | Freelancer telah terverifikasi dan lowongan masih aktif. |
| Alur utama | 1. Freelancer membuka formulir dari lowongan atau undangan.<br>2. Freelancer mengisi proposal dan rincian sesuai mode lowongan.<br>3. Sistem memeriksa kelayakan pelamar, riwayat lamaran, dan kuota melalui UC-16.<br>4. Sistem menyimpan lamaran dan memperbarui sisa kuota. |
| Alur alternatif | 3a. Sistem menolak lamaran jika kuota habis atau lamaran sebelumnya belum ditarik. |
| Pascakondisi | Klien dapat melihat lamaran. Kedua mode menggunakan kuota harian yang sama. |

**UC-16 Periksa Kuota Harian**

Tabel 4.17 Skenario UC-16 Periksa Kuota Harian

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Sistem, sebagai bagian dari UC-15. |
| Prakondisi | Freelancer mengirim lamaran Mode Karier atau Freelance. |
| Alur utama | 1. Sistem membaca kuota aktif sesuai tingkat pengalaman.<br>2. Sistem menghitung lamaran pada hari kalender berjalan menurut WIB, termasuk lamaran yang ditarik.<br>3. Jika kuota tersedia, sistem melanjutkan UC-15. |
| Alur alternatif | 3a. Jika kuota habis, sistem menolak pengiriman dan menampilkan sisa kuota. |
| Pascakondisi | Hanya lamaran yang berhasil disimpan yang mengurangi kuota. |

**UC-17 Pantau dan Tarik Lamaran**

Tabel 4.18 Skenario UC-17 Pantau dan Tarik Lamaran

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Freelancer |
| Prakondisi | Freelancer sudah login dan memiliki lamaran. |
| Alur utama | 1. Freelancer memeriksa status dan sisa kuota.<br>2. Freelancer memilih lamaran yang belum ditinjau dan mengonfirmasi penarikan. |
| Alur alternatif | 2a. Jika Klien sudah meninjau lamaran, sistem menolak penarikan. |
| Pascakondisi | Penarikan tidak mengembalikan kuota. Melamar kembali pada lowongan aktif dihitung sebagai pengiriman baru. |

**UC-18 Kelola Pelamar**

Tabel 4.19 Skenario UC-18 Kelola Pelamar

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Klien |
| Prakondisi | Klien sudah login dan lowongannya memiliki pelamar. |
| Alur utama | 1. Klien memeriksa proposal dan profil pelamar.<br>2. Klien dapat mencatat pertimbangan secara privat melalui UC-35.<br>3. Klien menerima lamaran dan menunggu konfirmasi kandidat. |
| Alur alternatif | 3a. Jika Klien menolak lamaran, seleksi berakhir bagi pelamar tersebut. |
| Pascakondisi | Freelancer melihat hasil seleksi pada halaman lamaran. |

**UC-19 Tanggapi Tawaran Kerja**

Tabel 4.20 Skenario UC-19 Tanggapi Tawaran Kerja

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Freelancer |
| Prakondisi | Klien menerima lamaran dan batas waktu konfirmasi belum lewat. |
| Alur utama | 1. Freelancer membuka tawaran dan mengonfirmasi penerimaan.<br>2. Untuk Mode Karier, sistem mencatat konfirmasi dan mengakhiri seleksi.<br>3. Untuk Mode Freelance, sistem membuat proyek dan tagihan setoran virtual. |
| Alur alternatif | 1a. Jika kandidat menolak atau tidak merespons sampai tenggat, sistem menutup lamaran tanpa membuat proyek. |
| Pascakondisi | Seleksi Karier selesai atau proyek Freelance berstatus Menunggu Pendanaan. |

**UC-20 Kelola Milestone dan Task**

Tabel 4.21 Skenario UC-20 Kelola Milestone dan Task

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Klien (kelola), Freelancer (lihat) |
| Prakondisi | Proyek berstatus Berjalan (dana sudah ditahan). |
| Alur utama | 1. Klien menyusun tahap secara manual atau menyetujui usulan rencana kerja melalui UC-40.<br>2. Klien menentukan judul, bobot nominal, tenggat, kriteria penerimaan, dan panduan bukti.<br>3. Sistem menampilkan tahap pada papan kerja. |
| Alur alternatif | 2a. Jika total bobot melebihi harga proyek, Klien harus menyesuaikan nominal. |
| Pascakondisi | Klien dan Freelancer dapat memantau progres setiap tahap. |

**UC-21 Tandai Task Selesai**

Tabel 4.22 Skenario UC-21 Tandai Task Selesai

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Freelancer |
| Prakondisi | Proyek berjalan dan tahap belum berstatus Done. |
| Alur utama | 1. Freelancer memeriksa pekerjaan dan bukti pada tahap terkait.<br>2. Freelancer menandai tahap selesai.<br>3. Sistem memeriksa status serta riwayat revisi dan memperbarui papan kerja. |
| Alur alternatif | 3a. Jika Klien meminta revisi, Freelancer harus mengirim bukti pengganti sebelum menandai tahap selesai. |
| Pascakondisi | Tahap berstatus Done. Dana tetap ditahan. |

**UC-22 Kirim Bukti Kerja**

Tabel 4.23 Skenario UC-22 Kirim Bukti Kerja

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Freelancer |
| Prakondisi | Proyek Berjalan dan terdapat task yang dikerjakan. |
| Alur utama | 1. Freelancer membuka tahap dan memeriksa panduan bukti.<br>2. Freelancer mengunggah berkas atau mengisi tautan hasil.<br>3. Sistem memvalidasi dan menyimpan versi kiriman. |
| Alur alternatif | 3a. Sistem menolak bukti yang tidak valid dan mempertahankan versi sebelumnya. |
| Pascakondisi | Klien dapat meninjau versi terbaru melalui UC-41. Riwayat kiriman tetap tersedia. |

**UC-23 Tinjau Bukti dan Konfirmasi Penyelesaian**

Tabel 4.24 Skenario UC-23 Tinjau Bukti dan Konfirmasi Penyelesaian

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Klien |
| Prakondisi | Proyek berjalan, dana ditahan, dan terdapat sedikitnya satu tahap. |
| Alur utama | 1. Klien memeriksa hasil kerja dan memilih konfirmasi akhir.<br>2. Sistem memastikan semua tahap berstatus Done dan memiliki bukti. Sistem juga memastikan tidak ada revisi atau laporan kendala aktif.<br>3. Sistem menyelesaikan proyek dan menjalankan UC-24. |
| Alur alternatif | 2a. Jika syarat belum terpenuhi, sistem menahan dana dan menampilkan alasan penolakan. |
| Pascakondisi | Proyek selesai, dana bersih masuk ke dompet Freelancer, dan kedua pihak dapat memberi ulasan. |

**UC-24 Lepas Dana ke Dompet**

Tabel 4.25 Skenario UC-24 Lepas Dana ke Dompet

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Sistem (include dari UC-23) |
| Prakondisi | Klien telah mengonfirmasi penyelesaian proyek dan dana berstatus Dana Ditahan. |
| Alur utama | 1. Sistem mengunci data transaksi dan memeriksa status dana.<br>2. Sistem mengurangi harga proyek dengan biaya layanan Freelancer yang tercatat pada tagihan.<br>3. Sistem memperbarui saldo, mencatat mutasi, dan menandai dana telah dilepas dalam satu transaksi. |
| Alur alternatif | 3a. Jika transaksi gagal, sistem membatalkan seluruh perubahan agar saldo tidak bertambah sebagian atau dua kali. |
| Pascakondisi | Saldo dompet bertambah, tagihan Dilepas, dan transaksi tercatat di log. |

**UC-25 Diskusi Proyek**

Tabel 4.26 Skenario UC-25 Diskusi Proyek

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Klien, Freelancer |
| Prakondisi | Proyek berstatus Berjalan. |
| Alur utama | 1. Pengguna membuka utas diskusi proyek.<br>2. Pengguna menulis pesan baru atau membalas pesan.<br>3. Sistem menyimpan dan menampilkan pesan pada utas.<br>4. Pengguna mengubah atau menghapus pesan miliknya. |
| Alur alternatif | 2a. Pesan kosong: sistem menolak.<br>1a. Proyek tidak aktif: pengguna hanya dapat melihat utas. |
| Pascakondisi | Utas diskusi diperbarui. |

**UC-26 Kelola Pengumuman**

Tabel 4.27 Skenario UC-26 Kelola Pengumuman

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Admin (kelola), Klien dan Freelancer (lihat) |
| Prakondisi | Admin sudah login. |
| Alur utama | 1. Admin membuka menu pengumuman.<br>2. Admin membuat pengumuman (judul, isi, gambar banner, target pembaca, periode tayang).<br>3. Sistem memvalidasi dan menyimpan.<br>4. Admin mengubah, menonaktifkan, atau menghapus pengumuman.<br>5. Klien dan Freelancer melihat pengumuman yang tayang pada dashboard sesuai target. |
| Alur alternatif | 3a. Isian atau banner tidak valid: sistem menolak.<br>5a. Di luar periode tayang atau dinonaktifkan: pengumuman tidak tampil. |
| Pascakondisi | Pengumuman tampil sesuai target dan periode. |

**UC-27 Kelola Ulasan dan Rating**

Tabel 4.28 Skenario UC-27 Kelola Ulasan dan Rating

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Klien, Freelancer, Admin |
| Prakondisi | Proyek sudah selesai dan pengguna belum memberi ulasan pada proyek tersebut. |
| Alur utama | 1. Klien atau Freelancer membuka proyek yang selesai.<br>2. Pengguna memberi nilai 1–5 dan menulis komentar untuk pihak lain.<br>3. Sistem menyimpan ulasan dan memperbarui nilai rata-rata. |
| Alur alternatif | 2a. Setiap pihak hanya dapat mengulas sekali per proyek dan menyunting dalam tujuh hari kalender.<br>3a. Admin dapat menghapus ulasan yang melanggar ketentuan. |
| Pascakondisi | Nilai rata-rata tampil pada profil Freelancer dan detail lowongan Klien. |

**UC-28 Kelola Tagihan Escrow**

Tabel 4.29 Skenario UC-28 Kelola Tagihan Escrow

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Klien, Freelancer, Admin |
| Prakondisi | Tagihan setoran sudah terbentuk (UC-19). |
| Alur utama | 1. Pengguna membuka daftar tagihan miliknya (Admin: seluruh tagihan).<br>2. Pengguna membuka detail tagihan yang memuat nominal proyek, biaya layanan, total, dan status (Belum Dibayar, Dana Ditahan, Dilepas, Dikembalikan, Dibatalkan).<br>3. Klien dapat membatalkan tagihan yang belum disetor. |
| Alur alternatif | 3a. Tagihan sudah disetor: pembatalan ditolak.<br>3b. Tagihan dibatalkan: proyek berstatus Dibatalkan dan terlihat oleh Freelancer pada daftar proyeknya. |
| Pascakondisi | Status tagihan diperbarui. |

**UC-29 Setor Dana (Simulasi)**

Tabel 4.30 Skenario UC-29 Setor Dana (Simulasi)

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Klien |
| Prakondisi | Tagihan belum dibayar dan tenggat setoran belum lewat. |
| Alur utama | 1. Klien membuka tagihan.<br>2. Sistem menampilkan rincian: nominal proyek, biaya layanan, dan total setoran.<br>3. Klien memilih Setor.<br>4. Sistem menampilkan konfirmasi simulasi setoran.<br>5. Klien mengonfirmasi.<br>6. Sistem mengubah status tagihan menjadi Dana Ditahan, proyek menjadi Berjalan, dan mengaktifkan workspace. |
| Alur alternatif | 3a. Jika tenggat terlewati sebelum pembayaran, sistem membatalkan tagihan dan proyek. |
| Pascakondisi | Dana ditahan (tanpa perpindahan uang riil) dan workspace aktif. |

**UC-30 Kelola Dompet dan Tarik Saldo (Simulasi)**

Tabel 4.31 Skenario UC-30 Kelola Dompet dan Tarik Saldo (Simulasi)

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Freelancer |
| Prakondisi | Freelancer sudah login. |
| Alur utama | 1. Freelancer membuka menu dompet.<br>2. Sistem menampilkan saldo dan riwayat mutasi.<br>3. Freelancer memilih Tarik Saldo dan mengisi nominal.<br>4. Sistem memvalidasi nominal.<br>5. Sistem mengurangi saldo dan mencatat mutasi penarikan (simulasi). |
| Alur alternatif | 4a. Nominal melebihi saldo atau tidak valid: sistem menolak. |
| Pascakondisi | Saldo berkurang dan mutasi tercatat. Tidak ada uang riil yang berpindah. |

**UC-31 Laporkan Kendala**

Tabel 4.32 Skenario UC-31 Laporkan Kendala

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Klien |
| Prakondisi | Proyek berjalan dan belum memiliki laporan kendala aktif. |
| Alur utama | 1. Klien membuka proyek.<br>2. Klien memilih Laporkan Kendala.<br>3. Klien memilih kategori dan mengisi deskripsi.<br>4. Sistem memvalidasi isian.<br>5. Sistem menyimpan laporan berstatus Dilaporkan dan meneruskannya ke Admin. |
| Alur alternatif | 4a. Sistem menolak laporan tanpa deskripsi atau laporan kedua yang masih aktif. |
| Pascakondisi | Admin dapat meninjau laporan. Klien belum dapat mengonfirmasi penyelesaian proyek. |

**UC-32 Tangani Laporan Kendala**

Tabel 4.33 Skenario UC-32 Tangani Laporan Kendala

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Admin |
| Prakondisi | Terdapat laporan kendala aktif. |
| Alur utama | 1. Admin membaca laporan, diskusi, bukti, dan progres setiap tahap.<br>2. Admin menulis tanggapan dan memilih Lanjutkan Proyek.<br>3. Sistem menutup laporan dan tetap menahan dana. |
| Alur alternatif | 2a. Kembalikan Dana menghentikan proyek dan mengembalikan seluruh setoran Klien.<br>2b. Bagi Dana menjalankan UC-42 jika syarat pembagian terpenuhi. |
| Pascakondisi | Keputusan dan tanggapan tersimpan. Status proyek dan tagihan mengikuti keputusan Admin. |

**UC-33 Kelola Konfigurasi Platform**

Tabel 4.34 Skenario UC-33 Kelola Konfigurasi Platform

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Admin |
| Prakondisi | Admin sudah login. |
| Alur utama | 1. Admin membuka menu konfigurasi platform.<br>2. Sistem menampilkan parameter bisnis (kuota dan rentang bulan per tingkat, persentase biaya layanan, batas waktu setoran, batas waktu konfirmasi lamaran) dan master data (jenis dokumen, kategori keahlian) beserta status pakainya.<br>3. Admin mengubah nilai parameter.<br>4. Sistem memvalidasi nilai dan menyimpannya.<br>5. Admin menambah, mengubah, atau menonaktifkan master data.<br>6. Sistem mencatat setiap perubahan di log audit. |
| Alur alternatif | 4a. Nilai tidak valid (kosong, negatif, atau rentang tingkat tumpang tindih): sistem menolak.<br>3a. Perubahan kuota: berlaku mulai hari berikutnya.<br>5a. Admin menghapus master data yang belum pernah dipakai: sistem meminta konfirmasi lalu menghapus.<br>5b. Master data sudah dipakai: sistem hanya mengizinkan penonaktifan. |
| Pascakondisi | Konfigurasi diperbarui dan tercatat di log. Modul lain membaca nilai terbaru lewat satu service pengaturan. |

**UC-34 Lihat Analitik dan Kelola Laporan Tersimpan**

Tabel 4.35 Skenario UC-34 Lihat Analitik dan Kelola Laporan Tersimpan

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Admin |
| Prakondisi | Admin sudah login. |
| Alur utama | 1. Admin membuka menu analitik.<br>2. Admin memilih periode dan filter.<br>3. Sistem menampilkan grafik dan tabel (jumlah pendaftar, hasil verifikasi, lowongan, lamaran, proyek, perputaran escrow simulasi) beserta tren.<br>4. Admin menyimpan konfigurasi laporan (nama, filter, periode).<br>5. Admin membuka, mengubah, atau menghapus laporan tersimpan miliknya.<br>6. Admin mengekspor hasil ke CSV. |
| Alur alternatif | 3a. Tidak ada data pada periode terpilih: sistem menampilkan pesan data kosong.<br>4a. Nama laporan kosong atau sudah dipakai: sistem menolak.<br>5a. Penghapusan laporan meminta konfirmasi. |
| Pascakondisi | Laporan tersimpan diperbarui atau berkas CSV terunduh. Data modul lain hanya dibaca. |

**UC-35 Kelola Catatan Seleksi Pelamar**

Tabel 4.36 Skenario UC-35 Kelola Catatan Seleksi Pelamar

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Klien |
| Prakondisi | Klien sudah login dan lowongan miliknya memiliki pelamar. |
| Alur utama | 1. Klien membuka detail seorang pelamar.<br>2. Klien menulis catatan seleksi.<br>3. Sistem menyimpan catatan yang bersifat privat.<br>4. Klien melihat catatan pada daftar pelamar dan membandingkan kandidat.<br>5. Klien mengubah atau menghapus catatan. |
| Alur alternatif | 2a. Catatan kosong: sistem menolak.<br>5a. Penghapusan catatan meminta konfirmasi. Status lamaran tidak berubah. |
| Pascakondisi | Catatan diperbarui dan tidak terlihat oleh Freelancer maupun Klien lain. |

**UC-36 Gandakan Lowongan**

Tabel 4.37 Skenario UC-36 Gandakan Lowongan

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Klien |
| Prakondisi | Klien sudah login dan memiliki lowongan yang sudah terbit (aktif, ditutup, atau dibatalkan). |
| Alur utama | 1. Klien membuka daftar lowongan miliknya.<br>2. Klien memilih lowongan yang akan digandakan.<br>3. Klien memilih Gandakan.<br>4. Sistem menyalin mode, kategori, judul, deskripsi, dan rentang anggaran menjadi draf baru dengan tenggat dikosongkan.<br>5. Sistem membuka draf tersebut sehingga Klien dapat melengkapi dan menerbitkannya (UC-11). |
| Alur alternatif | 2a. Lowongan sudah dihapus: tidak dapat digandakan.<br>4a. Pelamar, lamaran, dan proyek lowongan asal tidak ikut disalin. |
| Pascakondisi | Draf lowongan baru tersimpan dan tidak tampil ke publik. |

**UC-37 Kelola Skill Tags dan CV Freelancer**

Tabel 4.38 Skenario UC-37 Kelola Skill Tags dan CV Freelancer

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Admin, Freelancer |
| Prakondisi | Admin sudah login untuk mengelola master skill. Freelancer sudah login dan dapat mengakses profilnya. Master skill yang dapat dipilih berstatus aktif. |
| Alur utama | 1. Admin mengelola daftar keahlian yang dapat dipilih.<br>2. Freelancer memilih hingga 15 keahlian aktif dan mengunggah CV dalam format PDF.<br>3. Sistem menyimpan pilihan keahlian dan berkas CV pada penyimpanan privat.<br>4. Freelancer dapat mengganti atau menghapus CV. |
| Alur alternatif | 1a. Keahlian yang sudah digunakan hanya dapat dinonaktifkan.<br>2a. Sistem menolak CV selain PDF atau yang berukuran lebih dari 5 MB. |
| Pascakondisi | Keahlian dapat digunakan dalam pencarian talenta. Akses CV mengikuti izin pengguna. |

**UC-38 Telusuri dan Simpan Talenta**

Tabel 4.39 Skenario UC-38 Telusuri dan Simpan Talenta

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Klien |
| Prakondisi | Klien sudah login. Talenta yang ditampilkan berstatus akun Aktif dan terverifikasi. |
| Alur utama | 1. Klien mencari talenta berdasarkan nama atau deskripsi profil.<br>2. Klien menyaring hasil berdasarkan keahlian, tingkat pengalaman, dan penilaian.<br>3. Klien menyimpan profil pilihan dan menambahkan catatan privat. |
| Alur alternatif | 2a. Jika tidak ada hasil, Klien dapat mengubah atau menghapus filter.<br>3a. Sistem tidak menggandakan profil yang telah disimpan. |
| Pascakondisi | Daftar talenta tersimpan hanya dapat dikelola oleh Klien pemiliknya. |

**UC-39 Kelola Undangan Lowongan**

Tabel 4.40 Skenario UC-39 Kelola Undangan Lowongan

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Klien, Freelancer |
| Prakondisi | Klien memiliki lowongan aktif. Target Freelancer berstatus Aktif dan terverifikasi. |
| Alur utama | 1. Klien memilih lowongan aktif miliknya dan menulis pesan.<br>2. Sistem memeriksa status Freelancer, lamaran sebelumnya, dan undangan yang masih menunggu.<br>3. Freelancer menerima undangan dan membuka formulir lamaran. |
| Alur alternatif | 2a. Sistem menolak undangan rangkap.<br>3a. Freelancer dapat menolak undangan. Klien dapat menyunting atau membatalkan undangan selama statusnya Menunggu. |
| Pascakondisi | Status undangan diperbarui. Freelancer tetap harus mengirim proposal melalui UC-15. |

**UC-40 Susun dan Setujui Rencana Kerja**

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Freelancer (menyusun), Klien (menyetujui) |
| Prakondisi | Proyek berjalan dan belum memiliki tahap. |
| Alur utama | 1. Freelancer memilih templat Website atau Desain, atau menyusun draf secara manual.<br>2. Freelancer menetapkan hasil utama, batas pekerjaan, acuan, serta rincian setiap tahap, lalu mengajukan usulan.<br>3. Klien meninjau dan menyetujui usulan. Sistem membuat tahap proyek dari usulan tersebut. |
| Alur alternatif | 2a. Jika rincian belum valid atau proyek sudah memiliki tahap, sistem menolak usulan. 3a. Klien dapat meminta revisi disertai alasan. Freelancer memperbaiki dan mengajukan usulan kembali. |
| Pascakondisi | Tahap yang disetujui tersedia di papan kerja. Draf yang belum diajukan hanya dapat dilihat Freelancer. |

**UC-41 Tinjau Kiriman Terbaru**

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Klien |
| Prakondisi | Freelancer telah mengirim bukti dan versi terbaru belum ditinjau. |
| Alur utama | 1. Klien membandingkan bukti terbaru dengan kriteria penerimaan.<br>2. Klien menerima hasil dan sistem mencatat waktu penerimaan. |
| Alur alternatif | 2a. Klien dapat meminta revisi disertai alasan. Freelancer perlu mengirim versi pengganti.<br>2b. Sistem menolak peninjauan ulang atas versi yang sama. |
| Pascakondisi | Keputusan berlaku untuk satu versi kiriman. Penerimaan tidak mencairkan dana. |

**UC-42 Bagi Dana**

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Admin |
| Prakondisi | Laporan aktif dan dana ditahan. Total bobot tahap Done lebih dari nol dan kurang dari harga proyek. |
| Alur utama | 1. Admin memilih Bagi Dana dalam UC-32.<br>2. Sistem menghitung bagian Freelancer dari bobot tahap Done setelah potongan biaya layanan.<br>3. Klien menerima sisa harga proyek dan biaya layanan atas bagian yang belum selesai. |
| Alur alternatif | 2a. Jika syarat berubah atau transaksi gagal, sistem membatalkan pembagian tanpa mengubah saldo. |
| Pascakondisi | Proyek dihentikan. Sistem mencatat keputusan, rincian pembagian, dan mutasi dompet. |

### 4.2.1 Pemetaan UC ke PBI

Tabel 4.41 Pemetaan Use Case ke PBI

| **PBI** | **UC** |
| --- | --- |
| M1-01, M1-02, M1-03 | UC-05, UC-06, UC-07 |
| M2-01 | UC-08 |
| M2-02 | UC-09, UC-10 |
| M2-03 | UC-33 |
| M2-04 | UC-34 |
| M2-05 | UC-37 |
| M3-01, M3-03 | UC-11; UC-13, UC-14 |
| M3-02 | UC-12, UC-36 |
| M3-04 | UC-38 |
| M4-02 | UC-39 |
| M4-01, M4-03, M4-04 | UC-15, UC-16, UC-17; UC-18, UC-35; UC-19 |
| M5-01 | UC-20, UC-21 |
| M5-02 | UC-22, UC-23, UC-41 |
| M5-03 | UC-25 |
| M5-04 | UC-40 |
| M6-01, M6-02 | UC-26; UC-27 |
| M6-03, M6-04 | UC-28, UC-29; UC-24, UC-30 |
| M6-05 | UC-31, UC-32, UC-42 |
| Autentikasi dan dashboard (non-PBI) | UC-01 sampai UC-04 |

## 4.3 Arsitektur Sistem

### 4.3.1 Gambaran Umum

JobMate menggunakan satu aplikasi Laravel 12 yang dibagi menjadi enam modul. Setiap modul menangani satu bidang pekerjaan, mulai dari pengelolaan profil hingga transaksi virtual. React 19 menampilkan halaman sesuai peran pengguna. Inertia.js meneruskan data dari Laravel ke halaman tersebut. PostgreSQL menyimpan data transaksi, sedangkan penyimpanan privat menampung berkas pengguna.

### 4.3.2 Komponen dan Perannya

Tabel 4.42 Komponen dan Peran Arsitektur Sistem

| Komponen | **Peran** | **Kebutuhan terkait** |
| --- | --- | --- |
| React 19 + Inertia.js, Tailwind CSS 4, shadcn/ui | Halaman per peran (Admin, Klien, Freelancer) dengan tampilan responsif | TR-03, NFR-10, NFR-11 |
| Nginx + PHP-FPM | Menerima permintaan lewat HTTPS dan meneruskannya ke aplikasi | NFR-05 |
| Middleware | Pemeriksaan sesi, peran, token CSRF, dan pembatasan percobaan login | NFR-03, NFR-04, NFR-05 |
| Form Request dan Policy | Memvalidasi masukan dan memeriksa hak pengguna atas objek yang diminta. | NFR-04, NFR-07, NFR-14 |
| Controller | Meneruskan permintaan ke layanan dan mengembalikan halaman atau pengalihan. | NFR-13 |
| Service layer | Memeriksa kuota, menyusun tagihan, dan memproses keputusan atas dana proyek. | TR-10, NFR-14 hingga NFR-16 |
| Model Eloquent | Akses data dan relasi antartabel | TR-02, NFR-01 |
| Scheduler dan queue | Menutup lamaran dan tagihan yang melewati tenggat, menandai dokumen kedaluwarsa, serta mencoba kembali penghapusan berkas. | TR-08 |
| Log audit | Mencatat perubahan status, transaksi dana, dan keputusan Admin | NFR-12 |
| PostgreSQL 16 | Data transaksional, constraint, transaksi, dan penguncian baris | TR-05, NFR-09, NFR-15 |
| Penyimpanan berkas privat | Dokumen verifikasi, foto, dan bukti kerja, diakses lewat controller yang memeriksa hak akses | TR-07, NFR-06 |

### 4.3.3 Alur Pemrosesan Permintaan

1. Pengguna membuka halaman atau mengirim formulir. Peramban meneruskan permintaan melalui HTTPS ke server aplikasi.
2. Laravel mencocokkan alamat dengan rute dan menjalankan middleware yang berlaku. Pemeriksaan mencakup sesi, peran pengguna, dan token CSRF untuk perubahan data.
3. Form Request memeriksa kelengkapan dan format masukan. Policy membatasi tindakan pada data yang boleh diakses pengguna, misalnya lowongan milik Klien.
4. Controller memanggil layanan modul. Saat Freelancer melamar, layanan memeriksa verifikasi, status lowongan, dan sisa kuota sebelum menyimpan lamaran melalui Eloquent.
5. Laravel mengembalikan halaman atau mengarahkan pengguna ke halaman terkait. Inertia.js meneruskan data ke React agar pengguna dapat melihat hasil tindakan atau memperbaiki isian.

Untuk transaksi dana, layanan mengunci baris yang akan diubah. Pembaruan tagihan, saldo, dan mutasi harus berhasil bersama. Jika satu langkah gagal, sistem membatalkan perubahan dalam transaksi tersebut. Log aktivitas menyimpan jejak tindakan penting.

## 4.4 Rancangan ERD

<img src="./media/vp-erd-34-entitas.png" alt="ERD JobMate dengan 34 tabel dan 46 relasi kunci asing." style="width:5.67in;" />

Gambar 4.2 ERD JobMate (34 Tabel)

### 4.4.1 Gambaran Umum

Gambar 4.2 memuat 34 tabel dan 46 relasi kunci asing. Setiap tabel menggunakan id sebagai kunci primer. Pada ujung garis, lingkaran menunjukkan bahwa hubungan boleh kosong, garis tegak menyatakan satu, dan simbol kaki gagak menyatakan banyak. Sebagai contoh, satu proyek dapat memiliki beberapa tahap, tetapi setiap tahap hanya terkait dengan satu proyek.

### 4.4.2 Deskripsi Entitas per Modul

Tabel 4.43 Deskripsi Entitas per Modul

| Kelompok | **Entitas** | **Fungsi** |
| --- | --- | --- |
| Autentikasi dan Pengguna | users | Akun seluruh pengguna (email, kata sandi ter-hash, peran, status akun). |
|  | klien_profiles | Data pemberi kerja: nama organisasi, jenis, dan alamat. |
| Modul 1: Profil | freelancer_profiles | Profil Freelancer, status verifikasi, tingkat pengalaman, foto, dan lokasi CV privat. |
|  | riwayat_pendidikan | Riwayat pendidikan atau bootcamp (institusi, jurusan, tahun lulus, jenis). |
|  | pengalaman_kerja | Riwayat pengalaman kerja (posisi, instansi, tanggal mulai dan selesai). Dasar perhitungan total durasi pengalaman. |
|  | portofolio | Item portofolio (judul, deskripsi, berkas, tautan). |
|  | tingkat_pengalaman | Master tingkat Pemula, Menengah, dan Lanjutan beserta rentang bulan dan kuota lamaran harian. |
| Modul 2: Verifikasi & Tata Kelola Admin | pengajuan_verifikasi | Jalur verifikasi, status pengajuan, alasan penolakan, peninjau, dan waktu tinjau. |
|  | dokumen_verifikasi | Lokasi berkas, jenis dokumen, masa berlaku, serta penanda kedaluwarsa dan retensi. |
|  | jenis_dokumen | Jenis dokumen per jalur verifikasi, kewajiban unggah, pilihan dokumen pengganti, dan status aktif. |
|  | laporan_tersimpan | Konfigurasi laporan analitik milik Admin (nama, filter, periode). |
|  | keahlian | Master skill tags dengan nama unik dan status aktif untuk profil serta pencarian talenta. |
|  | freelancer_keahlian | Tabel penghubung profil Freelancer dan skill tags, dengan pasangan unik freelancer_profile_id dan keahlian_id. |
| Modul 3: Lowongan | lowongan | Lowongan Mode Freelance atau Karier (judul, deskripsi, rentang anggaran, tenggat, status, waktu terbit). |
|  | kategori_keahlian | Master kategori lowongan beserta status aktif. |
|  | lowongan_tersimpan | Bookmark lowongan oleh Freelancer beserta catatan. |
|  | talenta_tersimpan | Shortlist talenta milik Klien dengan catatan privat dan pasangan unik klien_profile_id dan freelancer_profile_id. |
| Modul 4: Lamaran | lamaran | Lamaran: proposal, penawaran harga, estimasi hari, status (Dikirim, Under Review, Accepted, Rejected, Ditarik, Ditutup), waktu tinjau, konfirmasi, dan penarikan. |
|  | catatan_pelamar | Catatan seleksi privat Klien pada satu lamaran (isi catatan, waktu ubah). Tidak terlihat oleh Freelancer. |
|  | undangan_lowongan | Undangan lowongan: pesan, status Menunggu/Diterima/Ditolak/Dibatalkan, alasan tolak, dan waktu respons. |
| Modul 5: Workspace | proyek | Proyek yang terbentuk dari lamaran terkonfirmasi: status, tanggal, harga disepakati, dan alasan pembatalan. |
|  | milestone | Tahap proyek beserta bobot nominal, tenggat, status, kriteria penerimaan, dan panduan bukti. |
|  | submission | Versi bukti kerja, tautan, catatan Freelancer, umpan balik Klien, dan waktu penerimaan. |
|  | diskusi_proyek | Pesan proyek, penulis, dan rujukan pesan induk untuk balasan. |
|  | rencana_kerja | Usulan Freelancer beserta status, hasil utama, batas pekerjaan, acuan, rincian tahap, catatan revisi Klien, dan waktu penerapan. |
| Modul 6: Pengumuman, Reputasi & Transaksi | ulasan | Nilai 1–5 dan komentar dari satu pihak kepada pihak lain pada proyek yang selesai. |
|  | laporan_kendala | Laporan, tanggapan Admin, keputusan, tahap yang diperhitungkan, serta rincian pembagian dana dan biaya. |
|  | invoice | Harga proyek, biaya kedua pihak, total setoran, tenggat, status, dan waktu transaksi. |
|  | dompet | Dompet virtual satu Freelancer beserta saldo. |
|  | mutasi_dompet | Riwayat mutasi dompet (tipe, nominal, saldo sesudah, keterangan). |
|  | pengumuman | Pengumuman Admin (judul, isi, banner, target pembaca, periode tayang, status). |
| Pendukung Sistem | log_aktivitas | Jejak audit: pelaku, aksi, entitas, data lama, dan data baru (NFR-12). |
|  | pengaturan_sistem | Parameter bisnis berbentuk kunci dan nilai, misalnya persentase biaya layanan, batas waktu setoran, batas waktu konfirmasi lamaran, dan masa retensi dokumen (NFR-16). |
|  | private_file_deletions | Antrean penghapusan berkas privat, jumlah percobaan, dan kesalahan terakhir. |

Dalam rancangan ini, invoice menyimpan tagihan rekening bersama virtual. Setiap baris milestone mewakili satu tahap pekerjaan, sedangkan submission menyimpan versi bukti yang dikirim untuk tahap tersebut.

### 4.4.3 Relasi Antarentitas

1. **Akun dan profil.** Kolom user_id menghubungkan profil dengan akun. Aplikasi menggunakan satu profil sesuai peran Klien atau Freelancer. Akun Admin tidak memerlukan profil tersebut.
2. **Riwayat Freelancer.** Setiap entri pendidikan, pengalaman kerja, dan portofolio merujuk pada satu profil. Tingkat pengalaman dapat kosong selama proses verifikasi.
3. **Verifikasi.** Satu pengajuan dapat memuat beberapa dokumen. Setiap dokumen merujuk pada satu jenis dokumen. Kolom reviewed_by menunjukkan Admin yang meninjau pengajuan.
4. **Lowongan.** Klien dapat menerbitkan beberapa lowongan. Setiap lowongan merujuk pada profil Klien dan kategori keahlian.
5. **Lowongan tersimpan.** Tabel lowongan_tersimpan menghubungkan Freelancer dengan lowongan pilihannya. Pasangan profil dan lowongan harus unik.
6. **Lamaran.** Satu lowongan dapat menerima banyak lamaran. Freelancer hanya dapat melamar kembali pada lowongan yang sama setelah menarik lamaran sebelumnya.
7. **Proyek.** Konfirmasi tawaran Freelance menghasilkan paling banyak satu proyek per lamaran. Proyek mengacu pada profil kedua pihak. Konfirmasi Karier mengakhiri seleksi.
8. **Rencana dan kiriman.** Satu proyek dapat memiliki satu rencana kerja usulan Freelancer dan banyak tahap. Setiap tahap menyimpan riwayat kiriman agar Klien dapat meninjau versi terbaru.
9. **Tagihan dan dompet.** Satu proyek memiliki paling banyak satu tagihan. Setiap mutasi merujuk ke satu dompet. Penarikan saldo dapat dicatat tanpa rujukan ke tagihan proyek.
10. **Ulasan dan kendala.** Tabel ulasan membedakan pemberi dan penerima. Tabel laporan_kendala menyimpan pelapor, proyek terkait, keputusan Admin, dan rincian pembagian dana jika berlaku.
11. **Diskusi proyek.** Pesan utama tidak memiliki parent_id. Balasan merujuk ke pesan induk melalui pasangan proyek_id dan parent_id. Relasi ke tabel yang sama menjaga agar balasan tetap berada dalam proyek tersebut.
12. **Catatan dan laporan.** Catatan seleksi merujuk pada lamaran dan profil Klien. Laporan analitik tersimpan merujuk pada akun Admin pembuatnya.
13. **Keahlian dan CV.** Tabel freelancer_keahlian menghubungkan profil dengan keahlian. Satu keahlian dapat dimiliki banyak Freelancer. Lokasi CV tersimpan pada profil.
14. **Talenta tersimpan.** Klien dapat menyimpan beberapa profil Freelancer beserta catatan. Satu profil dapat disimpan oleh beberapa Klien.
15. **Undangan.** Setiap undangan menghubungkan Klien, lowongan, dan Freelancer tujuan. Undangan yang diterima membuka formulir lamaran. Lamaran tercatat setelah proposal dikirim.

### 4.4.4 Keputusan Perancangan

1. **Data induk.** Jenis dokumen, kategori keahlian, keahlian, dan tingkat pengalaman disimpan terpisah agar perubahan nama atau status tidak memerlukan pembaruan pada setiap profil dan lowongan.
2. **Pengaturan layanan.** Admin mengelola parameter melalui layanan konfigurasi. Tabel pengaturan_sistem menyimpan pasangan kunci dan nilai secara mandiri. Rentang pengalaman dan kuota per tingkat tersimpan pada tingkat_pengalaman.
3. **Kuota harian.** Sistem menghitung lamaran kedua mode dalam satu hari kalender WIB, termasuk lamaran yang ditarik. Perubahan kuota berlaku pada awal hari berikutnya.
4. **Transaksi virtual.** Nilai uang menggunakan tipe NUMERIC. Tagihan menyimpan biaya kedua pihak. Untuk Bagi Dana, sistem menyimpan tahap yang dihitung, porsi masing-masing pihak, dan biaya terkait.
5. **Penghapusan logis.** Kolom deleted_at pada lowongan, ulasan, dan diskusi_proyek menandai data yang dihapus tanpa langsung menghilangkan riwayatnya.
6. **Jejak aktivitas.** Tabel log_aktivitas mencatat tindakan, jenis dan identitas entitas, serta data sebelum dan sesudah perubahan.
7. **Integritas data.** Kunci asing menjaga rujukan antartabel. Batasan unik mencegah tagihan ganda pada proyek yang sama. Pada kedua tabel profil, layanan aplikasi mengatur jumlah profil karena user_id tidak memiliki batasan unik.
8. **Berkas privat.** Basis data menyimpan jalur berkas. Jika penghapusan fisik gagal, sistem mencoba kembali berdasarkan disk dan file_path pada private_file_deletions. Antrean ini tidak memerlukan kunci asing ke data yang sudah dihapus.

## 4.5 Class Diagram

<img src="./media/vp-class-diagram.png" alt="Class diagram JobMate dengan 33 kelas model" style="width:6.65in;" />

Gambar 4.3 Class Diagram JobMate

Pada diagram kelas, satu objek Proyek menghubungkan Klien dan Freelancer dengan rencana kerja, tahapan, diskusi, dan tagihan. Pembagian ini memisahkan pekerjaan yang dilakukan pada satu tahap dari keputusan yang berlaku untuk seluruh proyek.

### 4.5.1 Gambaran Umum

JobMate menggunakan 33 kelas model dalam enam modul dan satu kelompok pendukung. Selisih antara 34 tabel pada ERD dan 33 kelas berasal dari freelancer_keahlian. Eloquent menggunakan tabel tersebut untuk menghubungkan FreelancerProfile dengan Keahlian tanpa memerlukan kelas model tersendiri.

Notasi pada diagram dibaca sebagai berikut.

- **Visibilitas.** Tanda minus (−) menandai atribut privat dan tanda tambah (+) menandai operasi publik dalam notasi UML.
- **Komposisi.** Belah ketupat hitam berada pada sisi pemilik. Contohnya, sebuah Submission merupakan bagian dari satu Milestone.
- **Asosiasi.** Garis antarkelas menunjukkan hubungan antarobjek. Sebagai contoh, Lamaran menghubungkan Lowongan dengan FreelancerProfile.
- **Kardinalitas.** Angka 1 berarti tepat satu, 0..1 berarti paling banyak satu, dan 0..\* berarti nol atau lebih. Satu proyek dapat memiliki banyak tahap, tetapi setiap tahap hanya dimiliki satu proyek.

### 4.5.2 Deskripsi Kelas per Modul

Modul 1: Autentikasi & Profil

Tabel 4.44 Deskripsi Kelas Autentikasi dan Profil

| Kelas | **Tanggung jawab** | **Contoh metode model** |
| --- | --- | --- |
| User | Identitas akun, peran, status, dan kata sandi yang telah di-hash. | isAdmin(), isKlien(), isFreelancer() |
| KlienProfile | Data pemberi kerja: nama organisasi, jenis, dan alamat. | user(), talentaTersimpan(), getJenisOrganisasiAttribute() |
| FreelancerProfile | Profil Freelancer: bio, foto, jalur verifikasi, status verifikasi, total bulan pengalaman, serta jalur dan nama asli CV. | user(), tingkatPengalaman(), keahlian() |
| RiwayatPendidikan | Riwayat pendidikan atau bootcamp. | freelancerProfile() |
| PengalamanKerja | Riwayat pengalaman kerja dengan tanggal mulai dan selesai. | freelancerProfile() |
| Portofolio | Item portofolio beserta tautan atau berkas. | freelancerProfile() |

Modul 2: Verifikasi dan Tata Kelola Admin

Tabel 4.45 Deskripsi Kelas Verifikasi dan Tata Kelola Admin

| Kelas | **Tanggung jawab** | **Contoh metode model** |
| --- | --- | --- |
| PengajuanVerifikasi | Pengajuan verifikasi: jalur, status, alasan penolakan, waktu kirim dan tinjau. | freelancerProfile(), reviewer(), dokumen() |
| DokumenVerifikasi | Berkas verifikasi, jenis, tanggal kedaluwarsa, dan penanda retensi. | pengajuan(), jenisDokumen() |
| JenisDokumen | Master jenis dokumen, jalur, dan penanda wajib. | scopeAktif() |
| TingkatPengalaman | Master tingkat Pemula, Menengah, Lanjutan beserta rentang bulan dan kuota lamaran harian. | freelancerProfiles() |
| LaporanTersimpan | Konfigurasi laporan analitik milik Admin: nama, filter, dan periode. | admin() |
| Keahlian | Master skill tags aktif yang dapat dipilih Freelancer dan dipakai pada pencarian talenta. | freelancerProfiles() |

Modul 3: Manajemen Lowongan

Tabel 4.46 Deskripsi Kelas Manajemen Lowongan

| Kelas | **Tanggung jawab** | **Contoh metode model** |
| --- | --- | --- |
| Lowongan | Lowongan Mode Freelance atau Karier: judul, deskripsi, rentang anggaran, tenggat, dan status. | klienProfile(), kategori(), bookmark() |
| KategoriKeahlian | Master kategori lowongan. | scopeAktif(), lowongan() |
| LowonganTersimpan | Bookmark lowongan oleh Freelancer beserta catatan. | freelancerProfile(), lowongan() |
| TalentaTersimpan | Shortlist Freelancer milik Klien beserta catatan privat. | klienProfile(), freelancerProfile() |

Modul 4: Lamaran

Tabel 4.47 Deskripsi Kelas Lamaran

| *Kelas* | ***Tanggung jawab*** | ***Contoh metode model*** |
| --- | --- | --- |
| *Lamaran* | *Lamaran Freelancer: proposal, penawaran harga, estimasi hari, dan status.* | *freelancerProfile(), lowongan()* |
| *UndanganLowongan* | *Undangan Klien kepada Freelancer untuk lowongan aktif beserta pesan dan status respons.* | *lowongan(), klienProfile(), freelancerProfile()* |
| CatatanPelamar | Catatan seleksi privat Klien pada satu lamaran. | lamaran(), klienProfile() |

Modul 5: Workspace dan Komunikasi Proyek

Tabel 4.48 Deskripsi Kelas Workspace dan Komunikasi Proyek

| Kelas | **Tanggung jawab** | **Contoh metode model** |
| --- | --- | --- |
| Proyek | Proyek yang terbentuk dari lamaran terkonfirmasi: status, harga disepakati, tanggal, dan alasan batal. | rencanaKerja(), milestones(), isBerjalan() |
| RencanaKerja | Usulan rencana kerja, status, acuan, rincian tahap, catatan revisi, dan waktu penerapan pada proyek. | versiDraf(), proyek() |
| Milestone | Tahap kerja, bobot, tenggat, status, kriteria penerimaan, dan panduan bukti. | latestSubmission(), punyaRevisiTerbuka(), canBeMarkedDone() |
| Submission | Bukti per versi, umpan balik, dan waktu penerimaan oleh Klien. | sudahDitinjau(), milestone() |
| DiskusiProyek | Pesan diskusi berutas pada proyek. | parent(), replies(), isReply() |

Modul 6: Pengumuman, Reputasi, dan Transaksi Virtual

Tabel 4.49 Deskripsi Kelas Pengumuman, Reputasi, dan Transaksi Virtual

| Kelas | **Tanggung jawab** | **Contoh metode model** |
| --- | --- | --- |
| Pengumuman | Pengumuman Admin: judul, isi, banner, target pembaca, dan periode tayang. | admin() |
| Ulasan | Nilai dan komentar dari satu pihak kepada pihak lain setelah proyek selesai. | proyek(), pemberi(), penerima() |
| Invoice | Nilai proyek, biaya layanan, total setoran, tenggat, dan status dana. | proyek(), lewatJatuhTempo(), dataAudit() |
| Dompet | Dompet virtual Freelancer beserta saldo. | freelancerProfile(), mutasi() |
| MutasiDompet | Riwayat mutasi dompet: tipe, nominal, dan saldo sesudah. | dompet(), invoice() |
| LaporanKendala | Bukti keputusan Admin dan rincian alokasi dana atas laporan Klien. | isAktif(), rincianBagiDana() |

Pendukung Sistem

Tabel 4.50 Deskripsi Kelas Pendukung Sistem

| Kelas | **Tanggung jawab** | **Contoh metode model** |
| --- | --- | --- |
| LogAktivitas | Jejak audit berisi pelaku, aksi, entitas, serta data lama dan baru (NFR-12). | user() |
| PengaturanSistem | Parameter layanan beserta kunci, nilai, tipe, dan deskripsi. | Metode bawaan Eloquent. |
| PrivateFileDeletion | Antrean berkas yang perlu dihapus dari penyimpanan privat. | Metode bawaan Eloquent. |

### 4.5.3 Relasi Antarkelas

1. **Akun.** User menentukan peran pengguna serta menyediakan akses ke KlienProfile atau FreelancerProfile sesuai peran akun.
2. **Profil Freelancer.** RiwayatPendidikan, PengalamanKerja, dan Portofolio merupakan bagian dari FreelancerProfile.
3. **Tingkat pengalaman.** FreelancerProfile dapat merujuk ke satu TingkatPengalaman. Beberapa profil dapat menggunakan tingkat yang sama.
4. **Verifikasi.** PengajuanVerifikasi mengelompokkan DokumenVerifikasi. Setiap dokumen merujuk ke JenisDokumen. Akun peninjau terhubung melalui reviewer().
5. **Lowongan.** KlienProfile dapat memiliki beberapa Lowongan. KategoriKeahlian mengelompokkan lowongan, sedangkan LowonganTersimpan mencatat pilihan Freelancer.
6. **Lamaran.** Setiap Lamaran merujuk ke satu Lowongan dan satu FreelancerProfile. Klien menilai kandidat melalui informasi pada kedua objek tersebut.
7. **Pembentukan proyek.** Konfirmasi kandidat pada Mode Freelance membentuk Proyek dan Invoice. Proyek menghubungkan profil Klien dan Freelancer yang menyepakati pekerjaan.
8. **Pekerjaan.** Proyek dapat memiliki satu RencanaKerja dan beberapa Milestone. Setiap Milestone menyimpan versi Submission dan menyediakan latestSubmission() untuk memperoleh kiriman terbaru.
9. **Dompet.** Dompet terhubung ke FreelancerProfile dan memiliki riwayat MutasiDompet. Mutasi pencairan merujuk ke Invoice, sedangkan penarikan saldo berdiri sendiri.
10. **Ulasan dan kendala.** Ulasan menyimpan pemberi dan penerima penilaian. LaporanKendala menghubungkan pelapor dengan proyek yang diperiksa Admin.
11. **Diskusi.** DiskusiProyek menyediakan parent() untuk menemukan pesan induk dan replies() untuk menampilkan balasan dalam proyek yang sama.
12. **Seleksi dan analitik.** CatatanPelamar menghubungkan pertimbangan privat Klien dengan Lamaran. LaporanTersimpan menyimpan pilihan filter dan periode milik Admin.
13. **Keahlian.** FreelancerProfile dan Keahlian memiliki relasi banyak ke banyak. Profil juga menyimpan lokasi dan nama asli berkas CV.
14. **Talenta.** TalentaTersimpan menghubungkan KlienProfile dengan profil Freelancer pilihan Klien beserta catatan privat.
15. **Undangan.** UndanganLowongan menyimpan lowongan tujuan, pengirim, penerima, dan status tanggapan. Lamaran memiliki siklus status tersendiri setelah Freelancer mengirim proposal.

### 4.5.4 Keputusan Perancangan

1. **Pemeriksaan pada model.** Model menyediakan metode untuk membaca keadaan objek. Misalnya, Submission.sudahDitinjau() memeriksa apakah satu versi kiriman telah mendapat keputusan Klien.
2. **Layanan lintas model.** Layanan mengoordinasikan perubahan beberapa objek. Pada UC-23, layanan memeriksa proyek, tahap, bukti, revisi, dan laporan kendala sebelum memproses pencairan melalui UC-24.
3. **Status pekerjaan.** Status tahap dan status proyek dibedakan. Penerimaan bukti pada UC-41 hanya berlaku untuk versi tersebut. Proyek tetap berjalan sampai Klien mengonfirmasi penyelesaian atau Admin memutuskan penghentian.
4. **Keputusan atas dana.** Pada UC-42, layanan menghitung porsi Freelancer berdasarkan tahap Done. LaporanKendala menyimpan rincian pembagian agar keputusan dapat ditelusuri kembali.
5. **Data pendukung.** PengaturanSistem menyediakan data konfigurasi. LogAktivitas menyimpan jejak perubahan. PrivateFileDeletion mencatat berkas yang masih menunggu penghapusan fisik.
6. **Konsistensi model dan data.** Nama atribut mengikuti kolom yang digunakan model. Relasi Eloquent memungkinkan aplikasi menelusuri data terkait, sedangkan kunci asing menjaga agar rujukan pada basis data tetap sah.

<img src="./media/image7.jpeg" alt="" style="width:2.67in;" />

## 4.6 Mockup

Gambar 4.4 Mockup Pencarian Lowongan JobMate pada Desktop, Tablet, dan Ponsel

<img src="./media/image8.jpg" alt="" style="width:6.70in;" />

Gambar 4.5 Mockup Registrasi dan Pelengkapan Profil JobMate

### 4.6.1 Gambaran Umum

Mockup adalah rancangan visual awal antarmuka JobMate sebelum implementasi. Mockup ini memperlihatkan dua kelompok halaman: (1) halaman registrasi dan pelengkapan profil, yang berkaitan dengan UC-01, UC-05, dan UC-06, serta (2) halaman beranda dengan pencarian dan filter, yang berkaitan dengan UC-13 (Telusuri Lowongan). Setiap halaman ditampilkan pada tiga ukuran layar, yaitu laptop, tablet, dan ponsel, untuk memperlihatkan pemenuhan kebutuhan responsivitas (NFR-11 dan TR-01).

### 4.6.2 Pemilihan Warna

Palet warna didominasi hijau tosca gelap (*dark teal*) sebagai warna utama, tosca terang sebagai warna aksen, serta putih dan abu muda sebagai warna latar konten.

Tabel 4.51 Prinsip Desain Antarmuka JobMate

| **Elemen** | **Pilihan** | **Alasan** |
| --- | --- | --- |
| Latar konten dan kartu | Putih dan abu sangat muda | Whitespace meningkatkan keterbacaan pada halaman padat data, seperti daftar lowongan dan formulir. |
| Teks | Putih pada latar gelap; hitam keabuan pada latar putih | Rasio kontras tinggi agar mudah dibaca, sesuai pedoman aksesibilitas WCAG. |
| Warna aksen (tombol Search, aksi utama, menu aktif) | Tosca terang | Kontras dengan latar gelap sehingga aksi utama langsung terlihat. Hanya dipakai pada aksi utama agar fokus pengguna tidak terpecah. |
| Warna utama (latar header, hero, panel) | Hijau tosca gelap | Kesan tepercaya, stabil, dan profesional, penting karena JobMate adalah ekosistem tertutup dengan verifikasi dan escrow. Hijau juga identik dengan pertumbuhan, sejalan dengan SDG 8. |

Dengan satu keluarga warna, tampilan konsisten pada seluruh halaman dan ketiga peran pengguna (Admin, Klien, Freelancer). Hal ini mendukung NFR-10 (kegunaan) karena pengguna tidak perlu mempelajari kode warna baru di tiap halaman. Warna merah, kuning, dan hijau standar disiapkan khusus untuk status sistem (galat, peringatan, sukses) agar tidak tercampur dengan warna identitas.

### 4.6.3 Pemilihan Tipografi

Mockup memakai jenis huruf **sans-serif modern** dengan bentuk huruf sederhana dan jelas.

1. **Keterbacaan di layar.** Huruf sans-serif lebih mudah dibaca pada layar digital, terutama pada ukuran kecil di ponsel.
2. **Hierarki visual.** Judul memakai ukuran besar dan tebal (*bold*), sedangkan label dan isi memakai ukuran sedang dan tebal normal. Pada halaman registrasi, sebagian judul diberi warna aksen tosca agar pesan utama menonjol. Pada tabel dan formulir, label dan isian dibedakan jelas sehingga pengguna baru dapat menyelesaikan alur tanpa pelatihan (NFR-10).
3. **Kesesuaian teknis.** Jenis huruf ini mudah diterapkan melalui Tailwind CSS 4 dan komponen shadcn/ui (TR-03), serta tersedia gratis melalui layanan font web sehingga tidak menambah biaya.

### 4.6.4 Bentuk dan Tata Letak

1. **Sudut membulat dan bentuk kapsul.** Kolom pencarian, tombol, dan kartu memakai sudut membulat. Bentuk ini terkesan ramah dan tidak kaku, sesuai target pengguna yang merupakan pekerja pemula.
2. **Pencarian sebagai pusat halaman.** Kolom pencarian dan filter diletakkan di bagian atas beranda karena aktivitas utama pengguna adalah mencari lowongan (UC-13). Filter tambahan ditempatkan di bawah kolom pencarian dan dapat dilipat lewat tombol *More filters* agar tampilan tidak padat.
3. **Navigasi atas yang konsisten.** Logo di kiri, menu utama di tengah, dan menu pribadi (ruang saya, lamaran, pesan, profil) di kanan. Pola ini umum pada platform kerja sehingga mudah dikenali.
4. **Formulir bertahap.** Halaman profil memakai panel putih di sebelah panel informasi bertema gelap. Isian dibagi per kelompok, dan tersedia pilihan *Finish later* agar pengguna dapat melanjutkan pengisian di lain waktu. Panel samping menjelaskan manfaat melengkapi profil untuk mendorong pengguna menyelesaikannya.

### 4.6.5 Responsivitas

Ketiga ukuran layar memakai komponen dan palet yang sama. Perbedaannya terletak pada tata letak:

1. **Laptop:** menu terbuka di bar atas, kolom pencarian dan filter tersusun horizontal.
2. **Tablet:** komponen sama dengan ruang lebih rapat dan menu diringkas.
3. **Ponsel:** menu diringkas menjadi ikon *hamburger*, kolom pencarian dan filter tersusun vertikal dalam satu kolom agar mudah disentuh.

Pendekatan ini sejalan dengan batasan proyek bahwa JobMate adalah aplikasi web responsif tanpa aplikasi mobile native (TR-01), dan dapat berjalan pada Chrome, Firefox, Edge, dan Safari (NFR-11).

### 4.6.6 Prinsip Desain yang Diterapkan

1. **Konsistensi.** Warna, huruf, dan komponen sama pada semua halaman.
2. **Fokus pada aksi utama.** Satu tombol aksen per area, sehingga langkah berikutnya jelas.
3. **Umpan balik.** Setiap aksi disertai pesan sukses, galat, atau konfirmasi (NFR-10).
4. **Aksesibilitas.** Kontras warna tinggi dan ukuran teks cukup besar.
5. **Kesederhanaan.** Informasi dikelompokkan dan filter lanjutan disembunyikan secara bawaan.

# BAB 5 METODE PENGEMBANGAN

Pengembangan JobMate menggunakan Scrum, yaitu kerangka kerja agile yang membagi pekerjaan ke dalam iterasi pendek bernama sprint. Setiap sprint menghasilkan increment produk yang dapat didemonstrasikan. Scrum dipilih karena kebutuhan sistem dapat dipecah menjadi Product Backlog Item (PBI) yang berdiri sendiri, tim berukuran kecil (enam orang), dan umpan balik dosen dapat dimasukkan pada akhir tiap sprint.

Satu PBI di proposal ini adalah satu fitur berskala menengah dengan satu tujuan bisnis, misalnya satu fungsi CRUD utuh atau satu aturan bisnis lengkap. Pekerjaan yang lebih kecil (tampilan, validasi, uji) menjadi tugas teknis di Sprint Backlog. Fitur wajib autentikasi (registrasi, login, logout) dan dashboard tidak dihitung sebagai PBI.

**1. Peran dalam Scrum**

Tabel 5.1 Peran dalam Scrum

| **Peran** | **Tanggung jawab** | **Pemegang** |
| --- | --- | --- |
| Product Owner | Mengelola dan memprioritaskan Product Backlog serta menetapkan kriteria penerimaan |  |
| Scrum Master | Memfasilitasi seremoni Scrum dan menyingkirkan hambatan tim | Galih Hirpana (Project Manager) |
| Development Team | Merancang, membangun, dan menguji PBI yang dipilih tiap sprint | Seluruh anggota |

**2. Seremoni dan artefak**

Tabel 5.2 Seremoni dan Artefak Scrum

| **Elemen** | **Pelaksanaan pada proyek ini** |
| --- | --- |
| Sprint Planning | Awal sprint: memilih PBI dari Product Backlog, menetapkan Sprint Goal, dan mengestimasi story point |
| Daily Scrum | Pertemuan singkat 15 menit (boleh asinkron lewat grup): kemajuan, rencana, kendala |
| Sprint Review | Demonstrasi hasil sprint dan pengumpulan umpan balik |
| Sprint Retrospective | Evaluasi cara kerja tim untuk perbaikan sprint berikutnya |
| Product Backlog | Daftar 24 PBI beserta prioritas dan kriteria penerimaan |
| Sprint Backlog | PBI terpilih untuk satu sprint beserta tugas teknisnya |
| Increment | Fitur yang selesai sesuai Definition of Done |

**Definition of Done:** fitur berjalan sesuai kriteria penerimaan; lolos uji fungsional oleh pembuat dan satu anggota lain (untuk kuota lamaran dan transaksi dana ditambah uji otomatis); kode digabung ke cabang develop melalui pull request dan ditinjau satu anggota lain; serta didemonstrasikan pada Sprint Review.

## 5.1 Jadwal Pengembangan

Pengembangan dibagi menjadi dua sprint berdurasi tiga minggu setelah Sprint 0, dengan total 24 PBI (14 di Sprint 1 dan 10 di Sprint 2). Setiap anggota memegang minimal tiga PBI sesuai pembagian pada subbab 5.2. Autentikasi dan dashboard dibangun pada pekan pertama Sprint 1. Kegiatan integrasi, UAT, perbaikan bug, dan dokumentasi dilakukan pada pekan terakhir Sprint 2.

Tabel 5.3 Jadwal Pengembangan JobMate

| **Sprint** | **Pekan** | **Periode** | **Sprint Goal** | **PBI** |
| --- | --- | --- | --- | --- |
| Sprint 0 | 5–6 | 5–18 Okt 2026 | Proposal, analisis, rancangan sistem (ERD awal 28 entitas, use case, class diagram, mockup), repositori, migrasi basis data, dan seeder data uji (akun terverifikasi, lowongan, proyek berjalan) | – |
| Sprint 1 | 10–12 | 8–28 Nov 2026 | Autentikasi dan dashboard berjalan. Fondasi tiap modul tersedia: profil, pendidikan/pengalaman, pengajuan dan peninjauan verifikasi, konfigurasi platform, pembuatan dan penelusuran lowongan, pengiriman lamaran dan seleksi pelamar, milestone dan diskusi, pengumuman, ulasan, serta tagihan dan setoran escrow | M1-01, M1-02, M2-01, M2-02, M2-03, M3-01, M3-03, M4-01, M4-03, M5-01, M5-03, M6-01, M6-02, M6-03 |
| Sprint 2 | 13–15 | 28 Nov–19 Des 2026 | Pekan 13–14: alur Mode Freelance tersambung dari konfirmasi lamaran hingga pelepasan dana dan dompet. Tersedia portofolio, analitik Admin, skill tags dan CV privat, pencarian serta shortlist talenta, undangan lowongan, pengelolaan lowongan, dan laporan kendala. Pekan 15: integrasi, UAT, perbaikan bug, dokumentasi akhir, dan persiapan demo | M1-03, M2-04, M2-05, M3-02, M3-04, M4-02, M4-04, M5-02, M6-04, M6-05 |

**Pembagian PBI per modul dan sprint**

Tabel 5.4 Product Backlog per Modul dan Sprint

| **Sprint** | **Kode PBI** | **Epic / Modul** | **Judul PBI** | **Peran & Anggota** | **User Story & Deskripsi** | **Fitur CRUD / Operasi Data** | **Ref. Kebutuhan** |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Sprint 1 | PBI-M2-03 | Konfigurasi Platform | Pengelolaan Parameter Bisnis dan Master Data | Developer, Noval Ariadi | Sebagai Admin, saya ingin mengubah aturan main platform tanpa mengubah kode agar kebijakan dapat disesuaikan. Cakupan: kuota lamaran dan rentang bulan per tingkat, persentase biaya layanan, batas waktu setoran; serta master data jenis dokumen dan kategori keahlian. Nilai divalidasi, dan perubahan kuota berlaku mulai hari berikutnya. Seluruh modul lain hanya membaca lewat satu service pengaturan. | Status: Full CRUD (Soft Delete)<br>- Create: menambah jenis dokumen dan kategori keahlian baru.<br>- Read: melihat seluruh parameter dan daftar master data beserta status pakai.<br>- Update: mengubah nilai parameter, mengubah atau menonaktifkan master data. Perubahan tercatat di log audit.<br>- Delete: menghapus master data yang belum pernah dipakai. Yang sudah dipakai hanya dapat dinonaktifkan. | FR-M2-04 (baru); UC-33 (baru); NFR-12, NFR-14, NFR-16 |
| Sprint 1 | PBI-M4-01 | Lamaran dan Perekrutan | Pengiriman, Pemantauan, dan Penarikan Lamaran Freelancer | Developer, Dimas Chairul Anam | Sebagai Freelancer terverifikasi, saya ingin mengirim, memantau, dan menarik lamaran agar mengelola peluang kerja dalam batas kuota harian. Satu lamaran per lowongan; kuota 10/5/2 per hari kalender WIB (nilai awal, dapat dikonfigurasi) berlaku di kedua mode, dan lamaran yang ditarik tetap terhitung. | Status: Partial CRUD (C, R, D)<br>- Create: mengirim lamaran dengan proposal, harga, dan estimasi.<br>- Read: melihat daftar, detail, filter status, dan sisa kuota.<br>- Update: tidak ada.<br>- Delete: menarik lamaran (status Ditarik, tanpa hapus fisik). | FR-M4-01, FR-M4-02; UC-15, UC-16, UC-17 |
| Sprint 1 | PBI-M4-03 | Lamaran dan Perekrutan | Seleksi Pelamar dan Catatan Seleksi oleh Klien | Developer, Dimas Chairul Anam | Sebagai Klien, saya ingin meninjau pelamar, menetapkan statusnya, dan menyimpan catatan seleksi pribadi agar dapat membandingkan kandidat. Hanya Klien pemilik lowongan yang dapat mengakses. Catatan bersifat privat, tidak terlihat Freelancer. Status Accepted meneruskan permintaan konfirmasi ke PBI-M4-04. | Status: Full CRUD (pada catatan seleksi)<br>- Create: menulis catatan seleksi per pelamar.<br>- Read: melihat daftar pelamar, profil, proposal, dan catatan.<br>- Update: mengubah status lamaran (Under Review/Accepted/Rejected) dan mengubah catatan.<br>- Delete: menghapus catatan seleksi (lamaran tetap sebagai jejak). | FR-M4-03; UC-18; UC-35 (baru) |
| Sprint 1 | PBI-M3-01 | Manajemen Lowongan | Pembuatan Lowongan dan Draf | Developer, Ardhyarino Dawai Farabi | Sebagai Klien, saya ingin membuat lowongan Mode Freelance atau Karier dan menyimpannya sebagai draf agar dapat dilengkapi sebelum terbit. Judul, deskripsi, anggaran, dan tenggat (setelah hari ini) divalidasi; draf tidak tampil publik. Cakupan PBI ini berhenti saat lowongan terbit. | Status: Full CRUD (siklus Draf)<br>- Create: membuat lowongan dari nol sebagai draf atau langsung terbit.<br>- Read: pratinjau draf.<br>- Update: melengkapi draf.<br>- Delete: menghapus draf. | FR-M3-01; UC-11 |
| Sprint 1 | PBI-M3-03 | Penelusuran Lowongan | Penelusuran dan Penyimpanan Lowongan (Bookmark) | Developer, Ardhyarino Dawai Farabi | Sebagai Freelancer, saya ingin mencari, memfilter, dan menyimpan lowongan agar menemukan yang sesuai dan dapat membukanya kembali. Hanya lowongan Aktif yang ditampilkan, dengan paginasi (maks. 3 detik). Tombol Lamar hanya mengarah ke PBI-M4-01. Tidak membaca data proyek. | Status: Full CRUD (pada bookmark)<br>- Create: menyimpan lowongan ke bookmark.<br>- Read: mencari, memfilter, melihat detail dan daftar bookmark.<br>- Update: mengubah catatan bookmark.<br>- Delete: menghapus bookmark. | FR-M3-03; UC-13, UC-14; NFR-01 |
| Sprint 1 | PBI-M6-01 | Pengumuman, Reputasi, dan Transaksi Virtual | Pengelolaan Pengumuman | Developer, I Gede Satriya Pradnya Wiguna | Sebagai Admin, saya ingin mengelola pengumuman agar informasi tersampaikan lewat dashboard. Banner JPG/PNG maks. 2 MB, target semua/Klien/Freelancer, periode tayang valid. Disediakan sebagai komponen yang dipasang Rafsan di dashboard. | Status: Full CRUD<br>- Create: membuat pengumuman.<br>- Read: tampil di dashboard sesuai target dan periode.<br>- Update: mengubah atau menonaktifkan.<br>- Delete: menghapus. | FR-M6-01; UC-26 |
| Sprint 1 | PBI-M6-02 | Pengumuman, Reputasi, dan Transaksi Virtual | Ulasan dan Rating Pasca-Proyek | Developer, I Gede Satriya Pradnya Wiguna | Sebagai Klien atau Freelancer, saya ingin memberi rating dan ulasan setelah proyek selesai agar reputasi terbentuk. Hanya proyek Selesai, satu kali per pihak per proyek, dan rata-rata dihitung ulang untuk dibaca PBI-M1-01. | Status: Full CRUD<br>- Create: rating 1–5 dan komentar.<br>- Read: daftar ulasan dan rata-rata.<br>- Update: mengubah ulasan (maks. 7 hari).<br>- Delete: Admin menghapus ulasan yang melanggar. | FR-M6-02; UC-27 |
| Sprint 1 | PBI-M6-03 | Pengumuman, Reputasi, dan Transaksi Virtual | Tagihan dan Setoran Dana Escrow (Simulasi) | Developer, I Gede Satriya Pradnya Wiguna | Sebagai Klien, saya ingin melihat tagihan dan menyetor dana agar proyek terdanai sebelum dikerjakan. Tagihan diterbitkan sistem lewat layanan yang disediakan PBI ini. Batal otomatis dalam 2 hari bila belum disetor; transaksi atomik dan tidak diproses ganda. | Status: Full CRUD (C oleh sistem)<br>- Create: penerbitan tagihan otomatis oleh sistem.<br>- Read: melihat rincian dan status tagihan.<br>- Update: menyetor (status Dana Ditahan).<br>- Delete: membatalkan tagihan yang belum disetor. | FR-M6-03; UC-28, UC-29; NFR-15 |
| Sprint 1 | PBI-M1-01 | Profil Freelancer | Pengelolaan Deskripsi dan Foto Profil | Developer, M. Rafsanzani | Sebagai Freelancer, saya ingin mengisi dan mengubah deskripsi serta foto profil agar kredibilitas saya dapat dinilai Klien dan Admin. Foto JPG/PNG maks. 2 MB divalidasi server. Profil publik menampilkan tingkat dan rata-rata rating. | Status: Full CRUD<br>- Create: mengisi deskripsi dan mengunggah foto.<br>- Read: melihat profil publik.<br>- Update: mengubah deskripsi dan foto.<br>- Delete: menghapus foto (kembali ke foto bawaan). | FR-M1-01; UC-05 |
| Sprint 1 | PBI-M1-02 | Profil Freelancer | Pengelolaan Riwayat Pendidikan dan Pengalaman Kerja | Developer, M. Rafsanzani | Sebagai Freelancer, saya ingin mengelola riwayat pendidikan/bootcamp dan pengalaman kerja agar total durasi pengalaman tercatat otomatis. Tanggal selesai tidak boleh lebih awal dari mulai, dan periode yang tumpang tindih dihitung sekali. Total durasi hanya dibaca oleh PBI-M2-02. | Status: Full CRUD<br>- Create: menambah riwayat pendidikan atau pengalaman.<br>- Read: melihat daftar dan total durasi.<br>- Update: mengubah riwayat; durasi dihitung ulang.<br>- Delete: menghapus riwayat dengan konfirmasi. | FR-M1-02; UC-06 |
| Sprint 1 | PBI-M5-01 | Proyek dan Milestone | Pengelolaan Milestone dan Task Proyek | Project Manager (Scrum Master), Galih Hirpana | Sebagai Klien, saya ingin mengelola task; sebagai Freelancer, saya ingin menandai task selesai agar progres terpantau. Hanya pada proyek Berjalan. PBI ini juga menyediakan model Proyek dan transisi statusnya sebagai kontrak bagi PBI-M4-04, PBI-M6-03, dan PBI-M6-05. | Status: Full CRUD<br>- Create: Klien menambah task.<br>- Read: papan To-Do, Done, Perlu Perbaikan.<br>- Update: Klien mengubah task; Freelancer menandai Done.<br>- Delete: Klien menghapus task dengan konfirmasi. | FR-M5-01; UC-20, UC-21 |
| Sprint 1 | PBI-M5-03 | Proyek dan Milestone | Diskusi Proyek | Project Manager (Scrum Master), Galih Hirpana | Sebagai Klien atau Freelancer, saya ingin berdiskusi dalam utas proyek agar komunikasi terpusat. Hanya pada proyek Berjalan, selain itu read-only. Pesan kosong ditolak dan hanya pemilik pesan yang dapat mengubahnya. | Status: Full CRUD<br>- Create: menulis atau membalas pesan.<br>- Read: melihat utas.<br>- Update: mengubah pesan sendiri.<br>- Delete: menghapus pesan sendiri. | FR-M5-03; UC-25 |
| Sprint 1 | PBI-M2-02 | Tata Kelola Pengguna | Peninjauan Verifikasi, Klasifikasi Tingkat, dan Pengelolaan Akun Pengguna | Developer, Noval Ariadi | Sebagai Admin, saya ingin meninjau pengajuan verifikasi, menetapkan tingkat pengalaman, mengelola status akun, dan membersihkan dokumen tidak valid atau kedaluwarsa agar ekosistem tetap tepercaya dan kuota lamaran sesuai pengalaman. Cakupan: antrean pengajuan dan detail dokumen beserta total durasi pengalaman, keputusan setujui atau tolak (alasan wajib), penetapan dan peninjauan ulang tingkat, daftar pengguna dengan cari dan filter, aktif atau nonaktif akun (sesi dihentikan), serta penghapusan dokumen. | Status: Full CRUD (Create berupa riwayat keputusan)<br>- Create: mencatat keputusan tinjauan (peninjau, waktu, alasan) sebagai riwayat.<br>- Read: melihat antrean, dokumen, total durasi, daftar pengguna, dan dokumen kedaluwarsa.<br>- Update: menyetujui atau menolak pengajuan, menetapkan dan mengubah tingkat, mengubah status akun (alasan wajib).<br>- Delete: menghapus dokumen tidak valid atau kedaluwarsa beserta berkas fisiknya, dengan konfirmasi. | FR-M2-02, FR-M2-03; UC-09, UC-10; NFR-04, NFR-06, NFR-12 |
| Sprint 1 | PBI-M2-01 | Verifikasi Freelancer | Pengajuan dan Pembatalan Verifikasi Dokumen oleh Freelancer | Developer, M. Rafsanzani | Sebagai Freelancer, saya ingin mengajukan verifikasi lewat jalur akademik atau profesional mandiri agar status pemula saya divalidasi. Dokumen wajib mengikuti jenis dokumen per jalur (PDF/JPG/PNG maks. 5 MB), disimpan privat, dengan satu pengajuan aktif per Freelancer. Pengajuan Pending dapat dibatalkan. Keputusan hanya diambil Admin lewat PBI-M2-02. | Status: Full CRUD<br>- Create: memilih jalur dan mengunggah dokumen wajib.<br>- Read: melihat status (Pending/Approved/Rejected/Dibatalkan) dan alasan penolakan.<br>- Update: mengirim ulang dokumen setelah ditolak.<br>- Delete: membatalkan pengajuan yang masih Pending (status Dibatalkan, tanpa hapus fisik). | FR-M2-01; UC-08 |
| Sprint 2 | PBI-M2-04 | Analitik & Laporan Admin | Dashboard Analitik dan Laporan Tersimpan Admin | Developer, Noval Ariadi | Sebagai Admin, saya ingin memantau kondisi platform melalui halaman analitik agar keputusan tata kelola berbasis data. Cakupan: jumlah pendaftar dan hasil verifikasi, lowongan, lamaran, proyek, serta perputaran escrow simulasi, dengan filter periode dan tren. Admin menyimpan konfigurasi laporan (filter dan periode) dan mengekspor hasilnya ke CSV. Beda dengan dashboard wajib: dashboard hanya ringkasan 3–4 angka per peran, analitik adalah halaman khusus Admin. | Status: Full CRUD<br>- Create: menyimpan konfigurasi laporan baru (nama, filter, periode).<br>- Read: melihat grafik dan tabel analitik, membuka laporan tersimpan, mengekspor CSV.<br>- Update: mengubah filter, periode, atau nama laporan tersimpan.<br>- Delete: menghapus laporan tersimpan milik sendiri. | FR-M2-05 (baru); UC-34 (baru); NFR-01, NFR-04, NFR-06 |
| Sprint 2 | PBI-M4-04 | Lamaran dan Perekrutan | Konfirmasi Lamaran dan Pembentukan Proyek | Developer, Dimas Chairul Anam | Sebagai Freelancer, saya ingin mengonfirmasi lamaran yang diterima agar kerja sama dimulai. Mode Karier berakhir di sini. Mode Freelance membentuk proyek dan tagihan lewat layanan milik PBI-M5-01 dan PBI-M6-03. Tidak dijawab dalam batas konfirmasi (usulan 2 hari) berarti lamaran ditutup. | Status: Partial CRUD (C, R, U)<br>- Create: membentuk proyek dan menerbitkan tagihan otomatis.<br>- Read: melihat permintaan konfirmasi.<br>- Update: mengonfirmasi atau menolak.<br>- Delete: tidak ada. | FR-M4-03; UC-19; NFR-15 |
| Sprint 2 | PBI-M3-02 | Manajemen Lowongan | Pengelolaan Lowongan Terbit dan Penggandaan Lowongan | Developer, Ardhyarino Dawai Farabi | Sebagai Klien, saya ingin mengubah, menutup, membatalkan, menghapus, dan menggandakan lowongan agar informasinya akurat dan lowongan serupa mudah dibuat ulang. Ubah detail hanya sebelum ada pelamar. Lowongan yang sudah menjadi proyek tidak dapat dihapus. Penggandaan menyalin data lowongan terbit menjadi draf baru; pembuatan dari nol tetap di PBI-M3-01. | Status: Full CRUD<br>- Create: menggandakan lowongan yang sudah ada menjadi draf baru.<br>- Read: melihat daftar lowongan milik Klien.<br>- Update: mengubah detail (sebelum ada pelamar), menutup, atau membatalkan.<br>- Delete: menghapus (soft delete) dengan konfirmasi. | FR-M3-02; UC-12; UC-36 (baru) |
| Sprint 2 | PBI-M6-05 | Penanganan Kendala | Laporan Kendala dan Keputusan Pengembalian Dana | Developer, I Gede Satriya Pradnya Wiguna | Sebagai Klien, saya ingin melaporkan kendala; sebagai Admin, saya ingin memutuskan pengembalian dana agar sengketa terselesaikan adil. Hanya pada proyek Berjalan. Tanggapan Admin wajib dan pengembalian dilakukan lewat layanan tagihan milik PBI-M6-03. | Status: Partial CRUD (C, R, U)<br>- Create: Klien membuat laporan.<br>- Read: Admin meninjau proyek, bukti, dan diskusi.<br>- Update: Admin memutuskan (kembalikan atau lanjutkan) dan memberi tanggapan.<br>- Delete: tidak ada. | FR-M6-04; UC-31, UC-32 |
| Sprint 2 | PBI-M6-04 | Pengumuman, Reputasi, dan Transaksi Virtual | Pelepasan Dana dan Dompet Virtual | Developer, I Gede Satriya Pradnya Wiguna | Sebagai Freelancer, saya ingin dana proyek dilepas ke dompet dan dapat menarik saldo (simulasi) agar pembayaran terjamin. Biaya layanan sesuai konfigurasi, dan kredit saldo, status tagihan, serta mutasi dalam satu transaksi dengan rollback. Penarikan tidak melebihi saldo. | Status: Partial CRUD (C, R, U)<br>- Create: mutasi dompet otomatis.<br>- Read: melihat saldo dan riwayat mutasi.<br>- Update: status tagihan menjadi Dilepas, kredit saldo, tarik saldo.<br>- Delete: tidak ada. | FR-M6-03; UC-24, UC-30; NFR-15 |
| Sprint 2 | PBI-M1-03 | Profil Freelancer | Pengelolaan Portofolio | Developer, M. Rafsanzani | Sebagai Freelancer, saya ingin mengelola portofolio agar hasil karya terdokumentasi di profil publik. Judul, deskripsi, tautan atau berkas (JPG/PNG/PDF maks. 5 MB) divalidasi. Portofolio tidak dipakai sebagai berkas verifikasi. | Status: Full CRUD<br>- Create: menambah item portofolio.<br>- Read: melihat daftar di profil publik.<br>- Update: mengubah detail item.<br>- Delete: menghapus item dengan konfirmasi. | FR-M1-03; UC-07 |
| Sprint 2 | PBI-M5-02 | Proyek dan Milestone | Bukti Kerja dan Konfirmasi Penyelesaian | Project Manager (Scrum Master), Galih Hirpana | Sebagai Freelancer, saya ingin mengirim bukti kerja; sebagai Klien, saya ingin meninjau dan mengonfirmasi penyelesaian agar hasil tervalidasi sebelum pembayaran. Konfirmasi hanya bila semua task Done, dan memanggil pelepasan dana dalam satu transaksi dengan rollback. Bukti tidak dapat dihapus. | Status: Partial CRUD (C, R, U)<br>- Create: mengunggah bukti kerja atau tautan.<br>- Read: Klien meninjau bukti.<br>- Update: Klien meminta perbaikan atau mengonfirmasi Selesai.<br>- Delete: tidak ada. | FR-M5-02; UC-22, UC-23; NFR-15 |
| Sprint 2 | PBI-M2-05 | Verifikasi dan Tata Kelola Admin | Pengelolaan Keahlian (Skill Tags) dan Berkas CV Freelancer | Developer, Noval Ariadi | Sebagai Admin, saya ingin mengelola master skill tags; sebagai Freelancer, saya ingin memilih skill dan mengelola CV PDF privat agar kualifikasi mudah dicari Klien dan siap digunakan pada Mode Karier. Maksimal 15 skill per profil dan CV hanya PDF maksimal 5 MB. | Status: Full CRUD<br>- Create: Admin menambah master keahlian; Freelancer memilih skill dan mengunggah CV.<br>- Read: skill tampil pada profil dan pencarian talenta; CV dibuka lewat controller ber-Policy.<br>- Update: Admin mengubah/menonaktifkan skill; Freelancer memperbarui skill dan mengganti CV.<br>- Delete: Freelancer melepas skill atau menghapus CV; berkas fisik lama dihapus. Admin menghapus master yang belum dipakai. | FR-M2-06 (baru); UC-37 (baru); Jira KE-29 |
| Sprint 2 | PBI-M3-04 | Manajemen Lowongan | Penelusuran dan Penyimpanan Talenta (Shortlist) oleh Klien | Developer, Ardhyarino Dawai Farabi | Sebagai Klien, saya ingin menelusuri dan menyimpan Freelancer terverifikasi ke shortlist privat agar dapat membandingkan kandidat. Hanya akun Aktif dan terverifikasi yang ditampilkan. Filter mencakup kata kunci, skill, tingkat, dan rating. Undangan langsung dikelola PBI-M4-02. | Status: Full CRUD pada shortlist<br>- Create: menyimpan talenta dengan catatan opsional.<br>- Read: mencari, memfilter, dan membuka profil serta daftar shortlist.<br>- Update: mengubah catatan privat.<br>- Delete: menghapus talenta dari shortlist milik sendiri. | FR-M3-04 (baru); UC-38 (baru); Jira KE-30 |
| Sprint 2 | PBI-M4-02 | Lamaran dan Perekrutan | Pengelolaan Undangan Lowongan (Invite to Job) oleh Klien ke Freelancer | Developer, Dimas Chairul Anam | Sebagai Klien, saya ingin mengundang Freelancer terverifikasi ke lowongan aktif; sebagai Freelancer, saya ingin melihat dan merespons undangan. Pesan wajib maksimal 1000 karakter. Hanya satu undangan Menunggu per pasangan lowongan dan Freelancer. Menerima undangan mengarah ke form lamaran dan kuota tetap berlaku. | Status: Full CRUD<br>- Create: Klien mengirim undangan.<br>- Read: Klien memantau undangan; Freelancer melihat undangan masuk.<br>- Update: Klien mengubah pesan saat Menunggu; Freelancer menerima atau menolak.<br>- Delete: Klien membatalkan undangan yang masih Menunggu. | FR-M4-04 (baru); UC-39 (baru); Jira KE-31 |

## 5.2 Tim Pengembang

Tabel 5.5 Pembagian Tim Pengembang

| **No** | **Nama** | **Peran** | **Modul / Fitur Utama** | **PBI yang Dikerjakan** |
| --- | --- | --- | --- | --- |
| 1 | Galih Hirpana | Project Manager (Scrum Master) | Milestone dan task; bukti kerja dan konfirmasi; diskusi proyek | PBI-M5-01, PBI-M5-02, PBI-M5-03 |
| 2 | Ardhyarino Dawai Farabi | Developer | Pembuatan dan pengelolaan lowongan; penelusuran dan bookmark; pencarian serta shortlist talenta | PBI-M3-01, PBI-M3-02, PBI-M3-03, PBI-M3-04 |
| 3 | I Gede Satriya Pradnya Wiguna | Developer | Pengumuman; ulasan dan rating; tagihan dan escrow; pelepasan dana dan dompet; laporan kendala dan pengembalian dana | PBI-M6-01, PBI-M6-02, PBI-M6-03, PBI-M6-04, PBI-M6-05 |
| 4 | M. Rafsanzani | Developer | Profil; pendidikan dan pengalaman; portofolio; pengajuan verifikasi; autentikasi dan dashboard (fitur wajib) | PBI-M1-01, PBI-M1-02, PBI-M1-03, PBI-M2-01 |
| 5 | Noval Ariadi | Developer | Peninjauan verifikasi dan pengguna; konfigurasi platform; analitik; master skill tags dan CV Freelancer | PBI-M2-02, PBI-M2-03, PBI-M2-04, PBI-M2-05 |
| 6 | Dimas Chairul Anam | Developer | Pengiriman dan pemantauan lamaran; undangan lowongan; seleksi pelamar; konfirmasi lamaran | PBI-M4-01, PBI-M4-02, PBI-M4-03, PBI-M4-04 |

---

**Klarifikasi PM 21 November 2026**

Berdasarkan persetujuan Dosen Pengampu PPL pada 21 November 2026, Product Backlog JobMate diperluas dari 21 menjadi 24 PBI. Sprint 1 tetap 14 PBI dan Sprint 2 menjadi 10 PBI. Perluasan tersebut mencakup PBI-M2-05 (KE-29), PBI-M3-04 (KE-30), dan PBI-M4-02 (KE-31). Empat entitas data baru, yaitu keahlian, freelancer_keahlian, talenta_tersimpan, dan undangan_lowongan, melengkapi 28 entitas awal sehingga rancangan terkini memiliki 32 entitas. Spesifikasi teknis dan aturan integrasi mengikuti docs/modul-2.md, docs/modul-3.md, docs/modul-4.md, dan docs/00-aturan-pengembangan.md.
