# _Proposal Pengembangan Produk_JobMate: Platform Lowongan & Pekerjaan Layak

**Disusun oleh**

**&lt;102022400173 - I Gede Satriya Pradnya Wiguna&gt;**

**&lt;102022400198 - Ardhyarino Dawai Farabi&gt;**

**&lt;102022400068 - Galih Hirpana&gt;**

**&lt;102022400256 - Dimas Chairul Anam&gt;**

**&lt;102022400271 - Noval Ariadi&gt;**

**&lt;102022400128 - M. Rafsanzani&gt;**

**9 Oktober 2026**

**Daftar Isi**

Contents

[1\. Pendahuluan 1](#_Toc243161162)

[1.1 Latar Belakang 1](#_Toc243161163)

[1.2 Tujuan 2](#_Toc243161164)

[1.2.1 Tujuan Umum 2](#_Toc243161165)

[1.2.2 Tujuan Khusus 2](#_Toc243161166)

[1.3 Output 3](#_Toc243161167)

[2\. Deskripsi Produk 5](#_Toc243161168)

[2.2 Usulan Solusi 5](#_Toc243161169)

[2.1 Deskripsi Produk 7](#_Toc243161170)

[2.2 Proses Bisnis 9](#_Toc243161171)

[3\. Kebutuhan Sistem 1](#_Toc243161172)

[3.1 Kebutuhan Fungsional 1](#_Toc243161173)

[3.2 Karakteristik Pengguna 3](#_Toc243161174)

[3.3 Kebutuhan Non Fungsional 4](#_Toc243161175)

[3.4 Kebutuhan Teknis 6](#_Toc243161176)

[4\. Rancangan Sistem 9](#_Toc243161177)

[4.1 Use Case Diagram 9](#_Toc243161178)

[4.3 Use Case Scenario 12](#_Toc243161179)

[4.2 Arsitektur Sistem 30](#_Toc243161180)

[4.3 Rancangan ERD 33](#_Toc243161181)

[4.4 Class Diagram 38](#_Toc243161182)

[4.5 Mockup 44](#_Toc243161183)

[5\. Metode Pengembangan 50](#_Toc243161184)

[5.1 Jadwal Pengembangan 52](#_Toc243161185)

[Backlog Sprint 1 61](#_Toc243161186)

[Backlog Sprint 2 65](#_Toc243161187)

[Integrasi dan UAT (pekan terakhir Sprint 2, tanpa PBI baru) 67](#_Toc243161188)

[5.2 Tim Pengembang 67](#_Toc243161189)

# Pendahuluan

## 1.1 Latar Belakang

Perkembangan teknologi digital telah memperluas akses terhadap pekerjaan berbasis proyek (_freelance_) dan pekerjaan jangka pendek berskala kecil (_micro-gigs_). Platform daring memungkinkan pemberi kerja dan pekerja bertemu tanpa batasan geografis. Namun, platform yang ada umumnya beroperasi sebagai pasar terbuka. Pekerja pemula, yaitu mahasiswa aktif, lulusan baru (_fresh graduate_), serta talenta mandiri dari jalur non-akademik seperti lulusan _bootcamp_ dan pembelajar otodidak, harus bersaing langsung dengan profesional berpengalaman yang memiliki portofolio matang dan reputasi tinggi.

Kondisi tersebut membentuk lingkaran yang sulit diputus: pekerjaan mensyaratkan pengalaman, sedangkan pengalaman hanya dapat diperoleh melalui pekerjaan. Menurut data Badan Pusat Statistik (BPS) melalui Survei Angkatan Kerja Nasional (Sakernas) Mei 2026, Tingkat Pengangguran Terbuka (TPT) kelompok usia 15–24 tahun mencapai 17,37%, jauh lebih tinggi dibandingkan TPT nasional sebesar 4,65%. Sementara itu, TPT lulusan Diploma IV hingga S3 sebesar 6,09% pada periode yang sama, juga lebih tinggi daripada TPT nasional. Data ini menunjukkan bahwa kelompok pekerja pemula masih menghadapi hambatan nyata dalam memasuki pasar kerja.

Dari sisi pemberi kerja (Klien), khususnya usaha kecil, UMKM, dan organisasi dengan anggaran terbatas, terdapat kebutuhan terhadap tenaga kerja untuk pekerjaan jangka pendek. Pada platform terbuka, Klien sulit menilai kredibilitas pelamar karena verifikasi latar belakang yang tersedia terbatas. Berdasarkan pengamatan tim, platform seperti Fastwork atau Projects.co.id umumnya belum secara khusus menyediakan ekosistem yang membatasi persaingan demi melindungi pekerja pemula sekaligus memberikan jaminan keaslian status kepada Klien..

Permasalahan ini berkaitan langsung dengan Sustainable Development Goals (SDG) No. 8, Decent Work and Economic Growth, khususnya target 8.5 (pekerjaan yang layak dan produktif bagi semua, termasuk pemuda) dan target 8.6 (pengurangan proporsi pemuda yang tidak bekerja, tidak bersekolah, dan tidak mengikuti pelatihan).

Untuk menjawab permasalahan tersebut, dikembangkan JobMate, platform web dengan dua mode yang menyediakan dua jalur kesempatan kerja bagi pekerja pemula, yaitu Mode Freelance untuk micro-gigs berbasis proyek dan Mode Karier untuk lowongan kerja yang lebih terstruktur. JobMate dirancang sebagai ekosistem tertutup yang dilindungi oleh verifikasi dokumen dan pembatasan jumlah lamaran harian berdasarkan tingkat pengalaman. Freelancer harus lolos verifikasi sebelum melamar, sehingga Klien memperoleh jaminan latar belakang pekerja dan pekerja pemula memperoleh ruang kompetisi yang proporsional. Aturan platform, seperti kuota dan biaya layanan, dikelola Admin melalui konfigurasi tanpa mengubah program. Pada Mode Freelance, pembayaran proyek juga dilindungi mekanisme rekening bersama (escrow) yang disimulasikan: dana ditahan sampai Klien mengonfirmasi penyelesaian pekerjaan, sehingga Klien dan Freelancer sama-sama terlindungi. Selain itu, platform mendukung pembentukan rekam jejak pekerja melalui portofolio dan ulasan.

## 1.2 Tujuan

### 1.2.1 Tujuan Umum

Mengembangkan aplikasi web JobMate sebagai ekosistem kerja digital tertutup yang membantu pekerja pemula memperoleh dan mendokumentasikan pengalaman kerja pertamanya, serta menyediakan sarana yang terpercaya bagi Klien untuk memperoleh tenaga kerja, sejalan dengan SDG No. 8.

### 1.2.2 Tujuan Khusus

1.  Menyediakan pengelolaan profil Freelancer yang mencakup riwayat pendidikan atau bootcamp, pengalaman kerja, dan portofolio, dengan perhitungan otomatis total durasi pengalaman sebagai dasar penetapan tingkat.
2.  Menerapkan verifikasi dokumen jalur ganda, yaitu jalur akademik (KTM aktif, SKL, atau ijazah baru) dan jalur profesional mandiri (sertifikat bootcamp dan portofolio awal), yang divalidasi secara manual oleh Admin untuk memastikan keaslian status pemula, serta mengklasifikasikan Freelancer menjadi Pemula (0 hingga 1 tahun), Menengah (lebih dari 1 hingga 2 tahun), dan Lanjutan (lebih dari 2 tahun).
3.  Menerapkan pembatasan jumlah lamaran harian pada Kedua mode berdasarkan tingkat pengalaman (nilai awal Pemula 10, Menengah 5, dan Lanjutan 2 lamaran per hari, dapat dikonfigurasi Admin) guna melindungi peluang pekerja pemula dari persaingan dengan tenaga kerja yang lebih berpengalaman.
4.  Menyediakan pengelolaan lowongan oleh Klien pada kedua mode, mencakup penyimpanan draf, penerbitan, penyuntingan, penutupan, dan penggandaan lowongan, serta penelusuran dan penyimpanan (bookmark) lowongan oleh Freelancer.
5.  Menyediakan sistem lamaran (bidding) yang memungkinkan Freelancer mengirim, memantau, menarik, dan mengonfirmasi lamaran, serta Klien mengelola pelamar, status seleksi, dan catatan seleksi.
6.  Menyediakan ruang kerja proyek (workspace) pada Mode Freelance yang mencakup pengelolaan milestone, pengumpulan bukti kerja, diskusi berutas (threaded discussion), dan konfirmasi penyelesaian proyek.
7.  Menyediakan mekanisme rekening bersama (escrow) yang disimulasikan pada Mode Freelance, mencakup tagihan setoran, penahanan dan pelepasan dana dengan pemotongan biaya layanan, dompet virtual Freelancer, serta pengembalian dana oleh Admin atas proyek bermasalah.
8.  Menyediakan pengumuman dari Admin serta ulasan dan rating dua arah untuk membangun reputasi dan rekam jejak pekerja.
9.  Menyediakan tata kelola platform bagi Admin, mencakup pengelolaan akun pengguna, konfigurasi parameter bisnis dan master data tanpa mengubah program, serta analitik dan laporan kondisi platform.

## 1.3 Output

Keluaran dari pengembangan ini adalah aplikasi web responsif JobMate yang dapat diakses melalui peramban pada perangkat desktop maupun seluler. Sistem membedakan tiga peran pengguna, yaitu Admin, Klien, dan Freelancer. Sistem menyediakan fitur autentikasi (registrasi, login, dan logout) serta dashboard sebagai fitur dasar, dan 21 fitur (Product Backlog Item) yang terbagi dalam enam modul berikut.

1.  Modul Profil Freelancer. Mengelola data profil Freelancer yang meliputi deskripsi dan foto, riwayat pendidikan atau bootcamp, pengalaman kerja, dan portofolio. Total durasi pengalaman dihitung otomatis sebagai dasar penetapan tingkat pengalaman oleh Admin.
2.  Modul Verifikasi & Tata Kelola Admin. Mengelola pengajuan, pemantauan status, pengiriman ulang, dan pembatalan dokumen verifikasi oleh Freelancer. Admin meninjau dokumen, menyetujui atau menolak disertai alasan, menetapkan dan meninjau ulang tingkat pengalaman, mengelola status akun, serta menghapus dokumen tidak valid atau kedaluwarsa. Admin juga mengatur konfigurasi platform (parameter bisnis dan master data) serta memantau analitik dan laporan tersimpan.
3.  Modul Manajemen Lowongan. Memungkinkan Klien menyusun draf, menerbitkan, menyunting, menutup, dan menggandakan lowongan pada kedua mode. Pengguna dapat menjelajahi, mencari, dan memfilter lowongan, sedangkan Freelancer dapat menyimpan lowongan yang diminati beserta catatannya.
4.  Modul Lamaran/Bidding. Mengatur pengiriman lamaran beserta proposal pada kedua mode. Pada Kedua mode berlaku kuota lamaran harian sesuai tingkat pengalaman (nilai awal Pemula 10, Menengah 5, Lanjutan 2). Freelancer dapat memantau dan menarik lamaran, sedangkan Klien mengelola pelamar, status seleksi, dan catatan seleksi pribadi. Lamaran yang diterima Klien harus dikonfirmasi Freelancer. Pada Mode Freelance, konfirmasi membentuk proyek dan tagihan, sedangkan pada Mode Karier proses di dalam sistem berakhir setelah konfirmasi.
5.  Modul Workspace & Komunikasi Proyek. (tidak berubah dari versi Anda)
6.  Modul Pengumuman, Reputasi & Transaksi Virtual. (tidak berubah dari versi Anda)

**Batasan Pengembangan (_Scope & Limitations_):**

1.  Platform berbasis web responsif, tanpa aplikasi mobile native.
2.  Verifikasi dokumen dilakukan manual oleh Admin tanpa OCR atau AI.
3.  Tidak terintegrasi dengan payment gateway. Escrow, dompet virtual, biaya layanan, penarikan saldo, dan pengembalian dana hanya disimulasikan tanpa perpindahan dana riil pada proyek Mode Freelance.
4.  Tidak tersedia live chat global. Komunikasi dibatasi pada threaded discussion di workspace proyek Mode Freelance.
5.  Lowongan Mode Karier berakhir setelah Freelancer mengonfirmasi lamaran yang diterima. Wawancara, onboarding, dan kontrak dilakukan di luar sistem.
6.  Escrow, dan biaya layanan.
7.  Pemberitahuan kepada pengguna berupa penanda status di dalam aplikasi, tanpa notifikasi email atau WhatsApp. Analitik terbatas pada data internal platform dengan ekspor CSV.

# Deskripsi Produk

## 2.1 Usulan Solusi

Permasalahan utama yang diidentifikasi adalah ketimpangan persaingan di pasar kerja digital. Pekerja pemula harus bersaing langsung dengan profesional berpengalaman, sehingga peluang memperoleh proyek atau pekerjaan pertama sangat terbatas dan pengalaman serta reputasi sulit terbangun.

Sebagai solusi, diusulkan JobMate, aplikasi web dengan dua mode: Mode Freelance untuk micro-gigs berbasis proyek dan Mode Karier untuk lowongan kerja yang lebih terstruktur. JobMate dirancang sebagai ekosistem tertutup dengan tiga mekanisme proteksi utama.

#### 1\. Verifikasi Dokumen Jalur Ganda (Dual-Track Verification)

#### Pendaftar memilih jalur verifikasi sesuai latar belakangnya, yaitu jalur akademik (KTM aktif, SKL, atau ijazah) atau jalur profesional mandiri (sertifikat bootcamp dan portofolio awal). Admin memvalidasi seluruh dokumen secara manual. Mekanisme ini memastikan bahwa pengguna berasal dari kalangan mahasiswa, lulusan baru, atau talenta mandiri yang merintis karier, sehingga fokus ekosistem terjaga. Bagi Klien, verifikasi memberikan kepastian atas latar belakang pelamar.

#### 2\. Klasifikasi Tingkat Pengalaman dan Kuota Lamaran Harian

Setiap Freelancer terverifikasi diklasifikasikan oleh Admin ke dalam tiga tingkat berdasarkan pengalaman kerja:

|     |     |     |
| --- | --- | --- |
| **Tingkat Pengalaman** | **Rentang Pengalaman** | **Kuota Lamaran / Hari** |
| Pemula | 0 hingga 1 tahun | 10  |
| Menengah | \> 1 hingga 2 tahun | 5   |
| Lanjutan | \> 2 tahun | 2   |

Rentang dan kuota di atas merupakan nilai awal yang dapat disesuaikan Admin melalui konfigurasi platform tanpa mengubah program. Kuota berlaku pada berlaku di kedua mode dan dirancang menurun seiring bertambahnya pengalaman, agar kesempatan lebih banyak tersedia bagi pekerja pemula. Pengalaman pengguna dapat bertambah seiring waktu, sehingga tingkat Lanjutan berfungsi sebagai tingkat transisi dengan kuota paling ketat.

**3\. Rekening Bersama (_Escrow_) pada Mode Freelance**

Setelah Klien menerima lamaran dan Freelancer mengonfirmasinya, Klien menyetor dana proyek beserta biaya layanan platform. Dana ditahan oleh sistem selama pekerjaan berlangsung dan baru dilepas ke dompet virtual Freelancer, setelah dipotong biaya layanan, ketika Klien mengonfirmasi penyelesaian. Tagihan yang tidak disetor dalam batas waktu setoran dibatalkan otomatis bersama proyeknya. Jika terjadi masalah, Admin dapat mengembalikan dana kepada Klien. Mekanisme ini melindungi kedua pihak: Klien yakin dana hanya berpindah setelah pekerjaan selesai, dan Freelancer yakin proyek telah didanai sebelum pekerjaan dimulai. Pada versi ini, seluruh proses disimulasikan tanpa perpindahan dana riil.

#### Alur Kerja Terintegrasi

Selain tiga mekanisme tersebut, JobMate menyediakan alur kerja terintegrasi: pengelolaan profil dan portofolio, penerbitan lowongan oleh Klien pada salah satu mode, penelusuran lowongan, serta sistem lamaran, dan lamaran dibatasi kuota harian. Pada kedua mode, lamaran yang diterima harus dikonfirmasi Freelancer sebelum dilanjutkan. Proyek Mode Freelance kemudian dikelola melalui workspace berbasis milestone dengan threaded discussion, dilanjutkan escrow, dompet virtual, serta ulasan dua arah. Untuk Mode Karier, proses di dalam sistem berakhir setelah konfirmasi Freelancer. Admin mengelola akun pengguna, konfigurasi platform, analitik, dan pengumuman melalui dashboard.

#### Keterkaitan Masalah dan Solusi

Verifikasi jalur ganda menjaga agar ekosistem diisi oleh kalangan pemula dan memberi jaminan bagi Klien. Klasifikasi tingkat dan kuota lamaran mengatur intensitas persaingan agar tetap proporsional. Escrow melindungi pembayaran bagi Klien maupun Freelancer. Workspace, ulasan, dan dompet virtual memastikan pengalaman yang diperoleh pemula tercatat secara sistematis sebagai rekam jejak dan reputasi, yang dapat dilengkapi Freelancer dengan portofolio. Dengan demikian, JobMate berfungsi sebagai wadah yang melindungi dan memberdayakan pekerja pemula hingga siap bersaing di pasar kerja yang lebih luas.

## Deskripsi Produk

JobMate adalah aplikasi web responsif berbentuk platform kerja digital dengan dua mode layanan yang mempertemukan pekerja pemula dengan pemberi kerja dalam ekosistem tertutup. Pekerja pemula mencakup mahasiswa aktif, lulusan baru (fresh graduate), serta talenta mandiri dari jalur non-akademik seperti lulusan bootcamp dan pembelajar otodidak. Produk dapat diakses melalui peramban pada perangkat desktop maupun seluler tanpa instalasi aplikasi tambahan.

**Pengguna dan Mode Layanan**  
Sistem melayani tiga peran pengguna:

- Freelancer, yaitu pekerja pemula yang mencari dan mengerjakan pekerjaan.
- Klien, yaitu pemberi kerja yang menerbitkan lowongan dan mengelola pelamar maupun proyek.
- Admin, yaitu pengelola platform yang memverifikasi dokumen, menetapkan tingkat pengalaman, mengelola akun pengguna, mengatur konfigurasi platform, memantau analitik, menyampaikan pengumuman, dan menangani pengembalian dana atas proyek bermasalah.

Klien dapat menerbitkan lowongan pada salah satu dari dua mode layanan:

- Mode Freelance: pekerjaan jangka pendek berbasis proyek (micro-gigs). Setelah lamaran diterima dan dikonfirmasi Freelancer, dana proyek ditahan melalui escrow, lalu pekerjaan berlanjut di ruang kerja proyek (workspace) hingga selesai.
- Mode Karier: lowongan kerja yang lebih terstruktur. Proses di dalam sistem berakhir setelah Freelancer mengonfirmasi lamaran yang diterima, sedangkan wawancara, onboarding, dan kontrak dilakukan di luar sistem.

**Fungsi Utama**

1.  Profil Freelancer. Registrasi, login, logout, dan dashboard sebagai fitur dasar, serta pengelolaan profil Freelancer yang mencakup deskripsi dan foto, riwayat pendidikan atau bootcamp, pengalaman kerja, dan portofolio. Total durasi pengalaman dihitung otomatis sebagai dasar penetapan tingkat.
2.  Verifikasi dan Tata Kelola Admin. Freelancer mengajukan dokumen melalui jalur akademik atau profesional mandiri, dan dapat membatalkan pengajuan yang masih Pending. Admin meninjau secara manual, menyetujui atau menolak disertai alasan, menetapkan tingkat Pemula, Menengah, atau Lanjutan, mengelola status akun, dan menghapus dokumen tidak valid atau kedaluwarsa. Admin juga mengatur konfigurasi platform (parameter bisnis dan master data) serta memantau analitik dan laporan tersimpan.
3.  Manajemen Lowongan. Klien menyusun draf, menerbitkan, menyunting, menutup, dan menggandakan lowongan. Pengguna dapat menelusuri, mencari, dan memfilter lowongan, dan Freelancer dapat menyimpan lowongan yang diminati beserta catatannya.
4.  Lamaran (Bidding). Freelancer terverifikasi mengirim lamaran beserta proposal, serta dapat memantau dan menarik lamaran. berlaku kuota harian sesuai tingkat (nilai awal 10, 5, dan 2, dapat dikonfigurasi Admin), dan lamaran yang diterima harus dikonfirmasi Freelancer. Klien mengelola daftar pelamar, status seleksi, dan catatan seleksi pribadi.
5.  Workspace dan Komunikasi Proyek (Mode Freelance). Klien dan Freelancer mengelola milestone/task, mengumpulkan bukti kerja (dengan permintaan perbaikan bila perlu), berdiskusi melalui threaded discussion, dan Klien mengonfirmasi penyelesaian proyek.
6.  Pengumuman, Reputasi, dan Transaksi Virtual. Admin menyampaikan pengumuman pada dashboard. Pada Mode Freelance, sistem mengelola escrow yang disimulasikan (tagihan setoran, penahanan dan pelepasan dana dengan pemotongan biaya layanan), dompet virtual Freelancer, serta pengembalian dana oleh Admin. Setelah proyek selesai, Klien dan Freelancer saling memberi rating dan ulasan.

**Keunggulan Produk**

|     |     |     |
| --- | --- | --- |
| **NO** | **Keunggulan** | **Penjelasan** |
| 1   | Ekosistem tertutup terverifikasi | Hanya pengguna yang lolos verifikasi dokumen jalur ganda yang dapat beraktivitas, sehingga Klien memperoleh kepastian latar belakang pelamar. |
| 2   | Inklusif dan proporsional | Lulusan bootcamp dan otodidak dapat bergabung lewat jalur profesional mandiri, dan kuota lamaran harian (10, 5, dan 2) pada kedua mode untuk menjaga peluang pemula. |
| 3   | Pembayaran terlindungi | Escrow yang disimulasikan menahan dana sampai Klien mengonfirmasi penyelesaian, sehingga Klien dan Freelancer sama-sama terlindungi. |
| 4   | Dua jalur dalam satu platform | Pengguna dapat memilih proyek jangka pendek atau lowongan terstruktur tanpa berpindah platform. |
| 5   | Rekam jejak terdokumentasi | Portofolio, ulasan dua arah, dan riwayat transaksi mencatat pengalaman pertama pekerja secara sistematis. |

## Proses Bisnis

#### 2.3.1 Proses Bisnis Existing (Sebelum Ada Sistem)

Saat ini pekerja pemula dan pemberi kerja bertemu melalui kanal yang tidak terstruktur, seperti media sosial, grup komunitas, dan platform kerja terbuka. Pekerja menyiapkan CV atau portofolio sendiri tanpa verifikasi. Klien mengumumkan kebutuhan lewat unggahan atau pesan, menyeleksi pelamar secara manual, lalu bernegosiasi dan memantau pekerjaan melalui aplikasi pesan pribadi. Pembayaran dilakukan langsung di luar sistem apa pun, dan hasil kerja jarang terdokumentasi sebagai rekam jejak.

Analisis masalah pada proses existing

|     |     |
| --- | --- |
| **Tahap** | **Permasalahan Utama** |
| Pencarian Lowongan | Informasi tersebar dan tidak terstruktur, serta pemula harus bersaing langsung secara terbuka dengan profesional berpengalaman. |
| Penyusunan Profil | Tanpa verifikasi status dan pengalaman, sehingga Klien kesulitan menilai kredibilitas awal pelamar. |
| Pelamaran | Tidak ada kuota atau batasan lamaran, menyebabkan pelamar berpengalaman dengan mudah mendominasi. |
| Seleksi | Proses seleksi berlangsung manual dan tanpa dokumentasi, merepotkan Klien saat jumlah pelamar membludak. |
| Pengerjaan | Komunikasi lewat obrolan pribadi membuat pemantauan tugas, tenggat waktu, dan hasil kerja rentan tercecer. |
| Penyelesaian | Bukti kerja, ulasan, dan riwayat tagihan tidak tercatat, sehingga pekerja pemula kehilangan kesempatan membangun portofolio dan reputasi. |

**Catatan:** deskripsi di atas bersifat umum

#### 2.3.2 Proses Bisnis Usulan (Dengan Sistem JobMate)

Proses usulan digambarkan dalam dua diagram BPMN, yaitu Mode Karier dan Mode Freelance. Keduanya berbagi tahap registrasi dan verifikasi serta penerbitan lowongan, kemudian berbeda pada tahap lamaran dan pelaksanaan. Prosesnya dibagi menjadi empat tahap: (1) registrasi dan verifikasi, (2) penerbitan lowongan, (3) lamaran, dan (4) pelaksanaan serta penutupan, yang bercabang menurut mode lowongan.

Proses Karir

Proses Freelance

**Penjelasan alur**

1.  **Registrasi dan verifikasi (kedua mode).** Freelancer mendaftar, melengkapi profil dan portofolio, lalu mengajukan dokumen verifikasi melalui jalur akademik atau profesional mandiri. Sistem menghitung total durasi pengalaman. Admin memvalidasi dokumen secara manual, lalu menyetujui disertai penetapan tingkat (Pemula, Menengah, atau Lanjutan) atau menolak dengan alasan sehingga Freelancer dapat mengajukan ulang.
2.  **Penerbitan lowongan (kedua mode).** Klien menyusun draf, lalu menerbitkan lowongan pada Mode Freelance atau Mode Karier.
3.  **Lamaran.** Freelancer terverifikasi menelusuri lowongan dan mengirim lamaran beserta proposal.
    1.  **Satu aturan:** pada kedua mode sistem memeriksa kuota harian sesuai tingkat (10/5/2). Bila habis, lamaran ditolak disertai pemberitahuan. Bila masih ada, lamaran disimpan berstatus _Dikirim_.
4.  Pada kedua mode, Klien meninjau pelamar dan mengubah status lamaran. Bila lamaran diterima, Freelancer diminta mengonfirmasi. Pelamar yang tidak diterima mendapat pemberitahuan.
5.  **Pelaksanaan dan penutupan.**
    1.  **Mode Karier:** setelah Freelancer mengonfirmasi, proses di dalam sistem berakhir. Wawancara, _onboarding_, dan kontrak dilakukan di luar sistem.
    2.  **Mode Freelance:** setelah Freelancer mengonfirmasi, sistem membuat tagihan setoran berisi harga proyek dan biaya layanan Klien. Bila Klien tidak menyetor dalam batas waktu (2 hari), sistem membatalkan proyek dan memberi tahu kedua pihak. Bila Klien menyetor (simulasi), dana ditahan dan sistem membentuk _workspace_. Klien mengelola milestone, Freelancer mengerjakan task dan mengunggah bukti kerja, dan Klien dapat meminta perbaikan. Jika terjadi kendala, pengguna melaporkannya kepada Admin. Bila laporan diterima, pekerjaan dihentikan dan dana dikembalikan kepada Klien. Bila ditolak, proyek berlanjut. Setelah Klien mengonfirmasi penyelesaian, sistem melepas dana: memotong biaya layanan Freelancer dan mengkreditkan sisanya ke dompet virtual Freelancer. Kedua pihak kemudian saling memberi ulasan.

Seluruh proses keuangan (setoran, penahanan, pelepasan, dan pengembalian dana) disimulasikan tanpa perpindahan dana riil.

#### 2.3.3 Pemetaan Aktivitas ke Sistem Informasi dan Analisisnya

|     |     |     |     |     |
| --- | --- | --- | --- | --- |
| **No** | **Aktivitas** | **Di dalam sistem?** | **Modul** | **Analisis** |
| 1   | Registrasi, login, logout | Ya  | Autentikasi & Profil | Menggantikan pendaftaran informal dan menjadi dasar kontrol hak akses tiga peran. |
| 2   | Pengelolaan profil dan portofolio | Ya  | Autentikasi & Profil | Profil terstruktur menggantikan CV yang tersebar. Total durasi pengalaman dihitung otomatis sehingga mengurangi kesalahan klasifikasi. |
| 3   | Pengajuan dan peninjauan dokumen verifikasi | Ya  | Verifikasi & Klasifikasi | Menyelesaikan masalah kredibilitas. Keaslian dokumen tetap diperiksa manual oleh Admin, sedangkan antrean, status, dan alasan penolakan dicatat sistem. |
| 4   | Penetapan tingkat pengalaman | Ya  | Verifikasi & Klasifikasi | Dasar pembatasan kuota. Keputusan tetap oleh Admin agar dapat mempertimbangkan dokumen secara kontekstual. |
| 5   | Penerbitan dan pengelolaan lowongan | Ya  | Manajemen Lowongan | Lowongan terpusat, dapat dicari dan difilter, menggantikan unggahan yang tersebar di media sosial. |
| 6   | Pengiriman lamaran dan pengecekan kuota | Ya (kuota pada Mode Freelance dan Mode Karier) | Lamaran/Bidding | Kuota harian (10/5/2) diterapkan sehingga persaingan proporsional tanpa pengawasan manual. |
| 7   | Seleksi, perubahan status, dan konfirmasi lamaran | Ya  | Lamaran/Bidding | Status terdokumentasi dan transparan bagi kedua pihak. Keputusan memilih kandidat tetap oleh Klien, dan konfirmasi Freelancer memastikan kesediaan sebelum proyek dilanjutkan. |
| 8   | Pengelolaan milestone, bukti kerja, perbaikan, dan diskusi proyek | Ya (Mode Freelance) | Workspace & Komunikasi | Menggantikan pemantauan lewat chat pribadi, sehingga progres, hasil kerja, dan revisi terekam di satu tempat. |
| 9   | Tagihan setoran, penahanan dan pelepasan dana (escrow), serta dompet virtual | Ya, simulasi (Mode Freelance) | Pengumuman, Reputasi & Transaksi | Dana ditahan hingga Klien mengonfirmasi penyelesaian, lalu dilepas otomatis setelah biaya layanan dipotong. Menggantikan pembayaran langsung yang tidak berjaminan. Saldo dan riwayat mutasi tercatat, dan penarikan saldo disimulasikan. |
| 10  | Konfirmasi penyelesaian dan ulasan dua arah | Ya (Mode Freelance) | Workspace dan Pengumuman, Reputasi & Transaksi | Mengubah pekerjaan yang selesai menjadi rekam jejak dan reputasi bagi kedua pihak. |
| 11  | Penanganan kendala dan pengembalian dana oleh Admin | Ya (Mode Freelance) | Pengumuman, Reputasi & Transaksi | Admin meninjau laporan dan memutuskan dana dikembalikan kepada Klien atau proyek dilanjutkan, sehingga sengketa memiliki jalur penyelesaian yang tercatat. |
| 12  | Penyampaian pengumuman | Ya  | Pengumuman, Reputasi & Transaksi | Satu kanal resmi dari Admin ke seluruh pengguna. |
| 13  | Pemeriksaan keaslian fisik dokumen | Sebagian | Verifikasi & Klasifikasi | Sistem hanya menyimpan dan menampilkan dokumen. Penilaian keaslian oleh Admin (tanpa OCR/AI). |
| 14  | Negosiasi di luar threaded discussion | Tidak | –   | Tidak ada live chat global. Komunikasi dibatasi pada workspace agar fokus pada hasil kerja. |
| 15  | Transaksi dana riil | Tidak | –   | Tidak terintegrasi payment gateway. Escrow, dompet, biaya layanan, penarikan saldo, dan pengembalian dana hanya disimulasikan tanpa perpindahan uang sungguhan. |
| 16  | Wawancara, onboarding, kontrak Mode Karier | Tidak | –   | Di luar cakupan. Sistem berhenti setelah lamaran diterima dan dikonfirmasi. |

**Ringkasan analisis**

- **Aktivitas yang disistemkan** (nomor 1–12) adalah aktivitas yang menjadi akar masalah di proses existing: verifikasi, kontrol persaingan, dokumentasi seleksi, pemantauan proyek, perlindungan pembayaran, dan pembentukan reputasi.
- **Aktivitas di luar sistem** (nomor 14–16) sengaja dibatasi demi kelayakan pengembangan, karena transaksi dana riil, komunikasi bebas, dan rekrutmen lanjutan membutuhkan kompleksitas dan aspek regulasi yang melampaui lingkup proyek ini.
- **Dampak yang diharapkan:** Klien memperoleh kepastian latar belakang pelamar dan keamanan dana, pekerja pemula memperoleh persaingan yang lebih adil pada Mode Freelance dan jaminan pembayaran, serta setiap pekerjaan yang selesai terdokumentasi sebagai portofolio dan reputasi.

# Kebutuhan Sistem

## Kebutuhan Fungsional

| **ID** | **Kebutuhan** | **Deskripsi** |
| --- | --- | --- |
| **Fitur wajib (tidak dihitung sebagai PBI)** |     |     |
| FR-AUTH-01 | Registrasi, login, logout | Pengguna mendaftar sebagai Klien atau Freelancer, masuk dengan email dan kata sandi, dan keluar. Akses dibatasi menurut peran. Akun nonaktif tidak dapat masuk. Freelancer yang belum terverifikasi tidak dapat melamar. |
| FR-AUTH-02 | Dashboard | Dashboard per peran berisi ringkasan singkat aktivitas, pengumuman, dan menu utama. |
| **Modul 1: Profil Freelancer** |     |     |
| FR-M1-01 | Profil Freelancer | Mengisi, melihat, dan mengubah deskripsi serta foto profil, dan menghapus foto. Profil publik menampilkan tingkat pengalaman dan rata-rata rating. |
| FR-M1-02 | Pendidikan dan pengalaman kerja | Menambah, melihat, mengubah, dan menghapus riwayat pendidikan/bootcamp dan pengalaman kerja. Total durasi pengalaman dihitung otomatis (periode tumpang tindih dihitung satu kali) sebagai dasar penetapan tingkat. |
| FR-M1-03 | Portofolio | Menambah, melihat, mengubah, dan menghapus item portofolio (judul, deskripsi, tautan/berkas) yang tampil di profil publik. |
| **Modul 2: Verifikasi & Tata Kelola Admin** |     |     |
| FR-M2-01 | Pengajuan verifikasi | Memilih jalur (akademik: KTM, SKL, ijazah; profesional mandiri: sertifikat bootcamp, portofolio awal), mengunggah dokumen, memantau status (Pending, Approved, Rejected, Dibatalkan), mengirim ulang bila ditolak, dan membatalkan pengajuan yang masih Pending. Hanya satu pengajuan aktif per Freelancer. |
| FR-M2-02 | Peninjauan dan klasifikasi | Admin melihat antrean beserta dokumen dan total durasi pengalaman, menyetujui atau menolak disertai alasan, serta menetapkan dan meninjau ulang tingkat (Pemula, Menengah, Lanjutan). Setiap keputusan tercatat sebagai riwayat (peninjau, waktu, alasan). |
| FR-M2-03 | Akun dan dokumen tidak valid | Admin melihat daftar pengguna dengan pencarian dan filter, mengubah status akun (aktif/nonaktif, sesi dihentikan saat dinonaktifkan), dan menghapus dokumen verifikasi tidak valid atau kedaluwarsa (melewati masa retensi) beserta berkas fisiknya. |
| FR-M2-04 | Konfigurasi platform | Admin melihat dan mengubah parameter bisnis (kuota dan rentang bulan per tingkat, persentase biaya layanan, batas waktu setoran, batas waktu konfirmasi lamaran, masa retensi dokumen), serta menambah, mengubah, menonaktifkan, dan menghapus master data (jenis dokumen, kategori keahlian). Master data yang sudah dipakai hanya dapat dinonaktifkan. Perubahan tercatat di log audit. |
| FR-M2-05 | Analitik dan laporan Admin | Admin melihat analitik platform (pendaftar, hasil verifikasi, lowongan, lamaran, proyek, perputaran escrow simulasi) dengan filter periode dan tren, menyimpan, melihat, mengubah, dan menghapus konfigurasi laporan, serta mengekspor hasil ke CSV. |
| **Modul 3: Manajemen Lowongan** |     |     |
| FR-M3-01 | Pembuatan lowongan dan draf | Klien membuat lowongan (mode Freelance/Karier, judul, deskripsi, estimasi bayaran, tenggat) dan dapat menyimpannya sebagai draf sebelum terbit. |
| FR-M3-02 | Pengelolaan lowongan | Klien melihat daftar lowongannya, mengubah detail (hanya sebelum ada pelamar), menutup, membatalkan, atau menghapus lowongan (tidak dapat dihapus bila sudah menjadi proyek), serta menggandakan lowongan menjadi draf baru. |
| FR-M3-03 | Penelusuran dan bookmark | Pengguna menelusuri, mencari, dan memfilter lowongan (mode, kata kunci, kisaran bayaran) serta melihat detailnya. Freelancer menyimpan, melihat, memberi catatan, dan menghapus bookmark. |
| **Modul 4: Lamaran/Bidding** |     |     |
| FR-M4-01 | Pengiriman lamaran | Freelancer terverifikasi mengirim lamaran beserta proposal pada kedua mode. sistem memeriksa kuota harian per hari kalender WIB sesuai tingkat (nilai awal Pemula 10, Menengah 5, Lanjutan 2, dapat dikonfigurasi) dan menolak lamaran bila kuota habis. Lamaran yang ditarik tetap terhitung. |
| FR-M4-02 | Pemantauan dan penarikan lamaran | Freelancer melihat daftar dan status lamaran serta menariknya (status Ditarik) selama belum ditinjau Klien. |
| FR-M4-03 | Pengelolaan pelamar | Klien melihat pelamar beserta profil dan proposal, menulis catatan seleksi privat, lalu mengubah status (Under Review, Accepted, Rejected). Lamaran Accepted meminta konfirmasi Freelancer dalam batas waktu konfirmasi; bila tidak dijawab, lamaran ditutup. Pada Mode Karier proses berakhir setelah konfirmasi, sedangkan pada Mode Freelance sistem membuat proyek dan tagihan setoran. |
| **Modul 5: Workspace & Komunikasi Proyek (Mode Freelance)** |     |     |
| FR-M5-01 | Proyek, milestone, dan task | Setelah lamaran dikonfirmasi, sistem membentuk proyek berstatus Menunggu Pendanaan, dan workspace aktif setelah dana ditahan. Klien membuat, mengubah, dan menghapus milestone/task. Freelancer melihat daftar task dan mengubah statusnya menjadi Done setelah dikerjakan. Status task: To-Do, Done, dan Perlu Perbaikan (ditetapkan Klien saat meminta perbaikan). |
| FR-M5-02 | Bukti kerja dan konfirmasi | Freelancer mengunggah bukti kerja atau tautan hasil (tidak dapat dihapus). Klien meninjau, meminta perbaikan, atau mengonfirmasi penyelesaian proyek (hanya bila semua task Done), yang memicu pelepasan dana. |
| FR-M5-03 | Diskusi proyek (threaded) | Klien dan Freelancer menulis, membalas, mengubah, dan menghapus pesan miliknya pada utas diskusi proyek aktif. |
| **Modul 6: Pengumuman, Reputasi & Transaksi Virtual** |     |     |
| FR-M6-01 | Pengumuman/Iklan | Admin membuat, melihat, mengubah, menonaktifkan, dan menghapus pengumuman (judul, isi, banner, target pembaca: semua/Klien/Freelancer, periode tayang) yang tampil di dashboard sesuai peran. |
| FR-M6-02 | Ulasan dan rating | Setelah proyek selesai, Klien dan Freelancer saling memberi rating (1–5) dan komentar satu kali per proyek, dapat diubah maksimal 7 hari, serta melihat rata-rata rating di profil Freelancer dan pada informasi Klien di detail lowongan. Admin menghapus ulasan yang melanggar ketentuan. |
| FR-M6-03 | Escrow dan tagihan virtual | Setelah konfirmasi lamaran, sistem membuat tagihan setoran (nominal proyek + biaya layanan Klien). Klien menyetor secara simulasi sehingga dana ditahan, dan dapat membatalkan tagihan yang belum disetor. Tagihan yang tidak disetor dalam batas waktu setoran dibatalkan otomatis bersama proyeknya. Setelah Klien mengonfirmasi penyelesaian, sistem melepas dana: memotong biaya layanan Freelancer dan mengkreditkan sisanya ke dompet virtual. Freelancer melihat saldo dan riwayat mutasi serta menarik saldo secara simulasi. Biaya layanan berupa persentase tetap yang dikonfigurasi Admin (FR-M2-04). Tanpa perpindahan dana riil. |
| FR-M6-04 | Laporan kendala dan pengembalian dana | Klien melaporkan kendala pada proyek berjalan. Admin meninjau dan memutuskan mengembalikan dana kepada Klien atau melanjutkan proyek, disertai tanggapan. |

## Karakteristik Pengguna

| **Kategori** | **Deskripsi** | **Hak Akses** |
| --- | --- | --- |
| Admin | Pengelola platform yang memverifikasi dokumen, menetapkan tingkat, mengelola akun, mengatur konfigurasi platform, memantau analitik, menyampaikan pengumuman, menjaga kualitas ulasan, dan menangani pengembalian dana. | V antrean, dokumen verifikasi, daftar pengguna, profil Freelancer; I riwayat keputusan tinjauan, U status verifikasi, tingkat, status akun; D dokumen tidak valid atau kedaluwarsa; V, U parameter bisnis; I, V, U, D master data (jenis dokumen, kategori keahlian); V analitik, I, U, V, D laporan tersimpan, ekspor CSV; I, U, V, D pengumuman; D ulasan melanggar; V tagihan; V, U laporan kendala dan keputusan dana. |
| Klien | Individu atau perusahaan pemberi kerja yang menerbitkan lowongan, menyeleksi pelamar dengan catatan pribadi, mendanai dan memantau proyek, serta mengonfirmasi penyelesaian. | I, U, V, D lowongan (termasuk draf; D tidak berlaku bila sudah menjadi proyek), I gandakan lowongan, V daftar lowongan aktif; V pelamar dan profil Freelancer, U status lamaran; I, U, V, D catatan seleksi (privat); I, U, V, D milestone/task; V bukti kerja, U perbaikan dan konfirmasi; I, U, V, D pesan diskusi miliknya; V pengumuman; I, U, V ulasan; V tagihan, I setoran (simulasi), D tagihan belum disetor; I laporan kendala. |
| Freelancer | Pekerja pemula (mahasiswa, fresh graduate, lulusan bootcamp/otodidak) yang mencari dan mengerjakan pekerjaan serta menerima pembayaran ke dompet virtual. | I, U, V, D profil, pendidikan/pengalaman, portofolio; I, U, V, D (batalkan Pending) pengajuan verifikasi; V daftar lowongan aktif, I, U (catatan), V, D bookmark; I, V, D (tarik) lamaran, V sisa kuota, U (konfirmasi/tolak) lamaran diterima; V milestone/task, U status task (Done); I, V bukti kerja; I, U, V, D pesan diskusi miliknya; V pengumuman; I, U, V ulasan; V tagihan, V dompet dan mutasi, I penarikan saldo (simulasi). |

Keterangan: I = Insert, V = View, U = Update, D = Delete.

## Kebutuhan Non Fungsional

| **ID** | **Kebutuhan** | **Deskripsi** |
| --- | --- | --- |
| NFR-01 | Kinerja | Halaman utama dan daftar dimuat maksimal 3 detik, dan operasi CRUD umum maksimal 2 detik pada beban normal. Halaman analitik Admin dimuat maksimal 5 detik pada data uji (usulan). Dicapai dengan paginasi daftar, indeks basis data pada kolom relasi, pencarian, dan periode, query agregat, serta eager loading ORM. |
| NFR-02 | Kapasitas dan skalabilitas | Melayani minimal 100 pengguna aktif bersamaan tanpa penurunan kinerja signifikan. Arsitektur modular memungkinkan penambahan modul dan kapasitas server. |
| NFR-03 | Keamanan autentikasi | Kata sandi di-hash dengan bcrypt atau Argon2, tidak disimpan sebagai teks biasa. Sesi berakhir setelah 30 menit tidak aktif, dan login dibatasi maksimal 5 percobaan gagal per menit (rate limiting). Sesi pengguna yang akunnya dinonaktifkan dihentikan segera. |
| NFR-04 | Kontrol akses | Role-based access control melalui middleware untuk Admin, Klien, dan Freelancer. Pengguna hanya mengakses data miliknya (lowongan, proyek, tagihan, dompet, catatan seleksi, dan laporan tersimpan sendiri). Halaman peninjauan, konfigurasi platform, dan analitik hanya dapat diakses Admin. |
| NFR-05 | Keamanan aplikasi web | Perlindungan terhadap serangan umum: CSRF (token bawaan Laravel), XSS (escaping keluaran), dan SQL injection (query berparameter melalui Eloquent). Seluruh akses memakai HTTPS pada lingkungan produksi. |
| NFR-06 | Keamanan dan privasi data | Dokumen verifikasi dan data keuangan (tagihan, saldo, mutasi) hanya dapat dilihat pemiliknya dan Admin. Dokumen disimpan di penyimpanan privat yang tidak dapat diakses publik, dan dokumen yang melewati masa retensi ditandai untuk dihapus Admin sesuai kebijakan data kedaluwarsa. Pengelolaan data pribadi mengacu pada UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi. |
| NFR-07 | Validasi unggahan | Foto dan banner: JPG/PNG maksimal 2 MB. Dokumen verifikasi, bukti kerja, dan berkas portofolio: PDF/JPG/PNG maksimal 5 MB. Tipe dan ukuran diperiksa di sisi server, dan nama berkas diacak. |
| NFR-08 | Keandalan dan ketersediaan | Ketersediaan minimal 95% selama operasional. Kesalahan ditangani dengan pesan jelas tanpa membuka detail teknis. |
| NFR-09 | Integritas dan pencadangan data | Konsistensi dijaga melalui constraint (kunci asing dan unik), tipe numerik presisi (NUMERIC/DECIMAL) untuk nominal uang, dan transaksi basis data. Backup otomatis harian (misalnya pg_dump) agar data dapat dipulihkan. |
| NFR-10 | Kegunaan (usability) | Antarmuka konsisten dan memberi umpan balik atas setiap aksi (pesan sukses, galat, konfirmasi sebelum penghapusan). Pengguna baru dapat menyelesaikan alur utama tanpa pelatihan khusus. |
| NFR-11 | Responsivitas dan kompatibilitas | Tampilan menyesuaikan layar desktop dan seluler, dan berjalan pada versi terbaru Chrome, Firefox, Edge, dan Safari. |
| NFR-12 | Keterlacakan (auditability) | Log aktivitas penting beserta pelaku dan waktunya: keputusan tinjauan verifikasi dan perubahan tingkat, perubahan status akun, penghapusan data dan pembersihan dokumen, perubahan konfigurasi platform (nilai lama dan baru), perubahan status lamaran, seluruh transaksi dana (setoran, pelepasan, pengembalian, penarikan saldo), dan keputusan laporan kendala. |
| NFR-13 | Kemudahan pemeliharaan | Kode mengikuti pola MVC secara konsisten dengan logika bisnis dipisah ke service, terdokumentasi, dan dikelola dengan Git dan GitHub. |
| NFR-14 | Integritas aturan bisnis | Sistem menegakkan secara otomatis: kuota lamaran harian per tingkat (hari kalender WIB, lamaran yang ditarik tetap terhitung), satu lamaran per lowongan, satu pengajuan verifikasi aktif per Freelancer, hanya Freelancer terverifikasi yang melamar, lowongan dapat diubah hanya sebelum ada pelamar dan tidak dapat dihapus bila sudah menjadi proyek, lamaran yang tidak dikonfirmasi dalam batas waktu ditutup otomatis, proyek terbentuk hanya dari lamaran yang dikonfirmasi, dana dilepas hanya setelah Klien mengonfirmasi penyelesaian, ulasan satu kali per proyek dengan batas edit 7 hari, serta Admin tidak dapat menonaktifkan akunnya sendiri atau Admin terakhir. |
| NFR-15 | Transaksi dana atomik | Setoran, pelepasan, pengembalian, dan penarikan saldo dijalankan dalam satu transaksi basis data dengan penguncian baris (row locking), sehingga saldo tidak tercatat sebagian, tidak bernilai negatif, dan satu tagihan tidak diproses dua kali. |
| NFR-16 | Konfigurabilitas | Parameter bisnis (kuota dan rentang bulan per tingkat, persentase biaya layanan, batas waktu setoran, batas waktu konfirmasi lamaran, masa retensi dokumen verifikasi) dan master data (jenis dokumen, kategori keahlian) disimpan sebagai konfigurasi atau tabel, bukan ditulis langsung di kode, dan dapat diubah Admin tanpa mengubah program. Nilai divalidasi, perubahan kuota berlaku mulai hari berikutnya, dan setiap perubahan dicatat pada log audit. |

## Kebutuhan Teknis

| **ID** | **Kebutuhan** | **Deskripsi** |
| --- | --- | --- |
| TR-01 | Platform | Aplikasi web responsif yang diakses melalui peramban, tanpa aplikasi mobile native. |
| TR-02 | Backend | PHP 8.4.x (minimal 8.4.1) dengan framework Laravel 12 (pola MVC), Eloquent ORM, Form Request untuk validasi, serta Policy dan middleware untuk hak akses per peran. |
| TR-03 | Frontend | React (19) yang dihubungkan ke Laravel melalui Inertia.js, dengan Tailwind CSS (4) dan komponen shadcn/ui (termasuk komponen grafik berbasis Recharts untuk analitik Admin) untuk antarmuka responsif. Bahasa JavaScript atau TypeScript sesuai kesepakatan tim. |
| TR-04 | Build tool | Vite (bawaan Laravel) untuk bundling aset frontend. |
| TR-05 | Basis data | PostgreSQL 16 atau lebih baru. Skema dikelola dengan migration dan data master dengan seeder Laravel. Nominal uang memakai tipe NUMERIC. Indeks dibuat pada kolom pencarian lowongan dan kolom periode yang dipakai analitik. |
| TR-06 | Autentikasi | Sistem autentikasi bawaan Laravel (sesi dan hash kata sandi) dari starter kit React, dengan rate limiting bawaan dan middleware peran. Sesi disimpan di basis data (session driver database) agar sesi dapat dihentikan saat akun dinonaktifkan. |
| TR-07 | Penyimpanan berkas | Disk privat Laravel (Filesystem) untuk dokumen verifikasi, foto, banner pengumuman, dan bukti kerja. Akses melalui controller yang memeriksa hak akses, bukan URL publik. Penghapusan data turut menghapus berkas fisiknya. |
| TR-08 | Tugas terjadwal | Laravel Scheduler (dijalankan lewat cron) untuk: membatalkan tagihan dan proyek yang tidak didanai dalam batas waktu setoran, menutup lamaran yang tidak dikonfirmasi dalam batas waktu konfirmasi, dan menandai dokumen verifikasi kedaluwarsa. Seluruh batas waktu dibaca dari konfigurasi platform. Antrean (queue) berbasis basis data untuk tugas latar belakang. |
| TR-09 | Pengujian | Pest atau PHPUnit untuk uji unit dan fitur (terutama kuota, escrow termasuk uji konkurensi, serta pembacaan konfigurasi biaya dan kuota), serta UAT manual per sprint. |
| TR-10 | Konfigurasi dan analitik | Parameter bisnis dan master data dibaca seluruh modul lewat satu service pengaturan. Analitik memakai query agregat yang hanya membaca data (tidak menulis tabel modul lain), dengan ekspor CSV melalui streamed response Laravel. |
| TR-11 | Perangkat lunak pengembangan | Composer dan Node.js LTS (dengan npm), Visual Studio Code. |
| TR-12 | Kolaborasi dan desain | Git dan GitHub (cabang main, develop, dan fitur), papan Scrum di GitHub Projects atau Trello, Figma (mockup), serta Visual Paradigm dan draw.io (BPMN, ERD, dan diagram UML). |
| TR-13 | Perangkat keras server (minimum) | 2 vCPU, RAM 4 GB, penyimpanan 50 GB SSD, koneksi internet stabil. |
| TR-14 | Perangkat pengguna | Desktop atau seluler dengan peramban versi terbaru (Chrome, Firefox, Edge, Safari) dan koneksi internet. |

# Rancangan Sistem

## Use Case Diagram

#### Daftar Use CaseUse Case Scenario (use case kunci per modul)

|     |     |     |     |     |
| --- | --- | --- | --- | --- |
| **ID** | **Use Case** | **Aktor** | **FR** | **Relasi** |
| UC-01 | Registrasi | Freelancer, Klien | FR-AUTH-01 |     |
| UC-02 | Login | Semua | FR-AUTH-01 |     |
| UC-03 | Logout | Semua | FR-AUTH-01 |     |
| UC-04 | Melihat Dashboard | Semua | FR-AUTH-02 |     |
| UC-05 | Kelola Profil | Freelancer (kelola); Klien, Admin (lihat) | FR-M1-01 |     |
| UC-06 | Kelola Pendidikan dan Pengalaman | Freelancer | FR-M1-02 |     |
| UC-07 | Kelola Portofolio | Freelancer | FR-M1-03 |     |
| UC-08 | Ajukan Verifikasi Dokumen | Freelancer | FR-M2-01 |     |
| UC-09 | Tinjau dan Klasifikasi Freelancer | Admin | FR-M2-02 |     |
| UC-10 | Kelola Akun dan Data Tidak Valid | Admin | FR-M2-03 |     |
| UC-11 | Buat Lowongan dan Draf | Klien | FR-M3-01 |     |
| UC-12 | Kelola Lowongan | Klien | FR-M3-02 |     |
| UC-13 | Telusuri Lowongan | Freelancer, Klien | FR-M3-03 |     |
| UC-14 | Kelola Bookmark Lowongan | Freelancer | FR-M3-03 |     |
| UC-15 | Kirim Lamaran | Freelancer | FR-M4-01 | UC-16 _extend_ UC-15 |
| UC-16 | Periksa Kuota Harian | Sistem | FR-M4-01 |     |
| UC-17 | Pantau dan Tarik Lamaran | Freelancer | FR-M4-02 |     |
| UC-18 | Kelola Pelamar | Klien | FR-M4-03 |     |
| UC-19 | Konfirmasi Lamaran Diterima | Freelancer | FR-M4-03 |     |
| UC-20 | Kelola Milestone dan Task | Klien (kelola), Freelancer (lihat) | FR-M5-01 |     |
| UC-21 | Tandai Task Selesai | Freelancer | FR-M5-01 |     |
| UC-22 | Kirim Bukti Kerja | Freelancer | FR-M5-02 |     |
| UC-23 | Tinjau Bukti dan Konfirmasi Penyelesaian | Klien | FR-M5-02 | UC-23 _include_ UC-24 |
| UC-24 | Lepas Dana ke Dompet | Sistem | FR-M6-03 |     |
| UC-25 | Diskusi Proyek | Klien, Freelancer | FR-M5-03 |     |
| UC-26 | Kelola Pengumuman | Admin (kelola); Klien, Freelancer (lihat) | FR-M6-01 |     |
| UC-27 | Kelola Ulasan dan Rating | Klien, Freelancer, Admin | FR-M6-02 |     |
| UC-28 | Kelola Tagihan Escrow | Klien, Freelancer, Admin | FR-M6-03 |     |
| UC-29 | Setor Dana (Simulasi) | Klien | FR-M6-03 |     |
| UC-30 | Kelola Dompet dan Tarik Saldo (Simulasi) | Freelancer | FR-M6-03 |     |
| UC-31 | Laporkan Kendala | Klien | FR-M6-04 |     |
| UC-32 | Tangani Laporan Kendala dan Pengembalian Dana | Admin | FR-M6-04 |     |

## 4.3 Use Case Scenario

**UC-01 Registrasi**

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Freelancer, Klien |
| Prakondisi | Pengguna belum memiliki akun. |
| Alur utama | 1\. Pengguna membuka halaman registrasi.  <br>2\. Pengguna memilih peran (Klien atau Freelancer).  <br>3\. Pengguna mengisi nama, email, dan kata sandi (Klien juga mengisi nama organisasi).  <br>4\. Sistem memvalidasi isian.  <br>5\. Sistem membuat akun dan profil sesuai peran.  <br>6\. Sistem mengarahkan pengguna ke halaman login. |
| Alur alternatif | 4a. Email sudah terdaftar: sistem menolak dan menampilkan pesan.  <br>4b. Isian tidak valid: sistem menampilkan pesan galat per kolom. |
| Pascakondisi | Akun aktif. Freelancer berstatus belum terverifikasi. |

**UC-02 Login**

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Freelancer, Klien, Admin |
| Prakondisi | Pengguna memiliki akun aktif. |
| Alur utama | 1\. Pengguna membuka halaman login.  <br>2\. Pengguna mengisi email dan kata sandi.  <br>3\. Sistem memverifikasi kredensial.  <br>4\. Sistem membuat sesi.  <br>5\. Sistem mengarahkan ke dashboard sesuai peran. |
| Alur alternatif | 3a. Kredensial salah: sistem menampilkan pesan galat. Setelah 5 percobaan gagal per menit, login dibatasi sementara.  <br>3b. Akun nonaktif: sistem menolak dan menampilkan pemberitahuan. |
| Pascakondisi | Sesi aktif sesuai peran. |

**UC-03 Logout**

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Freelancer, Klien, Admin |
| Prakondisi | Pengguna sudah login. |
| Alur utama | 1\. Pengguna memilih Logout.  <br>2\. Sistem mengakhiri sesi.  <br>3\. Sistem mengarahkan ke halaman login. |
| Alur alternatif | 1a. Sesi berakhir otomatis setelah 30 menit tidak aktif: sistem mengarahkan ke halaman login. |
| Pascakondisi | Sesi berakhir. |

**UC-04 Melihat Dashboard**

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Freelancer, Klien, Admin |
| Prakondisi | Pengguna sudah login. |
| Alur utama | 1\. Pengguna masuk ke dashboard (otomatis setelah login).  <br>2\. Sistem menampilkan ringkasan aktivitas sesuai peran.  <br>3\. Sistem menampilkan pengumuman yang sesuai target dan periode tayang.  <br>4\. Sistem menampilkan menu utama. |
| Alur alternatif | 3a. Tidak ada pengumuman aktif: bagian pengumuman tidak ditampilkan. |
| Pascakondisi | Dashboard tampil sesuai peran. |

**UC-05 Kelola Profil**

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Freelancer (kelola), Klien dan Admin (lihat) |
| Prakondisi | Pengguna sudah login. |
| Alur utama | 1\. Freelancer membuka halaman profil.  <br>2\. Freelancer mengisi atau mengubah deskripsi dan mengunggah foto.  <br>3\. Sistem memvalidasi format dan ukuran foto.  <br>4\. Sistem menyimpan dan menampilkan profil terbaru.  <br>5\. Klien atau Admin membuka profil publik Freelancer yang memuat tingkat, rata-rata rating, dan portofolio. |
| Alur alternatif | 3a. Format atau ukuran foto tidak sesuai: sistem menolak dan menampilkan pesan.  <br>2a. Freelancer menghapus foto: sistem menampilkan foto bawaan. |
| Pascakondisi | Profil tersimpan dan tampil pada profil publik. |

**UC-06 Kelola Pendidikan dan Pengalaman**

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Freelancer |
| Prakondisi | Freelancer sudah login. |
| Alur utama | 1\. Freelancer membuka bagian pendidikan dan pengalaman.  <br>2\. Freelancer memilih tambah.  <br>3\. Freelancer mengisi data pendidikan atau bootcamp (institusi, jurusan, tahun lulus) atau pengalaman kerja (posisi, instansi, tanggal mulai dan selesai).  <br>4\. Sistem memvalidasi isian.  <br>5\. Sistem menyimpan data.  <br>6\. Sistem menghitung ulang total durasi pengalaman dan menampilkannya. |
| Alur alternatif | 4a. Tanggal selesai lebih awal dari tanggal mulai: sistem menolak.  <br>2a. Freelancer mengubah atau menghapus data: sistem meminta konfirmasi (untuk hapus), menyimpan, lalu menghitung ulang durasi.  <br>6a. Periode pengalaman yang tumpang tindih dihitung satu kali. |
| Pascakondisi | Data tersimpan dan total durasi pengalaman terbarui. |

**UC-07 Kelola Portofolio**

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Freelancer |
| Prakondisi | Freelancer sudah login. |
| Alur utama | 1\. Freelancer membuka bagian portofolio.  <br>2\. Freelancer memilih tambah.  <br>3\. Freelancer mengisi judul, deskripsi, dan tautan atau berkas hasil karya.  <br>4\. Sistem memvalidasi isian dan berkas.  <br>5\. Sistem menyimpan item dan menampilkannya pada profil publik. |
| Alur alternatif | 4a. Berkas tidak valid: sistem menolak dan menampilkan pesan.  <br>2a. Freelancer mengubah atau menghapus item: sistem meminta konfirmasi (untuk hapus) lalu menyimpan. |
| Pascakondisi | Portofolio tersimpan dan tampil pada profil publik. |

**UC-08 Ajukan dan Batalkan Verifikasi Dokumen (direvisi)**

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Freelancer |
| Prakondisi | Freelancer sudah login dan statusnya belum terverifikasi, atau pengajuan sebelumnya ditolak atau dibatalkan. |
| Alur utama | 1\. Freelancer membuka menu verifikasi.  <br>2\. Sistem menampilkan pilihan jalur (akademik atau profesional mandiri).  <br>3\. Freelancer memilih jalur.  <br>4\. Sistem menampilkan daftar dokumen yang dipersyaratkan untuk jalur tersebut.  <br>5\. Freelancer mengunggah dokumen.  <br>6\. Sistem memvalidasi format dan ukuran berkas.  <br>7\. Sistem menyimpan pengajuan berstatus Pending dan menampilkan konfirmasi.  <br>8\. Freelancer memantau status pengajuan pada menu yang sama. |
| Alur alternatif | 6a. Format atau ukuran tidak sesuai: sistem menampilkan pesan galat dan meminta unggah ulang.  <br>8a. Pengajuan ditolak: Freelancer melihat alasan penolakan dan mengunggah ulang dokumen.  <br>8b. Freelancer membatalkan pengajuan yang masih Pending: sistem meminta konfirmasi lalu mengubah status menjadi Dibatalkan (tanpa hapus fisik). Freelancer dapat mengajukan ulang.  <br>5a. Sudah ada pengajuan aktif: sistem menolak pengajuan baru. |
| Pascakondisi | Pengajuan tercatat berstatus Pending dalam antrean Admin, atau Dibatalkan. |

**UC-09 Tinjau dan Klasifikasi Freelancer (direvisi)**

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Admin |
| Prakondisi | Admin sudah login dan terdapat pengajuan berstatus Pending. |
| Alur utama | 1\. Admin membuka antrean verifikasi.  <br>2\. Sistem menampilkan daftar pengajuan.  <br>3\. Admin memilih satu pengajuan.  <br>4\. Sistem menampilkan dokumen dan total durasi pengalaman hasil perhitungan otomatis.  <br>5\. Admin memeriksa dokumen secara manual.  <br>6\. Admin memilih Approved dan menetapkan tingkat (Pemula, Menengah, atau Lanjutan, sesuai rentang pada konfigurasi).  <br>7\. Sistem menyimpan keputusan, memperbarui status dan tingkat Freelancer (dasar kuota Mode Freelance dan Mode Karier), serta mencatat riwayat keputusan (peninjau, waktu, alasan). |
| Alur alternatif | 6a. Dokumen tidak valid: Admin memilih Rejected dan mengisi alasan (wajib), sistem menyimpan dan Freelancer dapat mengajukan ulang.  <br>6b. Peninjauan ulang: Admin mengubah tingkat Freelancer yang sudah terverifikasi. |
| Pascakondisi | Status verifikasi dan tingkat Freelancer diperbarui, dan perubahan tercatat di log. |

**UC-10 Kelola Akun dan Dokumen Tidak Valid (direvisi)**

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Admin |
| Prakondisi | Admin sudah login. |
| Alur utama | 1\. Admin membuka daftar pengguna dan memakai pencarian atau filter bila perlu.  <br>2\. Sistem menampilkan pengguna beserta status akunnya.  <br>3\. Admin mengubah status akun (aktif atau nonaktif) dan mengisi alasan.  <br>4\. Admin membuka daftar dokumen verifikasi yang kedaluwarsa atau terindikasi tidak valid.  <br>5\. Admin menghapus dokumen tersebut.  <br>6\. Sistem meminta konfirmasi sebelum penghapusan.  <br>7\. Sistem menghapus data beserta berkas fisiknya, lalu mencatatnya di log. |
| Alur alternatif | 6a. Admin membatalkan konfirmasi: tidak ada perubahan.  <br>3a. Akun dinonaktifkan: sesi pengguna dihentikan dan pengguna tidak dapat login.  <br>3b. Admin menonaktifkan akunnya sendiri atau Admin terakhir: sistem menolak. |
| Pascakondisi | Status akun atau dokumen diperbarui dan tercatat di log. |

**UC-11 Buat Lowongan dan Draf**

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Klien |
| Prakondisi | Klien sudah login. |
| Alur utama | 1\. Klien membuka menu buat lowongan.  <br>2\. Klien memilih mode (Freelance atau Karier) dan kategori.  <br>3\. Klien mengisi judul, deskripsi, rentang anggaran, dan tenggat.  <br>4\. Sistem memvalidasi isian.  <br>5\. Klien memilih Terbitkan.  <br>6\. Sistem menyimpan lowongan berstatus aktif dan menampilkannya pada daftar lowongan. |
| Alur alternatif | 5a. Klien memilih Simpan Draf: sistem menyimpan berstatus draf dan tidak menampilkannya ke publik.  <br>4a. Isian tidak valid (termasuk tenggat yang sudah lewat): sistem menampilkan pesan galat.  <br>5b. Klien membuka draf tersimpan, melengkapinya, lalu menerbitkan atau menghapusnya. |
| Pascakondisi | Lowongan tersimpan sebagai draf atau aktif. |

**UC-12 Kelola Lowongan (direvisi)**

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Klien |
| Prakondisi | Klien sudah login dan memiliki lowongan yang sudah terbit. |
| Alur utama | 1\. Klien membuka daftar lowongan miliknya.  <br>2\. Klien memilih satu lowongan.  <br>3\. Klien mengubah detail lowongan.  <br>4\. Sistem memvalidasi dan menyimpan perubahan.  <br>5\. Klien dapat menutup, membatalkan, atau menghapus lowongan yang tidak relevan, dengan konfirmasi.  <br>6\. Klien dapat menggandakan lowongan (UC-36). |
| Alur alternatif | 3a. Lowongan sudah memiliki pelamar: sistem menolak perubahan detail.  <br>5a. Lowongan ditutup: tidak menerima lamaran baru.  <br>5b. Lowongan sudah menjadi proyek: sistem menolak penghapusan. |
| Pascakondisi | Detail atau status lowongan diperbarui. |

**UC-13 Telusuri Lowongan**

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Freelancer, Klien |
| Prakondisi | Pengguna sudah login. |
| Alur utama | 1\. Pengguna membuka beranda lowongan.  <br>2\. Pengguna memasukkan kata kunci dan memilih filter (mode, kisaran bayaran).  <br>3\. Sistem menampilkan daftar lowongan aktif yang sesuai dengan paginasi.  <br>4\. Pengguna membuka detail satu lowongan. |
| Alur alternatif | 3a. Tidak ada hasil: sistem menampilkan pesan bahwa lowongan tidak ditemukan. |
| Pascakondisi | Daftar atau detail lowongan tampil. |

**UC-14 Kelola Bookmark Lowongan**

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Freelancer |
| Prakondisi | Freelancer sudah login. |
| Alur utama | 1\. Freelancer membuka detail lowongan.  <br>2\. Freelancer memilih Simpan.  <br>3\. Sistem menyimpan lowongan ke daftar bookmark.  <br>4\. Freelancer membuka daftar bookmark, menambah atau mengubah catatan, dan menghapus lowongan dari daftar. |
| Alur alternatif | 2a. Lowongan sudah ada di daftar: sistem menampilkan pemberitahuan.  <br>4a. Lowongan sudah ditutup: ditandai tidak aktif pada daftar. |
| Pascakondisi | Daftar bookmark diperbarui. |

**UC-15 Kirim Lamaran**

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Freelancer |
| Prakondisi | Freelancer sudah login, berstatus terverifikasi, dan lowongan masih dibuka. |
| Alur utama | 1\. Freelancer membuka detail lowongan.  <br>2\. Freelancer memilih Lamar.  <br>3\. Freelancer mengisi proposal, penawaran harga, dan estimasi hari.  <br>4\. Pada Mode Freelance dan Mode Karier, sistem memeriksa kuota harian sesuai tingkat Freelancer (UC-16).  <br>5\. Sistem memeriksa bahwa Freelancer belum melamar lowongan yang sama.  <br>6\. Sistem menyimpan lamaran berstatus Dikirim dan menampilkan konfirmasi. |
| Alur alternatif | 4a. Kuota habis (Mode Freelance atau Mode Karier): sistem menolak dan menampilkan informasi kuota.  <br>5a. Sudah pernah melamar: sistem menolak.  <br>1a. Freelancer belum terverifikasi: sistem mengarahkan ke menu verifikasi. |
| Pascakondisi | Lamaran tersimpan. Pada Mode Freelance dan Mode Karier, lamaran terhitung dalam kuota harian. Klien dapat melihatnya pada daftar pelamar. |

**UC-16 Periksa Kuota Harian (direvisi)**

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Sistem (extend dari UC-15) |
| Prakondisi | Freelancer mengirim lamaran pada lowongan Mode Freelance atau Mode Karier. |
| Alur utama | 1\. Sistem membaca tingkat Freelancer.  <br>2\. Sistem menghitung jumlah lamaran Freelancer pada hari kalender ini (zona waktu WIB), termasuk lamaran yang ditarik.  <br>3\. Sistem membandingkannya dengan kuota tingkat pada konfigurasi (nilai awal: Pemula 10, Menengah 5, Lanjutan 2).  <br>4\. Jika masih ada kuota, sistem melanjutkan pengiriman lamaran. |
| Alur alternatif | 4a. Kuota habis: sistem menolak lamaran dan menampilkan pemberitahuan. |
| Pascakondisi | Lamaran dilanjutkan atau ditolak. |

**UC-17 Pantau dan Tarik Lamaran (direvisi)**

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Freelancer |
| Prakondisi | Freelancer sudah login dan memiliki lamaran. |
| Alur utama | 1\. Freelancer membuka daftar lamaran.  <br>2\. Freelancer memfilter menurut status bila perlu.  <br>3\. Freelancer membuka detail lamaran.  <br>4\. Freelancer memilih Tarik Lamaran.  <br>5\. Sistem meminta konfirmasi lalu mengubah status lamaran menjadi Ditarik (tanpa hapus fisik). |
| Alur alternatif | 4a. Lamaran sudah ditinjau Klien: sistem menolak penarikan.  <br>5a. Lamaran yang ditarik tetap terhitung pada kuota harian. |
| Pascakondisi | Status lamaran diperbarui. |

**UC-18 Kelola Pelamar (direvisi)**

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Klien |
| Prakondisi | Klien sudah login dan lowongannya memiliki pelamar. |
| Alur utama | 1\. Klien membuka daftar pelamar pada lowongannya.  <br>2\. Klien membuka proposal dan profil pelamar.  <br>3\. Klien mengubah status lamaran menjadi Under Review, Rejected, atau Accepted.  <br>4\. Sistem menyimpan status dan mencatatnya. |
| Alur alternatif | 3a. Rejected: sistem memberi tahu Freelancer bahwa lamaran tidak diterima.  <br>3b. Accepted: sistem meminta konfirmasi Freelancer (UC-19).  <br>2a. Klien menulis catatan seleksi pada pelamar (UC-35). |
| Pascakondisi | Status lamaran diperbarui. |

**UC-19 Konfirmasi Lamaran Diterima (direvisi)**

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Freelancer |
| Prakondisi | Lamaran berstatus Accepted. |
| Alur utama | 1\. Freelancer menerima permintaan konfirmasi.  <br>2\. Freelancer memilih Konfirmasi.  <br>3\. Mode Karier: sistem mencatat konfirmasi dan proses di dalam sistem berakhir.  <br>4\. Mode Freelance: sistem membentuk proyek berstatus Menunggu Pendanaan dan membuat tagihan setoran (nominal proyek + biaya layanan Klien). |
| Alur alternatif | 2a. Freelancer menolak, atau tidak menjawab dalam batas waktu konfirmasi pada konfigurasi (usulan 2 hari): sistem menutup lamaran dan proyek tidak terbentuk. |
| Pascakondisi | Mode Freelance: proyek dan tagihan terbentuk. Mode Karier: proses berakhir. Wawancara dan kontrak dilakukan di luar sistem. |

**UC-20 Kelola Milestone dan Task**

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Klien (kelola), Freelancer (lihat) |
| Prakondisi | Proyek berstatus Berjalan (dana sudah ditahan). |
| Alur utama | 1\. Klien membuka workspace proyek.  <br>2\. Klien menambah milestone/task (judul, nominal, tenggat).  <br>3\. Sistem menyimpan dan menampilkannya pada papan progres (To-Do, Done, Perlu Perbaikan).  <br>4\. Klien mengubah detail atau menghapus task.  <br>5\. Freelancer melihat daftar task. |
| Alur alternatif | 1a. Proyek belum didanai: workspace belum aktif.  <br>4a. Penghapusan task meminta konfirmasi. |
| Pascakondisi | Daftar milestone/task diperbarui. |

**UC-21 Tandai Task Selesai**

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Freelancer |
| Prakondisi | Proyek Berjalan dan task berstatus To-Do atau Perlu Perbaikan. |
| Alur utama | 1\. Freelancer membuka papan progres.  <br>2\. Freelancer menandai task yang sudah dikerjakan sebagai Done.  <br>3\. Sistem menyimpan status dan menampilkan perubahan pada papan progres. |
| Alur alternatif | 2a. Proyek tidak aktif (dibatalkan atau dihentikan): sistem menolak perubahan. |
| Pascakondisi | Status task Done, terlihat oleh Klien. |

**UC-22 Kirim Bukti Kerja**

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Freelancer |
| Prakondisi | Proyek Berjalan dan terdapat task yang dikerjakan. |
| Alur utama | 1\. Freelancer membuka task.  <br>2\. Freelancer mengunggah bukti kerja atau mengisi tautan hasil.  <br>3\. Sistem memvalidasi berkas.  <br>4\. Sistem menyimpan bukti dan menampilkannya kepada Klien. |
| Alur alternatif | 3a. Berkas tidak valid: sistem menolak dan menampilkan pesan.  <br>1a. Task berstatus Perlu Perbaikan: Freelancer mengunggah bukti baru. |
| Pascakondisi | Bukti kerja tersimpan (tidak dapat dihapus) dan terlihat oleh Klien. |

**UC-23 Tinjau Bukti dan Konfirmasi Penyelesaian**

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Klien |
| Prakondisi | Proyek Berjalan dan Freelancer sudah mengunggah bukti kerja. |
| Alur utama | 1\. Klien membuka bukti kerja pada task.  <br>2\. Klien meninjau hasil.  <br>3\. Klien memilih Konfirmasi Penyelesaian proyek.  <br>4\. Sistem mengubah status proyek menjadi Selesai.  <br>5\. Sistem menjalankan pelepasan dana (UC-24). |
| Alur alternatif | 3a. Klien meminta perbaikan: sistem mengubah status task menjadi Perlu Perbaikan dan menyimpan umpan balik. Freelancer memperbaiki dan mengunggah ulang (UC-22).  <br>3b. Masih ada task belum Done: sistem menolak konfirmasi penyelesaian. |
| Pascakondisi | Proyek berstatus Selesai dan dana dilepas. |

**UC-24 Lepas Dana ke Dompet (direvisi)**

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Sistem (include dari UC-23) |
| Prakondisi | Klien telah mengonfirmasi penyelesaian proyek dan dana berstatus Dana Ditahan. |
| Alur utama | 1\. Sistem menghitung biaya layanan Freelancer (persentase dari konfigurasi terhadap nominal proyek).  <br>2\. Sistem menghitung nominal bersih.  <br>3\. Sistem mengkreditkan nominal bersih ke dompet Freelancer.  <br>4\. Sistem mengubah status tagihan menjadi Dilepas dan mencatat mutasi dompet.  <br>5\. Seluruh langkah dijalankan dalam satu transaksi basis data. |
| Alur alternatif | 5a. Terjadi kegagalan: sistem membatalkan seluruh perubahan (rollback), dan dana tetap berstatus ditahan. |
| Pascakondisi | Saldo dompet bertambah, tagihan Dilepas, dan transaksi tercatat di log. |

**UC-25 Diskusi Proyek**

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Klien, Freelancer |
| Prakondisi | Proyek berstatus Berjalan. |
| Alur utama | 1\. Pengguna membuka utas diskusi proyek.  <br>2\. Pengguna menulis pesan baru atau membalas pesan.  <br>3\. Sistem menyimpan dan menampilkan pesan pada utas.  <br>4\. Pengguna mengubah atau menghapus pesan miliknya. |
| Alur alternatif | 2a. Pesan kosong: sistem menolak.  <br>1a. Proyek tidak aktif: pengguna hanya dapat melihat utas. |
| Pascakondisi | Utas diskusi diperbarui. |

**UC-26 Kelola Pengumuman**

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Admin (kelola), Klien dan Freelancer (lihat) |
| Prakondisi | Admin sudah login. |
| Alur utama | 1\. Admin membuka menu pengumuman.  <br>2\. Admin membuat pengumuman (judul, isi, gambar banner, target pembaca, periode tayang).  <br>3\. Sistem memvalidasi dan menyimpan.  <br>4\. Admin mengubah, menonaktifkan, atau menghapus pengumuman.  <br>5\. Klien dan Freelancer melihat pengumuman yang tayang pada dashboard sesuai target. |
| Alur alternatif | 3a. Isian atau banner tidak valid: sistem menolak.  <br>5a. Di luar periode tayang atau dinonaktifkan: pengumuman tidak tampil. |
| Pascakondisi | Pengumuman tampil sesuai target dan periode. |

**UC-27 Kelola Ulasan dan Rating (direvisi)**

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Klien, Freelancer, Admin |
| Prakondisi | Proyek sudah selesai dan pengguna belum memberi ulasan pada proyek tersebut. |
| Alur utama | 1\. Pengguna membuka proyek yang selesai.  <br>2\. Pengguna memilih Beri Ulasan.  <br>3\. Pengguna mengisi rating (1–5) dan komentar.  <br>4\. Sistem menyimpan ulasan dan menghitung ulang rata-rata rating penerima.  <br>5\. Rata-rata rating dan ulasan tampil pada profil publik Freelancer atau pada informasi Klien di detail lowongan. |
| Alur alternatif | 3a. Pengguna sudah pernah memberi ulasan pada proyek ini: sistem menolak pengisian ulang.  <br>4a. Pengguna mengubah ulasan dalam 7 hari sejak dikirim. Setelah 7 hari, sistem menolak perubahan.  <br>5a. Admin menghapus ulasan yang melanggar ketentuan. |
| Pascakondisi | Ulasan tersimpan dan rata-rata rating diperbarui. |

**UC-28 Kelola Tagihan Escrow**

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Klien, Freelancer, Admin |
| Prakondisi | Tagihan setoran sudah terbentuk (UC-19). |
| Alur utama | 1\. Pengguna membuka daftar tagihan miliknya (Admin: seluruh tagihan).  <br>2\. Pengguna membuka detail tagihan yang memuat nominal proyek, biaya layanan, total, dan status (Belum Dibayar, Dana Ditahan, Dilepas, Dikembalikan, Dibatalkan).  <br>3\. Klien dapat membatalkan tagihan yang belum disetor. |
| Alur alternatif | 3a. Tagihan sudah disetor: pembatalan ditolak.  <br>3b. Tagihan dibatalkan: proyek berstatus dibatalkan dan Freelancer diberi tahu. |
| Pascakondisi | Status tagihan diperbarui. |

**UC-29 Setor Dana (Simulasi) (direvisi)**

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Klien |
| Prakondisi | Tagihan berstatus Belum Dibayar dan masih dalam batas waktu setoran pada konfigurasi (usulan 2 hari). |
| Alur utama | 1\. Klien membuka tagihan.  <br>2\. Sistem menampilkan rincian: nominal proyek, biaya layanan, dan total setoran.  <br>3\. Klien memilih Setor.  <br>4\. Sistem menampilkan konfirmasi simulasi setoran.  <br>5\. Klien mengonfirmasi.  <br>6\. Sistem mengubah status tagihan menjadi Dana Ditahan, proyek menjadi Berjalan, dan mengaktifkan workspace. |
| Alur alternatif | 6a. Batas waktu lewat: sistem membatalkan tagihan dan proyek secara otomatis dan memberi tahu Klien dan Freelancer. |
| Pascakondisi | Dana ditahan (tanpa perpindahan uang riil) dan workspace aktif. |

**UC-30 Kelola Dompet dan Tarik Saldo (Simulasi)**

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Freelancer |
| Prakondisi | Freelancer sudah login. |
| Alur utama | 1\. Freelancer membuka menu dompet.  <br>2\. Sistem menampilkan saldo dan riwayat mutasi.  <br>3\. Freelancer memilih Tarik Saldo dan mengisi nominal.  <br>4\. Sistem memvalidasi nominal.  <br>5\. Sistem mengurangi saldo dan mencatat mutasi penarikan (simulasi). |
| Alur alternatif | 4a. Nominal melebihi saldo atau tidak valid: sistem menolak. |
| Pascakondisi | Saldo berkurang dan mutasi tercatat. Tidak ada uang riil yang berpindah. |

**UC-31 Laporkan Kendala**

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Klien |
| Prakondisi | Proyek berstatus Berjalan. |
| Alur utama | 1\. Klien membuka proyek.  <br>2\. Klien memilih Laporkan Kendala.  <br>3\. Klien memilih kategori dan mengisi deskripsi.  <br>4\. Sistem memvalidasi isian.  <br>5\. Sistem menyimpan laporan berstatus Dilaporkan dan meneruskannya ke Admin. |
| Alur alternatif | 4a. Deskripsi kosong: sistem menolak. |
| Pascakondisi | Laporan masuk ke antrean Admin. |

**UC-32 Tangani Laporan Kendala dan Pengembalian Dana**

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Admin |
| Prakondisi | Terdapat laporan kendala berstatus Dilaporkan. |
| Alur utama | 1\. Admin membuka daftar laporan kendala.  <br>2\. Admin membuka detail laporan beserta proyek, bukti kerja, dan diskusi.  <br>3\. Admin memutuskan Kembalikan Dana atau Lanjutkan Proyek.  <br>4\. Admin mengisi tanggapan.  <br>5\. Jika Kembalikan Dana: sistem menghentikan proyek dan mengubah status tagihan menjadi Dikembalikan.  <br>6\. Sistem menyimpan keputusan dan mencatatnya di log. |
| Alur alternatif | 3a. Lanjutkan Proyek: laporan ditutup dan proyek berlanjut.  <br>4a. Tanggapan kosong: sistem menolak. |
| Pascakondisi | Keputusan tercatat dan status proyek serta tagihan diperbarui. |

**UC-33 Kelola Konfigurasi Platform (baru)**

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Admin |
| Prakondisi | Admin sudah login. |
| Alur utama | 1\. Admin membuka menu konfigurasi platform.  <br>2\. Sistem menampilkan parameter bisnis (kuota dan rentang bulan per tingkat, persentase biaya layanan, batas waktu setoran, batas waktu konfirmasi lamaran) dan master data (jenis dokumen, kategori keahlian) beserta status pakainya.  <br>3\. Admin mengubah nilai parameter.  <br>4\. Sistem memvalidasi nilai dan menyimpannya.  <br>5\. Admin menambah, mengubah, atau menonaktifkan master data.  <br>6\. Sistem mencatat setiap perubahan di log audit. |
| Alur alternatif | 4a. Nilai tidak valid (kosong, negatif, atau rentang tingkat tumpang tindih): sistem menolak.  <br>3a. Perubahan kuota: berlaku mulai hari berikutnya.  <br>5a. Admin menghapus master data yang belum pernah dipakai: sistem meminta konfirmasi lalu menghapus.  <br>5b. Master data sudah dipakai: sistem hanya mengizinkan penonaktifan. |
| Pascakondisi | Konfigurasi diperbarui dan tercatat di log. Modul lain membaca nilai terbaru lewat satu service pengaturan. |

**UC-34 Lihat Analitik dan Kelola Laporan Tersimpan (baru)**

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Admin |
| Prakondisi | Admin sudah login. |
| Alur utama | 1\. Admin membuka menu analitik.  <br>2\. Admin memilih periode dan filter.  <br>3\. Sistem menampilkan grafik dan tabel (jumlah pendaftar, hasil verifikasi, lowongan, lamaran, proyek, perputaran escrow simulasi) beserta tren.  <br>4\. Admin menyimpan konfigurasi laporan (nama, filter, periode).  <br>5\. Admin membuka, mengubah, atau menghapus laporan tersimpan miliknya.  <br>6\. Admin mengekspor hasil ke CSV. |
| Alur alternatif | 3a. Tidak ada data pada periode terpilih: sistem menampilkan pesan data kosong.  <br>4a. Nama laporan kosong atau sudah dipakai: sistem menolak.  <br>5a. Penghapusan laporan meminta konfirmasi. |
| Pascakondisi | Laporan tersimpan diperbarui atau berkas CSV terunduh. Data modul lain hanya dibaca. |

**UC-35 Kelola Catatan Seleksi Pelamar (baru)**

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Klien |
| Prakondisi | Klien sudah login dan lowongan miliknya memiliki pelamar. |
| Alur utama | 1\. Klien membuka detail seorang pelamar.  <br>2\. Klien menulis catatan seleksi.  <br>3\. Sistem menyimpan catatan yang bersifat privat.  <br>4\. Klien melihat catatan pada daftar pelamar dan membandingkan kandidat.  <br>5\. Klien mengubah atau menghapus catatan. |
| Alur alternatif | 2a. Catatan kosong: sistem menolak.  <br>5a. Penghapusan catatan meminta konfirmasi. Status lamaran tidak berubah. |
| Pascakondisi | Catatan diperbarui dan tidak terlihat oleh Freelancer maupun Klien lain. |

**UC-36 Gandakan Lowongan**

| **Elemen** | **Deskripsi** |
| --- | --- |
| Aktor | Klien |
| Prakondisi | Klien sudah login dan memiliki lowongan yang sudah terbit (aktif, ditutup, atau dibatalkan). |
| Alur utama | 1\. Klien membuka daftar lowongan miliknya.  <br>2\. Klien memilih lowongan yang akan digandakan.  <br>3\. Klien memilih Gandakan.  <br>4\. Sistem menyalin mode, kategori, judul, deskripsi, dan rentang anggaran menjadi draf baru dengan tenggat dikosongkan.  <br>5\. Sistem membuka draf tersebut sehingga Klien dapat melengkapi dan menerbitkannya (UC-11). |
| Alur alternatif | 2a. Lowongan sudah dihapus: tidak dapat digandakan.  <br>4a. Pelamar, lamaran, dan proyek lowongan asal tidak ikut disalin. |
| Pascakondisi | Draf lowongan baru tersimpan dan tidak tampil ke publik. |

**Pemetaan UC ke PBI**

| **PBI** | **UC** |
| --- | --- |
| M1-01, M1-02, M1-03 | UC-05, UC-06, UC-07 |
| M2-01 | UC-08 |
| M2-02 | UC-09, UC-10 |
| M2-03 | UC-33 |
| M2-04 | UC-34 |
| M3-01, M3-03 | UC-11; UC-13, UC-14 |
| M3-02 | UC-12, UC-36 |
| M4-01, M4-03, M4-04 | UC-15, UC-16, UC-17; UC-18, UC-35; UC-19 |
| M5-01, M5-02, M5-03 | UC-20, UC-21; UC-22, UC-23; UC-25 |
| M6-01, M6-02 | UC-26; UC-27 |
| M6-03, M6-04 | UC-28, UC-29; UC-24, UC-30 |
| M6-05 | UC-31, UC-32 |
| Autentikasi dan dashboard (non-PBI) | UC-01 sampai UC-04 |

## Arsitektur Sistem

- - 1.  Gambaran umum

JobMate memakai arsitektur **monolit modular berlapis**. Seluruh logika server berada dalam satu aplikasi Laravel yang di-_deploy_ sebagai satu kesatuan, tetapi kodenya dipisah menurut tanggung jawab (pola MVC dengan _service layer_) dan menurut enam modul domain (profil, verifikasi, lowongan, lamaran, workspace, escrow). Sistem terdiri atas tiga lapisan: klien (peramban), aplikasi (Laravel di balik Nginx), dan data (PostgreSQL serta penyimpanan berkas privat). Frontend React terhubung ke Laravel melalui Inertia.js, sehingga tidak ada REST API terpisah.

- - 1.  Komponen dan perannya

|     |     |     |
| --- | --- | --- |
| **Komponen** | **Peran** | **Kebutuhan terkait** |
| React 19 + Inertia.js, Tailwind CSS 4, shadcn/ui | Halaman per peran (Admin, Klien, Freelancer) dengan tampilan responsif | TR-03, NFR-10, NFR-11 |
| Nginx + PHP-FPM | Menerima permintaan lewat HTTPS dan meneruskannya ke aplikasi | TR-10, NFR-05 |
| Middleware | Pemeriksaan sesi, peran, token CSRF, dan pembatasan percobaan login | NFR-03, NFR-04, NFR-05 |
| Form Request dan Policy | Validasi isian dan unggahan, serta otorisasi per objek (pengguna hanya mengakses data miliknya) | NFR-04, NFR-07, NFR-14 |
| Controller | Menerima permintaan, memanggil service, dan mengembalikan halaman lewat Inertia::render | NFR-13 |
| Service layer | Menampung aturan bisnis: kuota harian, pembentukan tagihan, pelepasan dana | NFR-14, NFR-15, NFR-16 |
| Model Eloquent | Akses data dan relasi antartabel | TR-02, NFR-01 |
| Scheduler dan queue | Membatalkan proyek yang tidak didanai dalam 2 hari | TR-08 |
| Log audit | Mencatat perubahan status, transaksi dana, dan keputusan Admin | NFR-12 |
| PostgreSQL 16 | Data transaksional, constraint, transaksi, dan penguncian baris | TR-05, NFR-09, NFR-15 |
| Penyimpanan berkas privat | Dokumen verifikasi, foto, dan bukti kerja, diakses lewat controller yang memeriksa hak akses | TR-07, NFR-06 |

- - 1.  Alur pemrosesan permintaan

1.  Pengguna membuka halaman atau mengirim aksi di peramban. Inertia mengirimkan permintaan lewat HTTPS ke Nginx, yang meneruskannya ke Laravel.
2.  Permintaan melewati middleware (sesi, peran, CSRF, rate limiting).
3.  Form Request memvalidasi isian dan Policy memeriksa hak akses atas data yang diminta.
4.  Controller memanggil service modul terkait. Service menjalankan aturan bisnis, misalnya pemeriksaan kuota harian (UC-16), lalu membaca atau menulis data lewat Model ke PostgreSQL. Operasi dana, seperti pelepasan dana pada UC-24, dijalankan dalam satu transaksi basis data dengan penguncian baris.
5.  Controller mengembalikan hasilnya sebagai props ke komponen React melalui Inertia::render. Aksi penting dicatat ke log audit.

Aturan dependensinya: controller tidak memuat aturan bisnis, dan antarmodul berinteraksi melalui service, bukan dengan mengakses tabel modul lain secara langsung. Dengan begitu batas modul tetap jelas.

## Rancangan ERD

  
[ERD](https://drive.google.com/file/d/1zTGZL6ffQQSS1LezehZk-4AiDsQ5eFhz/view?usp=sharing)

**4.3.1 Gambaran Umum**

Entity Relationship Diagram (ERD) menggambarkan struktur basis data JobMate pada PostgreSQL 16. Rancangan ini terdiri atas **26 entitas** yang dikelompokkan menurut enam modul domain pada Bab 2 dan 3. Setiap entitas memiliki kunci primer id. Atribut bercetak miring pada diagram, seperti user_id dan proyek_id, adalah kunci asing yang menghubungkan satu entitas dengan entitas lain. Rancangan ini dibuat agar seluruh kebutuhan fungsional (FR) dan aturan bisnis (NFR-14 sampai NFR-16) dapat dipenuhi langsung oleh struktur datanya.

#### 4.3.1 Deskripsi Entitas per Modul

|     |     |     |
| --- | --- | --- |
| **Kelompok** | **Entitas** | **Fungsi** |
| Autentikasi dan Pengguna | users | Akun seluruh pengguna (email, kata sandi ter-hash, peran, status akun). |
|     | klien_profiles | Data pemberi kerja: nama organisasi, jenis, dan alamat. |
| Modul 1: Profil | freelancer_profiles | Profil Freelancer: bio, foto, status verifikasi, total bulan pengalaman, dan tingkat pengalaman. |
|     | riwayat_pendidikan | Riwayat pendidikan atau bootcamp (institusi, jurusan, tahun lulus, jenis). |
|     | pengalaman_kerja | Riwayat pengalaman kerja (posisi, instansi, tanggal mulai dan selesai). Dasar perhitungan total durasi pengalaman. |
|     | portofolio | Item portofolio (judul, deskripsi, berkas, tautan). |
|     | tingkat_pengalaman | Master tingkat Pemula, Menengah, dan Lanjutan beserta rentang bulan dan kuota lamaran harian. |
| Modul 2: Verifikasi | pengajuan_verifikasi | Pengajuan verifikasi: jalur, status (Pending, Approved, Rejected), alasan penolakan, peninjau, dan waktu tinjau. |
|     | dokumen_verifikasi | Berkas yang diunggah pada satu pengajuan, termasuk tanggal kedaluwarsa. |
|     | jenis_dokumen | Master jenis dokumen (KTM, SKL, ijazah, sertifikat bootcamp, portofolio awal), jalur, wajib individual, kelompok_alternatif nullable, dan status aktif. Kelompok minimal satu mengikuti keputusan PM 4 November 2026. |
| Modul 3: Lowongan | lowongan | Lowongan Mode Freelance atau Karier (judul, deskripsi, rentang anggaran, tenggat, status, waktu terbit). |
|     | kategori_keahlian | Master kategori lowongan. |
|     | lowongan_tersimpan | Bookmark lowongan oleh Freelancer beserta catatan. |
| Modul 4: Lamaran | lamaran | Lamaran: proposal, penawaran harga, estimasi hari, status, waktu tinjau, konfirmasi, dan penarikan. |
| Modul 5: Workspace | proyek | Proyek yang terbentuk dari lamaran terkonfirmasi: status, tanggal, harga disepakati, dan alasan pembatalan. |
|     | milestone | Milestone atau task proyek (judul, bobot nominal, tenggat, status). |
|     | submission | Bukti kerja per milestone (berkas, tautan hasil, catatan Freelancer, umpan balik Klien). |
|     | diskusi_proyek | Pesan diskusi berutas. parent_id menunjuk pesan induk untuk balasan. |
| Modul 6: Reputasi dan Transaksi | ulasan | Rating (1–5) dan komentar dua arah. Terdapat pemberi dan penerima ulasan. |
|     | laporan_kendala | Laporan kendala dari Klien, tanggapan Admin, dan keputusan akhir. |
|     | invoice | Tagihan escrow: nominal proyek, biaya layanan Klien dan Freelancer, total setoran, jatuh tempo, dan waktu bayar, lepas, atau kembali. |
|     | dompet | Dompet virtual satu Freelancer beserta saldo. |
|     | mutasi_dompet | Riwayat mutasi dompet (tipe, nominal, saldo sesudah, keterangan). |
|     | pengumuman | Pengumuman Admin (judul, isi, banner, target pembaca, periode tayang, status). |
| Pendukung Sistem | log_aktivitas | Jejak audit: user_id nullable, aksi, entitas_tipe, entitas_id, data_lama JSONB nullable, data_baru JSONB nullable, timestamps; tanpa ip_address (keputusan PM 4 November 2026, NFR-12). |
|     | pengaturan_sistem | Parameter bisnis berbentuk kunci dan nilai, misalnya persentase biaya layanan dan batas waktu setoran (NFR-16). |

Catatan istilah: entitas invoice merupakan implementasi dari “tagihan escrow” pada dokumen ini, dan entitas milestone mencakup konsep “milestone/task”.

#### 4.3.1 Relasi Antarentitas

1.  **Pengguna dan profil.** Satu users memiliki tepat satu profil sesuai perannya, yaitu freelancer_profiles atau klien_profiles (1:1). Akun Admin tidak memiliki entitas profil.
2.  **Profil Freelancer.** Satu freelancer_profiles memiliki banyak riwayat_pendidikan, pengalaman_kerja, portofolio, dan pengajuan_verifikasi (1:N). Setiap profil merujuk ke satu tingkat_pengalaman, sedangkan satu tingkat dapat dimiliki banyak Freelancer (N:1).
3.  **Verifikasi.** Satu pengajuan_verifikasi memiliki banyak dokumen_verifikasi (1:N). Setiap dokumen merujuk ke satu jenis_dokumen. Kolom reviewed_by merujuk ke Admin yang meninjau.
4.  **Lowongan.** Satu klien_profiles menerbitkan banyak lowongan (1:N), dan satu kategori_keahlian mengelompokkan banyak lowongan (1:N).
5.  **Bookmark.** lowongan_tersimpan menjadi tabel penghubung relasi many-to-many antara freelancer_profiles dan lowongan.
6.  **Lamaran.** Satu lowongan menerima banyak lamaran (1:N), dan satu Freelancer dapat mengirim banyak lamaran. Satu Freelancer hanya boleh melamar satu kali pada satu lowongan, sehingga pasangan lowongan_id dan freelancer_profile_id bersifat unik.
7.  **Proyek.** Satu lamaran yang dikonfirmasi membentuk paling banyak satu proyek (1:1). Proyek merujuk ke Klien dan Freelancer pemilik lamaran tersebut.
8.  **Workspace.** Satu proyek memiliki banyak milestone dan diskusi_proyek (1:N), dan satu milestone memiliki banyak submission (1:N). Hal ini memungkinkan beberapa kali pengumpulan bukti kerja setelah permintaan perbaikan.
9.  **Escrow dan dompet.** Satu proyek memiliki satu invoice. Satu freelancer_profiles memiliki satu dompet (1:1), dan satu dompet memiliki banyak mutasi_dompet (1:N). Setiap mutasi yang berasal dari pelepasan dana merujuk ke invoice terkait.
10. **Reputasi dan sengketa.** Satu proyek dapat memiliki banyak ulasan dan laporan_kendala (1:N). Pada ulasan, pemberi_id dan penerima_id sama-sama merujuk ke users.
11. **Pendukung.** pengumuman.admin_id dan log_aktivitas.user_id merujuk ke users (1:N). pengaturan_sistem berdiri sendiri karena hanya menyimpan konfigurasi.

#### 4.3.1 Keputusan Perancangan

- **Normalisasi.** Data master (tingkat_pengalaman, jenis_dokumen, kategori_keahlian) dipisahkan dari data transaksi agar tidak terjadi redundansi dan dapat diubah tanpa mengubah kode program.
- **Konfigurabilitas aturan bisnis (NFR-16).** Kuota lamaran harian disimpan pada tingkat_pengalaman, sedangkan biaya layanan dan batas waktu setoran disimpan pada pengaturan_sistem.
- **Kuota harian.** Jumlah lamaran hari ini dihitung dari data lamaran milik Freelancer pada tanggal berjalan, lalu dibandingkan dengan kuota_lamaran_harian tingkatnya (UC-16). Tidak diperlukan tabel penghitung tersendiri.
- **Keuangan.** Seluruh nominal uang memakai tipe NUMERIC. invoice menyimpan rincian nominal dan waktu setiap status, sedangkan mutasi_dompet menyimpan saldo_sesudah sehingga setiap perubahan saldo dapat ditelusuri. Pelepasan dana dijalankan dalam satu transaksi basis data dengan penguncian baris (NFR-15).
- **Soft delete.** Kolom deleted_at pada lowongan, ulasan, dan diskusi_proyek menjaga riwayat data tetap utuh meskipun pengguna atau Admin menghapusnya.
- **Keterlacakan (NFR-12).** log_aktivitas menyimpan data lama dan baru sehingga perubahan status verifikasi, keputusan Admin, dan transaksi dana dapat diaudit.
- **Integritas referensial (NFR-09).** Seluruh relasi diwujudkan dengan constraint kunci asing, ditambah constraint unik untuk satu lamaran per lowongan, satu ulasan per pemberi pada setiap proyek, dan satu dompet per Freelancer.
- **Penyimpanan berkas (TR-07).** Tabel hanya menyimpan jalur berkas (file_path, foto_path, banner_path). Berkas fisik berada di disk privat Laravel.

## Class Diagram

Class diagram JobMate disusun berdasarkan rancangan ERD dan dikelompokkan ke dalam enam modul sistem ditambah satu kelompok kelas pendukung. Setiap tabel pada ERD dipetakan menjadi satu kelas model. Atribut kelas mengikuti kolom tabel, sedangkan kunci asing digambarkan sebagai relasi antarkelas. Operasi pada setiap kelas mewakili aksi yang dijalankan pada use case, dan nilai status didefinisikan sebagai enumerasi agar konsisten dengan aturan bisnis.

#### 4.4.1 Gambaran Umum

_Class diagram menggambarkan struktur kelas pada lapisan aplikasi JobMate (Laravel, pola MVC dengan service layer). Rancangan ini berisi_ **_26 kelas_** _yang dikelompokkan dalam enam paket modul dan satu paket Pendukung Sistem. Pengelompokan mengikuti modul pada Bab 3, sehingga setiap kelas dapat ditelusuri ke use case dan PBI yang mengerjakannya. Kelas pada diagram adalah kelas domain (model Eloquent) yang memuat atribut, perilaku, dan aturan bisnis milik entitasnya. Pemetaannya ke ERD (bagian Rancangan ERD) satu lawan satu: satu kelas mewakili satu tabel. Penamaan kelas memakai PascalCase, misalnya FreelancerProfile untuk tabel freelancer_profiles._

_Notasi yang dipakai:_

- **_Visibilitas._** _Tanda minus (-) berarti atribut private, dan tanda plus (+) berarti operasi public._
- **_Komposisi (belah ketupat hitam)._** _Kelas bagian tidak dapat berdiri tanpa kelas induknya. Jika induk dihapus, bagian ikut terhapus._
- **_Asosiasi (garis polos)._** _Hubungan antarkelas tanpa kepemilikan hidup, disertai multiplisitas seperti 1, 0..1, 0..\*, dan 1..\*._
- **_Dependensi (garis putus-putus)._** _Satu kelas memakai kelas lain, misalnya Invoice yang membaca parameter dari PengaturanSistem._

#### 4.4.2 Deskripsi Kelas per Modul

**_Modul 1: Autentikasi dan Profil_**

|     |     |     |
| --- | --- | --- |
| **_Kelas_** | **_Tanggung jawab_** | **_Operasi utama_** |
| _User_ | _Akun seluruh pengguna: nama, email, kata sandi ter-hash, peran (Role), dan status akun (StatusAkun)._ | _isAdmin(), isKlien(), isFreelancer() untuk pemeriksaan peran pada middleware dan Policy._ |
| _KlienProfile_ | _Data pemberi kerja: nama organisasi, jenis, dan alamat._ | _–_ |
| _FreelancerProfile_ | _Profil Freelancer: bio, foto, jalur verifikasi, status verifikasi, dan total bulan pengalaman._ | _hitungTotalPengalaman(), kuotaHarian(), sisaKuotaHariIni(), rataRataRating()._ |
| _RiwayatPendidikan_ | _Riwayat pendidikan atau bootcamp._ | _–_ |
| _PengalamanKerja_ | _Riwayat pengalaman kerja dengan tanggal mulai dan selesai._ | _durasiBulan() untuk menghitung durasi satu pengalaman._ |
| _Portofolio_ | _Item portofolio beserta tautan atau berkas._ | _–_ |

**_Modul 2: Verifikasi dan Klasifikasi_**

|     |     |     |
| --- | --- | --- |
| **_Kelas_** | **_Tanggung jawab_** | **_Operasi utama_** |
| _PengajuanVerifikasi_ | _Pengajuan verifikasi: jalur, status, alasan penolakan, waktu kirim dan tinjau._ | _setujui(admin, tingkat), tolak(admin, alasan), ajukanUlang()._ |
| _DokumenVerifikasi_ | _Berkas yang diunggah pada satu pengajuan, beserta catatan admin dan tanggal kedaluwarsa._ | _setujui(), tolak() pada tingkat dokumen._ |
| _JenisDokumen_ | _Master jenis dokumen, jalur, dan penanda wajib._ | _–_ |
| _TingkatPengalaman_ | _Master tingkat Pemula, Menengah, Lanjutan beserta rentang bulan dan kuota lamaran harian._ | _–_ |

**_Modul 3: Manajemen Lowongan_**

|     |     |     |
| --- | --- | --- |
| **_Kelas_** | **_Tanggung jawab_** | **_Operasi utama_** |
| _Lowongan_ | _Lowongan Mode Freelance atau Karier: judul, deskripsi, rentang anggaran, tenggat, dan status._ | _terbitkan(), tutup(), bisaDiubah() (hanya sebelum ada pelamar)._ |
| _KategoriKeahlian_ | _Master kategori lowongan._ | _–_ |
| _LowonganTersimpan_ | _Bookmark lowongan oleh Freelancer beserta catatan._ | _–_ |

**_Modul 4: Lamaran_**

|     |     |     |
| --- | --- | --- |
| **_Kelas_** | **_Tanggung jawab_** | **_Operasi utama_** |
| _Lamaran_ | _Lamaran Freelancer: proposal, penawaran harga, estimasi hari, dan status._ | _ubahStatus(status), tarik(), konfirmasi()._ |

**_Modul 5: Workspace dan Komunikasi Proyek_**

|     |     |     |
| --- | --- | --- |
| **_Kelas_** | **_Tanggung jawab_** | **_Operasi utama_** |
| _Proyek_ | _Proyek yang terbentuk dari lamaran terkonfirmasi: status, harga disepakati, tanggal, dan alasan batal._ | _aktifkan(), konfirmasiSelesai(), batalkan(alasan), hentikan()._ |
| _Milestone_ | _Milestone atau task: judul, bobot nominal, tenggat, dan status (StatusTask)._ | _tandaiDone(), mintaPerbaikan(feedback)._ |
| _Submission_ | _Bukti kerja per milestone beserta umpan balik Klien._ | _–_ |
| _DiskusiProyek_ | _Pesan diskusi berutas pada proyek._ | _balas(user, pesan)._ |

**_Modul 6: Pengumuman, Reputasi, dan Transaksi Virtual_**

|     |     |     |
| --- | --- | --- |
| **_Kelas_** | **_Tanggung jawab_** | **_Operasi utama_** |
| _Pengumuman_ | _Pengumuman Admin: judul, isi, banner, target pembaca, dan periode tayang._ | _tayangUntuk(role), nonaktifkan()._ |
| _Ulasan_ | _Rating dan komentar dua arah._ | _bisaDiubah() (batas 7 hari)._ |
| _Invoice_ | _Tagihan escrow: nominal proyek, biaya layanan Klien dan Freelancer, total setoran, dan waktu setiap status._ | _setor(), lepasDana(), kembalikanDana(), batalkan()._ |
| _Dompet_ | _Dompet virtual Freelancer beserta saldo._ | _kredit(nominal, invoice), tarikSaldo(nominal)._ |
| _MutasiDompet_ | _Riwayat mutasi dompet: tipe, nominal, dan saldo sesudah._ | _–_ |
| _LaporanKendala_ | _Laporan kendala Klien dan keputusan Admin._ | _putuskan(admin, keputusan, tanggapan)._ |

**_Pendukung Sistem_**

|     |     |     |
| --- | --- | --- |
| **_Kelas_** | **_Tanggung jawab_** | **_Operasi utama_** |
| _LogAktivitas_ | _Jejak audit berisi pelaku, aksi, entitas, serta data lama dan baru (NFR-12)._ | _catat(user, aksi, entitas)._ |
| _PengaturanSistem_ | _Parameter bisnis berbentuk kunci dan nilai, misalnya persentase biaya layanan dan batas waktu setoran (NFR-16)._ | _ambil(kunci)._ |

#### 4.4.3 Relasi Antarkelas

1.  **_Pengguna dan profil._** _User berkomposisi dengan KlienProfile (1 ke 0..1) dan FreelancerProfile (1 ke 0..1). Akun Admin tidak memiliki profil._
2.  **_Komposisi pada profil Freelancer._** _FreelancerProfile berkomposisi dengan RiwayatPendidikan, PengalamanKerja, dan Portofolio (1 ke 0..), serta dengan PengajuanVerifikasi (1 ke 0..). Data tersebut tidak bermakna tanpa profil pemiliknya._
3.  **_Tingkat pengalaman._** _FreelancerProfile merujuk ke satu TingkatPengalaman (0..1), dan satu tingkat dimiliki banyak Freelancer (0..\*). Nilai kuota_lamaran_harian pada kelas ini dipakai oleh kuotaHarian()._
4.  **_Verifikasi._** _PengajuanVerifikasi berkomposisi dengan DokumenVerifikasi (1 ke 1..\*), dan setiap dokumen merujuk ke satu JenisDokumen._
5.  **_Lowongan._** _KlienProfile menerbitkan banyak Lowongan (1 ke 0..\*), dan KategoriKeahlian mengelompokkan banyak lowongan. LowonganTersimpan menghubungkan FreelancerProfile dengan Lowongan (many-to-many)._
6.  **_Lamaran._** _Lowongan menerima banyak Lamaran (1 ke 0..), dan satu FreelancerProfile dapat mengirim banyak lamaran (1 ke 0..)._
7.  **_Proyek._** _Satu Lamaran yang dikonfirmasi membentuk paling banyak satu Proyek (1 ke 0..1)._
8.  **_Komposisi pada proyek._** _Proyek berkomposisi dengan Milestone dan DiskusiProyek (1 ke 0..) dan dengan Invoice (1 ke 1). Milestone berkomposisi dengan Submission (1 ke 0..)._
9.  **_Dompet._** _FreelancerProfile memiliki satu Dompet, dan Dompet berkomposisi dengan MutasiDompet (1 ke 0..\*). Invoice terkait ke MutasiDompet (1 ke 0..1) karena setiap pelepasan dana menghasilkan satu mutasi._
10. **_Reputasi dan sengketa._** _Proyek memiliki banyak Ulasan (0..2 per proyek, satu dari tiap pihak) dan banyak LaporanKendala. Ulasan terhubung ke User sebagai pemberi dan penerima. LaporanKendala terhubung ke User sebagai pelapor dan sebagai Admin pemutus._
11. **_Pendukung._** _Pengumuman dibuat oleh User berperan Admin. LogAktivitas terhubung ke User pelaku (0..\*). Invoice bergantung pada PengaturanSistem untuk membaca persentase biaya layanan dan batas waktu setoran (garis putus-putus)._

#### 4.4.4 Keputusan Perancangan

- **_Aturan bisnis di dalam kelas domain._** _Pemeriksaan sederhana yang hanya bergantung pada data satu entitas diletakkan sebagai operasi kelas, misalnya Lowongan.bisaDiubah() (NFR-14), Ulasan.bisaDiubah() (batas 7 hari), dan PengalamanKerja.durasiBulan()._
- **_Pemisahan service layer._** _Operasi lintas kelas, seperti pemeriksaan kuota (UC-16) dan pelepasan dana (UC-24), dikoordinasikan oleh service pada tiap modul. Operasi Invoice.lepasDana() dan Dompet.kredit() dipanggil service di dalam satu transaksi basis data dengan penguncian baris (NFR-15). Controller tidak memuat aturan bisnis._
- **_Kelas sebagai mesin status._** _Proyek, Invoice, Lamaran, Milestone, dan PengajuanVerifikasi memiliki atribut status bertipe enumerasi (StatusProyek, StatusInvoice, StatusLamaran, StatusTask, StatusVerifikasi). Perubahan status hanya dilakukan lewat operasi kelas agar transisi yang tidak sah ditolak._
- **_Enumerasi._** _Nilai terbatas didefinisikan sebagai enumerasi PHP, yaitu Role, StatusAkun, ModeLowongan, TargetPengumuman, dan TipeMutasi, sehingga konsisten di seluruh kode._
- **_Komposisi untuk data turunan._** _Komposisi dipakai pada data yang siklus hidupnya mengikuti induknya, sedangkan relasi ke data master dan ke User dibuat sebagai asosiasi agar penghapusan induk tidak menghilangkan data referensi._
- **_Konsistensi dengan ERD._** _Nama atribut pada kelas mengikuti kolom pada ERD. Atribut kunci asing tidak digambar sebagai atribut kelas karena sudah diwakili garis relasi._

## Mockup

**4.5.1 Gambaran Umum**

Mockup adalah rancangan visual awal antarmuka JobMate sebelum implementasi. Mockup ini memperlihatkan dua kelompok halaman: (1) halaman registrasi dan pelengkapan profil, yang berkaitan dengan UC-01, UC-05, dan UC-06, serta (2) halaman beranda dengan pencarian dan filter, yang berkaitan dengan UC-13 (Telusuri Lowongan). Setiap halaman ditampilkan pada tiga ukuran layar, yaitu laptop, tablet, dan ponsel, untuk memperlihatkan pemenuhan kebutuhan responsivitas (NFR-11 dan TR-01).

#### 4.5.2 Pemilihan Warna

Palet warna didominasi hijau tosca gelap (_dark teal_) sebagai warna utama, tosca terang sebagai warna aksen, serta putih dan abu muda sebagai warna latar konten.

| **Elemen** | **Pilihan** | **Alasan** |
| --- | --- | --- |
| Latar konten dan kartu | Putih dan abu sangat muda | Whitespace meningkatkan keterbacaan pada halaman padat data, seperti daftar lowongan dan formulir. |
| Teks | Putih pada latar gelap; hitam keabuan pada latar putih | Rasio kontras tinggi agar mudah dibaca, sesuai pedoman aksesibilitas WCAG. |
| Warna aksen (tombol Search, aksi utama, menu aktif) | Tosca terang | Kontras dengan latar gelap sehingga aksi utama langsung terlihat. Hanya dipakai pada aksi utama agar fokus pengguna tidak terpecah. |
| Warna utama (latar header, hero, panel) | Hijau tosca gelap | Kesan tepercaya, stabil, dan profesional, penting karena JobMate adalah ekosistem tertutup dengan verifikasi dan escrow. Hijau juga identik dengan pertumbuhan, sejalan dengan SDG 8. |

Dengan satu keluarga warna, tampilan konsisten pada seluruh halaman dan ketiga peran pengguna (Admin, Klien, Freelancer). Hal ini mendukung NFR-10 (kegunaan) karena pengguna tidak perlu mempelajari kode warna baru di tiap halaman. Warna merah, kuning, dan hijau standar disiapkan khusus untuk status sistem (galat, peringatan, sukses) agar tidak tercampur dengan warna identitas.

#### 4.5.3 Pemilihan Tipografi

Mockup memakai jenis huruf **sans-serif modern** dengan bentuk huruf sederhana dan jelas.

- **Keterbacaan di layar.** Huruf sans-serif lebih mudah dibaca pada layar digital, terutama pada ukuran kecil di ponsel.
- **Hierarki visual.** Judul memakai ukuran besar dan tebal (_bold_), sedangkan label dan isi memakai ukuran sedang dan tebal normal. Pada halaman registrasi, sebagian judul diberi warna aksen tosca agar pesan utama menonjol. Pada tabel dan formulir, label dan isian dibedakan jelas sehingga pengguna baru dapat menyelesaikan alur tanpa pelatihan (NFR-10).
- **Kesesuaian teknis.** Jenis huruf ini mudah diterapkan melalui Tailwind CSS 4 dan komponen shadcn/ui (TR-03), serta tersedia gratis melalui layanan font web sehingga tidak menambah biaya.

#### 4.5.4 Bentuk dan Tata Letak

- **Sudut membulat dan bentuk kapsul.** Kolom pencarian, tombol, dan kartu memakai sudut membulat. Bentuk ini terkesan ramah dan tidak kaku, sesuai target pengguna yang merupakan pekerja pemula.
- **Pencarian sebagai pusat halaman.** Kolom pencarian dan filter diletakkan di bagian atas beranda karena aktivitas utama pengguna adalah mencari lowongan (UC-13). Filter tambahan ditempatkan di bawah kolom pencarian dan dapat dilipat lewat tombol _More filters_ agar tampilan tidak padat.
- **Navigasi atas yang konsisten.** Logo di kiri, menu utama di tengah, dan menu pribadi (ruang saya, lamaran, pesan, profil) di kanan. Pola ini umum pada platform kerja sehingga mudah dikenali.
- **Formulir bertahap.** Halaman profil memakai panel putih di sebelah panel informasi bertema gelap. Isian dibagi per kelompok, dan tersedia pilihan _Finish later_ agar pengguna dapat melanjutkan pengisian di lain waktu. Panel samping menjelaskan manfaat melengkapi profil untuk mendorong pengguna menyelesaikannya.

#### 4.5.5 Responsivitas

Ketiga ukuran layar memakai komponen dan palet yang sama. Perbedaannya terletak pada tata letak:

- **Laptop:** menu terbuka di bar atas, kolom pencarian dan filter tersusun horizontal.
- **Tablet:** komponen sama dengan ruang lebih rapat dan menu diringkas.
- **Ponsel:** menu diringkas menjadi ikon _hamburger_, kolom pencarian dan filter tersusun vertikal dalam satu kolom agar mudah disentuh.

Pendekatan ini sejalan dengan batasan proyek bahwa JobMate adalah aplikasi web responsif tanpa aplikasi mobile native (TR-01), dan dapat berjalan pada Chrome, Firefox, Edge, dan Safari (NFR-11).

#### 4.5.6 Prinsip Desain yang Diterapkan

1.  **Konsistensi.** Warna, huruf, dan komponen sama pada semua halaman.
2.  **Fokus pada aksi utama.** Satu tombol aksen per area, sehingga langkah berikutnya jelas.
3.  **Umpan balik.** Setiap aksi disertai pesan sukses, galat, atau konfirmasi (NFR-10).
4.  **Aksesibilitas.** Kontras warna tinggi dan ukuran teks cukup besar.
5.  **Kesederhanaan.** Informasi dikelompokkan dan filter lanjutan disembunyikan secara bawaan.

# Metode Pengembangan

Pengembangan JobMate menggunakan Scrum, yaitu kerangka kerja agile yang membagi pekerjaan ke dalam iterasi pendek bernama sprint. Setiap sprint menghasilkan increment produk yang dapat didemonstrasikan. Scrum dipilih karena kebutuhan sistem dapat dipecah menjadi Product Backlog Item (PBI) yang berdiri sendiri, tim berukuran kecil (enam orang), dan umpan balik dosen dapat dimasukkan pada akhir tiap sprint.

Satu PBI di proposal ini adalah satu fitur berskala menengah dengan satu tujuan bisnis, misalnya satu fungsi CRUD utuh atau satu aturan bisnis lengkap. Pekerjaan yang lebih kecil (tampilan, validasi, uji) menjadi tugas teknis di Sprint Backlog. Fitur wajib autentikasi (registrasi, login, logout) dan dashboard tidak dihitung sebagai PBI.

**Peran dalam Scrum**

| **Peran** | **Tanggung jawab** | **Pemegang** |
| --- | --- | --- |
| Product Owner | Mengelola dan memprioritaskan Product Backlog serta menetapkan kriteria penerimaan |     |
| Scrum Master | Memfasilitasi seremoni Scrum dan menyingkirkan hambatan tim | Galih Hirpana (Project Manager) |
| Development Team | Merancang, membangun, dan menguji PBI yang dipilih tiap sprint | Seluruh anggota |

**Seremoni dan artefak**

| **Elemen** | **Pelaksanaan pada proyek ini** |
| --- | --- |
| Sprint Planning | Awal sprint: memilih PBI dari Product Backlog, menetapkan Sprint Goal, dan mengestimasi story point |
| Daily Scrum | Pertemuan singkat 15 menit (boleh asinkron lewat grup): kemajuan, rencana, kendala |
| Sprint Review | Demonstrasi hasil sprint dan pengumpulan umpan balik |
| Sprint Retrospective | Evaluasi cara kerja tim untuk perbaikan sprint berikutnya |
| Product Backlog | Daftar 24 PBI (21 PBI awal + 3 PBI perluasan Sprint 2) beserta prioritas dan kriteria penerimaan |
| Sprint Backlog | PBI terpilih untuk satu sprint beserta tugas teknisnya |
| Increment | Fitur yang selesai sesuai Definition of Done |

**Definition of Done:** fitur berjalan sesuai kriteria penerimaan; lolos uji fungsional oleh pembuat dan satu anggota lain (untuk kuota lamaran dan transaksi dana ditambah uji otomatis); kode digabung ke cabang develop melalui pull request dan ditinjau satu anggota lain; serta didemonstrasikan pada Sprint Review.

## Jadwal Pengembangan

Sprint 0 hanya tahap persiapan dan tidak dihitung sebagai sprint pengembangan. Pengembangan dibagi menjadi dua sprint berdurasi empat minggu setelah Sprint 0, dengan total 24 PBI (14 di Sprint 1 dan 10 di Sprint 2, termasuk 3 PBI perluasan Sprint 2 yang disetujui Dosen Pengampu PPL pada 21 November 2026). Setiap anggota memegang minimal tiga PBI sesuai pembagian pada subbab 5.2. Autentikasi dan dashboard dibangun pada pekan pertama Sprint 1. Kegiatan integrasi, UAT, perbaikan bug, dan dokumentasi dilakukan pada pekan terakhir Sprint 2.

| **Sprint** | **Pekan** | **Periode** | **Sprint Goal** | **PBI** |
| --- | --- | --- | --- | --- |
| Sprint 0 | 5–6 | 5–18 Okt 2026 | Proposal, analisis, rancangan sistem (ERD 28 entitas, use case, class diagram, mockup), repositori, migrasi basis data, dan seeder data uji (akun terverifikasi, lowongan, proyek berjalan) | –   |
| Sprint 1 | 7–10 | 19 Okt–15 Nov 2026 | Autentikasi dan dashboard berjalan. Fondasi tiap modul tersedia: profil, pendidikan/pengalaman, pengajuan dan peninjauan verifikasi, konfigurasi platform, pembuatan dan penelusuran lowongan, pengiriman lamaran dan seleksi pelamar, milestone dan diskusi, pengumuman, ulasan, serta tagihan dan setoran escrow | M1-01, M1-02, M2-01, M2-02, M2-03, M3-01, M3-03, M4-01, M4-03, M5-01, M5-03, M6-01, M6-02, M6-03 |
| Sprint 2 | 11–14 | 16 Nov–13 Des 2026 | Pekan 11–13: alur Mode Freelance tersambung dari konfirmasi lamaran, tagihan, workspace, bukti kerja, hingga pelepasan dana dan dompet. Tersedia juga portofolio, pengelolaan lowongan, laporan kendala, analitik Admin, serta perluasan fitur perekrutan (keahlian & CV Freelancer, cari & shortlist talenta, dan undangan lowongan). Pekan 14: uji integrasi dan UAT, perbaikan bug, dokumentasi akhir, dan persiapan demo | M1-03, M2-04, M2-05, M3-02, M3-04, M4-02, M4-04, M5-02, M6-04, M6-05 |

**Pembagian PBI per modul dan sprint**

|     |     |     |     |     |     |     |     |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **Sprint** | **Kode PBI** | **Epic / Modul** | **Judul PBI** | **Peran & Anggota** | **User Story & Deskripsi** | **Fitur CRUD / Operasi Data** | **Ref. Kebutuhan** |
| Sprint 1 | PBI-M2-03 | Konfigurasi Platform | Pengelolaan Parameter Bisnis dan Master Data | Developer, Noval Ariadi | Sebagai Admin, saya ingin mengubah aturan main platform tanpa mengubah kode agar kebijakan dapat disesuaikan. Cakupan: kuota lamaran dan rentang bulan per tingkat, persentase biaya layanan, batas waktu setoran; serta master data jenis dokumen dan kategori keahlian. Nilai divalidasi, dan perubahan kuota berlaku mulai hari berikutnya. Seluruh modul lain hanya membaca lewat satu service pengaturan. | Status: Full CRUD (Soft Delete)  <br>\- Create: menambah jenis dokumen dan kategori keahlian baru.  <br>\- Read: melihat seluruh parameter dan daftar master data beserta status pakai.  <br>\- Update: mengubah nilai parameter, mengubah atau menonaktifkan master data. Perubahan tercatat di log audit.  <br>\- Delete: menghapus master data yang belum pernah dipakai. Yang sudah dipakai hanya dapat dinonaktifkan. | FR-M2-04 (baru); UC-33 (baru); NFR-12, NFR-14, NFR-16 |
| Sprint 1 | PBI-M4-01 | Lamaran dan Perekrutan | Pengiriman, Pemantauan, dan Penarikan Lamaran Freelancer | Developer, Dimas Chairul Anam | Sebagai Freelancer terverifikasi, saya ingin mengirim, memantau, dan menarik lamaran agar mengelola peluang kerja dalam batas kuota harian. Satu lamaran per lowongan; kuota berlaku pada Mode Freelance dan Mode Karier dengan nilai awal 10/5/2 per hari kalender WIB, lamaran yang ditarik tetap terhitung. Tarik hanya sebelum ditinjau Klien. | Status: Partial CRUD (C, R, D)  <br>\- Create: mengirim lamaran dengan proposal, harga, dan estimasi.  <br>\- Read: melihat daftar, detail, filter status, dan sisa kuota.  <br>\- Update: tidak ada.  <br>\- Delete: menarik lamaran (status Ditarik, tanpa hapus fisik). | FR-M4-01, FR-M4-02; UC-15, UC-16, UC-17 |
| Sprint 1 | PBI-M4-03 | Lamaran dan Perekrutan | Seleksi Pelamar dan Catatan Seleksi oleh Klien | Developer, Dimas Chairul Anam | Sebagai Klien, saya ingin meninjau pelamar, menetapkan statusnya, dan menyimpan catatan seleksi pribadi agar dapat membandingkan kandidat. Hanya Klien pemilik lowongan yang dapat mengakses. Catatan bersifat privat, tidak terlihat Freelancer. Status Accepted meneruskan permintaan konfirmasi ke PBI-M4-04. | Status: Full CRUD (pada catatan seleksi)  <br>\- Create: menulis catatan seleksi per pelamar.  <br>\- Read: melihat daftar pelamar, profil, proposal, dan catatan.  <br>\- Update: mengubah status lamaran (Under Review/Accepted/Rejected) dan mengubah catatan.  <br>\- Delete: menghapus catatan seleksi (lamaran tetap sebagai jejak). | FR-M4-03; UC-18; UC-35 (baru) |
| Sprint 1 | PBI-M3-01 | Manajemen Lowongan | Pembuatan Lowongan dan Draf | Developer, Ardhyarino Dawai Farabi | Sebagai Klien, saya ingin membuat lowongan Mode Freelance atau Karier dan menyimpannya sebagai draf agar dapat dilengkapi sebelum terbit. Judul, deskripsi, anggaran, dan tenggat (setelah hari ini) divalidasi; draf tidak tampil publik. Cakupan PBI ini berhenti saat lowongan terbit. | Status: Full CRUD (siklus Draf)  <br>\- Create: membuat lowongan dari nol sebagai draf atau langsung terbit.  <br>\- Read: pratinjau draf.  <br>\- Update: melengkapi draf.  <br>\- Delete: menghapus draf. | FR-M3-01; UC-11 |
| Sprint 1 | PBI-M3-03 | Penelusuran Lowongan | Penelusuran dan Penyimpanan Lowongan (Bookmark) | Developer, Ardhyarino Dawai Farabi | Sebagai Freelancer, saya ingin mencari, memfilter, dan menyimpan lowongan agar menemukan yang sesuai dan dapat membukanya kembali. Hanya lowongan Aktif yang ditampilkan, dengan paginasi (maks. 3 detik). Tombol Lamar hanya mengarah ke PBI-M4-01. Tidak membaca data proyek. | Status: Full CRUD (pada bookmark)  <br>\- Create: menyimpan lowongan ke bookmark.  <br>\- Read: mencari, memfilter, melihat detail dan daftar bookmark.  <br>\- Update: mengubah catatan bookmark.  <br>\- Delete: menghapus bookmark. | FR-M3-03; UC-13, UC-14; NFR-01 |
| Sprint 1 | PBI-M6-01 | Pengumuman, Reputasi, dan Transaksi Virtual | Pengelolaan Pengumuman | Developer, I Gede Satriya Pradnya Wiguna | Sebagai Admin, saya ingin mengelola pengumuman agar informasi tersampaikan lewat dashboard. Banner JPG/PNG maks. 2 MB, target semua/Klien/Freelancer, periode tayang valid. Disediakan sebagai komponen yang dipasang Rafsan di dashboard. | Status: Full CRUD  <br>\- Create: membuat pengumuman.  <br>\- Read: tampil di dashboard sesuai target dan periode.  <br>\- Update: mengubah atau menonaktifkan.  <br>\- Delete: menghapus. | FR-M6-01; UC-26 |
| Sprint 1 | PBI-M6-02 | Pengumuman, Reputasi, dan Transaksi Virtual | Ulasan dan Rating Pasca-Proyek | Developer, I Gede Satriya Pradnya Wiguna | Sebagai Klien atau Freelancer, saya ingin memberi rating dan ulasan setelah proyek selesai agar reputasi terbentuk. Hanya proyek Selesai, satu kali per pihak per proyek, dan rata-rata dihitung ulang untuk dibaca PBI-M1-01. | Status: Full CRUD  <br>\- Create: rating 1–5 dan komentar.  <br>\- Read: daftar ulasan dan rata-rata.  <br>\- Update: mengubah ulasan (maks. 7 hari).  <br>\- Delete: Admin menghapus ulasan yang melanggar. | FR-M6-02; UC-27 |
| Sprint 1 | PBI-M6-03 | Pengumuman, Reputasi, dan Transaksi Virtual | Tagihan dan Setoran Dana Escrow (Simulasi) | Developer, I Gede Satriya Pradnya Wiguna | Sebagai Klien, saya ingin melihat tagihan dan menyetor dana agar proyek terdanai sebelum dikerjakan. Tagihan diterbitkan sistem lewat layanan yang disediakan PBI ini. Batal otomatis dalam 2 hari bila belum disetor; transaksi atomik dan tidak diproses ganda. | Status: Full CRUD (C oleh sistem)  <br>\- Create: penerbitan tagihan otomatis oleh sistem.  <br>\- Read: melihat rincian dan status tagihan.  <br>\- Update: menyetor (status Dana Ditahan).  <br>\- Delete: membatalkan tagihan yang belum disetor. | FR-M6-03; UC-28, UC-29; NFR-15 |
| Sprint 1 | PBI-M1-01 | Profil Freelancer | Pengelolaan Deskripsi dan Foto Profil | Developer, M. Rafsanzani | Sebagai Freelancer, saya ingin mengisi dan mengubah deskripsi serta foto profil agar kredibilitas saya dapat dinilai Klien dan Admin. Foto JPG/PNG maks. 2 MB divalidasi server. Profil publik menampilkan tingkat dan rata-rata rating. | Status: Full CRUD  <br>\- Create: mengisi deskripsi dan mengunggah foto.  <br>\- Read: melihat profil publik.  <br>\- Update: mengubah deskripsi dan foto.  <br>\- Delete: menghapus foto (kembali ke foto bawaan). | FR-M1-01; UC-05 |
| Sprint 1 | PBI-M1-02 | Profil Freelancer | Pengelolaan Riwayat Pendidikan dan Pengalaman Kerja | Developer, M. Rafsanzani | Sebagai Freelancer, saya ingin mengelola riwayat pendidikan/bootcamp dan pengalaman kerja agar total durasi pengalaman tercatat otomatis. Tanggal selesai tidak boleh lebih awal dari mulai, dan periode yang tumpang tindih dihitung sekali. Total durasi hanya dibaca oleh PBI-M2-02. | Status: Full CRUD  <br>\- Create: menambah riwayat pendidikan atau pengalaman.  <br>\- Read: melihat daftar dan total durasi.  <br>\- Update: mengubah riwayat; durasi dihitung ulang.  <br>\- Delete: menghapus riwayat dengan konfirmasi. | FR-M1-02; UC-06 |
| Sprint 1 | PBI-M5-01 | Proyek dan Milestone | Pengelolaan Milestone dan Task Proyek | Project Manager (Scrum Master), Galih Hirpana | Sebagai Klien, saya ingin mengelola task; sebagai Freelancer, saya ingin menandai task selesai agar progres terpantau. Hanya pada proyek Berjalan. PBI ini juga menyediakan model Proyek dan transisi statusnya sebagai kontrak bagi PBI-M4-04, PBI-M6-03, dan PBI-M6-05. | Status: Full CRUD  <br>\- Create: Klien menambah task.  <br>\- Read: papan To-Do, Done, Perlu Perbaikan.  <br>\- Update: Klien mengubah task; Freelancer menandai Done.  <br>\- Delete: Klien menghapus task dengan konfirmasi. | FR-M5-01; UC-20, UC-21 |
| Sprint 1 | PBI-M5-03 | Proyek dan Milestone | Diskusi Proyek | Project Manager (Scrum Master), Galih Hirpana | Sebagai Klien atau Freelancer, saya ingin berdiskusi dalam utas proyek agar komunikasi terpusat. Hanya pada proyek Berjalan, selain itu read-only. Pesan kosong ditolak dan hanya pemilik pesan yang dapat mengubahnya. | Status: Full CRUD  <br>\- Create: menulis atau membalas pesan.  <br>\- Read: melihat utas.  <br>\- Update: mengubah pesan sendiri.  <br>\- Delete: menghapus pesan sendiri. | FR-M5-03; UC-25 |
| Sprint 1 | PBI-M2-02 | Tata Kelola Pengguna | Peninjauan Verifikasi, Klasifikasi Tingkat, dan Pengelolaan Akun Pengguna | Developer, Noval Ariadi | Sebagai Admin, saya ingin meninjau pengajuan verifikasi, menetapkan tingkat pengalaman, mengelola status akun, dan membersihkan dokumen tidak valid atau kedaluwarsa agar ekosistem tetap tepercaya dan kuota lamaran sesuai pengalaman. Cakupan: antrean pengajuan dan detail dokumen beserta total durasi pengalaman, keputusan setujui atau tolak (alasan wajib), penetapan dan peninjauan ulang tingkat, daftar pengguna dengan cari dan filter, aktif atau nonaktif akun (sesi dihentikan), serta penghapusan dokumen. | Status: Full CRUD (Create berupa riwayat keputusan)  <br>\- Create: mencatat keputusan tinjauan (peninjau, waktu, alasan) sebagai riwayat.  <br>\- Read: melihat antrean, dokumen, total durasi, daftar pengguna, dan dokumen kedaluwarsa.  <br>\- Update: menyetujui atau menolak pengajuan, menetapkan dan mengubah tingkat, mengubah status akun (alasan wajib).  <br>\- Delete: menghapus dokumen tidak valid atau kedaluwarsa beserta berkas fisiknya, dengan konfirmasi. | FR-M2-02, FR-M2-03; UC-09, UC-10; NFR-04, NFR-06, NFR-12 |
| Sprint 1 | PBI-M2-01 | Verifikasi Freelancer | Pengajuan dan Pembatalan Verifikasi Dokumen oleh Freelancer | Developer, M. Rafsanzani | Sebagai Freelancer, saya ingin mengajukan verifikasi lewat jalur akademik atau profesional mandiri agar status pemula saya divalidasi. Dokumen wajib mengikuti jenis dokumen per jalur (PDF/JPG/PNG maks. 5 MB), disimpan privat, dengan satu pengajuan aktif per Freelancer. Pengajuan Pending dapat dibatalkan. Keputusan hanya diambil Admin lewat PBI-M2-02. | Status: Full CRUD  <br>\- Create: memilih jalur dan mengunggah dokumen wajib.  <br>\- Read: melihat status (Pending/Approved/Rejected/Dibatalkan) dan alasan penolakan.  <br>\- Update: mengirim ulang dokumen setelah ditolak.  <br>\- Delete: membatalkan pengajuan yang masih Pending (status Dibatalkan, tanpa hapus fisik). | FR-M2-01; UC-08 |
| Sprint 2 | PBI-M2-04 | Analitik & Laporan Admin | Dashboard Analitik dan Laporan Tersimpan Admin | Developer, Noval Ariadi | Sebagai Admin, saya ingin memantau kondisi platform melalui halaman analitik agar keputusan tata kelola berbasis data. Cakupan: jumlah pendaftar dan hasil verifikasi, lowongan, lamaran, proyek, serta perputaran escrow simulasi, dengan filter periode dan tren. Admin menyimpan konfigurasi laporan (filter dan periode) dan mengekspor hasilnya ke CSV. Beda dengan dashboard wajib: dashboard hanya ringkasan 3–4 angka per peran, analitik adalah halaman khusus Admin. | Status: Full CRUD  <br>\- Create: menyimpan konfigurasi laporan baru (nama, filter, periode).  <br>\- Read: melihat grafik dan tabel analitik, membuka laporan tersimpan, mengekspor CSV.  <br>\- Update: mengubah filter, periode, atau nama laporan tersimpan.  <br>\- Delete: menghapus laporan tersimpan milik sendiri. | FR-M2-05 (baru); UC-34 (baru); NFR-01, NFR-04, NFR-06 |
| Sprint 2 | PBI-M4-04 | Lamaran dan Perekrutan | Konfirmasi Lamaran dan Pembentukan Proyek | Developer, Dimas Chairul Anam | Sebagai Freelancer, saya ingin mengonfirmasi lamaran yang diterima agar kerja sama dimulai. Mode Karier berakhir di sini. Mode Freelance membentuk proyek dan tagihan lewat layanan milik PBI-M5-01 dan PBI-M6-03. Tidak dijawab dalam batas konfirmasi (usulan 2 hari) berarti lamaran ditutup. | Status: Partial CRUD (C, R, U)  <br>\- Create: membentuk proyek dan menerbitkan tagihan otomatis.  <br>\- Read: melihat permintaan konfirmasi.  <br>\- Update: mengonfirmasi atau menolak.  <br>\- Delete: tidak ada. | FR-M4-03; UC-19; NFR-15 |
| Sprint 2 | PBI-M3-02 | Manajemen Lowongan | Pengelolaan Lowongan Terbit dan Penggandaan Lowongan | Developer, Ardhyarino Dawai Farabi | Sebagai Klien, saya ingin mengubah, menutup, membatalkan, menghapus, dan menggandakan lowongan agar informasinya akurat dan lowongan serupa mudah dibuat ulang. Ubah detail hanya sebelum ada pelamar. Lowongan yang sudah menjadi proyek tidak dapat dihapus. Penggandaan menyalin data lowongan terbit menjadi draf baru; pembuatan dari nol tetap di PBI-M3-01. | Status: Full CRUD  <br>\- Create: menggandakan lowongan yang sudah ada menjadi draf baru.  <br>\- Read: melihat daftar lowongan milik Klien.  <br>\- Update: mengubah detail (sebelum ada pelamar), menutup, atau membatalkan.  <br>\- Delete: menghapus (soft delete) dengan konfirmasi. | FR-M3-02; UC-12; UC-36 (baru) |
| Sprint 2 | PBI-M6-05 | Penanganan Kendala | Laporan Kendala dan Keputusan Pengembalian Dana | Project Manager (Scrum Master), Galih Hirpana | Sebagai Klien, saya ingin melaporkan kendala; sebagai Admin, saya ingin memutuskan pengembalian dana agar sengketa terselesaikan adil. Hanya pada proyek Berjalan. Tanggapan Admin wajib dan pengembalian dilakukan lewat layanan tagihan milik PBI-M6-03. | Status: Partial CRUD (C, R, U)  <br>\- Create: Klien membuat laporan.  <br>\- Read: Admin meninjau proyek, bukti, dan diskusi.  <br>\- Update: Admin memutuskan (kembalikan atau lanjutkan) dan memberi tanggapan.  <br>\- Delete: tidak ada. | FR-M6-04; UC-31, UC-32 |
| Sprint 2 | PBI-M6-04 | Pengumuman, Reputasi, dan Transaksi Virtual | Pelepasan Dana dan Dompet Virtual | Developer, I Gede Satriya Pradnya Wiguna | Sebagai Freelancer, saya ingin dana proyek dilepas ke dompet dan dapat menarik saldo (simulasi) agar pembayaran terjamin. Biaya layanan sesuai konfigurasi, dan kredit saldo, status tagihan, serta mutasi dalam satu transaksi dengan rollback. Penarikan tidak melebihi saldo. | Status: Partial CRUD (C, R, U)  <br>\- Create: mutasi dompet otomatis.  <br>\- Read: melihat saldo dan riwayat mutasi.  <br>\- Update: status tagihan menjadi Dilepas, kredit saldo, tarik saldo.  <br>\- Delete: tidak ada. | FR-M6-03; UC-24, UC-30; NFR-15 |
| Sprint 2 | PBI-M1-03 | Profil Freelancer | Pengelolaan Portofolio | Developer, M. Rafsanzani | Sebagai Freelancer, saya ingin mengelola portofolio agar hasil karya terdokumentasi di profil publik. Judul, deskripsi, tautan atau berkas (JPG/PNG/PDF maks. 5 MB) divalidasi. Portofolio tidak dipakai sebagai berkas verifikasi. | Status: Full CRUD  <br>\- Create: menambah item portofolio.  <br>\- Read: melihat daftar di profil publik.  <br>\- Update: mengubah detail item.  <br>\- Delete: menghapus item dengan konfirmasi. | FR-M1-03; UC-07 |
| Sprint 2 | PBI-M5-02 | Proyek dan Milestone | Bukti Kerja dan Konfirmasi Penyelesaian | Project Manager (Scrum Master), Galih Hirpana | Sebagai Freelancer, saya ingin mengirim bukti kerja; sebagai Klien, saya ingin meninjau dan mengonfirmasi penyelesaian agar hasil tervalidasi sebelum pembayaran. Konfirmasi hanya bila semua task Done, dan memanggil pelepasan dana dalam satu transaksi dengan rollback. Bukti tidak dapat dihapus. | Status: Partial CRUD (C, R, U)  <br>\- Create: mengunggah bukti kerja atau tautan.  <br>\- Read: Klien meninjau bukti.  <br>\- Update: Klien meminta perbaikan atau mengonfirmasi Selesai.  <br>\- Delete: tidak ada. | FR-M5-02; UC-22, UC-23; NFR-15 |
| Sprint 2 | PBI-M2-05 | Verifikasi dan Tata Kelola Admin | Pengelolaan Keahlian (Skill Tags) dan Berkas CV Freelancer | Developer, Noval Ariadi | Sebagai Admin, saya ingin mengelola master keahlian (skill tags); sebagai Freelancer, saya ingin memilih keahlian profil dan mengelola berkas CV PDF privat agar keahlian mudah dicari Klien dan berkas CV siap dipakai untuk melamar Mode Karier. Berkas CV disimpan di disk privat (PDF maks. 5 MB) dan dihapus fisik saat diganti/dihapus. | Status: Full CRUD  <br>\- Create: Admin menambah master keahlian; Freelancer memilih skill tags dan mengunggah CV PDF.  <br>\- Read: daftar keahlian profil publik dan pratinjau/unduh CV privat berizin Policy.  <br>\- Update: Admin mengubah/menonaktifkan master keahlian; Freelancer memperbarui skill tags dan mengganti CV.  <br>\- Delete: Admin menghapus master keahlian tak terpakai; Freelancer melepas skill tag atau menghapus CV (hapus berkas fisik). | Perluasan Sprint 2 (Disetujui Dosen PPL, 21 Nov 2026) |
| Sprint 2 | PBI-M3-04 | Manajemen Lowongan | Penelusuran dan Penyimpanan Talenta (Shortlist) oleh Klien | Developer, Ardhyarino Dawai Farabi | Sebagai Klien, saya ingin mencari, memfilter (tingkat pengalaman & skill tags), dan menyimpan daftar talenta terverifikasi beserta catatan pribadi agar dapat menemukan kandidat Freelancer secara proaktif. Catatan shortlist bersifat privat milik Klien. | Status: Full CRUD (pada shortlist talenta)  <br>\- Create: menyimpan talenta ke shortlist dengan catatan privat opsional.  <br>\- Read: mencari, memfilter, mengurutkan talenta terverifikasi, serta melihat daftar shortlist.  <br>\- Update: mengubah catatan pribadi shortlist.  <br>\- Delete: menghapus talenta dari shortlist dengan konfirmasi. | Perluasan Sprint 2 (Disetujui Dosen PPL, 21 Nov 2026) |
| Sprint 2 | PBI-M4-02 | Lamaran dan Perekrutan | Pengelolaan Undangan Lowongan (Invite to Job) oleh Klien ke Freelancer | Developer, Dimas Chairul Anam | Sebagai Klien, saya ingin mengundang Freelancer terverifikasi secara langsung ke lowongan aktif milik saya; sebagai Freelancer, saya ingin meninjau serta menerima atau menolak undangan masuk agar proses perekrutan lebih cepat tanpa melanggar aturan bebas notifikasi. Penerimaan undangan mengarahkan Freelancer ke alur lamaran resmi (PBI-M4-01). | Status: Full CRUD  <br>\- Create: Klien mengirim undangan lowongan aktif ke Freelancer terverifikasi disertai pesan.  <br>\- Read: Klien memantau undangan terkirim; Freelancer melihat daftar undangan masuk.  <br>\- Update: Klien mengubah pesan saat status Menunggu; Freelancer menerima atau menolak undangan.  <br>\- Delete: Klien membatalkan undangan yang masih berstatus Menunggu dengan konfirmasi. | Perluasan Sprint 2 (Disetujui Dosen PPL, 21 Nov 2026) |

## Tim Pengembang

| **No** | **Nama** | **Peran** | **Modul / Fitur Utama** | **PBI yang Dikerjakan** |
| --- | --- | --- | --- | --- |
| 1   | Galih Hirpana | Project Manager (Scrum Master) | Milestone dan task; bukti kerja dan konfirmasi; diskusi proyek; laporan kendala dan pengembalian dana | PBI-M5-01, PBI-M5-02, PBI-M5-03, PBI-M6-05 |
| 2   | Ardhyarino Dawai Farabi | Developer | Pembuatan dan pengelolaan lowongan (termasuk penggandaan); penelusuran dan bookmark; penelusuran dan shortlist talenta | PBI-M3-01, PBI-M3-02, PBI-M3-03, PBI-M3-04 |
| 3   | I Gede Satriya Pradnya Wiguna | Developer | Pengumuman; ulasan dan rating; tagihan dan escrow; pelepasan dana dan dompet virtual | PBI-M6-01, PBI-M6-02, PBI-M6-03, PBI-M6-04 |
| 4   | M. Rafsanzani | Developer | Profil; pendidikan dan pengalaman; portofolio; pengajuan verifikasi; autentikasi dan dashboard (fitur wajib) | PBI-M1-01, PBI-M1-02, PBI-M1-03, PBI-M2-01 |
| 5   | Noval Ariadi | Developer | Peninjauan verifikasi dan pengelolaan pengguna; konfigurasi platform; analitik dan laporan Admin; master keahlian & CV Freelancer | PBI-M2-02, PBI-M2-03, PBI-M2-04, PBI-M2-05 |
| 6   | Dimas Chairul Anam | Developer | Pengiriman dan pemantauan lamaran; undangan lowongan (Invite to Job); seleksi pelamar dan catatan seleksi; konfirmasi lamaran | PBI-M4-01, PBI-M4-02, PBI-M4-03, PBI-M4-04 |

&nbsp;
## Klarifikasi PM 4 November 2026

Keputusan tambahan terhadap proposal asli dicatat dalam [keputusan PM dan standar bersama](../docs/00-keputusan-pm.md). Standar lingkungan: Laravel 12, PHP 8.4.x minimal 8.4.1, Node.js 22.x, PostgreSQL 16+. Dokumen akademik dan profesional memakai kelompok alternatif minimal satu; jenis_dokumen memerlukan kelompok_alternatif nullable. Kuota/rentang tetap di tingkat_pengalaman; kuota H+1 memerlukan kuota_berikutnya dan berlaku_mulai. Skema audit menggunakan entitas_tipe + entitas_id dan JSONB, tanpa ip_address. Kamus data tekstual ini diperbarui; gambar ERD/class diagram yang belum memuat tambahan tersebut perlu direvisi pada sumber diagram, bukan dianggap sudah diperbarui.

## Perluasan Backlog Sprint 2 (21 November 2026)

Berdasarkan persetujuan Dosen Pengampu PPL (Pak Rizqi, 21 November 2026: *"boleh dengan catatan proposal di update jg"*), Product Backlog JobMate diperluas dari 21 PBI menjadi **24 PBI** dengan menambahkan 3 PBI berstatus **Full CRUD** pada **Sprint 2** untuk menutup celah pengalaman situs pencari kerja dan menyeimbangkan beban antar anggota tim:

1. **`PBI-M2-05` — Pengelolaan Keahlian (*Skill Tags*) dan Berkas CV Freelancer** (PIC: Noval Ariadi; skema baru: `keahlian`, `freelancer_keahlian`, serta kolom `cv_path` pada `freelancer_profiles`).
2. **`PBI-M3-04` — Penelusuran dan Penyimpanan Talenta (*Shortlist*) oleh Klien** (PIC: Ardhyarino Dawai Farabi; skema baru: `talenta_tersimpan`).
3. **`PBI-M4-02` — Pengelolaan Undangan Lowongan (*Invite to Job*) oleh Klien ke Freelancer** (PIC: Dimas Chairul Anam; skema baru: `undangan_lowongan`).

Spesifikasi teknis lengkap, aturan integrasi lintas modul, dan Definition of Done masing-masing PBI perluasan dicatat pada `docs/modul-2.md`, `docs/modul-3.md`, `docs/modul-4.md`, dan `docs/00-aturan-pengembangan.md`. Tambahan entitas basis data (`keahlian`, `freelancer_keahlian`, `talenta_tersimpan`, `undangan_lowongan`) melengkapi rancangan 28 entitas awal; diagram ERD/class diagram pada sumber gambar perlu disinkronkan sebelum dokumentasi akhir Sprint 2.
