# JobMate — Project & Development Guidelines

> Proyek Perangkat Lunak (PPL) - Kelompok B (SI4808)
> Aplikasi Platform Manajemen Karier & Pencarian Kerja (JobMate)

---

## 1. Tech Stack Overview

- **Backend**: Laravel 12 (PHP 8.4+)
- **Frontend**: React 19, Inertia.js v2, TypeScript
- **Styling**: Tailwind CSS v4, shadcn/ui (Radix UI primitives)
- **Icons**: Lucide React
- **Database**: PostgreSQL (Development & Production), SQLite (Testing/Local fallback)
- **Testing**: PHPUnit / Pest, Laravel Feature & Unit Tests
- **Code Quality**: Laravel Pint (PHP formatting), ESLint + Prettier (Frontend formatting)

---

## 2. Directory Structure Conventions

```
jobmate/
├── app/
│   ├── Http/
│   │   ├── Controllers/       # Controller (Inertia responses)
│   │   ├── Middleware/        # Custom middlewares
│   │   └── Requests/          # Form Request Validation
│   └── Models/                # Eloquent Models
├── database/
│   ├── factories/             # Model factories for testing
│   ├── migrations/            # Database schema migrations
│   └── seeders/               # Database seeders
├── resources/
│   ├── css/                   # Global CSS & Tailwind styles
│   └── js/
│       ├── components/        # Reusable UI & shadcn components
│       ├── hooks/             # Custom React hooks
│       ├── layouts/           # App & Auth layout wrappers
│       ├── pages/             # Inertia Page components
│       └── types/             # TypeScript definitions
├── routes/
│   ├── web.php                # Web & Inertia routes
│   └── auth.php               # Authentication routes
└── tests/
    ├── Feature/               # Feature & Integration tests
    └── Unit/                  # Unit tests
```

---

## 3. Quick Commands

### Menjalankan Server Lokal
```bash
# Opsi 1: Menjalankan semua service sekaligus (PHP server + Vite + Queue + Logs)
composer run dev

# Opsi 2: Menjalankan secara terpisah di terminal berbeda
php artisan serve
npm run dev
```

### Build & Linting Frontend
```bash
# Build production assets
npm run build

# Format frontend code
npm run format

# Lint frontend code
npm run lint
```

### Backend & Testing
```bash
# Menjalankan test suite
php artisan test

# Format kode PHP sesuai standar Laravel
./vendor/bin/pint

# Migrasi database
php artisan migrate
```

---

## 4. Git & Team Collaboration Workflow (Tim 6 Orang)

### Branch Strategy
1. **`main`**: Kode siap rilis / production. Terproteksi penuh, tidak boleh push langsung.
2. **`develop`**: Cabang integrasi fitur yang sudah di-review. Terproteksi penuh.
3. **Feature Branch**: Dibuat dari `develop` dengan format penamaan:
   - `feat/<nama-fitur>` — untuk penambahan fitur baru (contoh: `feat/job-search-filter`)
   - `fix/<nama-bug>` — untuk perbaikan bug (contoh: `fix/auth-session-expiry`)
   - `refactor/<nama-modul>` — untuk restrukturisasi kode tanpa mengubah fungsionalitas

### Aturan Pull Request (PR)
1. Setiap pengerjaan fitur wajib membuat branch terpisah dari `develop`.
2. Sebelum membuat PR, pastikan:
   - `php artisan test` lolos 100%.
   - `npm run build` sukses tanpa error TypeScript / Vite.
   - Kode sudah diformat dengan `./vendor/bin/pint` dan `npm run format`.
3. Target PR diarahkan ke **`develop`** (bukan langsung ke `main`).
4. PR wajib di-review dan disetujui minimal **1 rekan tim (collaborator)** sebelum di-merge.
5. Gunakan format **Squash and merge** atau **Rebase and merge** untuk menjaga riwayat commit tetap bersih.

### Konvensi Commit Message (Conventional Commits)
- `feat: <deskripsi singkat>` — Menambah fitur baru
- `fix: <deskripsi singkat>` — Memperbaiki bug
- `docs: <deskripsi singkat>` — Mengubah/menambah dokumentasi
- `style: <deskripsi singkat>` — Perubahan format, spasi, CSS minor
- `refactor: <deskripsi singkat>` — Mengubah struktur kode tanpa ubah fungsi
- `test: <deskripsi singkat>` — Menambah atau memperbaiki test
- `chore: <deskripsi singkat>` — Perubahan konfigurasi, package, atau dependensi

---

## 5. Coding Guidelines & Best Practices

1. **Strict Typing**:
   - Selalu tentukan tipe data pada TypeScript interfaces/types (`resources/js/types`).
   - Gunakan type hinting pada PHP method parameters & return types.
2. **Validation**:
   - Selalu gunakan `FormRequest` khusus untuk validasi form, hindari validasi inline panjang di controller.
3. **Database & Migrations**:
   - Tentukan foreign key constraints dan indexes secara eksplisit.
   - Gunakan nama migration yang representatif.
4. **UI/UX Consistency**:
   - Gunakan komponen dari `resources/js/components/ui/` (shadcn/ui) untuk konsistensi desain sistem.
   - Gunakan Lucide icons secara konsisten.
