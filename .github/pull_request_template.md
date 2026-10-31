## Ringkasan
<!-- Jelaskan secara singkat tujuan dari Pull Request ini -->

## Judul PR
<!-- Wajib diawali format: [KE-<NOMOR_TIKET>] <Kode PBI>: <Nama Fitur> -->

## Kode PBI / UC
<!-- Contoh: PBI-M1-01 / UC-05 -->

## Perubahan
<!-- Rincian berkas, fungsi, controller, service, atau komponen yang ditambah/diubah -->
- 

## Cara Uji Manual (Alur Normal dan Alur Gagal)
### Alur Normal (Happy Path)
1. 
2. 

### Alur Gagal (Sad/Edge Path)
1. 
2. 

## Checklist
- [ ] Sesuai dengan spesifikasi di `docs/` dan kriteria penerimaan PBI
- [ ] Judul PR diawali prefix Jira, misalnya `[KE-11] PBI-M5-01: Pengelolaan Milestone dan Task Proyek`
- [ ] Hak akses per peran diuji (RBAC via middleware & policy)
- [ ] Tidak ada fitur di luar PBI yang dikerjakan, dan TIDAK ADA fitur notifikasi
- [ ] Parameter bisnis tidak di-hardcode (dibaca dari service pengaturan)
- [ ] Nominal uang menggunakan `NUMERIC(15,2)` dan transaksi finansial memakai transaksi database serta `lockForUpdate()`
- [ ] Berkas privat disimpan di `storage/app/private` dan dihapus dari disk saat entitas permanen dihapus
- [ ] Catatan perubahan di folder `log/` sudah dibuat/diisi
- [ ] Kode sudah diformat (`./vendor/bin/pint` dan `npm run format`)
- [ ] Branch yang digunakan adalah branch tetap anggota, bukan branch baru per PBI
- [ ] Uji otomatis lolos (`php artisan test` dan `npm run build`)
- [ ] Ditinjau dan disetujui oleh minimal 1 anggota tim lainnya
