# Log Perubahan PBI

- **Tanggal**: 2026-12-16
- **Penulis (PIC)**: I Gede Satriya Pradnya Wiguna
- **Kode PBI / UC**: PBI-M6-03 (KE-23) / UC-28
- **Branch**: feat/satriya

---

## 1. Prompt, Konteks, dan Interaksi

Jam pasti tiap interaksi tidak tercatat. Semua terjadi pada 2026-12-16 dalam satu sesi Claude Code, berurutan seperti di bawah.

| Waktu | Pihak | Prompt / Permintaan | Konteks yang Diberikan | Respons / Keputusan | Tindakan / Bukti |
|---|---|---|---|---|---|
| 2026-12-16, sesi ini (1) | Pengguna | Tambahkan progress tracker escrow 3 tahap yang update otomatis di rincian tagihan. Cek dulu dari kode. Hanya file Modul 6, tanpa stash, commit, atau push. | Aturan tampilan, interval 15 detik, batasan, dan daftar pemeriksaan. | AI menelusuri kode dan menyusun rencana. | Temuan: waktu terbit dan info kendala aktif belum dikirim controller; `usePoll` tersedia di Inertia 2.0.3. |
| 2026-12-16, sesi ini (2) | Pengguna | Menyetujui rencana. | Rencana memuat dua penyesuaian: alasan pembatalan dibedakan, dan galat aksi disimpan di state lokal. | Dikerjakan dalam satu tahap. | Bagian 4 dan 6. |

## 2. Konteks dan Kriteria Penerimaan
- **Masalah / tujuan bisnis**: Klien dan Freelancer belum dapat melihat posisi dana dalam alur escrow tanpa memuat ulang halaman.
- **Dokumen acuan**: `docs/modul-6.md` (UC-28, UC-29, UC-32), CLAUDE.md.
- **Kriteria penerimaan**:
  - Tiga tahap (Tagihan terbit, Dana ditahan, Selesai) dengan tanggal bila ada.
  - Lewat hijau, aktif biru, belum abu-abu, dibatalkan merah.
  - Laporan kendala aktif ditandai "Dalam peninjauan Admin".
  - Data diperbarui tiap 15 detik hanya selama status Belum Dibayar atau Dana Ditahan.
  - Responsif, mendukung Graphite, memakai `ol`/`li` dan `aria-current="step"`.

## 3. Ringkasan
- Komponen `ProgresEscrow` di rincian tagihan. Klien dan Freelancer memakai halaman yang sama, jadi keduanya melihatnya.
- Keterangan Dibatalkan dibaca dari waktunya: `waktu_batal >= jatuh_tempo` berarti batas setor terlewat, selain itu dibatalkan Klien sebelum batas setor.
- Polling memuat ulang `tagihan` dan `izin` saja. `izin` disertakan agar tombol Setor/Batalkan tidak tertinggal dari status terbaru.
- Inertia selalu mengirim ulang `errors` pada reload parsial, sehingga galat setor/batal disimpan di state lokal agar tidak hilang saat polling.
- Pada status final tidak ada tahap yang berjalan, jadi `aria-current` tidak dipasang.

## 4. Berkas & Tabel yang Berubah
### Tabel Database (Migrations / Seeders)
- Tidak ada.

### Backend (Models, Services, Controllers, Form Requests, Policies)
- `TagihanEscrowService::adaKendalaAktif()` (baca saja).
- `TagihanController::show()`: prop `tagihan.waktu_terbit` (dari `created_at`) dan `tagihan.kendala_aktif`.

### Frontend (Pages, Components, Types)
- Baru: `resources/js/components/pembayaran/progres-escrow.tsx`.
- `resources/js/pages/tagihan/show.tsx`: komponen, `usePoll`, dan penyimpanan galat aksi.

### Tes dan Dokumen
- `tests/Feature/Modul6/TagihanEscrowTest.php`, `tests/Feature/Modul6/LaporanKendalaTest.php`: satu tes baru di masing-masing berkas.
- `docs/modul-6.md`: satu butir di UC-28.

## 5. Cara Uji Manual
### Alur Normal (Happy Path)
1. Buka rincian tagihan Belum Dibayar yang sama sebagai Klien dan Freelancer di dua browser.
2. Setor sebagai Klien. Halaman Freelancer berpindah ke tahap Dana ditahan paling lama 15 detik kemudian.
3. Buat laporan kendala sebagai Klien. Keterangan "Dalam peninjauan Admin" muncul di kedua halaman.
4. Putuskan laporan sebagai Admin (Kembalikan Dana atau Bagi Dana). Tahap Selesai menampilkan hasilnya dan request berkala di tab Network berhenti.

### Alur Gagal (Sad/Edge Path)
1. Batalkan tagihan sebelum batas setor: penanda merah dengan keterangan dibatalkan Klien.
2. Biarkan tagihan lewat batas setor sampai scheduler berjalan: penanda merah dengan keterangan batas setor terlewat.
3. Picu penolakan setor (misalnya tagihan sudah dibatalkan di tab lain): pesan galat tetap tampil setelah polling berikutnya.

## 6. Hasil Uji dan Bukti Validasi
- `DB_CONNECTION=sqlite DB_DATABASE=:memory: php artisan test tests/Feature/Modul6`: `Tests: 4 skipped, 176 passed (1731 assertions)`. Empat yang dilewati adalah uji khusus PostgreSQL.
- `npm run build`: Berhasil.
- `npx prettier --check` (dua berkas frontend): Lolos.
- `npx eslint .`: Lolos (exit 0).
- `npx tsc --noEmit`: 8 galat, semuanya di berkas modul lain (`auth/login`, `auth/reset-password`, `dashboard`, `lowongan/edit`, `lowongan/index`, `profil/klien/show`, `verifikasi/index`) yang tidak diubah di sini.
- `./vendor/bin/pint --test` pada berkas PHP yang diubah: Lolos.
- Tampilan: komponen dirender statis dengan data contoh untuk semua status pada mode terang dan Graphite (860px) serta mode terang 375px.
- Belum diuji: polling di browser dengan data nyata (langkah di bagian 5) dan PostgreSQL lokal. Tidak ada migrasi baru.

## 7. Catatan Sisa / Ketergantungan ke Modul Lain
- Tidak ada perubahan di modul lain atau hotspot. Model `LaporanKendala` hanya dibaca.

## 8. Batasan dan Tindak Lanjut
- **Batasan yang diketahui**: saat tab berada di latar belakang, Inertia memperlambat polling menjadi sekitar 150 detik.
- **Tindak lanjut / PIC / target**: uji manual di browser oleh Satriya sebelum PR.
