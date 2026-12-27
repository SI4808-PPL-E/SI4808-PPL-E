# Log Perubahan: Sinkronisasi docs, Audit Diagram, dan Perbaikan Menu Undangan

- **Tanggal**: 2026-12-27
- **Penulis (PIC)**: Galih Hirpana
- **Kode PBI / UC**: KE-43 (dokumentasi lintas modul) dan KE-42 (perbaikan menu Undangan)
- **Branch**: feat/galih

---

## 1. Prompt, Konteks, dan Interaksi

| Waktu | Pihak | Prompt / Permintaan | Konteks yang Diberikan | Respons / Keputusan | Tindakan / Bukti |
|---|---|---|---|---|---|
| 2026-12-26/27 | Pengguna | Periksa apakah docs sudah representatif terhadap proyek asli | Folder `docs/` dan kode pada `develop` | Belum sepenuhnya; beberapa bagian tertinggal atau bertentangan | Pembandingan rute, tabel, status, dan aturan utama |
| 2026-12-27 | Pengguna | Kerjakan docs dulu, M5-05 ditulis belum terdaftar, dan periksa setiap diagram | Hasil pemeriksaan sebelumnya | Ubah `docs/` saja; diagram proposal diperiksa tanpa diubah | Diff `docs/` dan bagian 7 log ini |
| 2026-12-27 | Pengguna | "iya kerjakan perbaikan dulu" | Temuan menu Undangan tampil untuk Freelancer belum terverifikasi | Perbaiki sidebar, tanpa mengubah backend | `glass-nav.tsx` |
| 2026-12-27 | Pengguna | Semua diagram harus dibuat dengan Visual Paradigm beserta berkas `.vpp` yang bisa diedit | Temuan audit diagram pada bagian 7 | 16 diagram dibuat ulang di Visual Paradigm | 3 berkas `.vpp` (disimpan lokal oleh PM) dan PNG `vp-*` |
| 2026-12-27 | Pengguna | Pasang ke Proposal V02 yang sama, lalu perbarui versi `.md` | DOCX lebih baru daripada `.md` | DOCX diedit di tempat; `.md` dibuat ulang dari DOCX | Proposal V02 `.docx` dan `.md` |

Jam tiap interaksi: Tidak terdokumentasi.

## 2. Konteks dan Kriteria Penerimaan
- **Masalah / tujuan bisnis**: dokumentasi menyebut perilaku lama sehingga menyesatkan PIC dan reviewer.
- **Dokumen acuan**: `docs/00-*.md`, `docs/modul-1.md` s.d. `modul-6.md`, `DESIGN.md`, Proposal V02.
- **Kriteria penerimaan**: pernyataan yang diketahui salah diperbaiki, kolom tabel domain cocok dengan migrasi, dan diagram di `docs/` dapat dirender.

## 3. Ringkasan
- Modul 5: diagram status, papan 5 kolom, alur usulan milestone, tabel `rencana_kerja`, serta PBI-M5-04 dan M5-05.
- Modul 6 dan integrasi: pelepasan dana, konfirmasi selesai, dan kuota H+1 ditandai sudah ada di kode.
- Modul 1, 2, 4: kolom profil, `private_file_deletions`, dan sumber kuota.
- Spesifikasi dan aturan: tema Liquid Glass serta KE-41.

## 4. Berkas & Tabel yang Berubah
### Tabel Database (Migrations / Seeders)
- Tidak ada

### Backend (Models, Services, Controllers, Form Requests, Policies)
- Tidak ada

### Frontend (Pages, Components, Types)
- `resources/js/components/glass-nav.tsx`: menu Undangan Freelancer hanya tampil bila `nav_counts.is_terverifikasi` bernilai `true`

### Dokumentasi
- `docs/00-aturan-pengembangan.md`, `docs/00-integrasi.md`, `docs/00-spesifikasi.md`, `docs/modul-1.md` s.d. `docs/modul-6.md`
- `Proposal_Jobmate/Kelompok B_B Proposal PPL_V02.docx` dan `.md`: diagram diganti; alur rencana kerja menjadi Freelancer mengusulkan dan Klien menyetujui; termasuk suntingan proposal PM sebelumnya yang belum di-commit
- `Proposal_Jobmate/media/vp-*.png`: 5 BPMN, 9 use case, 1 ERD, 1 class diagram

