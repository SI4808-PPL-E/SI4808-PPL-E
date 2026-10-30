# Modul 2 - Verifikasi dan Tata Kelola Admin

> **PIC**: Noval (PBI-M2-02 s.d. M2-04), M. Rafsanzani (PBI-M2-01)

## PBI
| Kode | Judul | Sprint | PIC |
|---|---|---|---|
| PBI-M2-01 | Pengajuan Verifikasi Freelancer | 1 | M. Rafsanzani |
| PBI-M2-02 | Verifikasi dan Klasifikasi Dokumen oleh Admin | 1 | Noval |
| PBI-M2-03 | Manajemen Pengguna dan Akun | 1 | Noval |
| PBI-M2-04 | Konfigurasi Platform & Master Data | 2 | Noval |

---

## Kebutuhan & Aturan Utama (NFR & TR Terkait)
- **NFR-12**: Setiap aksi verifikasi, perubahan status akun, dan pengubahan konfigurasi platform wajib dicatat ke tabel `log_aktivitas` (mencatat nilai lama dan nilai baru).
- **NFR-14**: 
  - Hanya 1 pengajuan verifikasi yang aktif per Freelancer.
  - Admin dilarang menonaktifkan dirinya sendiri atau Admin terakhir di sistem.
  - Perubahan parameter kuota/konfigurasi berlaku mulai hari berikutnya (H+1 WIB).
- **TR-10**: Seluruh konfigurasi platform (kuota harian, biaya layanan, durasi batas waktu, dsb.) dibaca melalui satu service konfigurasi terpusat (`ConfigurationService`). Dilarang *hardcode*.
