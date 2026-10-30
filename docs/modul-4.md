# Modul 4 - Lamaran dan Bidding

> **PIC**: Dimas

## PBI
| Kode | Judul | Sprint | PIC |
|---|---|---|---|
| PBI-M4-01 | Pengajuan Lamaran/Bid oleh Freelancer | 1 | Dimas |
| PBI-M4-03 | Seleksi Pelamar & Catatan Privat oleh Klien | 1 | Dimas |
| PBI-M4-04 | Penarikan Lamaran & Riwayat Bidding | 2 | Dimas |

---

## Kebutuhan & Aturan Utama (NFR & TR Terkait)
- **NFR-14**:
  - Kuota lamaran harian dihitung per tingkat pengalaman Freelancer (Pemula/Menengah/Lanjutan) per hari kalender WIB (00:00 - 23:59 WIB).
  - Lamaran yang ditarik (*withdrawn*) tetap dihitung mengurangi kuota harian hari tersebut.
  - Maksimal 1 lamaran per lowongan untuk setiap Freelancer.
  - Hanya Freelancer berstatus **terverifikasi** (`status_verifikasi = verified`) yang diizinkan mengajukan lamaran.
  - Lamaran yang tidak dikonfirmasi/diputuskan Klien dalam batas waktu yang ditentukan akan ditutup otomatis oleh sistem (Scheduler/Cron).
