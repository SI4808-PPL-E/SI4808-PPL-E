# Modul 5 - Proyek dan Milestone

> **PIC**: Galih (PM / Scrum Master)

## PBI
| Kode | Judul | Sprint | PIC |
|---|---|---|---|
| PBI-M5-01 | Pembuatan Kontrak Proyek & Penentuan Milestone | 1 | Galih |
| PBI-M5-02 | Penyerahan Bukti Hasil Kerja & Review Milestone | 2 | Galih |
| PBI-M5-03 | Pemantauan Progres Proyek & Konfirmasi Penyelesaian | 1 | Galih |

---

## Kebutuhan & Aturan Utama (NFR & TR Terkait)
- **NFR-14**:
  - Dana proyek hanya dilepaskan ke dompet Freelancer setelah Klien secara eksplisit mengonfirmasi penyelesaian pekerjaan atau milestone.
  - Proyek yang tidak didanai dalam batas waktu setoran akan dibatalkan otomatis oleh Scheduler.
- **NFR-15**:
  - Pelepasan dana dan perubahan status milestone wajib berada dalam satu transaksi database atomik dengan *row locking* (`DB::transaction` + `lockForUpdate`).
