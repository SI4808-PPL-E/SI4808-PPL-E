# Log Perubahan PBI

- **Tanggal**: 2026-10-31
- **Penulis (PIC)**: Galih Hirpana
- **Kode PBI / UC**: PBI-M5-01 / UC-20, UC-21
- **Branch**: feat/galih

---

# SEBELUM PENGERJAAN

## 1. Tujuan Bisnis
Mengimplementasikan pengelolaan milestone dan task proyek (workspace) untuk proyek berstatus `Berjalan`. Klien (pemilik proyek) dapat membuat, mengubah, dan menghapus task (judul, bobot_nominal, deadline), serta memantau progres dalam papan 3 kolom (To-Do, Perlu Perbaikan, Done). Freelancer (pemilik proyek) dapat melihat task dan menandai task berstatus To-Do atau Perlu Perbaikan menjadi Done.

## 2. Rujukan Dokumen
- **Proposal / ERD**: Tabel `proyek` (id, lamaran_id, klien_profile_id, freelancer_profile_id, status, tgl_mulai, tgl_selesai, dibatalkan_at, alasan_batal, harga_disepakati) dan `milestone` (id, proyek_id, judul, bobot_nominal, deadline, status).
- **Use Case**: UC-20 (Kelola Milestone/Task oleh Klien), UC-21 (Tandai Done oleh Freelancer).
- **FR / NFR**: FR-M5-01, NFR-04 (RBAC/Policy), NFR-09 (NUMERIC uang), NFR-12 (LogAktivitasService untuk penghapusan data), NFR-14 (Aturan workspace hanya aktif saat Berjalan).

## 3. Batasan File & Cakupan
- **Boleh Dibuat/Diubah**:
  - `docs/modul-5.md`
  - `log/2026-10-31-pbi-m5-01-milestone-task.md`
  - `database/migrations/*_create_proyek_table.php`
  - `database/migrations/*_create_milestone_table.php`
  - `app/Modules/Shared/Enums/StatusProyek.php`
  - `app/Modules/Shared/Enums/StatusTask.php`
  - `app/Modules/Proyek/Models/Proyek.php`
  - `app/Modules/Proyek/Models/Milestone.php`
  - *(Pada PR-2)*: Services, Policies, FormRequests, Controllers, Pages/Components, Seeder, Tests.
- **TIDAK Boleh Disentuh**:
  - `resources/js/pages/auth/register.tsx`
  - `app/Http/Controllers/Auth/RegisteredUserController.php`
  - Modul 1 (Profil milik Rafsan), Modul 2, Modul 3, Modul 4, Modul 6.
  - M5-02 (bukti kerja), M5-03 (diskusi), M6-05 (laporan kendala).

## 4. Prompt Referensi
Implementasi PBI-M5-01 Sprint 1 (Milestone & Task Workspace) dipecah menjadi 2 PR:
- PR-1: Migration, Enum, dan Model `Proyek` & `Milestone`.
- PR-2: Service, Policy, Controller, Form Request, UI React, Seeder, dan Test Pest.

---

# SESUDAH PENGERJAAN (PR-1)

## 1. Berkas yang Dibuat / Diubah
- `docs/modul-5.md` (diselaraskan dengan ERD dan proposal)
- `app/Modules/Shared/Enums/StatusProyek.php`
- `app/Modules/Shared/Enums/StatusTask.php`
- `database/migrations/2026_10_31_000001_create_proyek_table.php`
- `database/migrations/2026_10_31_000002_create_milestone_table.php`
- `app/Modules/Proyek/Models/Proyek.php`
- `app/Modules/Proyek/Models/Milestone.php`

## 2. Catatan Dependensi Antar-Modul
- `proyek.lamaran_id` sementara dibuat `nullable` dan `unique` tanpa foreign key constraint karena tabel `lamaran` (Modul 4 - Dimas) belum digabung ke `develop`. Setelah tabel `lamaran` tersedia, migration pengubah constraint wajib ditambahkan (menjadi NOT NULL + FK).
