# Modul 6 - Ulasan, Reputasi, Escrow, dan Dompet

> **PIC**: I Gede Satriya (PBI-M6-01 s.d. M6-04), Galih (PBI-M6-05)

## PBI
| Kode | Judul | Sprint | PIC |
|---|---|---|---|
| PBI-M6-01 | Pengisian Ulasan & Rating Dua Arah (Klien <-> Freelancer) | 1 | I Gede Satriya |
| PBI-M6-02 | Moderasi Ulasan oleh Admin | 1 | I Gede Satriya |
| PBI-M6-03 | Pengelolaan Dompet Virtual & Riwayat Transaksi | 1 | I Gede Satriya |
| PBI-M6-04 | Setoran (*Deposit*) & Penarikan Dana (*Withdrawal*) | 2 | I Gede Satriya |
| PBI-M6-05 | Laporan Kendala, Sengketa & Pengembalian Dana (*Refund*) | 2 | Galih |

---

## Kebutuhan & Aturan Utama (NFR & TR Terkait)
- **NFR-09**:
  - Semua kolom nominal uang (saldo, biaya layanan, nilai proyek, jumlah penarikan) **wajib menggunakan tipe data `NUMERIC(15,2)`**, dilarang menggunakan integer biasa atau float.
- **NFR-14**:
  - Ulasan hanya dapat diberikan 1 kali per proyek yang telah selesai.
  - Pengeditan ulasan maksimal 7 hari kalender setelah ulasan dikirimkan.
- **NFR-15**:
  - Setiap operasi setoran (*deposit*), pelepasan (*release escrow*), pengembalian (*refund*), dan penarikan (*withdrawal*) wajib dieksekusi dalam **1 transaksi database atomik** disertai **row-level locking** (`SELECT ... FOR UPDATE`).
  - Saldo dompet tidak boleh bernilai negatif (`saldo >= 0` check constraint).
  - Sistem pencegahan tagihan ganda (*idempotency / duplicate processing guard*).