## 5. Cara Uji Manual
### Alur Normal (Happy Path)
1. Buka `docs/modul-5.md` dan `docs/00-integrasi.md` di GitHub; kedua diagram Mermaid tampil.
2. Bandingkan tabel skema tiap modul dengan `database/migrations`.

### Alur Gagal (Sad/Edge Path)
1. Masuk sebagai Freelancer belum terverifikasi: menu Undangan tidak tampil, dan `/undangan` tetap 403.
2. Masuk sebagai Freelancer terverifikasi: menu Undangan tampil dan `/undangan` terbuka.

## 6. Hasil Uji dan Bukti Validasi
- `php artisan test`: 649 lolos, 7 dilewati, 0 gagal (SQLite, suite dibagi empat). Saat dijalankan paralel, 6 tes gagal karena berbagi folder `Storage::fake`; tiga berkas tesnya lolos saat diulang berurutan (`2 skipped, 90 passed`)
- `npm run build`: Berhasil; `tsc --noEmit`, ESLint, dan Prettier pada berkas yang berubah juga lolos
- Perintah lain: migrasi ke SQLite sementara, lalu nama kolom tabel domain dibandingkan dengan `docs/modul-*.md`: tidak ada kolom kurang atau berlebih. Tipe data dan constraint tidak dibandingkan otomatis.
- Kedua diagram Mermaid dirender di Chrome headless tanpa galat sintaks.
- Proposal: DOCX dibuka di Word (90 halaman) dan halaman diagram diperiksa. Teks Bab 1 s.d. Bab 5 pada `.md` dibandingkan per kata dengan DOCX: 16.584 dari 16.585 kata cocok (selisih satu angka "1").

## 7. Catatan Sisa / Ketergantungan ke Modul Lain

Hasil pemeriksaan diagram proposal lama. Diagram pada tabel ini sudah diganti di Proposal V02 dengan versi Visual Paradigm:

| Diagram | Selisih dengan kode |
|---|---|
| Gambar 2.2 dan 2.3 versi repo (`image2.png`, `image3.png`) | Kuota Pemula tertulis 20 pada Gambar 2.2, seharusnya 10. Ada langkah pemberitahuan, padahal sistem tanpa notifikasi. Nama sistem tertulis JobMatch. Teks Gambar 2.3 terlalu kecil untuk diperiksa penuh. |
| BPMN lokal 2.1, 2.2, dan 2.3 | Tidak ditemukan selisih alur utama |
| BPMN lokal 2.3a | Klien digambarkan menyusun rencana. Seharusnya Freelancer mengusulkan, lalu Klien menyetujui atau meminta revisi. |
| BPMN lokal 2.3b | Klien digambarkan melampirkan bukti kendala. Formulir hanya menerima kategori dan deskripsi. |
| Use case (`image4.png`) | UC-37 s.d. UC-39 belum ada. "Tinjau dan Klasifikasi Freelancer" muncul dua kali. Arah panah generalisasi aktor terbalik. |
| ERD (`image5.png`) | Enam tabel belum ada: `keahlian`, `freelancer_keahlian`, `talenta_tersimpan`, `undangan_lowongan`, `rencana_kerja`, `private_file_deletions`. Beberapa nama kolom berbeda. Lamaran dan bookmark terhubung ke `users`, seharusnya `freelancer_profiles`. |
| Class diagram (`image6.png`) | Kelas untuk enam tabel di atas belum ada. Atribut milestone, submission, invoice, dan laporan kendala tertinggal. |

- Sidebar `GlassNav` sempat menampilkan menu Undangan kepada Freelancer yang belum terverifikasi sejak redesign KE-42 (backend menolak dengan 403). Sudah diperbaiki pada perubahan ini.

## 8. Batasan dan Tindak Lanjut
- **Batasan yang diketahui**: teks class diagram kecil saat dicetak selebar satu halaman. Persetujuan dosen atas perubahan alur rencana kerja di proposal: Tidak terdokumentasi. tidak setiap kalimat docs dicocokkan. Perubahan modul anggota lain belum ditinjau PIC masing-masing.
- **Tindak lanjut / PIC / target**: PM menentukan tiket Jira untuk PBI-M5-05. PM memasang hyperlink ke PNG diagram di DOCX. Target: Belum ditentukan.
