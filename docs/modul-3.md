# Modul 3 - Manajemen Lowongan

> **PIC**: Dawai

## PBI
| Kode | Judul | Sprint | PIC |
|---|---|---|---|
| PBI-M3-01 | Pembuatan & Pengelolaan Draf Lowongan oleh Klien | 1 | Dawai |
| PBI-M3-02 | Penggandaan (*Duplicate*) Lowongan Kerja | 2 | Dawai |
| PBI-M3-03 | Publikasi & Penutupan Lowongan Kerja | 1 | Dawai |

---

## Kebutuhan & Aturan Utama (NFR & TR Terkait)
- **NFR-14**:
  - Lowongan hanya dapat diubah sebelum ada pelamar yang mendaftar.
  - Lowongan tidak dapat dihapus jika sudah menjadi proyek aktif atau sudah memiliki kontrak berjalan.
  - Penutupan lowongan otomatis oleh sistem jika melewati batas waktu tertentu via Laravel Scheduler.
