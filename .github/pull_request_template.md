## Ringkasan
<!-- Jelaskan secara singkat tujuan dari Pull Request ini -->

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
- [ ] Hak akses per peran diuji (RBAC via middleware & policy)
- [ ] Tidak ada fitur di luar PBI yang dikerjakan, dan TIDAK ADA fitur notifikasi
- [ ] Parameter bisnis tidak di-hardcode (dibaca dari service pengaturan)
- [ ] Catatan perubahan di folder `log/` sudah dibuat/diisi
- [ ] Kode sudah diformat (`./vendor/bin/pint` dan `npm run format`)
- [ ] Uji otomatis lolos (`php artisan test` dan `npm run build`)
- [ ] Ditinjau dan disetujui oleh minimal 1 anggota tim lainnya
