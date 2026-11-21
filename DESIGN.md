# JobMate Design System (`DESIGN.md`)

> Panduan visual & pola UX untuk JobMate — memadukan **hierarki visual, tipografi, whitespace, dan palet Closewise** dengan **struktur *two-sided job site* yang relevan dari Upwork**.

## 1. Identitas & Arah Visual
- **Karakter:** Tenang, terang, tegas, dan fokus pada kerja nyata (mahasiswa/fresh graduate & klien UMKM).
- **Dials (`antislop`):**
  - `ENERGY`: **2** (percaya diri, kontras kuat antara putih bersih, hitam pekat `#0F1115`, dan satu aksen ungu `#7C3AED`).
  - `RHYTHM`: **2** (konsisten dengan variasi komposisi per kebutuhan konten: hero terpusat, tab eksplorasi, perbandingan 2 kolom, alur 2 peran, FAQ accordion).
  - `MOTION`: **1** (transisi hover/focus/tab yang halus; hormati `prefers-reduced-motion`).

## 2. Palet Warna (Terverifikasi WCAG AA ≥ 4.5:1)

| Peran | Hex | Penggunaan | Kontras |
|---|---|---|---|
| **Surface Primary** | `#FFFFFF` | Kartu utama, latar halaman utama, navbar | — |
| **Surface Secondary** | `#F6F6F9` / `#FAFAFC` | Kanvas lembut, frame pratinjau, input dasar | — |
| **Surface Accent Soft** | `#F3EEFF` | Eyebrow pill, kartu highlight aktif, latar tint lembut | `#6D28D9` pada `#F3EEFF` = **6.25:1** |
| **Ink Primary** | `#0F1115` | Judul, teks utama, tombol sekunder kontras tinggi, kartu KPI utama | `#0F1115` pada `#FFFFFF` = **18.90:1** |
| **Ink Secondary** | `#52525B` | Deskripsi, subjudul, label meta | `#52525B` pada `#FFFFFF` = **7.73:1** |
| **Border Hairline** | `#E4E4E7` / `#D4D4D8` | Garis 1px antar kartu, input, pemisah section | — |
| **Accent Primary** | `#7C3AED` | CTA utama, penekanan frasa headline, ikon aktif | `#FFFFFF` pada `#7C3AED` = **5.70:1** |
| **Accent Hover / Text** | `#6D28D9` | State hover CTA, teks link aksen, badge teks | `#6D28D9` pada `#FFFFFF` = **7.10:1** |
| **Semantic Success** | `#166534` pada `#DCFCE7` | Status `Done`, `Accepted`, `Terverifikasi` | PASS AA |
| **Semantic Warning** | `#7C4A03` pada `#FEF3C7` | Status `Perlu Perbaikan`, `Menunggu Pendanaan`, `Under Review` | PASS AA |
| **Semantic Danger** | `#93000A` / `#B91C1C` pada `#FFDAD6` | Error validasi, tenggat terlewat, aksi hapus | PASS AA |

## 3. Tipografi & Hierarki
- **Font:** Sans-serif modern (`Instrument Sans` / `Inter` / system sans) + monospace untuk kode kontrak (`#PRJ-0001`), eyebrow badge, dan angka tabular.
- **Skala:**
  - Hero H1: `36px–60px` (`font-extrabold`, `tracking-tight`, `leading-[1.1]`), maksimal 1 frasa berwarna aksen `#7C3AED`.
  - Section H2: `30px–36px` (`font-extrabold`, `tracking-tight`).
  - Card Title: `16px–18px` (`font-bold`).
  - Body: `14px–16px` (`#52525B`, `leading-relaxed`).
  - Micro / Label: `11px–12px` (`font-semibold`).

## 4. Radius, Border, dan Elevasi
- **Card / Container:** `rounded-2xl` (16px) atau `rounded-3xl` (24px) dengan border `1px solid #E4E4E7`.
- **Input / Sub-panel:** `rounded-xl` (12px).
- **Primary CTA / Pill Switcher:** `rounded-full`.
- **Shadow:** Sangat hemat — hanya pada mockup hero, CTA banner utama, dan dropdown/modal aktif.

## 5. Pola UX Utama (Inspirasi Upwork untuk Job Site)
1. **Sinkronisasi Dual-Audience:** Toggle `Untuk Talenta` vs `Untuk Klien UMKM` di Hero langsung menyelaraskan pesan, CTA, dan alur Cara Kerja.
2. **Eksplorasi Kategori + Talenta Terpadu:** Tab kategori keahlian menampilkan spesialisasi dan kartu talenta relevan dalam satu section padat.
3. **Perbandingan Dual-Mode:** Dua kartu berdampingan memperjelas perbedaan **Mode Freelance (Milestone & Escrow)** vs **Mode Karier (Magang & Kerja Tetap)**.
4. **Aksesibilitas Wajib:** Target klik minimal `44px`, indikator `:focus-visible` jelas (`#6D28D9`), label eksplisit pada semua input, tidak ada em dash (`—`) pada teks UI.
